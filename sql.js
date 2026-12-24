
import {icon} from './coding-art.js';
import {data,init,save,deferSave,restore,parse,day,items,questions,lessons,projects,rec,edit,
  done,due,stats,today,next,complete,reset,schedule,checked,unlock} from './sql-progress.js';
import {$,esc,nav,navItems,indicators,dashboard,roadmap,catalog,gallery,revision,defaultFilters,
  results,filtered,options,go,milestone,pct,score} from './sql-views.js';
import {reader,prepareExamples,lessonAction,related,saveExample} from './sql-reader.js';
import {workspace,toolAction,refreshStatus,tick,clock} from './sql-workspace.js';

let view='dashboard', current, review=false, origin, scroll=0, group='due', date=day(), message;
const filters={questions:defaultFilters(),bookmarks:defaultFilters()};
const isLesson=()=>lessons.includes(current);
const modal=$('modal');
function toast(text) {
  clearTimeout(message);
  const el=$('toast');
  el.textContent=text;el.hidden=false;
  message=setTimeout(()=>el.hidden=true,2900);
}
async function copy(text) {
  try {await navigator.clipboard.writeText(text);toast('Copied to clipboard');}
  catch {toast('Copy unavailable. Select the text and copy it manually.');}
}
function dialog(title,body,style='') {
  modal.className=style;
  modal.innerHTML=`<button class="dismiss icon-btn" data-action="dismiss" aria-label="Close">${icon('close')}</button>
    <h2 id="modalTitle">${title}</h2>${body}`;
  if(!modal.open) modal.showModal();
}
function confirmChange(title,detail,action) {
  dialog(title,`<p>${esc(detail)}</p><div class="row">
    <button class="outline" data-action="dismiss">Cancel</button>
    <button class="primary" id="confirmChange">${esc(action)}</button></div>`);
  return new Promise(resolve=>{
    modal.addEventListener('close',()=>resolve(false),{once:true});
    $('confirmChange').onclick=()=>{resolve(true);modal.close();};
  });
}
function header() {
  document.body.classList.toggle('light',data.theme==='light');
  $('themeToggle').innerHTML=icon(data.theme==='light'?'moon':'sun');
  $('themeToggle').title=data.theme==='light'?'Switch to dark mode':'Switch to light mode';
  $('indicators').innerHTML=indicators(stats());
  document.querySelector('.topbar [data-action=settings]').innerHTML=icon('settings');
  document.querySelectorAll('.topbar button:not(#themeToggle)').forEach(b=>b.disabled=!!data.session);
}
function render() {
  header();
  $('nav').innerHTML=nav(view);
  const views={dashboard:()=>dashboard(stats()),roadmap,achievements:()=>gallery(stats()),revision:()=>revision(group)};
  $('view').innerHTML=filters[view]?catalog(filters[view],view):views[view]();
}
function leave() {
  modal.close();
  if(document.fullscreenElement) document.exitFullscreen();
  document.body.classList.remove('working','reading','focus-mode');
  $('workspace').hidden=true;
  $('workspace').replaceChildren();
  $('catalog').hidden=false;
  current=null;
  origin=null;
}
function goto(key,restoreScroll=false) {
  if(data.session) return;
  leave();
  view=key;
  if(!restoreScroll) scroll=0;
  render();
  history.replaceState(null,'','#'+view);
  window.scrollTo(0,scroll);
  save();
}
function order() {
  if(data.session) return data.session.keys.map(k=>items.get(k));
  if(isLesson()) return lessons;
  if(current.parent) return items.get(current.parent).list;
  return origin?.includes(current)?origin:questions;
}
function open(item,retrying=false) {
  if(!item || data.session&&!data.session.keys.includes(item.key)) return;
  modal.close();
  if(!current) {
    scroll=window.scrollY;
    origin=filters[view]?filtered(filters[view],view):null;
  }
  const fromLesson=isLesson();
  current=item;
  review=retrying;
  if(data.session) data.session.index=data.session.keys.indexOf(item.key);
  else {
    edit(item).opened=true;
    edit(item).visited=Date.now();
    if(isLesson()) data.lastLesson=item.key;
    else if(!item.parent) data.lastQuestion=item.key;
  }
  save();
  header();
  $('catalog').hidden=true;
  $('workspace').hidden=false;
  document.body.classList.add('working');
  document.body.classList.toggle('reading',isLesson());
  if(!data.session) history.replaceState(null,'','#'+(review?'retry-':'')+item.key);
  if(isLesson()) {
    $('workspace').innerHTML=reader(item);
    prepareExamples(item);
  } else {
    if(fromLesson) origin=null;
    workspace(item,review,{header,toast,copy,dialog,confirmChange,list:order,open,success,finish,complete:toggleComplete});
  }
  window.scrollTo(0,0);
}
function step(delta) {
  const list=order();
  open(list[list.indexOf(current)+delta],review);
}
function practice() {
  const q=next('question');
  open(q,done(q)||due(q));
}
function toggleComplete() {
  if(data.session) return;
  if(done(current)) {
    reset(current);
    open(current,review);
    toast('Completion reset. Notes, queries and earned XP are safe.');
  } else {
    const result=complete(current);
    if(isLesson()) open(current);
    else refreshStatus();
    success(result);
  }
}
function success(result) {
  const s=stats(),list=order(),following=list[list.indexOf(current)+1],m=milestone();
  header();
  const manual=rec(current).done==='Manually Completed';
  const title=result.project?'Capstone complete!':manual?'Manually completed':`Excellent work${data.name?', '+esc(data.name):''}!`;
  const challenge=isLesson()?related(current):[];
  dialog(title,`<span class="success-mark">${icon('check',36)}</span>
    <strong>${isLesson()?'Lesson complete':esc(rec(current).done)}</strong>
    <div class="awards"><b>+${result.xp} XP</b><b>${today().length} / ${data.goal} today</b>
    <b>${pct(s.n,s.t)}% overall</b><b>${s.streak} day streak</b></div>
    ${result.bonus?'<h3>Daily goal achieved! +30 bonus XP</h3>':''}
    ${result.fresh.map(name=>`<p class="green">${icon('medal')} Unlocked · ${esc(name)}</p>`).join('')}
    <p>${m?'Next milestone · '+m.name+' ('+m.n+'/'+m.total+')':'All achievements unlocked'}</p>
    <div class="actions">
    ${isLesson()?go(challenge.find(q=>!done(q))||challenge[0],'Practise This Concept','primary'):''}
    ${following?go(following,isLesson()?'Next Lesson':current.parent?'Next Task':'Solve Next Question',isLesson()?'outline':'primary'):''}
    ${!isLesson()?'<button class="outline" data-action="dismiss">Review My Query</button>':''}
    ${result.bonus?'<button class="outline" data-action="practice">One More Query</button>':''}
    <button class="link" data-view="dashboard">Return to Dashboard</button></div>`,
    'celebrate'+(result.fresh.length||result.bonus?' milestone-hit':''));
}

