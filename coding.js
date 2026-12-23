import {data,theme,done,questions,topics,init,stats,day,plan,due,todayIds,record,edit,remaining,
  save,setTheme,backup,restore,readBackup,levels,validName,checkGoal} from './coding-progress.js';
import {icon} from './coding-art.js';
import {nav,indicators,dashboard,roadmap,catalog,results,defaultFilters,filtered,revision,gallery,esc,options,milestone} from './coding-views.js';
import {initEditor,openEditor,closeEditor,currentQuestion,currentMode,applyEditorTheme,workStats,clockLabel,tick,persist} from './coding-editor.js';

const $=id=>document.getElementById(id);
const modal=$('modal');
let view='dashboard', filters={questions:defaultFilters(),bookmarks:defaultFilters()}, group='due';
let navigation=[], session, savedY=0, focusId, today=day(), toastTimeout;
const current=currentQuestion;
const f=()=>filters[view];
function toast(text) {
  $('toast').textContent=text;
  $('toast').hidden=false;
  clearTimeout(toastTimeout);
  toastTimeout=setTimeout(()=>$('toast').hidden=true,3200);
}
function header(){
  $('indicators').innerHTML=indicators(stats());
  document.body.classList.toggle('light',theme==='light');
  $('themeToggle').innerHTML=icon(theme==='dark'?'sun':'moon');
  $('themeToggle').title=theme==='dark'?'Switch to light mode':'Switch to dark mode';
  $('themeToggle').setAttribute('aria-label',$('themeToggle').title);
  applyEditorTheme();
}
function render() {
  header();
  $('nav').innerHTML=nav(view);
  const s=stats();
  $('view').innerHTML=({dashboard:()=>dashboard(s),roadmap,questions:()=>catalog(f(),view),
    bookmarks:()=>catalog(f(),view),revision:()=>revision(group),achievements:()=>gallery(s)})[view]();
}
function goto(key,restorePosition=false) {
  if(session) {endInterview();return;}
  if(current()) closeEditor();
  view=key;
  if(view==='revision'&&!restorePosition) group=questions.some(q=>record(q.id).due===day())?'due':questions.some(q=>due(q.id))?'overdue':questions.some(q=>record(q.id).due)?'future':'due';
  render();
  if(restorePosition&&focusId) {
    document.querySelector(`[data-id="${focusId}"] .title-btn`)?.focus({preventScroll:true});
  }
  window.scrollTo(0,restorePosition?savedY:0);
  if(restorePosition) requestAnimationFrame(()=>{if(!current()) window.scrollTo(0,savedY);});
}
function dialog(title,body,klass='') {
  persist();
  if(modal.open) modal.close();
  (document.fullscreenElement||document.body).append(modal);
  modal.className=klass;
  modal.innerHTML=`<button aria-label="Close" class="icon-btn dismiss" data-action="dismiss">${icon('close')}</button><h2 id="modalTitle">${title}</h2>${body}`;
  modal.showModal();
}
function settings() {
  dialog('Progress settings',`<form id="preferences">
    <label>Display name <span class="sub">(optional)</span><input type="text" id="displayName" maxlength="36" placeholder="Your name" value="${esc(data.name)}"></label>
    <label>Daily goal<select id="goal">${options({3:'3 questions',5:'5 questions',10:'10 questions'},data.goal)}</select></label>
    <button class="primary">Save settings</button>
    </form><hr><h3>Local practice data</h3>
    <p>Progress, code, notes and bookmarks stay in this browser on this device. Export a copy before changing devices or clearing browser data.</p>
    <div class="row"><button class="outline" data-action="export">Export JSON</button><button class="outline" data-action="import">Import JSON</button><input type="file" id="file" hidden accept=".json,application/json"></div><p id="importStatus" role="alert"></p>`);
  $('preferences').onsubmit=e=>{
    e.preventDefault();
    const name=$('displayName').value.trim();
    if(!validName(name)) return;
    data.name=name; data.goal=Number($('goal').value);
    if(checkGoal()) toast('Daily goal achieved! Great work today. +30 XP');
    plan();save();modal.close();
    if(current()) workStats();else render();
  };
  $('file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file) return;
    let parsed;
    try {
      if(file.size>12*1024*1024) throw Error();
      parsed=readBackup(await file.text());
    } catch {
      $('importStatus').textContent='Invalid backup. Your current data is unchanged.';
      e.target.value=''; return;
    }
    if(!confirm(`Replace your local practice data with this backup (${parsed.completed.length} completed)? Export your current data first if you need to keep it.`)) return;
    try {persist();restore(parsed);modal.close();session=null;goto('dashboard');toast('Progress imported.');}
    catch { $('importStatus').textContent='Import failed. Check available browser storage.'; }
  };
}
function download() {
  persist();
  const url=URL.createObjectURL(new Blob([backup()],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url;a.download='coding-practice-'+day()+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function nextTask(ignoreLast=false) {
  const last=questions[data.last-1];
  if(!ignoreLast && last && remaining(last)) return last;
  const planned=plan().map(id=>questions[id-1]);
  return planned.find(q=>q!==current()&&!todayIds().includes(q.id)&&(remaining(q)||due(q.id)))
    || questions.find(q=>q!==current()&&due(q.id)) || questions.find(q=>q!==current()&&remaining(q))
    || planned.find(q=>q!==current()&&!todayIds().includes(q.id)) || questions.find(q=>q!==current());
}
function listOrder() {
  if(session) return session.ids;
  if(f() && navigation.includes(current()?.id)) return navigation;
  return questions.map(q=>q.id);
}
function open(q,mode='main') {
  if(!q) return;
  if(!current()) {
    savedY=scrollY;focusId=q.id;
    navigation=f()?filtered(f(),view).map(item=>item.id):[];
  }
  if(session) {
    session.seen.add(q.id);
    mode='interview';
  }
  openEditor(q,mode);
  const order=listOrder();
  $('previous').disabled=q.id===order[0];
  $('next').disabled=q.id===order.at(-1);
  $('session').hidden=!session;
  if(session) refreshClock();
}
function startTask(q) { open(q,due(q.id)?'revision':done.has(q.id)?'practice':'main'); }
function success(q,result) {
  const {s,reviewed,xp,level,newBadges,goal}=result;
  const m=milestone();
  const next=session?session.ids[session.ids.indexOf(q.id)+1]:nextTask(true)?.id;
  const message=goal?'Daily goal achieved! Great work today.':reviewed?'Scheduled revision complete.':record(q.id).passed?
    'All displayed examples passed. Additional edge cases may exist.':'Manually completed. Your progress is saved locally.';
  dialog(`<span class="success-mark">${icon('check',34)}</span>Excellent work${data.name?', '+esc(data.name):''}!`,
    `<p>${message}</p>
    <div class="awards"><strong>+${xp} XP</strong><span>${todayIds().length} / ${data.goal} today</span><span>${done.size} / ${questions.length} overall</span><span>${s.streak}-day streak</span></div>
    ${level?`<h3>Level ${s.level} · ${levels[s.level-1]}</h3>`:''}
    ${newBadges.map(b=>`<p class="green">${icon('medal')} Unlocked · ${b.name}</p>`).join('')}
    <p>${m?`Next · ${m.name} — ${m.total-m.n} more to go`:'All badges unlocked!'}</p>
    <div class="actions">
      ${next?`<button class="primary" data-action="solve-next" data-id="${next}">${goal?'Solve One More':'Solve Next Question'} ${icon('arrow')}</button>`:''}
      <button class="outline" data-action="review-solution">Review My Solution</button>
      <button class="link" data-action="home">${session?'End Interview':'Return to Dashboard'}</button>
    </div>`,'celebrate'+(goal||level||newBadges.length?' milestone-hit':''));
}
function prior(q) {
  const drafts=record(q.id).drafts||{};
  const names={main:'Original',practice:'Practice',interview:'Interview',revision:'Revision'};
  const code=Object.entries(drafts).filter(([slot])=>slot!==currentMode()).map(([slot,languages])=>
    Object.entries(languages).map(([k,v])=>`<h3>${names[slot]||'Revision '+slot.slice(-1)} · ${k==='javascript'?'JavaScript':'TypeScript'}</h3><pre>${esc(v)}</pre>`).join('')
  ).join('');
  dialog('Previous solution',code||'<p>No earlier solution was saved for this question.</p>');
}
function interview() {
  dialog('Interview mode',`<p>Practise with a random selection. Hints stay hidden until requested. Your interview code saves separately.</p>
    <form id="interviewSetup">
      <label>Duration<select name="duration">${options({15:'15 minutes',30:'30 minutes',45:'45 minutes',60:'60 minutes'},30)}</select></label>
      <label>Difficulty<select name="difficulty">${options({all:'Any difficulty',easy:'Easy',medium:'Medium',hard:'Hard'},'all')}</select></label>
      <label>Topic<select name="topic">${options({focus:'Strings & Arrays',all:'All topics',...topics},'focus')}</select></label>
      <label>Language<select name="language">${options({typescript:'TypeScript',javascript:'JavaScript'},data.language)}</select></label>
      <label><input type="checkbox" name="countdown" checked> Show countdown</label>
      <p id="sessionError" role="alert"></p><button class="primary">Start Interview ${icon('arrow')}</button>
    </form>`);
  $('interviewSetup').onsubmit=e=>{
    e.preventDefault();
    const values=new FormData(e.target);
    const t=values.get('topic'),d=values.get('difficulty');
    const ids=questions.filter(q=>(d==='all'||q.difficulty===d) && (t==='all'||(t==='focus'?['strings','arrays'].includes(q.category):q.topics.includes(t)))).map(q=>q.id);
    if(!ids.length){$('sessionError').textContent='No questions match these criteria. Choose a different difficulty or topic.';return;}
    for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
    data.language=values.get('language');
    const start=Date.now();
    session={start,end:start+Number(values.get('duration'))*60000,ids,visible:values.has('countdown'),seen:new Set(),passed:new Set(),checks:0,hints:new Set()};
    modal.close();
    $('session').innerHTML='<b>Interview mode</b><span id="remaining"></span><button class="link" data-action="finish">End Interview</button>';
    open(questions[ids[0]-1]);
  };
}
function refreshClock() {
  if(!session) return;
  const left=Math.ceil((session.end-Date.now())/1000);
  if(left<=0) endInterview();
  else $('remaining').textContent=session.visible?clockLabel(left):'Countdown hidden';
}
function endInterview() {
  if(!session) return;
  const s=session;session=null;
  const duration=clockLabel(Math.floor((Math.min(Date.now(),s.end)-s.start)/1000));
  if(modal.open) modal.close();
  goto('dashboard');
  dialog('Interview summary',`<p>${duration} elapsed · ${s.seen.size} opened · ${s.checks} checks · ${s.passed.size} passed examples · ${s.hints.size} used hints.</p>
    <p>Your interview drafts remain separate from practice solutions.</p>
    ${[...s.seen].map(id=>`<button class="link" data-action="interview-draft" data-id="${id}">${s.passed.has(id)?'✓ ':''}${esc(questions[id-1].title)}</button>`).join('')}
    <div class="actions"><button class="primary" data-action="dismiss">Return to Dashboard</button></div>`);
}
function updateList() { $('results').innerHTML=results(f(),view); }
function calendar() {
  if(day()===today) return;
  today=day();plan();
  if(current()) workStats(); else render();
}
function bind() {
  initEditor({toast,success,prior,header,onCheck:(id,ok)=>{if(session){session.checks++;if(ok)session.passed.add(id);}},onHint:id=>session?.hints.add(id)});
  $('themeToggle').onclick=()=>{setTheme(theme==='light'?'dark':'light');header();};
  $('view').addEventListener('input',e=>{
    if(e.target.id==='search'){f().search=e.target.value;f().page=1;updateList();}
  });
  $('view').addEventListener('change',e=>{
    const el=e.target;
    if(!el.dataset.filter) return;
    f()[el.dataset.filter]=el.type==='checkbox'?el.checked:el.value;
    f().page=1;updateList();
  });
  const tip=el=>{if(el?.dataset.tip)$('tip').textContent=el.dataset.tip;};
  $('view').addEventListener('mouseover',e=>tip(e.target));
  $('view').addEventListener('focusin',e=>tip(e.target));
  $('view').addEventListener('keydown',e=>{
    if(!e.target.dataset.tip) return;
    const cells=[...document.querySelectorAll('.cell')];
    const next=cells[cells.indexOf(e.target)+({ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7})[e.key]];
    if(next) {e.preventDefault();e.target.tabIndex=-1;next.tabIndex=0;next.focus();}
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b) return;
    const d=b.dataset;
    const q=questions[Number(d.id)-1]||current();
    if(d.tip) tip(b);
    if(d.view) return goto(d.view);
    if(d.topic||d.difficulty) {
      filters.questions={...defaultFilters(),topic:d.topic||'all',difficulty:d.difficulty||'all'};
      return goto('questions');
    }
    if(d.group) {group=d.group;render();return;}
    if(d.page) {
      f().page=Number(d.page);updateList();
      $('problemCount').scrollIntoView({block:'start'});
      document.querySelector('.title-btn')?.focus({preventScroll:true});return;
    }
    switch(d.action) {
      case 'activity': if(session) return;goto('dashboard');$('activity').focus();$('activity').scrollIntoView();break;
      case 'settings':settings();break;
      case 'export':download();break;
      case 'import':$('file').click();break;
      case 'dismiss':modal.close();break;
      case 'interview':interview();break;
      case 'finish':endInterview();break;
      case 'interview-draft':modal.close();open(q,'interview');break;
      case 'continue':startTask(nextTask());break;
      case 'open':open(q);break;
      case 'original':open(q);break;
      case 'practice':open(q,'practice');break;
      case 'revise':open(q,'revision');break;
      case 'solve-next':modal.close();startTask(q);break;
      case 'review-solution':modal.close();document.querySelector('button[data-panel="code"]').click();break;
      case 'home':modal.close();goto('dashboard');break;
      case 'back':goto(view,true);break;
      case 'previous':case 'next':{
        const ids=listOrder(),index=ids.indexOf(q.id)+(d.action==='next'?1:-1);
        open(questions[ids[index]-1]); break;
      }
      case 'reset-filters':filters[view]=defaultFilters();render();break;
      case 'bookmark':
        edit(q.id).bookmark=!record(q.id).bookmark;
        save();
        if(current()) workStats();
        else {
          render();
          document.querySelector(`.mark[data-id="${q.id}"]`)?.focus({preventScroll:true});
        }
        break;
    }
  });
  setInterval(()=>{tick();refreshClock();calendar();},1000);
  window.addEventListener('focus',calendar);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) {calendar();refreshClock();}});
}
async function start() {
  document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
  const response=await fetch('dsa-data.json');
  if(!response.ok) throw Error('Question data unavailable');
  init(await response.json());
  bind();render();
}
start().catch(error=>{
  $('view').textContent='Questions unavailable. Open the page through the portfolio preview server and check dsa-data.json.';
  console.error(error);
});
