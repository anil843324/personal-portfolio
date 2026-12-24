import {lessons,modules,questions,items,source,rec,edit,done,count,save,unlock,pad,data} from './sql-progress.js';
import {ready,execute,tablesFor} from './sql-db.js';
import {icon} from './coding-art.js';
import {$,esc,mini,go,grid,xpLabel} from './sql-views.js';

const theory=[2,3,18,21,24,25,27,30,91,33,36,25,73,5,41,47,43,44,46,50,53,54,51,59,57,60,63,71,75,86,88,89,39,76,96,94,26,40,92,100];
export const related=l=>l.related.map(id=>items.get('q'+id));
const examples=l=>[
  {title:l.task,query:l.query,explanation:l.steps},
  ...(l.more||[]).filter(e=>e.query!==l.query),
  ...(l.id===39?source.scenarioQuestions:[])
];
const answerCard=(title,body)=>`<details><summary>${esc(title)}</summary><p>${esc(body)}</p></details>`;
function workbook(l) {
  if(l.id<37) return '';
  let content;
  if(l.id===37) content=source.interviewQuestions.map(x=>answerCard(x.number+'. '+x.question,x.answer)).join('');
  if(l.id===38) content=[...new Set(questions.map(q=>q.level))].map(level=>{
    const list=questions.filter(q=>q.level===level);
    return `<details><summary>Level ${level} · ${list[0].topic}</summary>${list.map(q=>go(q,q.id+'. '+q.title)).join('')}</details>`;
  }).join('');
  if(l.id===39) return '<p>Explore the '+source.scenarioQuestions.length+' practical cases below. Run each query and explain the evidence you would capture.</p>';
  if(l.id===40) content=`<button class="primary" data-action="interview">Start Mock Interview</button>
    <pre>${esc(source.mockInterviewText)}</pre>`;
  return `<details class="workbook" open><summary>Interview workbook · ${esc(l.title)}</summary>${content}</details>`;
}
function example(l,e,i) {
  const compare=i===0 && l.contrast;
  const draft=rec(l).examples?.[i]??e.query;
  const prediction=rec(l).prediction?.[i]??'';
  return `<section class="lab-example" data-example="${i}">
    <div class="between"><span class="eyebrow">${icon('play',14)} Worked example ${i+1}</span><span class="sub">SQLite · fresh data</span></div>
    <h3>${esc(e.title)}</h3>${e.guidance?`<p>${esc(e.guidance)}</p>`:''}
    <div id="sample${i}"></div>
    ${compare?`<div class="compare-source"><strong>${esc(compare[0])}</strong><pre>${esc(compare[1])}</pre>
      <button class="link" data-lesson="compare">Try this query ${icon('arrow',15)}</button></div>`:''}
    <textarea aria-label="Example SQL ${i+1}" spellcheck="false" class="snippet" rows="${Math.min(9,Math.max(3,Math.ceil(draft.length/60)+1))}">${esc(draft)}</textarea>
    <div class="row"><button data-lesson="run" class="primary">${icon('play',15)} Run Query</button>
      <button data-lesson="copy" class="link">Copy Query</button><button class="link" data-lesson="reset">${icon('reset',14)} Reset Example</button></div>
    <details><summary>Predict the output</summary><input class="predict" aria-label="Your prediction" placeholder="Which rows will you get?" value="${esc(prediction)}"></details>
    <div class="example-result" aria-live="polite"></div>
    <details><summary>Expected output &amp; steps</summary><ol>${e.explanation.split(/(?<=\.) /).map(step=>`<li>${esc(step)}</li>`).join('')}</ol><div id="expected${i}"></div></details>
  </section>`;
}
function quiz(l) {
  const choices=l.id%3===1?[l.answer,l.distractor]:[l.distractor,l.answer];
  return `<div class="eyebrow">Quick check · ${rec(l).quiz?'Completed':'5 XP'}</div><h3>${esc(l.check)}</h3>
    <div class="row">${choices.map((choice,i)=>`<button class="outline" data-lesson="answer" data-choice="${i}">${esc(choice)}</button>`).join('')}</div>
    <p id="feedback" role="status">${rec(l).quiz?'Correct · '+esc(l.answer):''}</p>`;
}
function lessonProgress(l) {
  return mini('Lesson progress',Number(!!rec(l).quiz)+Number(done(l)),2)+
    `<p class="sub">${rec(l).quiz?'✓':'○'} Knowledge check<br>${done(l)?'✓':'○'} Mark complete</p>`;
}

