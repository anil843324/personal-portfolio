import {tablesFor} from './sql-db.js';

const KEY='sql-lab-learning-v2';
export const pad=n=>String(n).padStart(2,'0');
export const day=(date=new Date())=>`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
export function shift(key,n) {
  const date=new Date(key+'T12:00:00');
  date.setDate(date.getDate()+n);
  return day(date);
}
export const levels=['SQL Beginner','Query Explorer','Data Analyst','Query Builder','SQL Specialist','SQL Champion'];
const thresholds=[0,100,350,750,1250,1850];
export const questions=[], lessons=[], modules=[], projects=[], tasks=[], items=new Map();
export let source;
export let data={version:2, name:'', theme:'light', goal:5, records:{}, days:{}, badges:[],
  interviews:[], session:null, plan:null, lastLesson:null, lastQuestion:null, ran:false};
export const rec=item=>data.records[item.key] || {};
export const edit=item=>data.records[item.key] ??= {};
export const done=item=>!!rec(item).done;
export const count=list=>list.filter(done).length;
export const due=item=>!!rec(item).due && rec(item).due<=day();
export const remaining=item=>!done(item);
export const today=()=>data.days[day()]?.ids || [];
export const reward=item=>rec(item).earned ? 0 : item.xp;
export const resume=list=>list.filter(x=>remaining(x)&&rec(x).opened)
  .sort((a,b)=>(rec(b).visited||0)-(rec(a).visited||0))[0] || list.find(remaining) || list[0];
export function next(kind) {
  const list=kind==='lesson'?lessons:questions;
  const last=items.get(kind==='lesson'?data.lastLesson:data.lastQuestion);
  return last && !done(last) ? last : resume(list);
}
export const topicNames=()=>[...new Set(questions.map(q=>q.topic))];
export const topicList=name=>questions.filter(q=>q.topic===name);
const byDifficulty={easy:[10,8],medium:[25,15],hard:[50,25]};

export function init(catalog,workbook) {
  source=workbook;
  for(const q of catalog.practiceProblems) {
    const difficulty=q.level===1?'easy':q.level<4?'medium':'hard';
    const [xp,minutes]=byDifficulty[difficulty];
    const tags=['DISTINCT','WHERE','IS NULL','ORDER BY','GROUP BY','HAVING','LEFT JOIN','CASE','EXISTS']
      .filter(term=>q.solution.includes(term));
    if(/\(\s*SELECT\b/i.test(q.solution) && !q.solution.startsWith('WITH')) tags.push('Subqueries');
    if(/\bOVER\s*\(/i.test(q.solution)) tags.push('Window functions');
    if(q.solution.startsWith('WITH')) tags.push('CTEs');
    questions.push({...q,key:'q'+q.id,difficulty,xp,minutes,tags,tables:tablesFor(q.solution)});
  }
  for(const m of catalog.modules) {
    const list=m.chapters.map(n=>{
      const lesson=catalog.chapters.find(c=>c.number===n);
      return {...lesson,key:'l'+n,id:n,topic:m.title,xp:10,difficulty:+m.number<3?'easy':+m.number===4?'hard':'medium',
        minutes:lesson.contrast?12:8};
    });
    modules.push({...m,list});
    lessons.push(...list);
  }
  for(const p of catalog.capstones) {
    const key='p'+Number(p.number);
    const list=p.tasks.map((task,i)=>{
      const q=task.problem?questions.find(q=>q.id===task.problem):task;
      return {...q,key:key+'-'+i,parent:key,id:i+1,topic:p.title,difficulty:'hard',minutes:25,xp:0,tables:tablesFor(q.solution)};
    });
    tasks.push(...list);
    projects.push({...p,key,list,xp:100,tables:[...new Set(list.flatMap(t=>t.tables))]});
  }
  for(const x of [...lessons,...questions,...tasks,...projects]) items.set(x.key,x);
  try {
    const saved=localStorage.getItem(KEY);
    if(saved!==null) data=parse(saved);
    else {
      // Read v1 once without modifying either legacy key or inventing dates.
      const ids=JSON.parse(localStorage.getItem('sql-lab-progress-v1')??'[]').map(Number);
      const drafts=JSON.parse(localStorage.getItem('sql-lab-drafts-v1')??'{}');
      for(const q of questions) {
        if(ids.includes(q.id)) Object.assign(edit(q),{done:'Imported',earned:true});
        if(typeof drafts[q.id]==='string') Object.assign(edit(q),{draft:drafts[q.id],opened:true});
      }
    }
    unlock();
    save();
  } catch {
    blocked=true;
    warn('SQL storage could not be read. Saving is paused to protect it. You can import a valid SQL backup.');
  }
  window.addEventListener('storage',event=>{
    if(event.key===KEY && event.newValue!==JSON.stringify(data)) {
      blocked=true;
      warn('SQL progress changed in another tab. Saving is paused. Export any local work before refreshing.');
    }
  });
}

let blocked=false, delay;
function warn(message) {
  const node=document.getElementById('storageWarning');
  node.textContent=message;
  node.hidden=false;
}
export function save() {
  clearTimeout(delay);
  if(blocked) return false;
  try {
    localStorage.setItem(KEY,JSON.stringify(data));
    document.getElementById('storageWarning').hidden=true;
    return true;
  } catch {
    warn('Changes are in memory only. Export SQL progress before leaving and check browser storage.');
    return false;
  }
}
export function deferSave(callback) {
  clearTimeout(delay);
  delay=setTimeout(()=>{
    const ok=save();
    callback?.(ok);
  },250);
}
export function restore(value) {
  const next=parse(value);
  localStorage.setItem(KEY,JSON.stringify(next));
  data=next;
  blocked=false;
  save();
}

// Whitelist fields as well as types. Imported SQL is always text, never
// automatically run. Only the course data supplies executable references.
const obj=x=>x && typeof x==='object' && !Array.isArray(x);
const fields=(x,names)=>obj(x) && Object.keys(x).every(k=>names.split(' ').includes(k));
const text=x=>typeof x==='string';
const num=x=>Number.isSafeInteger(x) && x>=0;
const date=x=>text(x) && /^\d{4}-\d\d-\d\d$/.test(x) && shift(x,0)===x;
const list=(x,fn)=>Array.isArray(x) && x.every(fn);
const unique=x=>new Set(x).size===x.length;
const question=k=>text(k)&&questions.some(q=>q.key===k);
const validRecord=r=>fields(r,'opened visited done earned draft notes bookmark verified retry due stage reviews reason quiz attempts wins elapsed solveTime history examples prediction') &&
  Object.entries(r).every(([key,v])=>{
    if(['opened','earned','bookmark','quiz'].includes(key)) return typeof v==='boolean';
    if(['stage','attempts','wins','elapsed','solveTime','visited'].includes(key)) return num(v);
    if(key==='done') return ['Imported','Completed','Manually Completed','Answer Verified'].includes(v);
    if(key==='due') return date(v);
    if(key==='reviews') return list(v,date)&&unique(v);
    if(key==='history') return list(v,text);
    if(['examples','prediction'].includes(key)) return obj(v)&&Object.entries(v).every(([i,s])=>/^\d+$/.test(i)&&text(s));
    return text(v);
  }) && (!r.done||r.earned) && (r.wins||0)<=(r.attempts||0);
function sessionValid(s,finished) {
  return fields(s,'start end keys index drafts answers finished') && num(s.start) && num(s.end) && s.end>s.start &&
    list(s.keys,question) && unique(s.keys) && num(s.index) && s.index<s.keys.length &&
    obj(s.drafts) && Object.entries(s.drafts).every(([k,v])=>s.keys.includes(k)&&text(v)) &&
    obj(s.answers) && Object.entries(s.answers).every(([k,v])=>s.keys.includes(k)&&typeof v==='boolean'&&text(s.drafts[k])) &&
    (finished?num(s.finished)&&s.finished>=s.start&&s.finished<=s.end:s.finished===undefined);
}
export function parse(json) {
  const s=JSON.parse(json);
  const names=new Set(badges().map(b=>b.name));
  if(!fields(s,'version name theme goal records days badges interviews session plan lastLesson lastQuestion ran') ||
    s.version!==2 || !text(s.name) || s.name.length>36 || !['light','dark'].includes(s.theme) ||
    ![3,5,10].includes(s.goal) || typeof s.ran!=='boolean' || !obj(s.records) ||
    !Object.entries(s.records).every(([k,r])=>items.has(k)&&validRecord(r)&&
      (!r.quiz||k.startsWith('l'))&&(!r.due||question(k))&&(!r.reviews||question(k))&&
      (r.done!=='Answer Verified'||!!r.verified)) ||
    projects.some(p=>!!s.records[p.key]?.done!==p.list.every(t=>!!s.records[t.key]?.done)) ||
    !list(s.badges,n=>names.has(n)) || !unique(s.badges) || !list(s.interviews,v=>sessionValid(v,true)) ||
    !(s.session===null||sessionValid(s.session,false)) ||
    !(s.lastLesson===null||lessons.some(l=>l.key===s.lastLesson)) ||
    !(s.lastQuestion===null||question(s.lastQuestion)) ||
    !obj(s.days) || !Object.entries(s.days).every(([k,v])=>date(k)&&fields(v,'ids bonus')&&
      list(v.ids,id=>items.has(id))&&unique(v.ids)&&typeof v.bonus==='boolean') ||
    !(s.plan===null || (fields(s.plan,'day entries') && date(s.plan.day) &&
      list(s.plan.entries,v=>fields(v,'key review')&&items.has(v.key)&&/^[ql]/.test(v.key)&&typeof v.review==='boolean') &&
      s.plan.entries.length===s.goal && unique(s.plan.entries.map(e=>e.key))))) {
    throw Error('Invalid SQL progress backup.');
  }
  return s;
}

export function stats() {
  const dates=Object.keys(data.days).filter(k=>data.days[k].ids.length).sort();
  let best, longest=0, streak=0, last, week=0, month=0;
  const startWeek=shift(day(),-((new Date().getDay()+6)%7));
  let xp=0;
  for(const d of dates) {
    const entry=data.days[d];
    if(entry.bonus) xp+=30;
    streak=last && shift(last,1)===d?streak+1:1;
    longest=Math.max(longest,streak);
    if(d>=startWeek) week+=entry.ids.length;
    if(d.slice(0,7)===day().slice(0,7)) month+=entry.ids.length;
    if(!best||entry.ids.length>data.days[best].ids.length) best=d;
    last=d;
  }
  if(!last||last<shift(day(),-1)) streak=0;
  for(const item of items.values()) {
    const r=rec(item);
    xp+=(r.earned?item.xp:0)+(r.quiz?5:0)+(r.reviews?.length||0)*5;
  }
  const level=thresholds.filter(x=>xp>=x).length;
  const all=[...lessons,...questions,...projects];
  return {xp,level,next:thresholds[level],start:thresholds[level-1],weekStart:startWeek,
    streak,longest,best,week,month,days:dates.length,n:count(all),t:all.length};
}

export function badges(s=stats()) {
  const n=count(questions),l=count(lessons),p=count(projects);
  const definitions=[
    ['First Query',Number(data.ran),1,'query run'],['First Lesson Completed',l,1,'lesson'],
    ['First Five Challenges',n,5,'challenges'],['Ten Challenges Completed',n,10,'challenges'],
    ['Twenty-Five Challenges Completed',n,25,'challenges'],
    ['SQL Challenge Champion',questions.filter(q=>rec(q).verified).length,questions.length,'verified solutions'],
    ...[['SELECT Specialist',[1,2,9]],['JOIN Master',[21,22,23,24,25,26,27,28,30]],
      ['Aggregation Expert',[11,12,13,14,15,16,17,18,19,20]],['Subquery Specialist',[29,31,32,33,34]],
      ['Window Function Expert',[37,38,39,40]],['QA Data Validator',questions.filter(q=>q.level===5).map(q=>q.id)]]
      .map(([title,ids])=>[title,count(ids.map(i=>items.get('q'+i))),ids.length,'topic challenges']),
    ['First Capstone Completed',p,1,'capstone'],['All Lessons Completed',l,lessons.length,'lessons'],
    ['All Challenges Completed',n,questions.length,'challenges'],['All Capstones Completed',p,projects.length,'capstones'],
    ...['Three','Seven','Fifteen','Thirty'].map((t,i)=>[t+'-Day Streak',s.longest,[3,7,15,30][i],'consecutive days'])
  ];
  return definitions.map(([name,n,total,label])=>({name,n:Math.min(total,n),total,label,unlocked:data.badges.includes(name)}));
}
export function unlock() {
  const fresh=badges().filter(b=>!b.unlocked && b.n>=b.total).map(b=>b.name);
  data.badges.push(...fresh);
  return fresh;
}


export function schedule(item,reason,immediate=false) {
  if(!questions.includes(item)) return;
  const r=edit(item);
  if(!r.due || immediate) {
    r.stage=0;
    r.due=shift(day(),immediate?0:1);
    r.reason=reason;
  }
}
export function checked(item,ok,sql,review=false) {
  const r=edit(item);
  r.attempts=(r.attempts||0)+1;
  if(!ok) {
    schedule(item,'Incorrect answer');
    save();
    return;
  }
  r.wins=(r.wins||0)+1;
  r.verified=sql;
  if(!r.earned && r.elapsed && !r.solveTime) r.solveTime=r.elapsed;
  if(!review && (item.difficulty==='hard'||r.attempts>r.wins)) {
    schedule(item,r.attempts>r.wins?'Multiple attempts':'Advanced topic');
  }
  return complete(item,true,review);
}
function activity(item) {
  const entry=data.days[day()]??={ids:[],bonus:false};
  if(!entry.ids.includes(item.key)) entry.ids.push(item.key);
  const bonus=!entry.bonus && entry.ids.length>=data.goal;
  if(bonus) entry.bonus=true;
  return bonus;
}
export function complete(item,verified=false,review=false) {
  const xp=stats().xp, r=edit(item);
  r.done=verified?'Answer Verified':lessons.includes(item)?'Completed':'Manually Completed';
  r.earned=true;
  if(review && verified) {
    const reviews=r.reviews??=[];
    if(due(item) && !reviews.includes(day())) {
      reviews.push(day());
      r.stage=(r.stage||0)+1;
      const interval=[1,3,7,14][r.stage];
      if(interval) r.due=shift(day(),interval);
      else delete r.due;
    }
    delete r.retry;
  }
  let project;
  if(item.parent) {
    const p=items.get(item.parent);
    if(p.list.every(done)) {
      Object.assign(edit(p),{done:'Completed',earned:true});
      project=p;
    }
  }
  const bonus=activity(item);
  const fresh=unlock();
  save();
  return {fresh,bonus,project,xp:stats().xp-xp};
}
export function reset(item) {
  delete edit(item).done;
  if(item.parent) delete edit(items.get(item.parent)).done;
  // Keep earned credit and historical activity, including verified SQL.
  save();
}
export function plan() {
  if(data.plan?.day===day()) return data.plan.entries;
  const entries=[];
  function add(item,review=false) {
    if(item && entries.length<data.goal && !entries.some(e=>e.key===item.key)) entries.push({key:item.key,review});
  }
  add(next('lesson'));
  const revision=questions.filter(due).sort((a,b)=>rec(a).due.localeCompare(rec(b).due))[0];
  const priority=[1,9,2,7,6,11,14,16,21,23,31];
  const studied=lessons.filter(done).sort((a,b)=>(rec(b).visited||0)-(rec(a).visited||0)).flatMap(l=>l.related);
  const recommended=[...studied,...priority].map(id=>items.get('q'+id));
  const pool=[...new Set([...recommended,...questions])];
  const recent=items.get(data.lastQuestion);
  if(recent && !done(recent) && recent!==revision) add(recent);
  for(const q of pool) {
    if(entries.length>=data.goal-1) break;
    if(!done(q)&&q!==revision) add(q);
  }
  if(revision) add(revision,true);
  for(const q of pool.filter(remaining)) add(q);
  for(const l of lessons.filter(remaining)) add(l);
  // Once the course is complete, revisit different questions on each date.
  const offset=Math.floor(Date.parse(day())/86400000)%pool.length;
  for(const q of [...pool.slice(offset),...pool.slice(0,offset)]) add(q,true);
  data.plan={day:day(),entries};
  save();
  return entries;
}
