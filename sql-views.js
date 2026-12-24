import {questions, lessons, modules, projects, levels, data, done, rec, count, today, day, shift,
  badges, topicList, topicNames, plan, due, reward, resume, items, next, pad} from './sql-progress.js';
import {icon,landscape} from './coding-art.js';
export const $=id=>document.getElementById(id);
const localDate=key=>new Date(key+'T12:00:00');
function topics() {
  const tags=[...new Set(questions.flatMap(q=>q.tags))].sort();
  return Object.fromEntries([...topicNames(),...tags].map(t=>[t,t]));
}
export const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural=(n,name)=>n+' '+name+(n===1?'':'s');
export const cap = s=>s[0].toUpperCase()+s.slice(1);
export const dateLabel = k=>localDate(k).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
export const pct=(n,total)=>total ? Math.round(n/total*100) : 0;
export const bar=(n,t,label)=>`<progress aria-label="${esc(label)}" max="${t||1}" value="${Math.min(n,t)}"></progress>`;
export const tag=q=>`<span class="tag ${q.difficulty}">${cap(q.difficulty)}</span>`;
export const xpLabel=q=>`<span class="reward">${icon('bolt',14)} ${reward(q)} XP</span>`;
export const options=(items,current)=>Object.entries(items).map(([v,label])=>`<option value="${v}" ${v===String(current)?'selected':''}>${esc(label)}</option>`).join('');
export const navItems={dashboard:['Dashboard','grid'],roadmap:['Learning Roadmap','map'],questions:['SQL Practice','list'],bookmarks:['Bookmarks','bookmark'],revision:['Revision','reset'],achievements:['Achievements','trophy']};
export function nav(view) {
  return Object.entries(navItems).map(([key,[label,symbol]])=>`<button data-view="${key}" ${key===view?'aria-current="page"':''}>${icon(symbol,17)}${label}</button>`).join('');
}
export function indicators(s) {
  return `<button data-action="activity" title="Current streak">${icon('fire')}${s.streak} <span>${s.streak===1?'day':'days'}</span></button>
    <button data-view="achievements" title="Experience and level">${icon('bolt')}${s.xp} XP <span class="level">Lvl ${s.level}</span></button>`;
}
export const bookmark=(q)=>`<button class="icon-btn mark" data-action="bookmark" data-id="${q.key}" aria-label="Bookmark question ${q.id}" aria-pressed="${!!rec(q).bookmark}" title="Bookmark">${icon('bookmark')}</button>`;
export const state=q=>rec(q).done || (rec(q).opened?'In Progress':'Not Started');
export function row(q,kind='list',i=0,retry=false) {
  const r=rec(q),complete=done(q),daily=kind==='daily';
  const review=kind==='review' || retry;
  const practiced=today().includes(q.key);
  const checked=complete && (!daily || practiced);
  const task=review?(r.retry?'Resume':'Review'):complete?'Revisit':r.opened?'Resume':'Start';
  const action=review?'revise':'open';
  return `<div class="problem-row ${daily?'daily':''}" data-id="${q.key}">
    <span class="number ${checked?'solved':r.opened?'started':''}">${checked?icon('check',16):daily?pad(i+1):'#'+q.id}</span>
    <div class="row-title">
      <button class="title-btn" data-action="${action}" data-id="${q.key}">${esc(q.title)}</button>
      <div class="meta">${!daily?esc(q.tables.join(', '))+' · ':lessons.includes(q)?'Lesson · ':review?'Revision · ':''}${!daily && checked?'#'+q.id+' · ':''}${esc(q.topic)} <span>·</span> ${icon('time',13)} ~${q.minutes} min
        ${(!daily||r.opened||complete)?`<span class="${complete?'green':r.opened?'blue':''}">${esc(state(q))}</span>`:''}
        ${r.due && !daily?'<span>'+esc(r.reason==='Incorrect answer'?'Earlier miss':r.reason||'Review')+'</span>':''}${r.due?`<span class="orange">${due(q)?'Needs Revision':'Review '+dateLabel(r.due)}</span>`:''}
      </div>
    </div>
    ${tag(q)}${review?'<span class="reward">'+icon("bolt",14)+" "+(reward(q)+(due(q)?5:0))+" XP</span>":xpLabel(q)}${daily?'':bookmark(q)}
    <button class="outline row-go" data-action="${action}" data-id="${q.key}">${task} ${icon('arrow',15)}</button>
  </div>`;
}
function statsCards(s) {
  const {n,t}=s,goal=data.goal,k=today().length;
  const weekday=Array.from({length:7},(_,i)=>{
    const key=shift(s.weekStart,i), active=!!data.days[key];
    return `<span title="${dateLabel(key)}" class="${key===day()?'current':''} ${active?'active':''}">${active?icon('check',13):'MTWTFSS'[i]}</span>`;
  }).join('');
  return `<section class="stats" aria-label="Practice statistics">
    <button class="card overall" data-view="roadmap">
      <span class="card-label">Overall progress</span>
      <span class="big">${n}<small> / ${t}</small></span>
      <span class="sub">${plural(count(lessons),'lesson')} · ${plural(count(questions),'challenge')}<br>${plural(count(projects),'capstone')}</span>
      <span class="ring"><svg aria-hidden="true" viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><circle cx="40" cy="40" r="34" pathLength="100" stroke-dasharray="${100*n/t} 100"/></svg>${pct(n,t)}%</span>
    </button>
    <button class="card" data-action="activity">
      <span class="card-label">${icon('fire')} Daily streak</span>
      <span class="big">${s.streak} <small>${s.streak===1?'day':'days'}</small><span class="sub">Best ${s.longest}</span></span>
      <span class="week">${weekday}</span>
    </button>
    <button class="card" data-action="settings" title="Change daily goal">
      <span class="card-label">${icon('target')} Today’s goal ${icon('right',14)}</span>
      <span class="big">${k}<small> / ${goal}</small><span class="sub">${k>=goal?'Achieved':(goal-k)+' left'}</span></span>
      <span class="segments">${Array.from({length:goal},(_,i)=>`<i class="${i<k?'filled':''}"></i>`).join('')}</span>
    </button>
    <button class="card xp" data-view="achievements">
      <span class="card-label">${icon('bolt')} Experience points</span>
      <span class="big">${s.xp}<small> XP</small><span class="sub">Level ${s.level}</span></span>
      ${bar(s.next?s.xp-s.start:1,s.next?s.next-s.start:1,'Level progress')}
      <span class="sub">${levels[s.level-1]} · ${s.next ? (s.next-s.xp)+' XP to go':'Top level'}</span>
    </button>
  </section>`;
}
export function milestone() {
  const list=badges();
  return list.find(b=>!b.unlocked);
}
function side() {
  const m=milestone(),n=questions.filter(q=>due(q)).length;
  return `<aside>
    <button class="card milestone" data-view="achievements">
      <span class="emblem">${icon('medal',32)}</span>
      <span><span class="eyebrow">${m?'Next milestone':'Collection complete'}</span>
      <strong>${m?m.name:'All badges unlocked'}</strong><span class="sub">${m?m.n+' / '+m.total+' '+(m.total===1?m.label.replace('questions','question'):m.label):'Explore achievements'}</span></span>${icon('right')}</button>
    <section class="card padded">
      <h2>Difficulty breakdown</h2>
      ${['easy','medium','hard'].map(d=>{
        const list=questions.filter(q=>q.difficulty===d),n=count(list);
        return `<button class="breakdown ${d}" data-difficulty="${d}"><span class="between"><b>${cap(d)}</b>${n} / ${list.length}</span>${bar(n,list.length,d)}</button>`;
      }).join('')}
    </section>
    <button class="card review-note row" data-view="revision">${icon('reset')} ${n?'Due for revision · '+n:'No revisions due'} ${icon('arrow',16)}</button>
  </aside>`;
}
const heading=(a,b,desc)=>`<div class="heading"><h1>${a} <em>${b}</em></h1><p>${desc}</p></div>`;
export function gallery(s) {
  const list=badges(s);
  return heading('Your','Achievements',`${list.filter(b=>b.unlocked).length} of ${list.length} unlocked · Level ${s.level} · ${levels[s.level-1]} · ${s.xp} XP`)+
    `<div class="tiles">${list.map(b=>`<article class="card padded badge-card ${b.unlocked?'won':''}">
    <div class="between"><span class="emblem">${icon(b.name.endsWith('Streak')?'fire':b.name.includes('Capstone')?'flag':b.name.includes('All ')?'trophy':b.name.startsWith('First')?'star':'medal',29)}</span>
    <span class="eyebrow">${icon(b.unlocked?'check':'lock',14)} ${b.unlocked?'Unlocked':'Locked'}</span></div>
    <h2>${b.name}</h2><p>${b.total} ${b.total===1?b.label.replace('questions','question'):b.label}</p>
    ${bar(b.n,b.total,b.name)}<span class="sub">${Math.min(b.n,b.total)} / ${b.total}</span></article>`).join('')}</div>`;
}
export const defaultFilters=()=>({search:'',difficulty:'all',topic:'all',status:'all',bookmarked:false,revision:false,sort:'number',page:1});
export function filtered(f,view) {
  const list=questions.filter(q=>{
    const r=rec(q),text=`#${q.id} ${q.title} ${q.topic} ${q.tables.join(' ')} ${q.tags.join(' ')}`.toLowerCase();
    return (f.difficulty==='all'||q.difficulty===f.difficulty) && (f.topic==='all'||q.topic===f.topic||q.tags.includes(f.topic))
      && (!(view==='bookmarks'||f.bookmarked)||r.bookmark) && (!f.revision||r.due)
      && (f.status==='all'|| (f.status==='Completed'?done(q):f.status==='Needs Revision'?!!r.due:state(q)===f.status))
      && text.includes(f.search.trim().toLowerCase());
  });
  if(f.sort==='title') list.sort((a,b)=>a.title.localeCompare(b.title));
  if(f.sort==='difficulty') list.sort((a,b)=>b.xp-a.xp);
  if(f.sort==='unfinished') list.sort((a,b)=>Number(done(a))-Number(done(b)));
  if(f.sort==='xp') list.sort((a,b)=>reward(b)-reward(a));
  return list;
}
export function results(f,view) {
  const list=filtered(f,view),pages=Math.max(1,Math.ceil(list.length/15));
  f.page=Math.max(1,Math.min(pages,f.page));
  const start=(f.page-1)*15;
  return `<div id="problemCount" role="status">${list.length} results · ${count(list)} completed</div>
    <div id="problemList" class="card">${list.slice(start,start+15).map(q=>row(q)).join('')||'<p class="empty">No matching questions. Try another filter or add a bookmark.</p>'}</div>
    <div class="pages row"><button class="outline" data-page="${f.page-1}" ${f.page<=1?'disabled':''}>${icon('left')} Previous</button>
    <span>Page ${f.page} of ${pages}</span><button class="outline" data-page="${f.page+1}" ${f.page>=pages?'disabled':''}>Next ${icon('right')}</button></div>`;
}
export function catalog(f,view) {
  const statuses=['Not Started','In Progress','Completed','Needs Revision'];
  return heading(view==='questions'?'SQL':'Your',view==='questions'?'Practice':'Bookmarks',`${count(questions)} of ${questions.length} questions completed`)+
    `<div class="filters card">
    <label class="search">${icon('search')}<input id="search" type="search" aria-label="Search questions" placeholder="Search questions, number or topic" value="${esc(f.search)}"></label>
    <select data-filter="difficulty" aria-label="Difficulty">${options({all:'All difficulties',easy:'Easy',medium:'Medium',hard:'Hard'},f.difficulty)}</select>
    <select data-filter="topic" aria-label="Topic">${options({all:'All topics',...topics()},f.topic)}</select>
    <select data-filter="status" aria-label="Status">${options({all:'All Questions',...Object.fromEntries(statuses.map(v=>[v,v]))},f.status)}</select>
    <select data-filter="sort" aria-label="Sort questions">${options({number:'Question number',title:'Title A–Z',difficulty:'Hardest first',unfinished:'Unsolved first',xp:'Highest XP'},f.sort)}</select>
    <div class="row">${view==='bookmarks'?'':`<label><input type="checkbox" data-filter="bookmarked" ${f.bookmarked?'checked':''}> Bookmarked</label>`}
    <label><input type="checkbox" data-filter="revision" ${f.revision?'checked':''}> Needs Revision</label>
    <button class="link" id="resetFilters" data-action="reset-filters" aria-label="Reset all filters">${icon('reset',16)} Reset filters</button></div></div>
    <section id="results" aria-label="Filtered questions">${results(f,view)}</section>`;
}
export function revision(filter) {
  const groups={
    due:['Due Today',q=>rec(q).due===day()],
    overdue:['Overdue',q=>rec(q).due<day()],
    future:['Upcoming',q=>rec(q).due>day()],
    completed:['Completed Revisions',q=>rec(q).reviews?.length],
    more:['Attempted & saved',q=>rec(q).opened || rec(q).bookmark || done(q)]
  };
  const lists=Object.values(groups).map(([,fn])=>questions.filter(fn));
  const first=[...lists[1],...lists[0],...lists[2],...lists[4]][0];
  const chosen=questions.filter(groups[filter][1]).sort((a,b)=>(rec(a).due||'').localeCompare(rec(b).due||''));
  return heading('Spaced','Revision','Review after 1, 3, 7 and 14 days. Verify your retry on or after a scheduled date to earn 5 XP.')+
    `<div class="between"><p>${questions.reduce((a,q)=>a+(rec(q).reviews?.length||0),0)} scheduled reviews completed</p>${first?`<button class="primary" data-action="revise" data-id="${first.key}">Start Revision ${icon('arrow')}</button>`:''}</div>
    <div class="row groups">${Object.entries(groups).map(([key,[name]],i)=>`<button data-group="${key}" class="outline" aria-pressed="${filter===key}">${name} · ${lists[i].length}</button>`).join('')}</div>
    <div class="card">${chosen.map(q=>row(q,'review')+(filter==='completed'?`<p class="history">Reviewed ${rec(q).reviews.map(dateLabel).join(' · ')}</p>`:'')).join('')||
    '<p class="empty">Nothing in this group yet. Schedule a review from any question, or practise an earlier attempt.</p>'}</div>`;
}


