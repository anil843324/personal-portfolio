
const SQL_KEYWORDS = Object.freeze([
  ['SELECT', 'SELECT ', 'SQL keyword'], ['FROM', 'FROM ', 'SQL keyword'], ['WHERE', 'WHERE ', 'SQL keyword'], ['AND', 'AND ', 'SQL keyword'], ['OR', 'OR ', 'SQL keyword'],
  ['ORDER BY', 'ORDER BY ', 'SQL keyword'], ['GROUP BY', 'GROUP BY ', 'SQL keyword'], ['HAVING', 'HAVING ', 'SQL keyword'], ['INNER JOIN', 'INNER JOIN ', 'SQL keyword'],
  ['LEFT JOIN', 'LEFT JOIN ', 'SQL keyword'], ['JOIN', 'JOIN ', 'SQL keyword'], ['ON', 'ON ', 'SQL keyword'], ['AS', 'AS ', 'SQL keyword'], ['DISTINCT', 'DISTINCT ', 'SQL keyword'],
  ['INSERT INTO', 'INSERT INTO ', 'SQL keyword'], ['VALUES', 'VALUES ', 'SQL keyword'], ['UPDATE', 'UPDATE ', 'SQL keyword'], ['SET', 'SET ', 'SQL keyword'],
  ['DELETE FROM', 'DELETE FROM ', 'SQL keyword'], ['LIMIT', 'LIMIT ', 'SQL keyword'], ['OFFSET', 'OFFSET ', 'SQL keyword'], ['COUNT(*)', 'COUNT(*)', 'SQL function'],
  ['SUM()', 'SUM()', 'SQL function'], ['AVG()', 'AVG()', 'SQL function'], ['MIN()', 'MIN()', 'SQL function'], ['MAX()', 'MAX()', 'SQL function']
].map(([label, insert, detail]) => ({ label, insert, detail, type: 'keyword' })));


import {data,rec,edit,save,deferSave,count,done,questions,items,pad,schedule,checked,due,unlock} from './sql-progress.js';
import {icon} from './coding-art.js';
import {$,esc,tag,xpLabel,bookmark,options,state,grid} from './sql-views.js';
import {ready,schema,rows,joins,execute,compare,expected,resetDatabase} from './sql-db.js';

