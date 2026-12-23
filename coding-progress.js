// The original numeric ID array remains the only source of current completion.
const COMPLETE = 'dsa-practice-progress-v1';
const LEARNING = 'dsa-practice-learning-v2';
const THEME = 'coding-practice-theme';
const stages = [1, 3, 7, 14];
export const rewards = { easy: 10, medium: 25, hard: 50 };
export const levels = ['Beginner','Problem Solver','Code Explorer','Logic Builder','Algorithm Specialist','Coding Champion'];
export const topics = {
  strings:'Strings', arrays:'Arrays', numbers:'Numbers', 'hash-map':'Hash Map & Set',
  'two-pointers':'Two Pointers', 'sliding-window':'Sliding Window', 'binary-search':'Binary Search',
  stack:'Stack & Queue', sorting:'Sorting', 'prefix-sum':'Prefix Sum', intervals:'Intervals',
  matrix:'Matrix', recursion:'Recursion'
};
// The three original categories overlap with algorithm patterns from the descriptions.
const patterns = {
  'hash-map': /\b(?:hash ?maps?|maps?|sets?|frequency|frequencies|multiset|deduplicate|duplicates?)\b/i,
  'two-pointers':/two pointers?|sorted two sum/i,
  'sliding-window':/sliding window/i, 'binary-search':/binary search/i,
  stack:/stack|queue/i, sorting:/\bsort(?:ing|ed)?\b|merge sorted/i,
  'prefix-sum':/prefix sum/i, intervals:/intervals?|bookings?/i,
  matrix:/matrix|spiral|transpose/i, recursion:/recursi(?:on|ve)|divide and conquer/i
};
export const pad = n => String(n).padStart(2,'0');
export function day(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
}
export const localDate = key => new Date(key + 'T12:00:00');
export function shift(key,n) {
  const d = localDate(key);
  d.setDate(d.getDate()+n);
  return day(d);
}
export const questions = [];
export let done = new Set();
const initial = () => ({name:'', goal:5, language:'typescript', records:{}, days:{}, plan:null, last:null, unlocked:[]});
export let data = initial();
export let theme = 'light';
export const record = id => data.records[id] || {};
export const edit = id => data.records[id] ??= {};
export const count = list => list.filter(q=>done.has(q.id)).length;
export const todayIds = () => data.days[day()]?.ids || [];
export const due = id => !!record(id).due && record(id).due <= day();
export const available = q => (record(q.id).earned ? 0 : rewards[q.difficulty]) + (due(q.id) ? 5 : 0);
export const byTopic = key => questions.filter(q=>q.topics.includes(key));
export const revisions = r => r.history?.length || 0;
export const remaining = q => !done.has(q.id);
export const validName = s => typeof s === 'string' && s.length <= 36;
let protectedData = false;
let lastCompleted = '[]';
let delayed;
function warning(text) {
  const el = document.getElementById('storageWarning');
  el.textContent = text;
  el.hidden = !text;
}
function validIds(ids) {
  return Array.isArray(ids) && ids.length === new Set(ids).size && ids.every(i=>Number.isInteger(i) && i>=1 && i<=questions.length);
}
const validDate = s => typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s) && shift(s,0)===s;
const object = o => o && typeof o==='object' && !Array.isArray(o);
const fields = (o,allowed) => object(o) && Object.keys(o).every(k=>allowed.split(' ').includes(k));
const flag = b => typeof b === 'boolean';
const integer = n => Number.isSafeInteger(n) && n >= 0;
const text = s => typeof s==='string';
function validRecord(r) {
  const types = {
    earned:flag, passed:flag, bookmark:flag, attempted:flag, hints:flag, failed:flag,
    attempts:integer, successes:integer, seconds:integer, solveTime:integer,
    note:text, due:validDate, scheduled:validDate,
    history:arr=>Array.isArray(arr) && arr.length<=4 && arr.every((d,i)=>validDate(d) && (!i || d>=shift(arr[i-1],stages[i]))),
    drafts:o=>fields(o,'main practice revision interview review1 review2 review3 review4') && Object.values(o).every(l=>fields(l,'javascript typescript') && Object.values(l).every(text))
  };
  return object(r) && Object.entries(r).every(([k,v])=>Object.hasOwn(types,k) && types[k](v))
    && (!r.passed || r.earned) && (!r.successes || r.successes<=r.attempts) && (!r.due || (revisions(r)<4 && r.scheduled && r.due===shift(r.scheduled,stages[revisions(r)])))
    && (!r.history?.length || r.earned);
}
function validate(s,ids) {
  if (!validIds(ids) || !fields(s,'name goal language records days plan last unlocked') || !validName(s.name)
    || ![3,5,10].includes(s.goal) || !['javascript','typescript'].includes(s.language)
    || !(s.last===null || validIds([s.last])) || !object(s.records) || !object(s.days)
    || !Array.isArray(s.unlocked) || !s.unlocked.every(n=>integer(n) && n<15)) return false;
  if (!Object.entries(s.records).every(([id,r])=>String(Number(id))===id && validIds([Number(id)]) && validRecord(r))) return false;
  if (s.plan!==null && !(fields(s.plan,'date ids') && validDate(s.plan.date) && validIds(s.plan.ids) && s.plan.ids.length<=10)) return false;
  return Object.entries(s.days).every(([key,d])=>validDate(key) && fields(d,'ids bonus')
    && validIds(d.ids) && d.ids.length>0 && d.ids.every(id=>s.records[id]?.earned)
    && [0,3,5,10].includes(d.bonus) && d.bonus<=d.ids.length);
}
export function save() {
  clearTimeout(delayed);
  delayed = null;
  if (protectedData) return false;
  try {
    const now = JSON.stringify([...done]);
    localStorage.setItem(LEARNING, JSON.stringify(data));
    if (now!==lastCompleted) {
      localStorage.setItem(COMPLETE, now);
      lastCompleted = now;
    }
    if (localStorage.getItem(THEME)!==theme) localStorage.setItem(THEME,theme);
    warning('');
    return true;
  } catch {
    warning('Storage unavailable or full. Changes are in this tab only. Export a backup in Progress settings before leaving.');
    return false;
  }
}
export function deferSave() {
  clearTimeout(delayed);
  delayed = setTimeout(save,350);
}
export function flush() { if (delayed) return save(); }
export function setTheme(value) { theme=value; save(); }
export function init(bank) {
  for (const difficulty of Object.keys(rewards)) {
    for (const q of bank[difficulty]) {
      const tags = [q.title,q.description,...q.constraints].join(' ');
      questions.push({...q, difficulty, id:questions.length+1,
        topics:[q.category,...Object.keys(patterns).filter(t=>patterns[t].test(tags))]});
    }
  }
  try {
    theme = localStorage.getItem(THEME)==='dark' ? 'dark' : 'light';
    const ids = JSON.parse(localStorage.getItem(COMPLETE) ?? '[]').map(Number);
    if (!validIds([...new Set(ids)])) throw Error();
    done = new Set(ids);
    lastCompleted = JSON.stringify([...done]);
    const saved = localStorage.getItem(LEARNING);
    if (saved!==null) {
      const parsed = JSON.parse(saved);
      if (!validate(parsed,[...done])) throw Error();
      data = parsed;
    }
  } catch {
    protectedData = true;
    warning('Saved progress could not be read safely. Original storage is untouched. Changes in this tab are temporary.');
  }
  // Legacy completions earn base credit once, without inventing a date or validation result.
  let changed = false;
  for (const id of done) if (!record(id).earned) { edit(id).earned = true; changed = true; }
  const unlocked = badges().filter(b=>b.unlocked).map(b=>b.id);
  if(unlocked.length!==data.unlocked.length) { data.unlocked=unlocked; changed=true; }
  if (changed) save();
  // A stale tab must never overwrite drafts or ticks saved from another tab.
  window.addEventListener('storage', event=>{
    if(![COMPLETE,LEARNING].includes(event.key)) return;
    if(event.newValue===localStorage.getItem(event.key) && event.newValue!==(event.key===COMPLETE?lastCompleted:JSON.stringify(data))) {
      protectedData=true;
      warning('Progress changed in another tab. Export any unsaved changes here, then refresh to load the latest copy.');
    }
  });
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) flush();});
}
export function backup() {
  flush();
  return JSON.stringify({version:2, completed:[...done], learning:data, theme},null,2);
}
export function readBackup(json) {
  const b = JSON.parse(json);
  if (!fields(b,'version completed learning theme') || b.version!==2 || !validate(b.learning,b.completed)
    || !b.completed.every(id=>b.learning.records[id]?.earned) || !['light','dark'].includes(b.theme)) throw Error('Invalid backup');
  return b;
}
export function restore(b) {
  // Explicit replacement only. Roll back all keys if the write exceeds the quota.
  const previous = [COMPLETE,LEARNING,THEME].map(k=>[k,localStorage.getItem(k)]);
  const before = [data,done,theme,lastCompleted,protectedData];
  data=b.learning; done=new Set(b.completed); theme=b.theme; protectedData=false; lastCompleted='';
  if (!save()) {
    [data,done,theme,lastCompleted,protectedData]=before;
    for (const [k,v] of previous) {
      if (v===null) localStorage.removeItem(k); else localStorage.setItem(k,v);
    }
    throw Error('Could not store backup');
  }
}
export function stats() {
  const now=day();
  const dates=Object.keys(data.days).filter(k=>k<=now).sort();
  const weekStart=shift(now,-((localDate(now).getDay()+6)%7));
  let longest=0, streak=0, last, best, week=0, month=0, bonus=0;
  for (const key of dates) {
    const entry=data.days[key], n=entry.ids.length;
    streak=last && shift(last,1)===key ? streak+1 : 1;
    longest=Math.max(longest,streak);
    if (!best || n>data.days[best].ids.length) best=key;
    last=key;
    if(key>=weekStart) week+=n;
    if(key.slice(0,7)===now.slice(0,7)) month+=n;
    if(entry.bonus) bonus+=30;
  }
  if(!last || last<shift(now,-1)) streak=0;
  const bankXP=questions.reduce((a,q)=>a+rewards[q.difficulty],0);
  const revisionCount=Object.values(data.records).reduce((n,r)=>n+revisions(r),0);
  const xp=questions.reduce((n,q)=>n+(record(q.id).earned?rewards[q.difficulty]:0),bonus+revisionCount*5);
  const thresholds=[0,.03,.1,.25,.55,1].map(f=>Math.round(f*bankXP/5)*5);
  const level=thresholds.filter(t=>xp>=t).length;
  const next=thresholds[level], start=thresholds[level-1];
  return {weekStart,week,month,days:dates.length,best,longest,streak,xp,level,next,start,revisionCount};
}
export function badges(s=stats()) {
  const all=questions.length;
  const topicCounts=Object.keys(topics).map(t=>{const qs=byTopic(t);return [count(qs),qs.length];});
  const list=[
    ...['First Step','Getting Started','Rising Star','Problem Solver','Half Century','Century Club','Coding Champion']
      .map((name,i)=>[name,done.size,[1,5,10,25,50,100,all][i],'questions completed']),
    ...['Consistent Learner','Weekly Warrior','Dedicated Learner','Unstoppable']
      .map((name,i)=>[name,s.longest,[3,7,15,30][i],'consecutive days']),
    ['String Specialist',...topicCounts[0],'Strings questions'],
    ['Array Specialist',...topicCounts[1],'Arrays questions'],
    ['Topic Master',topicCounts.filter(([n,t])=>t && t===n).length,1,'topic completed'],
    ['Revision Expert',s.revisionCount,20,'scheduled revisions']
  ];
  return list.map(([name,n,total,label],id)=>({id,name,n,total,label,unlocked:data.unlocked.includes(id)||n>=total}));
}
export function schedule(id) {
  const r=edit(id);
  if (r.due || revisions(r)>=stages.length) return;
  r.scheduled=day();
  r.due=shift(r.scheduled,stages[revisions(r)]);
}
export function checkGoal() {
  const entry=data.days[day()];
  if(!entry || entry.bonus || entry.ids.length < data.goal) return false;
  entry.bonus=data.goal;
  return true;
}
export function complete(q,passed,mode) {
  const id=q.id, r=edit(id), wasDone=done.has(id), first=!r.earned;
  const before=stats(), old=badges(before);
  const key=day(), reviewed=passed && due(id) && mode==='revision';
  done.add(id);
  r.earned=true;
  if (first && r.seconds) r.solveTime=r.seconds;
  if (passed) r.passed=true;
  if (reviewed) {
    (r.history??=[]).push(key);
    delete r.due;
    delete r.scheduled;
    if (r.drafts?.revision) {
      r.drafts['review'+revisions(r)] = r.drafts.revision;
      delete r.drafts.revision;
    }
    schedule(id);
  } else if (r.hints || r.failed || r.attempts>1) schedule(id);
  let goal=false;
  if (first || passed) {
    const entry = data.days[key] ??= {ids:[],bonus:0};
    if (!entry.ids.includes(id)) {
      entry.ids.push(id);
      goal=checkGoal();
    }
  }
  const s=stats(), earned=badges(s).filter(b=>b.unlocked);
  data.unlocked=earned.map(b=>b.id);
  save();
  return {s,wasDone,reviewed,goal,xp:s.xp-before.xp,level:s.level>before.level,newBadges:earned.filter(b=>!old[b.id].unlocked)};
}
export function resetCompletion(id) {
  done.delete(id);
  delete edit(id).passed;
  save();
}
// Freeze today's recommendations across reloads and completions. Increasing the goal appends slots.
export function plan() {
  const date=day();
  if(data.plan?.date===date && data.plan.ids.length>=data.goal) return data.plan.ids.slice(0,data.goal);
  const ids=data.plan?.date===date ? data.plan.ids.slice() : [];
  const seed=Math.floor(Date.parse(date)/86400000);
  const preferred = ['strings','arrays'];
  const ranked = questions.slice().sort((a,b)=>((a.id*137+seed)%197)-((b.id*137+seed)%197));
  const slots=['easy','easy','medium','medium','review','easy','easy','medium','medium','review'];
  for (let i=ids.length;i<slots.length;i++) {
    const slot=(i===2 && data.goal===3 && questions.some(q=>due(q.id)))?'review':slots[i], topic=preferred[i%2];
    const score=q=>{
      const r=record(q.id);
      const priority=remaining(q) ? 100 : 0;
      return priority + (due(q.id)?(slot==='review'?200:-25):0)
        + (q.difficulty===(slot==='review'?'medium':slot)?40:0)
        + (r.attempted?12:0) + (q.category===topic?10:preferred.includes(q.category)?6:0)
        + (slot==='review' && q.difficulty==='hard'?50:0) - (todayIds().includes(q.id)?300:0);
    };
    const options=ranked.filter(q=>!ids.includes(q.id));
    if(!options.length) break;
    ids.push(options.reduce((a,b)=>score(a)>=score(b)?a:b).id);
  }
  data.plan={date,ids};
  save();
  return ids.slice(0,data.goal);
}