export const go=(item,label,style='link')=>`<button class="${style}" data-action="open" data-id="${item.key}">${esc(label)} ${icon('arrow',15)}</button>`;
export const mini=(name,n,t)=>`<div class="meter"><div class="between sub"><b>${esc(name)}</b> ${n} / ${t}</div>${bar(n,t,name)}</div>`;
const moduleIcons=['stack','sorting','two-pointers','bars','target','interview'];

export function roadmap() {
  return heading('Learning','Roadmap',`${count(lessons)} of ${lessons.length} lessons complete. Choose any module or jump to a capstone.`)+
    `<div class="tiles path">${modules.map((m,i)=>{
      const n=count(m.list), t=m.list.length, started=m.list.some(l=>rec(l).opened);
      const revision=m.list.some(l=>l.related.some(id=>due(items.get('q'+id))));
      const status=revision?'Needs Revision':n===t?'Completed':started?'In Progress':'Not Started';
      const last=m.list.find(l=>l.key===data.lastLesson&&!done(l));
      return `<article class="card padded topic"><div class="between"><span class="symbol">${icon(moduleIcons[i],23)}</span>
        <span class="eyebrow">${m.number} · ${status}</span></div>
        <h2>${esc(m.title)}</h2><p>${esc(m.summary)}</p>
        <div class="between sub">${n} of ${t} lessons <b>${pct(n,t)}%</b></div>${bar(n,t,m.title)}
        <div class="between sub">~${m.list.reduce((a,c)=>a+c.minutes,0)} min ${go(last||resume(m.list),n===t?'Review':started?'Continue':'Start')}</div>
        <details><summary>Browse lessons</summary>${m.list.map(l=>go(l,(done(l)?'✓ ':'')+pad(l.id)+' · '+l.title)).join('')}</details></article>`;
    }).join('')}</div><div class="between section-title"><h2>Capstone <em>projects</em></h2><span class="sub">${count(projects)} / ${projects.length} complete</span></div>
    <div class="tiles projects">${projects.map(p=>{
      const n=count(p.list),t=p.list.length;
      return `<article class="card padded topic"><div class="between"><span class="eyebrow">${icon('flag')} Project ${p.number}</span>
        ${tag({difficulty:'hard'})}${xpLabel(p)}</div><h2>${esc(p.title)}</h2>
        <p>${esc(p.description)}</p><strong>${esc(p.concepts)}</strong><p class="sub">${esc(p.tables.join(' · '))}</p>
        ${mini('Tasks',n,t)}<div class="between sub">~${p.list.reduce((a,x)=>a+x.minutes,0)} min ${go(resume(p.list),n===t?'Review':p.list.some(t=>rec(t).opened)?'Resume':'Start')}</div>
        <details><summary>Project tasks</summary>${p.list.map(t=>go(t,(done(t)?'✓ ':'')+t.title)).join('')}</details></article>`;
    }).join('')}</div>`;
}