let q,review,hooks,tables=[],timer=false,activeTab='results',output={},words=[];
const mock=()=>data.session;
const field=()=>review?'retry':'draft';
export const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60);
const tool=(key,title,img)=>`<button class="icon-btn" data-tool="${key}" title="${title}" aria-label="${title}">${icon(img,17)}</button>`;
const button=(key,label,style='link')=>`<button class="${style}" data-tool="${key}">${label}</button>`;
const separator=(name,label,initial)=>`<div role="separator" tabindex="0" class="panel-resizer" data-resize="${name}" aria-label="${label}" aria-orientation="${name==='bottom'?'horizontal':'vertical'}" aria-valuenow="${initial}" ${name==='bottom'?'id="ioResizer"':''}></div>`;
const tabs=(values,attr)=>Object.entries(values).map(([key,label])=>`<button data-${attr}="${key}">${label}</button>`).join('');
function brief() {
  const r=rec(q);
  return `<div class="eyebrow">${q.parent?'Capstone task':review?'Revision':'Your task'}</div><h1>${esc(q.title)}</h1>
    ${q.constraint?`<p>${esc(q.constraint)}</p>`:''}
    ${q.parent?'<p class="sub">Complete every task to earn the project reward once.</p>':''}
    <h3>Required columns</h3><div class="chips">${q.columns.map(name=>`<code>${esc(name)}</code>`).join('')}</div>
    <p class="sub">Use these column names or aliases. ${q.order?'Order by '+esc(q.order)+'.':'Any row order is accepted.'}</p>
    <h3>Tables</h3><p>${esc(q.tables.join(', '))}</p>
    <p class="sub">${mock()?'Run and submit use a fresh copy of the lab data.':'Checks use the original lab data. Run Query uses your current database.'}</p>
    ${mock()?'<p class="callout">Submit your final query for each question. Editing it requires a new submission. Scores and solutions appear when you finish.</p>':`
      <div class="row help">${button('hint','Hint','outline')}${button('reference','Reference','outline')}</div>
      ${button('expected','Reveal Expected Output')}
      ${r.verified?button('previous','View Previous Solution'):''}
      ${!q.parent?button('revision',r.due?(due(q)?'Revision due today':'Review now · Scheduled '+esc(r.due)):'Mark for revision'):''}
      <label>Personal notes<textarea id="personalNotes" rows="3" placeholder="Saved on this device">${esc(r.notes||'')}</textarea></label>`}`;
}
export function refreshStatus() {
  const idx=mock()?.index;
  const list=hooks.list();
  $('questionInfo').innerHTML=`<b>${mock()?`Question ${idx+1} / ${list.length}`:q.parent?'Task '+q.id:'Question #'+q.id}</b>
    ${tag(q)}<span>${esc(q.topic)}</span>${mock()?'':xpLabel(q.parent?items.get(q.parent):q)+(review&&due(q)?'<span class="reward">+5 XP revision</span>':'')}
    <span class="sub">${mock()?Object.keys(mock().answers).length+' submitted':count(questions)+' / '+questions.length+' complete'}</span>`;
  $('workState').innerHTML=mock()?`<b>${q.key in mock().answers?'Submitted':'Unsubmitted'}</b>`:
    `<strong>${esc(state(q))}</strong>${button('complete',done(q)?'Reset Completion':'Mark Complete')}`;
  $('workSelect').innerHTML='<option selected disabled>Switch '+(q.parent?'task':'question')+' · '+list.length+' available</option>'+options(Object.fromEntries(list.map((x,i)=>[x.key,(mock()?(x.key in mock().answers?'✓ ':'')+(i+1):x.id)+' · '+x.title])));
}
export function workspace(item,retrying,api) {
  q=item;review=retrying;hooks=api;timer=false;output={};tables=[];words=[];
  const list=hooks.list(), idx=list.indexOf(q);
  const results=mock()?{results:'Query Results',history:'Query History'}:
    {results:'Query Results',check:'Check Results',expected:'Expected Output',history:'Query History',explain:'Explanation'};
  $('workspace').innerHTML=`<div class="workspace-head row">
    ${mock()?'<strong id="countdown" class="orange"></strong>':'<button class="link" data-action="back">'+icon('back')+' Back</button>'}
    <div class="row" id="questionInfo"></div>
    <div class="stepper row">${mock()?button('finish','Finish Interview','primary'):q.parent?'':bookmark(q)}
      <button class="icon-btn" data-action="previous" aria-label="Previous question" ${idx<=0?'disabled':''}>${icon('left')}</button>
      <button class="icon-btn" data-action="next" aria-label="Next question" ${idx===list.length-1?'disabled':''}>${icon('right')}</button>
    </div></div>
    <div id="mobileTabs" class="tabstrip">${tabs({problem:'Question',schema:'Schema',code:'Editor',results:'Results'},'screen')}</div>
    <div class="workspace frame" id="sqlLayout">
      <section class="card rail explorer">
        <div class="between"><h2>Database</h2>${tool('database','Reset database','reset')}</div>
        <div class="between sub"><span id="tableCount">Loading SQLite…</span>${button('relationships','Relationships')}</div>
        <label class="search">${icon('search',16)}<input type="search" id="tableSearch" placeholder="Search tables" aria-label="Search tables"></label>
        <div id="schema"></div>
      </section>
      ${separator('left','Resize database panel',21)}
      <section class="editor-pane card">
        <div class="editor-bar"><div class="row">
          <button data-fold="left" class="icon-btn" title="Toggle database" aria-label="Toggle database">${icon('stack')}</button>
          <span id="fileName">query.sql</span><span id="saved" role="status"></span>
          <div class="row stepper">${mock()?'':'<button class="icon-btn" id="timer" data-tool="timer" title="Start or pause timer"></button>'}
          ${tool('copy','Copy query','arrays')}${tool('format','Format SQL','format')}${tool('clear','Clear editor','trash')}${tool('reset','Reset query','reset')}
          ${tool('fullscreen','Toggle fullscreen','expand')}
          <button data-fold="right" class="icon-btn" title="Toggle question" aria-label="Toggle question">${icon('list')}</button></div>
        </div></div>
        <div id="codeArea">
          <pre id="gutter" aria-hidden="true"></pre><pre id="highlight" aria-hidden="true"></pre>
          <textarea id="sqlEditor" aria-label="SQL query" aria-autocomplete="list" aria-controls="suggestions" wrap="off" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="-- Write your SQL query here"></textarea>
          <div id="suggestions" role="listbox" hidden></div>
        </div>
        <div class="toolbar row">
          <button class="outline" data-tool="run" title="Ctrl or Cmd + Enter">${icon('play',15)} Run Query</button>
          <span id="engine" class="sub">Preparing SQLite…</span>
          <button class="primary" data-tool="check" title="Ctrl or Cmd + Shift + Enter">${mock()?'Submit Answer':'Check Answer'} ${icon('arrow',15)}</button>
        </div>
        ${separator('bottom','Resize query results',42)}
        <div id="ioPanels"><div class="tabstrip">${tabs(results,'result')}</div><div id="console" role="status" tabindex="0"></div></div>
      </section>
      ${separator('right','Resize question panel',25)}
      <section class="card rail prompt">
        <select id="workSelect" aria-label="Quick question selector"></select>
        <div id="brief">${brief()}</div>
        <div id="workState" class="between"></div>
        <button class="primary mobile-open" data-screen="code">Open Editor ${icon('arrow')}</button>
      </section>
    </div><div id="progressText">${mock()?'Use the question selector to revisit a task.':'Ctrl / Cmd + Enter to run · Shift + Ctrl / Cmd + Enter to check · Tab to indent'}</div>`;
  refreshStatus();
  const editor=$('sqlEditor');
  editor.value=mock()?mock().drafts[q.key]||'':rec(q)[field()]||'';
  $('saved').textContent=editor.value?'Restored':'';
  editor.oninput=()=>{changed();suggest();};
  editor.onkeydown=keydown;
  editor.onscroll=syncScroll;
  editor.onblur=()=>{$('suggestions').hidden=true;};
  $('suggestions').onpointerdown=e=>{e.preventDefault();const option=e.target.closest('[data-word]');if(option) insert(Number(option.dataset.word));};
  $('workSelect').onchange=e=>hooks.open(items.get(e.target.value),review);
  $('tableSearch').oninput=filterTables;
  document.querySelectorAll('[data-resize]').forEach(resize);
  paint();
  screen('problem');
  showTab('results');
  tick(false);
  ready().then(()=>{
    if(!editor.isConnected) return;
    $('engine').textContent='SQLite · Ready';
    explorer();
  }).catch(err=>{if(editor.isConnected) $('engine').textContent=$('tableCount').textContent=err.message;});
}
function explorer() {
  tables=schema();
  const required=name=>q.tables.includes(name);
  tables.sort((a,b)=>Number(required(b.name))-Number(required(a.name)));
  $('tableCount').textContent=tables.length+' tables';
  $('schema').innerHTML=tables.map(({name,count,columns},i)=>`<details ${required(name)?'class="required" open':''}>
    <summary>${esc(name)} <small>${count} ${count===1?'row':'rows'}</small></summary>
    ${columns.map(c=>`<button class="column" title="Copy column name" data-copy="${esc(c.field)}">
        <span>${esc(c.field)}</span><small>${c.pk?'PK ':''}${c.fk.length?'FK ':''}${esc(c.type)}</small></button>`).join('')}
    <div class="between"><button class="link" data-table="${i}">Sample data</button>
      <button class="link" data-copy="${esc(name)}">Copy name</button></div></details>`).join('');
  words=[...SQL_KEYWORDS,...[...new Set(tables.flatMap(t=>[t.name,...t.columns.map(c=>c.field)]))].map(label=>({label,insert:label,detail:'Schema'}))];
  filterTables();
}
function filterTables() {
  const term=$('tableSearch').value.toLowerCase();
  [...$('schema').children].forEach((el,i)=>el.hidden=!tables[i].name.toLowerCase().includes(term));
}
function relationships() {
  const foreign=tables.flatMap(t=>t.columns.flatMap(c=>c.fk.map(f=>t.name+'.'+c.field+' → '+f)));
  const links=joins(questions,tables);
  const show=values=>values.map(v=>'<pre>'+esc(v)+'</pre>').join('');
  hooks.dialog('Table relationships',`<h3>Declared foreign keys</h3>${show(foreign)||'<p>No foreign keys are declared in this schema.</p>'}
    <h3>Joins used in the challenges</h3><p>These column pairs occur in the course queries. SQLite does not enforce them as constraints.</p>${show(links)}`,'wide');
}
function sample(index) {
  const name=tables[index].name;
  const {columns,values}=rows(name);
  hooks.dialog(esc(name),`<div class="between"><label class="search">${icon('search')}<input type="search" id="sampleSearch" aria-label="Search rows" placeholder="Search rows"></label>
    ${tool('expand','Expand sample data','expand')}</div><p class="sub" id="rowCount"></p><div id="sampleRows"></div>`,'wide');
  let sort=-1, dir=1;
  function update() {
    const term=$('sampleSearch').value.toLowerCase();
    const filtered=values.filter(row=>row.some(v=>String(v??'NULL').toLowerCase().includes(term)));
    if(sort>=0) filtered.sort((a,b)=>dir*String(a[sort]).localeCompare(String(b[sort]),undefined,{numeric:true}));
    $('rowCount').textContent=`${filtered.length} of ${values.length} rows · Select a column to sort or a cell to copy`;
    $('sampleRows').innerHTML=grid({columns,values:filtered},{sample:true});
  }
  $('sampleSearch').oninput=update;
  $('sampleRows').onclick=e=>{
    const b=e.target.closest('button');
    if(!b) return;
    if(b.hasAttribute('data-cell')) {hooks.copy(b.textContent);return;}
    const idx=Number(b.dataset.sort);
    dir=idx===sort?-dir:1;sort=idx;update();
  };
  update();
}

