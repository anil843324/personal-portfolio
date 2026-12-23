import {data,theme,questions,topics,done,record,edit,save,deferSave,flush,complete,resetCompletion,
  schedule,stats,todayIds,pad,day,due} from './coding-progress.js';
import {esc,bookmark,state,tag,xpLabel,dateLabel} from './coding-views.js';
import {icon} from './coding-art.js';
import {runCode} from './coding-runner.js';

const $=id=>document.getElementById(id);
let editor,loading,current,callbacks,mode,shownHints,changed,saveTimer,running=false,version=0;
let seconds=0,ticking=false,active=0,previousTick=0;
export const clockLabel=n=>`${pad(Math.floor(n/60))}:${pad(n%60)}`;
export const currentQuestion=()=>current;
export const currentMode=()=>mode;
const starter=()=>`function solve(input${data.language==='typescript'?': string':''}) {\n  // Write your solution here.\n}`;
const value=()=>editor?editor.getValue():$('plain').value;
const draft=()=>record(current.id).drafts?.[mode]?.[data.language] ?? starter();
const status=(text,state='')=>{ $('runStatus').textContent=text; $('runStatus').className=state; };
let replacing=false;
function showDraft() {
  replacing=true;
  if(editor) {
    if(editor.getModel().getLanguageId()!==data.language) monaco.editor.setModelLanguage(editor.getModel(),data.language);
    editor.setValue(draft());
    editor.setScrollTop(0);
  } else $('plain').value=draft();
  replacing=false;
  $('language').value=data.language;
  $('fileName').textContent=data.language==='typescript'?'solution.ts':'solution.js';
  $('saved').textContent=draft()===starter()?'':'Saved';
  $('draftInfo').hidden=mode==='main';
  if(mode!=='main') $('draftInfo').innerHTML=`<b>${({practice:'Practice Again',revision:'Revision',interview:'Interview'})[mode]} draft</b>
    <button data-action="prior" class="link">View previous solution</button>${mode==='interview'?'':'<button data-action="original" class="link">Original draft</button>'}`;
  changed=draft()!==starter();
  clearOutput();
}
function autosave() {
  if(!current||replacing) return;
  const drafts=edit(current.id).drafts??={};
  (drafts[mode]??={})[data.language]=value();
  changed=true;
  version++;
  $('saved').textContent='Saving…';
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{ saveTimer=null; $('saved').textContent=save()?'Saved':'Unsaved'; },350);
}
export function persist() {
  if(saveTimer) {
    clearTimeout(saveTimer);
    saveTimer=null;
    $('saved').textContent=save()?'Saved':'Unsaved';
  }
  flush();
}
export function applyEditorTheme() {
  if(editor) monaco.editor.setTheme(theme==='dark'?'study-dark':'vs');
}
const loadScript=src=>new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=src;
  script.crossOrigin='anonymous';
  script.onload=resolve;
  script.onerror=reject;
  document.head.append(script);
});
async function loadEditor() {
  if(loading||editor) return;
  loading=true;
  $('formatButton').disabled=true;
  $('runStatus').textContent='Loading editor…';
  try {
    // Keep the compiler ahead of the AMD loader so TypeScript remains on window.ts.
    const base='https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.0/min/';
    if(!window.ts) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/typescript/5.6.3/typescript.min.js');
    if(!window.require) await loadScript(base+'vs/loader.min.js');
    window.require.config({paths:{vs:base+'vs'}});
    window.MonacoEnvironment={getWorkerUrl:()=>URL.createObjectURL(new Blob([
      `self.MonacoEnvironment={baseUrl:'${base}'};importScripts('${base}vs/base/worker/workerMain.js');`
    ],{type:'text/javascript'}))};
    await new Promise((resolve,reject)=>window.require(['vs/editor/editor.main'],resolve,reject));
    const language=monaco.languages.typescript;
    language.typescriptDefaults.setCompilerOptions({target:language.ScriptTarget.ES2020,strict:true,allowNonTsExtensions:true});
    language.typescriptDefaults.setEagerModelSync(true);
    language.javascriptDefaults.setEagerModelSync(true);
    monaco.editor.defineTheme('study-dark',{base:'vs-dark',inherit:true,rules:[
      {token:'comment',foreground:'A0B7A7'},{token:'keyword',foreground:'A8C4DD'},{token:'string',foreground:'D9BE9D'}
    ],colors:{'editor.background':'#1B2520','editor.foreground':'#E0E3E2','editorLineNumber.foreground':'#90A59B','editor.lineHighlightBackground':'#26372D'}});
    const focus=document.activeElement===$('plain');
    $('editor').hidden=false;
    editor=monaco.editor.create($('editor'),{
      value:$('plain').value,language:data.language,theme:theme==='dark'?'study-dark':'vs',
      fontFamily:"'JetBrains Mono', Consolas, monospace",fontSize:14,lineHeight:24,
      quickSuggestions:true,suggestOnTriggerCharacters:true,wordBasedSuggestions:'currentDocument',
      minimap:{enabled:false},automaticLayout:true,tabSize:2,padding:{top:14,bottom:14},
      scrollBeyondLastLine:false,wordWrap:'on',lineNumbersMinChars:3,folding:false,ariaLabel:'Solution code'
    });
    $('plain').hidden=true;
    editor.onDidChangeModelContent(autosave);
    if(focus) editor.focus();
    $('formatButton').disabled=false;
    if($('runStatus').textContent==='Loading editor…') status('Ready');
    document.fonts.load('400 14px "JetBrains Mono"').then(()=>monaco.editor.remeasureFonts()).catch(()=>{});
  } catch {
    $('editor').hidden=true; $('plain').hidden=false;
    status('Basic editor active. Reconnect for Monaco and TypeScript.','orange');
  } finally { loading=false; }
}
// Only suppress the known cancellation of Monaco 0.52's WebKit clipboard preparation.
window.addEventListener('unhandledrejection',event=>{
  const reason=event.reason;
  if(reason?.name==='Canceled' && reason.stack?.includes('@https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.0/min/vs/editor/editor.main.js:633:12368')) event.preventDefault();
});
const hintById={
  1:['Separate the sentence at the single spaces.','Change only the first character. Keep the rest of each word in its original case.'],
  5:['Think about pairs of units. Can a whole number of pairs account for the input?','Check the remainder after division by 2. Match the exact capitalization in the examples.'],
  6:['A number below two cannot be prime.','Divisors come in pairs. You only need to examine factors up to the square root.'],
  8:['What would the first and last characters look like in a palindrome?','Move inward from both ends and stop when you find a mismatch.'],
  66:['What value is missing if you pick one of the elements?','Store earlier values and their indices. Check for the complement before inserting.'],
  79:['The input is already sorted.','Use the midpoint comparison to discard half the remaining range.']
};
function patternHint(q) {
  const title=q.title.toLowerCase();
  const ideas=[
    [/anagram/,'The order can change. Which information about each character must stay the same?'],
    [/palindrom/,'Compare items the same distance from opposite ends. Check the rules for signs, spacing and case.'],
    [/frequenc|most frequent|duplicate|non-repeated|repeating|first unique/,'Decide what makes two entries equal. Can you remember what you have seen without scanning the entire input again?'],
    [/binary search|rotated sorted|first and last position/,'Track the left and right limits. Which comparison lets you discard part of the search space?'],
    [/balanced|parenthes|brackets/,'For a closing symbol, which unmatched opening symbol matters first?'],
    [/queue|stack/,'Trace two insertions and a removal. Check whether the earliest or most recent item should come out.'],
    [/matrix/,'Label each cell by its row and column. Try a small rectangle before a square.'],
    [/merge overlapping|overlapping bookings/,'Try ordering by start time. What happens when one end matches the next start?'],
    [/fibonacci/,'After the initial values, how many earlier terms do you need to remember?'],
    [/sum of digits|number of digits|largest digit/,'Separate the sign from the digits before processing them.'],
    [/recursive|recursion/,'Which smallest input can be handled directly? Make each call move closer to it.'],
    [/word/,'Identify the word boundaries first. Check whether order, punctuation or case should change.'],
    [/sort/,'Write down the order of a few sample elements, including ties. Which comparison produces that order?'],
    [/sum|subarray/,'What running information could you carry forward instead of recalculating a sum?']
  ];
  return ideas.find(([match])=>match.test(title))?.[1];
}
function hints(q) {
  const suggested=q.constraints.find(c=>c.startsWith('Suggested pattern:'));
  return hintById[q.id] || [
    patternHint(q) || suggested || (q.input.startsWith('Function arguments')?'Parse the input as a JSON argument list.':'Read the input format carefully. solve receives one string, including any line breaks.'),
    `Trace the first example by hand. What needs to change between ${q.examples[0].input} and ${q.examples[0].output}?`,
    q.examples.length>1?'Test the second example separately. Compare spaces, punctuation and capitalization.':'Try the smallest valid input and check the edge cases in the description.'
  ];
}
const complexity={1:'O(n) with a single traversal',5:'O(1) arithmetic after parsing',6:'O(√n) with trial division',8:'O(n) with two pointers',66:'O(n) expected with a map',79:'O(log n) search after parsing',146:'O(log n) search after parsing'};
function select(attr,key) {
  document.querySelectorAll('button[data-'+attr+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===key)));
}
function showDetail(key) {
  select('detail',key);
  const q=current,r=record(q.id),target=$('detail');
  target.scrollTop=0;
  if(key==='description') {
    const constraints=q.constraints.filter(c=>!c.startsWith('Suggested pattern:') || mode!=='interview');
    target.innerHTML=`<h1 id="problemTitle">${esc(q.title)}</h1><p>${esc(q.description)}</p>
      <h2>Input format</h2><p>${esc(q.input)}</p>
      <h2>Output format</h2><p>${esc(q.output)}</p>
      <h2>Constraints</h2><ul>${constraints.map(c=>`<li>${esc(c)}</li>`).join('')||'<li>No additional constraints specified.</li>'}</ul>
      ${complexity[q.id]&&mode!=='interview'?`<h2>Expected time complexity</h2><p>${complexity[q.id]}</p>`:''}
      <button class="link" data-detail="examples">View examples ${icon('arrow',16)}</button>`;
  } else if(key==='examples') {
    target.innerHTML=`<h1>Examples</h1><p>solve(input) receives the example input as a string. Return the result or print it. Use JSON.parse(input) for a JSON argument list.</p>`+
      q.examples.map((ex,i)=>`<div class="example"><div class="between"><b>Example ${i+1}</b><button class="link" data-copy="${i}">Copy input</button></div>
        Input<pre>${esc(ex.input)}</pre>Expected output<pre>${esc(ex.output)}</pre>${esc(ex.explanation||'')}</div>`).join('');
  } else if(key==='hints') {
    const clues=hints(q);
    target.innerHTML=`<h1>Hints</h1><p>${mode==='interview'?'Revealing a hint will be noted in your session summary.':'Reveal a hint when you need one. You can review this problem again tomorrow.'}</p>`+
      clues.slice(0,shownHints).map((h,i)=>`<p class="example"><b>${i+1}.</b> ${esc(h)}</p>`).join('')+
      (shownHints<clues.length?`<button class="outline" data-action="hint">Reveal hint ${shownHints+1}</button>`:'');
  } else {
    target.innerHTML=`<h1>My Notes</h1><label for="notes">Approach, edge cases and reminders</label>
      <textarea id="notes" placeholder="Write a note for your next attempt…"></textarea><p class="sub">Saved automatically in this browser.</p>`;
    $('notes').value=r.note||'';
    $('notes').oninput=e=>{edit(q.id).note=e.target.value;deferSave();};
  }
}
export function workStats() {
  if(!current) return;
  const q=current,r=record(q.id),checked=done.has(q.id);
  $('questionInfo').innerHTML=`<b>#${q.id} / ${questions.length}</b> ${tag(q)} <span>${topics[q.category]}</span> ${xpLabel(q)} <span>Today ${todayIds().length}/${data.goal}</span>`;
  $('workBookmark').innerHTML=icon('bookmark');
  $('workBookmark').setAttribute('aria-pressed',String(!!r.bookmark));
  $('progressText').textContent=`${done.size} of ${questions.length} questions completed`;
  $('questionFoot').innerHTML=`<div class="between sub"><strong class="${checked?'green':'blue'}">${checked?'✓ ':''}${state(q)}</strong>
    ${r.due?`<span class="orange">Needs Revision · ${dateLabel(r.due)}</span>`:''}</div>
    <div class="row"><button class="outline" id="markComplete" data-action="complete">${icon(checked?'reset':'check',16)} ${checked?'Reset Completion':'Mark Complete'}</button>
    ${!r.due && (r.history?.length||0)<4?'<button class="link" data-action="schedule">Add to Revision</button>':''}
    ${mode==='main' && Object.keys(r.drafts||{}).some(k=>k!=='main')?'<button class="link" data-action="prior">Other drafts</button>':''}
    ${checked && mode==='main'?'<button class="link" data-action="practice">Practice Again</button>':''}
    ${due(q.id)&&mode!=='revision'&&mode!=='interview'?'<button class="link" data-action="revise">Start Revision</button>':''}</div>`;
  $('markComplete').disabled=running;
  callbacks.header();
}
export function panel(key) {
  select('panel',key);
  $('workspace').dataset.panel=key;
  requestAnimationFrame(()=>editor?.layout());
}
function resultTab(key) {
  select('result',key);
  for(const id of ['output','cases','details']) $(id).hidden=key!==id;
  $('console').scrollTop=0;
}
function clearOutput() {
  status('Ready');
  $('output').textContent='Run Code executes your script. Check Examples calls solve(input).';
  $('cases').textContent='Check or submit your solution to test the visible examples.';
  $('details').textContent='Execution details will appear here.';
  resultTab('output');
}
function updateTimer() {
  $('timer').innerHTML=icon('time',16)+(seconds||ticking?clockLabel(seconds):'');
  $('timer').setAttribute('aria-pressed',String(ticking));
}
export function tick() {
  const time=Date.now();
  if(current && !document.hidden && previousTick && time-previousTick<2000) {
    if(ticking){seconds++;updateTimer();}
    if(changed && time-active<60000 && !record(current.id).earned && !$('modal').open) {
      const r=edit(current.id);
      r.seconds=(r.seconds||0)+1;
      if (r.seconds%15===0) deferSave();
    }
  }
  previousTick=time;
}
export function openEditor(q,slot='main') {
  persist();
  version++;
  current=q;
  mode=slot;
  running=false;
  seconds=shownHints=0; ticking=false; active=Date.now(); previousTick=0;
  $('timer').hidden=slot==='interview';
  updateTimer();
  edit(q.id).attempted=true;
  data.last=q.id;
  save();
  $('catalog').hidden=true;
  $('workspace').hidden=false;
  document.body.classList.add('working');
  document.title=`${q.title} | Coding Practice`;
  showDraft();showDetail('description');panel('problem');busy(false);workStats();
  window.scrollTo(0,0);
  $('backToList').focus({preventScroll:true});
  if(!editor) loadEditor(); else editor.layout();
}
export function closeEditor() {
  persist();version++;
  current=null;
  $('workspace').hidden=true;
  $('catalog').hidden=false;
  document.body.classList.remove('working','focus-mode');
  if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  document.title='Coding Practice | Anil Kumar';
}
function busy(flag) {
  running=flag;
  for(const id of ['runButton','checkButton','submitButton','language','resetButton','markComplete']) if($(id)) $(id).disabled=flag;
}
function showCases(cases,examples) {
  $('cases').innerHTML=cases.map((c,i)=>{
    const expected=examples[i].output,actual=c.error || (c.printed?c.actual:'(no output)');
    let index=0;
    while(index<Math.min(expected.length,actual.length) && expected[index]===actual[index]) index++;
    const highlight=s=>c.pass?esc(s):esc(s.slice(0,index))+'<mark>'+esc(s.slice(index)||'∅')+'</mark>';
    return `<details class="case" ${!c.pass||!i?'open':''}><summary class="${c.pass?'green':'red'}">Example ${i+1} · ${c.pass?'Passed':'Failed'} · ${c.ms.toFixed(2)} ms</summary>
      <div class="case-values"><div>Input<pre>${esc(examples[i].input)}</pre></div><div>Expected<pre>${highlight(expected)}</pre></div><div>Actual<pre>${highlight(actual)}</pre></div></div></details>`;
  }).join('');
}
async function run(kind) {
  if(!current||running) return;
  const check=kind!=='run', q=current, token=version;
  persist();busy(true);status('Executing…');
  $('output').textContent=$('details').textContent=$('cases').textContent='';
  const language=data.language;
  try {
    const cases=await runCode(value(),language,check?q.examples:null);
    if(token!==version) return;
    const passed=cases.filter(c=>c.pass).length,ok=passed===cases.length;
    const errors=cases.filter(c=>c.error).map(c=>c.error).join('\n');
    const ms=cases.reduce((a,c)=>a+c.ms,0);
    $('details').textContent=`${language==='typescript'?'TypeScript':'JavaScript'} · ${ms.toFixed(2)} ms in worker\n`+
      (check?`${cases.length} executed · ${passed} passed · ${cases.length-passed} failed`:'Script run · no test cases')+
      (errors?'\n'+errors:'');
    if(check) {
      const r=edit(q.id);
      r.attempts=(r.attempts||0)+1;
      if(ok) r.successes=(r.successes||0)+1;
      else { r.failed=true; schedule(q.id); }
      callbacks.onCheck(q.id,ok);
      status(`${passed}/${cases.length} examples passed`,ok?'green':'red');
      showCases(cases,q.examples);
      const message=ok?'All displayed examples passed. This does not prove full correctness.':'Almost there! Review the failed example and try again.';
      $('output').textContent=message+(errors?'\n'+errors:'');
      $('cases').insertAdjacentHTML('afterbegin',`<p>${message}</p>`);
      resultTab('cases');
      if(ok) {
        const result=complete(q,true,mode);
        if(!result.wasDone || result.reviewed || result.goal || kind==='submit') callbacks.success(q,result);
      } else save();
    } else {
      $('output').textContent=[cases[0].actual,errors].filter(Boolean).join('\n') || 'Execution completed without console output.';
      $('cases').textContent='No examples executed.';
      status(ok?'Finished':'Runtime error',ok?'green':'red');
      resultTab('output');
    }
  } catch(error) {
    if(token!==version) return;
    status(error instanceof SyntaxError?'Compilation error':'Execution error','red');
    $('output').textContent=String(error);
    $('cases').textContent='No examples completed.';
    $('details').textContent='No completed checks.\n'+String(error);
    if(check && !String(error).includes('still loading')) {
      edit(q.id).failed=true; schedule(q.id); save(); callbacks.onCheck(q.id,false);
    }
    resultTab('output');
  } finally {
    if(current===q) {
      busy(false);
      if(token===version) {workStats(); if(matchMedia('(max-width: 800px)').matches) panel('results');}
      else status('Code changed. Run again.');
    }
  }
}
function resize(handle,box,vertical,initial,min,max) {
  const apply=p=>{
    const percent=Math.min(max,Math.max(min,Math.round(p)));
    box.style.setProperty(vertical?'--left':'--bottom',percent+'%');
    handle.setAttribute('aria-valuenow',percent);
    editor?.layout();
  };
  handle.onpointerdown=e=>{e.preventDefault();handle.setPointerCapture(e.pointerId);};
  handle.onpointermove=e=>{
    if(!handle.hasPointerCapture(e.pointerId)) return;
    const rect=box.getBoundingClientRect();
    apply(100*(vertical?(e.clientX-rect.left)/rect.width:(rect.bottom-e.clientY)/rect.height));
  };
  handle.ondblclick=()=>apply(initial);
  handle.onkeydown=e=>{
    const keys=vertical?['ArrowLeft','ArrowRight']:['ArrowDown','ArrowUp'];
    if(!keys.includes(e.key)) return;
    e.preventDefault();
    apply(Number(handle.getAttribute('aria-valuenow'))+(e.key===keys[0]?-3:3));
  };
}
function fullscreenState() {
  const active=!!document.fullscreenElement||document.body.classList.contains('focus-mode');
  const b=$('fullscreenButton');
  b.title=active?'Exit fullscreen':'Fullscreen editor';
  b.setAttribute('aria-label',b.title);
  b.innerHTML=icon(active?'close':'expand');
  requestAnimationFrame(()=>editor?.layout());
}
export function initEditor(hooks) {
  callbacks=hooks;
  window.addEventListener('pagehide',persist);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) persist();});
  $('plain').oninput=autosave;
  $('language').onchange=e=>{persist();data.language=e.target.value;save();showDraft();};
  $('formatButton').onclick=async()=>{
    if(!editor) return;
    $('formatButton').disabled=true;
    try { await editor.getAction('editor.action.formatDocument').run(); }
    catch(e) { if(e.name!=='Canceled') status('Could not format this code.','red'); }
    finally { $('formatButton').disabled=false; }
  };
  $('fullscreenButton').onclick=async()=>{
    if(document.fullscreenElement) return document.exitFullscreen();
    if(document.fullscreenEnabled && !matchMedia('(max-width:800px)').matches) {
      try { await $('workspace').requestFullscreen();return; } catch {}
    }
    document.body.classList.toggle('focus-mode');fullscreenState();
  };
  document.addEventListener('fullscreenchange',fullscreenState);
  resize($('mainResizer'),$('workspaceLayout'),true,42,30,60);
  resize($('ioResizer'),$('editorPane'),false,35,22,55);
  $('timer').onclick=()=>{ticking=!ticking;updateTimer();};
  $('runButton').onclick=()=>run('run');
  $('checkButton').onclick=()=>run('check');
  $('submitButton').onclick=()=>run('submit');
  $('clearButton').onclick=()=>{clearOutput();$('output').textContent='';status('Output cleared');};
  $('resetButton').onclick=()=>{
    if(!confirm('Replace this draft with starter code? Completion, notes and other drafts will stay saved.')) return;
    if(editor) editor.setValue(starter()); else { $('plain').value=starter();autosave(); }
    persist();clearOutput();status('Starter code restored');
  };
  $('workspace').addEventListener('click',async e=>{
    const b=e.target.closest('button');
    if(!b||!current) return;
    const d=b.dataset,id=current.id;
    if(d.panel) panel(d.panel);
    if(d.detail) showDetail(d.detail);
    if(d.result) resultTab(d.result);
    if(d.copy!==undefined) {
      try{ await navigator.clipboard.writeText(current.examples[d.copy].input); b.textContent='Copied'; }
      catch { callbacks.toast('Copy unavailable. Select the example input to copy it manually.'); }
    }
    if(d.action==='schedule') {schedule(id);save();workStats();callbacks.toast('Review scheduled for '+dateLabel(record(id).due));}
    if(d.action==='hint') {
      shownHints++;edit(id).hints=true;if(done.has(id)) schedule(id);
      save();callbacks.onHint(id);showDetail('hints');workStats();
    }
    if(d.action==='prior') {
      if(!changed && (mode==='revision'||mode==='interview')) {callbacks.toast('Try your own approach first.');return;}
      callbacks.prior(current);
    }
    if(d.action==='complete'&&!running) {
      persist();
      if(done.has(id)) {resetCompletion(id);status('Completion reset');callbacks.toast('Completion reset. Your drafts and earned XP are safe.');}
      else {callbacks.success(current,complete(current,false,mode));status('Manually Completed','green');}
      workStats();
    }
  });
  document.addEventListener('keydown',e=>{
    if(!current||$('modal').open) return;
    active=Date.now();
    if(e.key==='Escape'&&document.body.classList.contains('focus-mode')){document.body.classList.remove('focus-mode');fullscreenState();}
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&$('codeArea').contains(document.activeElement)){
      e.preventDefault(); e.stopPropagation(); run(e.shiftKey?'submit':'run');
    }
  },true);
  $('workspace').addEventListener('pointerdown',()=>active=Date.now());
}