export function dashboard(s) {
  const h=new Date().getHours(), greeting=h<12?'morning':h<18?'afternoon':'evening';
  const date=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  const entries=plan(), completed=today(), achieved=completed.length>=data.goal;
  const line=achieved?'Daily goal achieved! Try one more query or revisit a tricky topic.':
    !s.n?'Master one query at a time. Build confidence for your next SQL interview.':
    `${data.goal-completed.length} more to reach today’s goal. Next up is ${esc(next('lesson').title)}.`;
  const recent=Object.keys(data.days).sort().reverse().slice(0,5).flatMap(d=>[...data.days[d].ids].reverse().map(key=>({d,key}))).slice(0,5);
  const revision=questions.filter(q=>rec(q).due).sort((a,b)=>rec(a).due.localeCompare(rec(b).due));
  return `<section class="hero">${landscape()}<div class="hero-copy">
      <div class="eyebrow">${icon('calendar',15)} ${date}</div>
      <h1>Good ${data.name?greeting+', ':''}<em>${data.name?esc(data.name):greeting}!</em></h1>
      <p>${line}</p>
      <div class="row">${go(next('lesson'),'Continue Learning','primary')}
        <button class="outline" data-action="practice">${icon('play',15)} Practice SQL</button>
        <button class="outline" data-action="interview">${icon('interview',17)} Interview Mode</button></div>
    </div></section>
    ${statsCards(s)}
    <div class="dash-grid">
      <section class="card challenge" id="challenge">
        <div class="between"><div><h2>Today’s SQL <em>Challenge</em></h2>
          <p class="sub">${achieved?'Daily goal achieved!':`${entries.filter(e=>completed.includes(e.key)).length} of ${entries.length} planned activities complete`}</p></div>
          <span class="bonus">${icon('bolt',15)} ${data.days[day()]?.bonus?'30 XP earned':'+30 XP daily bonus'}</span>
        </div>
        ${entries.map((e,i)=>row(items.get(e.key),'daily',i,e.review)).join('')}
        ${achieved?'<button class="link" data-action="practice">One More Query '+icon('arrow')+'</button>':''}
        <button class="link" data-view="questions">View all ${questions.length} SQL questions ${icon('arrow',16)}</button>
      </section>${side()}
    </div>
    <div class="tiles overview">
      <section class="card padded"><h2>Module progress</h2>${modules.map(m=>mini(m.title,count(m.list),m.list.length)).join('')}
        <button class="link" data-view="roadmap">View roadmap ${icon('arrow',16)}</button></section>
      <section class="card padded"><h2>Recent activity</h2>${recent.map(({d,key})=>`<div class="recent"><small class="sub">${dateLabel(d)}</small>${go(items.get(key),items.get(key).title)}</div>`).join('')||'<p>Complete a lesson or challenge to start your activity log.</p>'}</section>
      <section class="card padded"><h2>Recommended revision</h2>
        ${revision.slice(0,4).map(q=>`<div class="recent"><small class="sub">${esc(rec(q).reason)} · ${dateLabel(rec(q).due)}</small><button class="link" data-action="revise" data-id="${q.key}">${esc(q.title)}</button></div>`).join('')||'<p>Questions you find difficult will appear here. You can also schedule one from the editor.</p>'}
        <button class="link" data-view="revision">Review schedule ${icon('arrow',16)}</button>
        <hr><h3>Interview practice</h3><p>${data.interviews.length?`Last interview · ${score(data.interviews[0])}% accuracy`:'Try a timed round to measure your readiness.'}</p>
        <button class="outline" data-action="interview">${icon('interview')} Mock Interview</button></section>
    </div>${activity(s)}`;
}
export const score=session=>pct(Object.values(session.answers).filter(Boolean).length,session.keys.length);
function activity(s) {
  const dates=Array.from({length:84},(_,i)=>shift(day(),i-83));
  const cells=dates.map(key=>{
    const ids=data.days[key]?.ids||[];
    const total=prefix=>ids.filter(id=>id.startsWith(prefix)).length;
    const title=`${dateLabel(key)} · ${plural(total('l'),'lesson')} · ${plural(total('q'),'question')} · ${plural(total('p'),'task')}`;
    return `<button class="cell intensity-${Math.min(4,ids.length)}" aria-label="${title}" data-tip="${title}" title="${title}" tabindex="${key===day()?0:-1}"></button>`;
  }).join('');
  const sum=(list,field)=>list.reduce((a,q)=>a+(rec(q)[field]||0),0);
  const perf=topicNames().map(name=>{
    const list=topicList(name);
    return {name,list,checks:sum(list,'attempts'),rate:pct(sum(list,'wins'),sum(list,'attempts'))};
  });
  const tested=perf.filter(x=>x.checks).sort((a,b)=>b.rate-a.rate);
  const times=questions.filter(q=>rec(q).solveTime);
  const avg=times.length?Math.round(sum(times,'solveTime')/times.length):0;
  const checks=sum(questions,'attempts');
  const pairs=[['This week',s.week],['This month',s.month],['Current streak',plural(s.streak,'day')],['Longest streak',plural(s.longest,'day')],
    ['Active days',s.days],['Best day',s.best?dateLabel(s.best)+' · '+data.days[s.best].ids.length:'No activity yet'],
    ['Strongest topic',tested[0]?.name||'No checks yet'],['Needs work',tested.at(-1)?.rate<100?tested.at(-1).name:'No misses yet'],
    ['Check accuracy',checks?pct(sum(questions,'wins'),checks)+'% · '+checks+' checks':'No checks yet'],
    ['Avg. timed solve',avg?Math.floor(avg/60)+'m '+avg%60+'s':'No timed solves']];
  return `<section id="activity" class="card padded" tabindex="-1">
    <div class="between"><h2>Practice activity</h2><button class="link" data-view="questions">SQL Practice ${icon('arrow',16)}</button></div>
    <div class="analytics">
      <div><p class="sub">Last 12 weeks · ${dateLabel(dates[0])} – ${dateLabel(day())}</p>
      <div class="heat" aria-label="Daily activity, use arrow keys for individual days">${cells}</div>
      <div class="between sub"><span id="tip" aria-live="polite">Select a day to see details</span><span class="scale">Less ${[0,1,2,3,4].map(n=>`<i class="intensity-${n}"></i>`).join('')} More</span></div></div>
      <dl>${pairs.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
    <p class="sub">Each activity counts once per day. Accuracy uses checked answers. Timing uses the optional timer before a first verified solution.</p>
    <div class="topic-meters">${perf.map(x=>mini(x.name+(x.checks?' · '+x.rate+'% accuracy':''),count(x.list),x.list.length)).join('')}</div>
  </section>`;
}

// Shared result grid. Text and cell values are always escaped, including
// values typed in the editor or read from imported work.
export function grid(set,{bad=[],sample=false,join=false}={}) {
  const {columns,values}=set;
  return `<div class="grid-scroll" tabindex="0"><table><thead><tr>${columns.map((name,i)=>`<th>${sample?`<button data-sort="${i}">${esc(name)} ↕</button>`:esc(name)}</th>`).join('')}</tr></thead>
    <tbody>${values.map((row,i)=>`<tr class="${bad.includes(i)?'mismatch':join?row.includes(null)?'unmatched':'matched':''}">${row.map(v=>{
      const cell=v===null?'<span class="null">NULL</span>':esc(v);
      return `<td>${sample?`<button data-cell title="Copy value">${cell}</button>`:cell}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table>${values.length?'':'<p class="sub">No rows returned</p>'}</div>`;
}