function screen(key) {
  $('sqlLayout').dataset.panel=key;
  document.querySelectorAll('#mobileTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.screen===key));
  if(key==='code') $('sqlEditor').focus();
}
function showTab(key) {
  if(mock()&&!['history','results'].includes(key)) return;
  activeTab=key;
  document.querySelectorAll('[data-result]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.result===key));
  const empty=msg=>'<p class="empty">'+msg+'</p>';
  let body=output[key];
  if(key==='history') {
    const entries=mock()||review?output.history||[]:rec(q).history||[];
    body=entries.map(sql=>'<pre>'+esc(sql)+'</pre>').join('')||empty('Your recent queries will appear here.');
  }
  if(key==='explain') body=(output.explained||(!review && rec(q).verified))?'<p>'+esc(q.explanation)+'</p>':button('hint','See a hint')+'<p>Open the reference for a full walkthrough.</p>'+button('reference','Show reference and explanation');
  if(key==='expected') body=output.expected||button('expected','Reveal Expected Output','outline');
  $('console').innerHTML=body||empty(key==='results'?'Run a query to see its rows here.':'Choose Check Answer to verify your result.');
}
function renderSets(result,bad=[]) {
  const n=result.sets.reduce((total,x)=>total+x.values.length,0);
  return `<p class="meta">${n} ${n===1?'row':'rows'} · ${result.ms} ms</p>`+
    result.sets.map(set=>grid(set,{bad})).join('');
}
async function run(check) {
  const editor=$('sqlEditor'), sql=editor.value.trim();
  if(!sql) {hooks.toast('Write a query first.'); screen('code');return;}
  try {await ready();} catch(err) {hooks.toast(err.message);return;}
  if(!editor.isConnected || editor.value.trim()!==sql) return;
  if(mock() && Date.now()>=mock().end) {hooks.finish();return;}
  const r=edit(q), history=mock()||review?output:r;
  history.history=[sql,...(history.history||[]).filter(s=>s!==sql)].slice(0,12);
  let result, verdict, error;
  try {
    result=execute(sql,check?'check':mock()?'lesson':'sandbox');
    if(check) verdict=compare(q,result.sets[0]);
    data.ran=true;
  } catch(err) { error=err.message; }
  const body=result?renderSets(result,verdict?.extra):'';
  output.results=error?`<p role="alert">${esc(error)}</p>`:`<b class="green">Query executed successfully</b>${body}`;
  if(!check && !mock()) {
    if(!result?.sets.length||/\b(?:INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|REPLACE)\b/i.test(sql)) explorer();
    if(error) schedule(q,'Execution error');
  }
  let success;
  if(check && mock()) {
    mock().answers[q.key]=!!verdict?.ok;
    output.results='<b>Answer submitted · Scored at the end</b><br>'+output.results;
    refreshStatus();
  } else if(check) {
    const ok=!!verdict?.ok;
    output.check=`<strong class="${ok?'green':'red'}">${ok?'Answer Verified':'Incorrect Answer'}</strong>
      <p>${esc(error||verdict.message)}</p>${body}`;
    success=checked(q,ok,sql,review);
    refreshStatus();
    if(!ok && !q.parent) $('brief').innerHTML=brief();
  }
  const fresh=mock()?[]:unlock();
  save();
  hooks.header();
  showTab(check&&!mock()?'check':'results');
  screen('results');
  if(success) {
    $('brief').innerHTML=brief();
    hooks.success(success);
  } else if(fresh.length) hooks.toast('Unlocked · '+fresh.join(', '));
}


// Quoted strings, identifiers and comments are kept whole for highlighting
// and formatting. A simple textarea retains native undo and mobile input.
const tokens=/(?:--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*(?:'|$)|"(?:""|[^"])*(?:"|$)|`[^`]*`|\[[^\]]*\]|\b\w+\b|\s+|.)/g;
const keyword=/^(?:select|from|where|and|or|not|is|null|in|as|by|with|distinct|order|group|having|asc|desc|insert|delete|update|set|into|create|table|drop|values|left|right|full|outer|inner|cross|join|on|between|like|union|all|limit|offset|case|when|then|else|end|exists|over|partition|count|sum|avg|min|max|round|coalesce|rank|row_number|dense_rank)$/i;
function format(text) {
  // Preserve literal whitespace, including line breaks in strings and comments.
  const parts=text.match(tokens)||[];
  return parts.map((t,i)=>{
    if(!keyword.test(t)) return t;
    const clause=/^(from|where|having|group|order|limit|left|right|inner|union)$/i.test(t);
    return (clause && !parts[i-1]?.includes('\n')?'\n':'')+t.toUpperCase();
  }).join('').trim();
}
function syncScroll() {
  const el=$('sqlEditor');
  $('highlight').scrollTop=$('gutter').scrollTop=el.scrollTop;
  $('highlight').scrollLeft=el.scrollLeft;
  $('suggestions').hidden=true;
}
function paint() {
  const text=$('sqlEditor').value;
  $('highlight').innerHTML=(text.match(tokens)||[]).map(t=>{
    const color=keyword.test(t)?'green':/^['"]/.test(t)?'orange':/^--|^\/\*/.test(t)?'comment':/^\d/.test(t)?'blue':'';
    return color?`<span class="${color}">${esc(t)}</span>`:esc(t);
  }).join('')+'\n';
  $('gutter').textContent=text.split('\n').map((_,i)=>i+1).join('\n')+'\n';
  syncScroll();
}
function changed() {
  const sql=$('sqlEditor').value;
  if(mock()) {
    mock().drafts[q.key]=sql;
    delete mock().answers[q.key];
    refreshStatus();
  } else edit(q)[field()]=sql;
  paint();
  const label=$('saved');
  label.textContent='Saving…';
  deferSave(ok=>label.textContent=ok?'Saved':'Unsaved');
  if(output.check) {delete output.check;if(activeTab==='check') showTab('check');}
}
let choices=[], selected=0, prefix='';
function suggest() {
  const editor=$('sqlEditor'),box=$('suggestions');
  const before=editor.value.slice(0,editor.selectionStart);
  prefix=before.match(/\w+$/)?.[0]||'';
  if(prefix.length<2) return;
  choices=words.filter(w=>w.label.toLowerCase().startsWith(prefix.toLowerCase())&&w.label.length>prefix.length).slice(0,5);
  if(!choices.length) return;
  selected=0;
  const lines=before.split('\n');
  box.hidden=false;
  box.innerHTML=choices.map((w,i)=>`<button tabindex="-1" role="option" aria-selected="${!i}" data-word="${i}">${esc(w.label)}<small>${esc(w.detail)}</small></button>`).join('');
  box.style.top=Math.max(0,Math.min(editor.clientHeight-box.offsetHeight,lines.length*24+14-editor.scrollTop))+'px';
  box.style.left=Math.max(0,Math.min(editor.clientWidth-box.offsetWidth,18+lines.at(-1).length*8-editor.scrollLeft))+'px';
}
function insert(idx) {
  const el=$('sqlEditor');
  el.setRangeText(choices[idx].insert,el.selectionStart-prefix.length,el.selectionStart,'end');
  changed();
  el.focus();
}
function keydown(e) {
  const box=$('suggestions'), el=e.currentTarget;
  if(e.key==='Enter' && (e.ctrlKey||e.metaKey)) {
    e.preventDefault();box.hidden=true;run(e.shiftKey);return;
  }
  if(!box.hidden) {
    if(e.key==='Escape') {e.preventDefault();box.hidden=true;return;}
    if(['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      selected=(selected+(e.key==='ArrowUp'?-1:1)+choices.length)%choices.length;
      [...box.children].forEach((b,i)=>b.setAttribute('aria-selected',i===selected));
      return;
    }
    if(['Enter','Tab'].includes(e.key)) {e.preventDefault();insert(selected);return;}
    box.hidden=true;
  }
  if((e.key==='Tab'&&!e.shiftKey)||e.key==='Enter') {
    e.preventDefault();
    const indent=el.value.slice(0,el.selectionStart).split('\n').at(-1).match(/^\s*/)[0];
    el.setRangeText(e.key==='Tab'?'  ':'\n'+indent,el.selectionStart,el.selectionEnd,'end');
    changed();
  }
}
function resize(handle) {
  const side=handle.dataset.resize, vertical=side==='bottom';
  const frame=vertical?document.querySelector('.editor-pane'):$('sqlLayout');
  const update=value=>{
    const percent=Math.round(Math.max(vertical?22:16,Math.min(value,vertical?65:32)));
    frame.style.setProperty('--'+side,percent+'%');
    handle.setAttribute('aria-valuenow',percent);
  };
  handle.onpointerdown=e=>{
    handle.setPointerCapture(e.pointerId);
    const rect=frame.getBoundingClientRect();
    handle.onpointermove=event=>{
      const ratio=vertical?(rect.bottom-event.clientY)/rect.height:
        (side==='left'?event.clientX-rect.left:rect.right-event.clientX)/rect.width;
      update(100*ratio);
    };
  };
  handle.onlostpointercapture=()=>handle.onpointermove=null;
  handle.onkeydown=e=>{
    if(!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const delta=['ArrowRight','ArrowDown'].includes(e.key)?2:-2;
    update(+handle.getAttribute('aria-valuenow')+(side==='left'?delta:-delta));
  };
}
export function tick(advance=true) {
  if(mock()) {
    const remaining=Math.max(0,Math.ceil((mock().end-Date.now())/1000));
    $('countdown').textContent=clock(remaining);
    if(!remaining) hooks.finish();
  } else if($('timer')) {
    const r=edit(q);
    if(timer&&advance&&!document.hidden&&!$('modal').open&&!r.done) {
      r.elapsed=(r.elapsed||0)+1;
      if(r.elapsed%10===0) save();
    }
    $('timer').textContent=(timer&&!r.done?'Ⅱ ':'▷ ')+clock(r.elapsed||0);
    $('timer').disabled=!!r.done;
  }
}
export async function toolAction(b) {
  const d=b.dataset,action=d.tool;
  if(d.screen) return screen(d.screen);
  if(d.result) return showTab(d.result);
  if(d.table!=null) return sample(+d.table);
  if(d.copy!=null) return hooks.copy(d.copy);
  const editor=$('sqlEditor');
  if(action==='run'||action==='check') return run(action==='check');
  if(action==='finish') return hooks.finish(true);
  if(action==='timer') {timer=!timer;tick(false);}
  if(action==='copy') return hooks.copy(editor.value);
  if(action==='fullscreen') {
    if(document.fullscreenElement) await document.exitFullscreen();
    else if($('workspace').requestFullscreen) await $('workspace').requestFullscreen();
    else document.body.classList.toggle('focus-mode');
  }
  if(action==='expand') $('modal').classList.toggle('expanded');
  if(action==='relationships') relationships();
  if(action==='database' && await hooks.confirmChange('Reset database?',
      'Restore the original tables and rows. Changes made to this in-memory database will be lost. Saved queries, notes, XP and progress stay intact.','Reset Database')) {
    await ready();
    resetDatabase();explorer();output={};showTab('results');hooks.toast('Original database restored.');
  }
  if(['format','clear','reset'].includes(action)) {
    if(action!=='format' && editor.value && !await hooks.confirmChange('Replace your query?',
      'This clears only the current editor. Completion, notes and previous successes will stay saved.',action==='reset'?'Reset Query':'Clear Editor')) return;
    editor.value=action==='format'?format(editor.value):'';
    changed();editor.focus();
  }
  if(mock()) return;
  if(action==='complete') hooks.complete();
  if(action==='expected') {
    await ready();
    output.expected=grid(expected(q));
    showTab('expected');screen('results');
  }
  if(action==='revision') {
    if(rec(q).due) {hooks.open(q,true);return;}
    schedule(q,'Marked for revision',true);save();
    $('brief').innerHTML=brief();hooks.toast('Ready in Revision · Due Today');
  }
  if(action==='previous') hooks.dialog('Previous solution',`<pre>${esc(rec(q).verified)}</pre>${button('copy-ref','Copy query')}`);
  if(action==='hint'||action==='reference') {
    if(action==='reference') {output.explained=true;if(activeTab==='explain') showTab('explain');}
    schedule(q,action==='hint'?'Used a hint':'Viewed reference');save();
    $('brief').innerHTML=brief();
    if(action==='hint') hooks.dialog('Hint',`<p>${esc(q.hint||q.explanation)}</p>${q.hint?'<p>'+esc(q.explanation.split('. ')[0])+'</p>':''}`);
    else hooks.dialog('Reference SQL',`<pre>${esc(q.solution)}</pre>${button('copy-ref','Copy query')}
      <p>${esc(q.explanation)}</p>${q.mysql?'<details><summary>MySQL only · NULL-safe equality</summary><pre>'+esc(q.mysql)+'</pre></details>':''}`,'wide');
  }
  if(action==='copy-ref') hooks.copy($('modal').querySelector('pre').textContent);
}