export function reader(l) {
  const interview=source.interviewQuestions[theory[l.id-1]-1];
  const first=related(l).find(q=>!done(q))||related(l)[0];
  return `<div class="workspace-head row">
    <button class="link" data-action="back">${icon('back')} Back</button>
    <button class="outline" data-fold="left">${icon('map',16)} Lessons</button>
    <span class="sub">Lesson ${l.id} of ${lessons.length}</span>
    <div class="stepper row">${xpLabel(l)}<button class="outline" data-fold="right">Study notes</button></div></div>
    <div class="reader frame">
      <section class="card rail"><span class="eyebrow">Learning roadmap</span>
      ${modules.map(m=>`<details ${m.list.includes(l)?'open':''}><summary>${m.number} · ${esc(m.title)} <small>${count(m.list)}/${m.list.length}</small></summary>
        ${m.list.map(x=>`<button class="lesson-link" data-action="open" data-id="${x.key}" ${x===l?'aria-current="page"':''}>
        ${done(x)?icon('check',14):pad(x.id)} ${esc(x.title)}</button>`).join('')}</details>`).join('')}</section>
      <article class="card chapter" tabindex="0">
        <div class="eyebrow">${esc(l.topic)} · Lesson ${pad(l.id)} · ~${l.minutes} min</div>
        <h1>${esc(l.title)}</h1><p>${esc(l.intro)}</p>
        <h3>How it works</h3><p>${esc(l.concept)}</p>
        <p class="callout"><strong>In QA</strong> ${esc(l.qa)}</p>
        ${workbook(l)}
        <div id="engineMessage" role="status">Loading SQLite…</div>
        ${examples(l).map((e,i)=>i?`<details><summary>${esc(e.title)}</summary>${example(l,e,i)}</details>`:example(l,e,i)).join('')}
        <p class="callout caution"><strong>Common mistake</strong> ${esc(l.mistake)}</p>
        <div class="quiz">${quiz(l)}</div>
        <h3>Lesson summary</h3><ul>${l.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
        <div class="between">${go(first,'Practise This Concept','outline')}
          <button class="primary" data-action="complete">${done(l)?'Reset Completion':'Mark Complete'} ${icon(done(l)?'reset':'check')}</button></div>
        <div class="between lesson-next"><button class="link" data-action="previous" ${l.id===1?'disabled':''}>${icon('left')} Previous Lesson</button>
          <button class="link" data-action="next" ${l.id===lessons.length?'disabled':''}>Next Lesson ${icon('right')}</button></div>
      </article>
      <section class="card rail study">
        <div id="lessonProgress">${lessonProgress(l)}</div><h3>Key concepts</h3>${l.points.map(x=>`<p>${esc(x)}</p>`).join('')}
        <label>Quick notes<textarea id="personalNotes" rows="4" placeholder="Saved on this device">${esc(rec(l).notes||'')}</textarea></label>
        <h3>Interview tip</h3>${answerCard(interview.question,interview.answer)}
        <h3>Related practice</h3>${related(l).map(q=>go(q,q.title)).join('')}
      </section>
    </div>`;
}
const showSets=out=>out.sets.map(set=>grid(set)).join('')||'<p>Statement executed.</p>';
export async function prepareExamples(l) {
  const status=$('engineMessage');
  try {
    await ready();
    if(!status.isConnected) return;
    status.textContent='';
    examples(l).forEach((e,i)=>{
      const tables=tablesFor(e.query);
      $('sample'+i).innerHTML=tables.map(name=>`<details><summary>Sample records · ${name}</summary>
        ${showSets(execute('SELECT * FROM '+name+' LIMIT 10','lesson'))}</details>`).join('');
      try { $('expected'+i).innerHTML=showSets(execute(e.query,'lesson')); }
      catch(err) { $('expected'+i).textContent=err.message; }
    });
  } catch(err) { status.textContent=err.message; }
}
export function saveExample(l,input) {
  const idx=input.closest('[data-example]').dataset.example;
  const field=input.matches('.snippet')?'examples':'prediction';
  (edit(l)[field]??={})[idx]=input.value;
}
export async function lessonAction(l,button,hooks) {
  const action=button.dataset.lesson;
  if(action==='answer') {
    const ok=button.textContent===l.answer, gained=ok&&!rec(l).quiz;
    if(ok) {
      edit(l).quiz=true;
      save();
      hooks.header();
      $('lessonProgress').innerHTML=lessonProgress(l);
      document.querySelector('.quiz').innerHTML=quiz(l);
    }
    $('feedback').textContent=ok?(gained?'Correct! +5 XP. ':'Correct. ')+l.steps:'Try again. '+l.mistake;
    return;
  }
  const box=button.closest('[data-example]'), i=Number(box.dataset.example), e=examples(l)[i];
  const editor=box.querySelector('.snippet'), result=box.querySelector('.example-result');
  if(action==='copy') return hooks.copy(editor.value);
  if(action==='reset'||action==='compare') {
    if(editor.value!==e.query && !confirm('Replace the current example query?')) return;
    editor.value=action==='reset'?e.query:l.contrast[1];
    result.textContent='';
    saveExample(l,editor);
    save();
    return;
  }
  try {
    await ready();
    if(!box.isConnected) return;
    const sql=editor.value, out=execute(sql,'lesson');
    const prediction=box.querySelector('.predict').value;
    const pair=!i && l.contrast && [e.query,l.contrast[1]].includes(sql);
    const render=(label,set)=>`<div><strong>${esc(label)} · ${set.values.length} rows</strong>${grid(set,{join:[15,16,17,18].includes(l.id)})}</div>`;
    const display=pair?`<div class="comparison">${render(l.contrast[0],execute(l.contrast[1],'lesson').sets[0])}
       ${render(l.title,execute(e.query,'lesson').sets[0])}</div>`:showSets(out);
    result.innerHTML=`<div class="meta">Query executed · ${out.ms} ms</div>${prediction?'<p>Your prediction · '+esc(prediction)+'</p>':''}
      ${display}<p>${esc(pair||sql===e.query?e.explanation:'You edited the example. Compare these rows with the original expected output below.')}</p>`;
    data.ran=true;
    const fresh=unlock();
    save();
    hooks.header();
    if(fresh.length) hooks.toast('Unlocked · '+fresh.join(', '));
  } catch(err) { result.textContent=err.message; }
}