function settings() {
  dialog('SQL settings',`<form id="preferences">
      <label>Display name<input type="text" maxlength="36" name="display" value="${esc(data.name)}" placeholder="Your name"></label>
      <label>Daily goal<select name="goal">${options({3:'3 activities',5:'5 activities',10:'10 activities'},data.goal)}</select></label>
      <button class="primary">Save settings</button></form>
      <hr><h3>SQL progress</h3><p>Keep a copy of your progress, saved queries and notes. Import replaces SQL progress on this device.</p>
      <div class="row"><button class="outline" data-action="export">Export JSON</button><button class="outline" data-action="import">Import JSON</button></div>
      <input hidden id="file" type="file" accept=".json,application/json"><p id="fileError" role="alert"></p>`);
  $('preferences').onsubmit=e=>{
    e.preventDefault();
    const form=new FormData(e.target);
    data.name=form.get('display').trim();
    const goal=Number(form.get('goal'));
    if(goal!==data.goal) {
      data.goal=goal;
      data.plan=null;
      if(today().length>=goal) data.days[day()].bonus=true;
    }
    save();modal.close();
    if(current) header();else render();
  };
  $('file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file) return;
    try {
      const text=await file.text();
      parse(text);
      if(!e.target.isConnected || !modal.open) return;
      if(!await confirmChange('Import SQL progress?',
        'Replace SQL progress, notes and drafts with this backup? Export your current SQL progress first if you need a copy.','Import Backup')) return;
      restore(text);
      modal.close();
      if(data.session) open(items.get(data.session.keys[data.session.index]));
      else goto('dashboard');
      toast('SQL progress restored.');
    } catch {
      if(!$('fileError') || !modal.open) settings();
      $('file').value='';
      $('fileError').textContent='Could not import this file. Check the SQL backup format and browser storage.';
    }
  };
}
function download() {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  link.download='sql-progress-'+day()+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

const categories={'Mixed Interview':()=>true,'SQL Fundamentals':q=>q.level===1,'JOINs':q=>q.level===3,
  'Aggregations':q=>q.level===2,'Subqueries':q=>[29,31,32,33,34].includes(q.id),
  'Advanced SQL':q=>q.level===4,'QA Database Validation':q=>q.level===5};
function interview() {
  dialog('Mock <em>Interview</em>',`<p>Choose a timed SQL round. Each submitted query is checked against the original database. Hints and answers return after the round.</p>
    <form id="setup">
      <label>Focus<select id="category">${options(Object.fromEntries(Object.keys(categories).map(n=>[n,n])))}</select></label>
      <label>Difficulty<select id="level">${options({all:'All difficulties',easy:'Easy',medium:'Medium',hard:'Hard'})}</select></label>
      <div class="between"><label>Duration<select id="minutes">${options({15:'15 minutes',30:'30 minutes',45:'45 minutes',60:'60 minutes'},30)}</select></label>
        <label>Questions<select id="amount"></select></label></div>
      <p class="sub" id="available"></p><button class="primary" id="begin">Start Interview ${icon('arrow')}</button></form>
      ${data.interviews.length?'<hr><h3>Interview history</h3>':''}
      ${data.interviews.map((s,i)=>`<button class="link" data-report="${i}">${new Date(s.start).toLocaleString()} · ${s.keys.length} questions · ${score(s)}%</button>`).join('')}`);
  let pool;
  const update=()=>{
    const n=Number($('amount').value)||5;
    pool=questions.filter(q=>categories[$('category').value](q)&&($('level').value==='all'||q.difficulty===$('level').value));
    $('amount').innerHTML=options(Object.fromEntries(pool.map((_,i)=>[i+1,i+1])),Math.min(pool.length,n));
    $('begin').disabled=!pool.length;
    $('available').textContent=pool.length?pool.length+' matching questions':'Try a different difficulty for this focus.';
  };
  $('category').onchange=$('level').onchange=update;
  update();
  $('setup').onsubmit=e=>{
    e.preventDefault();
    for(let i=pool.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    const keys=pool.slice(0,Number($('amount').value)).map(q=>q.key);
    const start=Date.now();
    data.session={keys,start,end:start+Number($('minutes').value)*60000,index:0,answers:{},drafts:{}};
    open(items.get(keys[0]));
  };
}
function finish(ask=false) {
  const s=data.session;
  if(!s) return;
  if(ask) {
    dialog('Finish interview?',`<p>${Object.keys(s.answers).length} of ${s.keys.length} answers submitted. Only submitted queries are scored. Your remaining drafts will be saved in the review.</p>
      <div class="row"><button class="outline" data-action="dismiss">Keep working</button>
      <button class="primary" data-action="finish">Finish Interview</button></div>`);
    return;
  }
  s.finished=Math.min(s.end,Date.now());
  data.session=null;
  data.interviews.unshift(s);
  for(const key of s.keys) {
    const item=items.get(key);
    if(key in s.answers) {
      edit(item).opened=true;
      checked(item,s.answers[key],s.drafts[key]);
    } else schedule(item,'Skipped in interview');
  }
  unlock();
  goto('dashboard');
  report(s);
}
function report(s) {
  const list=s.keys.map(k=>items.get(k)), correct=list.filter(x=>s.answers[x.key]).length;
  const attempted=Object.keys(s.answers).length;
  const focus=[...new Set(list.map(q=>q.topic))];
  dialog('Interview <em>review</em>',`<div class="awards"><b>${correct} / ${list.length} correct</b><b>${score(s)}% accuracy</b>
      <b>${attempted-correct} incorrect</b><b>${list.length-attempted} unattempted</b></div>
      <p>Time spent · ${clock(Math.floor((s.finished-s.start)/1000))}. Accuracy includes unattempted questions.</p>
      ${focus.map(name=>{
        const qs=list.filter(q=>q.topic===name);
        return `<p>${esc(name)} · ${qs.filter(q=>s.answers[q.key]).length} / ${qs.length} correct</p>`;
      }).join('')}<h3>Answers &amp; revision</h3>
      ${list.map(q=>`<details><summary>${s.answers[q.key]?'Correct':q.key in s.answers?'Incorrect':'Unattempted'} · ${esc(q.title)}</summary>
        <p>Your ${q.key in s.answers?'submission':'draft'}</p><pre>${esc(s.drafts[q.key]||'No query')}</pre>
        <p>Reference SQL</p><pre>${esc(q.solution)}</pre><p>${esc(q.explanation)}</p>
        ${s.answers[q.key]?'':`<button class="link" data-action="revise" data-id="${q.key}">Recommended revision · Retry</button>`}</details>`).join('')}
      <button class="link" data-view="revision">Review schedule ${icon('arrow')}</button>`,'wide');
}


function updateList() { $('results').innerHTML=results(filters[view],view); }
function route() {
  if(data.session) {open(items.get(data.session.keys[data.session.index]));return;}
  const key=location.hash.slice(1),id=key.replace(/^retry-/,'');
  if(items.has(id)&&!projects.includes(items.get(id))) {
    if(!current) view=key!==id?'revision':id.startsWith('q')?'questions':'roadmap';
    open(items.get(id),key!==id);
  } else goto(Object.hasOwn(navItems,key)?key:'dashboard');
}
async function click(e) {
  const b=e.target.closest('button');
  if(!b || b.disabled) return;
  const d=b.dataset;
  if(d.tip) {$('tip').textContent=d.tip;return;}
  if(d.fold) {
    const frame=document.querySelector('.frame');
    const other=d.fold==='left'?'right':'left';
    if(isLesson() && matchMedia('(max-width:800px)').matches) frame.classList.remove('show-'+other);
    frame.classList.toggle('fold-'+d.fold);
    frame.classList.toggle('show-'+d.fold);
    b.setAttribute('aria-pressed',getComputedStyle(frame.querySelector(d.fold==='left'?'.rail':'.rail:last-child')).display!=='none');
    return;
  }
  if(d.lesson) return lessonAction(current,b,{header,toast,copy});
  if(d.tool||d.screen||d.result||d.table!=null||d.copy!=null) return toolAction(b);
  if(d.view) {goto(d.view);return;}
  if(d.difficulty) {filters.questions={...defaultFilters(),difficulty:d.difficulty};goto('questions');return;}
  if(d.page) {filters[view].page=Number(d.page);updateList();$('problemCount').scrollIntoView();return;}
  if(d.group) {group=d.group;render();return;}
  if(d.report) {report(data.interviews[Number(d.report)]);return;}
  const item=items.get(d.id);
  switch(d.action) {
    case 'open':case 'revise':open(item,d.action==='revise');break;
    case 'back':goto(view,true);break;
    case 'previous':step(-1);break;
    case 'next':step(1);break;
    case 'complete':toggleComplete();break;
    case 'practice':practice();break;
    case 'settings':settings();break;
    case 'theme':data.theme=data.theme==='dark'?'light':'dark';header();save();break;
    case 'dismiss':modal.close();break;
    case 'export':download();break;
    case 'import':$('file').click();break;
    case 'bookmark':
      edit(item).bookmark=!rec(item).bookmark;save();
      if(current) b.setAttribute('aria-pressed',!!rec(item).bookmark);
      else if(filters[view]) updateList();else render();
      break;
    case 'reset-filters':filters[view]=defaultFilters();render();break;
    case 'activity':goto('dashboard');$('activity').focus();$('activity').scrollIntoView();break;
    case 'interview':interview();break;
    case 'finish':finish();break;
  }
}
function input(e) {
  const el=e.target;
  if(el.id==='personalNotes') {edit(current).notes=el.value;deferSave();return;}
  if(el.matches('.snippet,.predict')) {saveExample(current,el);deferSave();return;}
  if(el.dataset.filter||el.id==='search') {
    const f=filters[view];
    f[el.dataset.filter||'search']=el.type==='checkbox'?el.checked:el.value;
    f.page=1;updateList();
  }
}
function calendar(advance=true) {
  if(current && !isLesson()) tick(advance);
  if(date!==day()) {
    date=day();
    if(!current) render();else header();
  }
}
async function start() {
  const load=async path=>{
    const res=await fetch(path);
    if(!res.ok) throw Error('Could not load '+path);
    return res.json();
  };
  init(...await Promise.all(['sql-data.json','sql-module-six.json'].map(load)));
  document.querySelector('.back:not(.dsa)').insertAdjacentHTML('afterbegin',icon('back'));
  document.querySelector('.back:not(.dsa)').setAttribute('aria-label','Back to Portfolio');
  document.addEventListener('click',e=>click(e).catch(err=>toast(err.message)));
  document.addEventListener('input',input);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape') document.body.classList.remove('focus-mode');
    if(!e.target.dataset.tip) return;
    const delta={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!delta) return;
    e.preventDefault();
    const cells=[...document.querySelectorAll('.cell')],target=cells[cells.indexOf(e.target)+delta];
    if(target) {target.focus();$('tip').textContent=target.dataset.tip;}
  });
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>document.hidden?save():calendar(false));
  window.addEventListener('hashchange',route);
  route();
  setInterval(calendar,1000);
}
start().catch(err=>{$('view').textContent='Unable to open the SQL lab. '+err.message;});
