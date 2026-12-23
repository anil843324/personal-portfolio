import {questions, topics, rewards, levels, data, done, record, count, todayIds, day, shift,
  localDate, stats, badges, byTopic, plan, due, available, remaining, revisions, pad} from './coding-progress.js';
import {icon,landscape} from './coding-art.js';

export const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const cap = s=>s[0].toUpperCase()+s.slice(1);
export const dateLabel = k=>localDate(k).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const pct=(n,total)=>total ? Math.round(n/total*100) : 0;
const bar=(n,t,label)=>`<progress aria-label="${esc(label)}" max="${t||1}" value="${Math.min(n,t)}"></progress>`;
export const tag=q=>`<span class="tag ${q.difficulty}">${cap(q.difficulty)}</span>`;
export const xpLabel=q=>`<span class="reward">${icon('bolt',14)} ${available(q)} XP</span>`;
export const options=(items,current)=>Object.entries(items).map(([v,label])=>`<option value="${v}" ${v===String(current)?'selected':''}>${esc(label)}</option>`).join('');
export const navItems={dashboard:['Dashboard','grid'],roadmap:['Learning Roadmap','map'],questions:['All Questions','list'],bookmarks:['Bookmarks','bookmark'],revision:['Revision','reset'],achievements:['Achievements','trophy']};
export function nav(view) {
  return Object.entries(navItems).map(([key,[label,symbol]])=>`<button data-view="${key}" ${key===view?'aria-current="page"':''}>${icon(symbol,17)}${label}</button>`).join('');
}
export function indicators(s) {
  return `<button data-action="activity" title="Current streak">${icon('fire')}${s.streak} <span>${s.streak===1?'day':'days'}</span></button>
    <button data-view="achievements" title="Experience and level">${icon('bolt')}${s.xp} XP <span class="level">Lvl ${s.level}</span></button>`;
}
export const bookmark=(q)=>`<button class="icon-btn mark" data-action="bookmark" data-id="${q.id}" aria-label="Bookmark question ${q.id}" aria-pressed="${!!record(q.id).bookmark}" title="Bookmark">${icon('bookmark')}</button>`;
export const state=q=>done.has(q.id) ? (record(q.id).passed?'Examples Passed':'Manually Completed') :
  record(q.id).attempted?'In Progress':'Not Started';
export function row(q,kind='list',i=0) {
  const r=record(q.id),complete=done.has(q.id),daily=kind==='daily';
  const review=kind==='review' || (daily && due(q.id));
  const practiced=todayIds().includes(q.id);
  const checked=complete && (!daily || practiced);
  const task=review?'Start Revision':complete?'Practice Again':r.attempted?'Resume':'Start';
  const action=review?'revise':complete?'practice':'open';
  return `<div class="problem-row ${daily?'daily':''}" data-id="${q.id}">
    <span class="number ${checked?'solved':r.attempted?'started':''}">${checked?icon('check',16):daily?pad(i+1):'#'+q.id}</span>
    <div class="row-title">
      <button class="title-btn" data-action="open" data-id="${q.id}">${esc(q.title)}</button>
      <div class="meta">${!daily && checked?'#'+q.id+' · ':''}${topics[q.category]} <span>·</span> ${icon('time',13)} ~${({easy:8,medium:15,hard:25})[q.difficulty]} min
        ${(!daily||r.attempted||complete)?`<span class="${complete?'green':r.attempted?'blue':''}">${state(q)}</span>`:''}
        ${r.due?`<span class="orange">${due(q.id)?'Needs Revision':'Review '+dateLabel(r.due)}</span>`:''}
      </div>
    </div>
    ${tag(q)}${xpLabel(q)}${daily?'':bookmark(q)}
    <button class="outline row-go" data-action="${action}" data-id="${q.id}">${task} ${icon('arrow',15)}</button>
  </div>`;
}
function statsCards(s) {
  const n=done.size,t=questions.length,goal=data.goal,k=todayIds().length;
  const weekday=Array.from({length:7},(_,i)=>{
    const key=shift(s.weekStart,i), active=!!data.days[key];
    return `<span title="${dateLabel(key)}" class="${key===day()?'current':''} ${active?'active':''}">${active?icon('check',13):'MTWTFSS'[i]}</span>`;
  }).join('');
  return `<section class="stats" aria-label="Practice statistics">
    <button class="card overall" data-view="questions">
      <span class="card-label">Overall progress</span>
      <span class="big">${n}<small> / ${t}</small></span>
      <span class="sub">${t-n} remaining</span>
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
  const list=badges().slice(0,7);
  return list.find(b=>!b.unlocked) || badges().find(b=>!b.unlocked);
}
function side() {
  const m=milestone(),n=questions.filter(q=>due(q.id)).length;
  return `<aside>
    <button class="card milestone" data-view="achievements">
      <span class="emblem">${icon('medal',32)}</span>
      <span><span class="eyebrow">${m?'Next milestone':'Collection complete'}</span>
      <strong>${m?m.name:'All badges unlocked'}</strong><span class="sub">${m?m.n+' / '+m.total+' '+(m.total===1?m.label.replace('questions','question'):m.label):'Explore achievements'}</span></span>${icon('right')}</button>
    <section class="card padded">
      <h2>Difficulty breakdown</h2>
      ${Object.keys(rewards).map(d=>{
        const list=questions.filter(q=>q.difficulty===d),n=count(list);
        return `<button class="breakdown ${d}" data-difficulty="${d}"><span class="between"><b>${cap(d)}</b>${n} / ${list.length}</span>${bar(n,list.length,d)}</button>`;
      }).join('')}
    </section>
    <button class="card review-note row" data-view="revision">${icon('reset')} ${n?'Due for revision · '+n:'No revisions due'} ${icon('arrow',16)}</button>
  </aside>`;
}
export function activity(s) {
  const dates=Array.from({length:84},(_,i)=>shift(day(),i-83));
  const cells=dates.map(key=>{
    const n=data.days[key]?.ids.length||0, title=`${dateLabel(key)} · ${n} question${n===1?'':'s'} completed`;
    return `<button class="cell intensity-${Math.min(4,n)}" aria-label="${title}" data-tip="${title}" title="${title}" tabindex="${key===day()?0:-1}"></button>`;
  }).join('');
  const performance=Object.entries(topics).map(([key,name])=>{
    const tested=byTopic(key).map(q=>record(q.id)).filter(r=>r.attempts);
    const total=tested.reduce((a,r)=>a+r.attempts,0);
    const wins=tested.reduce((a,r)=>a+(r.successes||0),0);
    return {name,rate:wins/total,total};
  }).filter(o=>o.total).sort((a,b)=>b.rate-a.rate);
  const metric=p=>p?`${p.name} · ${Math.round(p.rate*100)}%`:'No checks yet';
  const times=Object.values(data.records).map(r=>r.solveTime).filter(Boolean);
  const average=times.length ? Math.round(times.reduce((a,b)=>a+b,0)/times.length) : null;
  const best=s.best?dateLabel(s.best)+' · '+data.days[s.best].ids.length:'No activity yet';
  const pairs=[['This week',s.week],['This month',s.month],['Current streak',s.streak+' days'],['Longest streak',s.longest+' days'],['Active days',s.days],['Best day',best],
    ['Strongest topic',performance.length>1?metric(performance[0]):'Compare two topics'],['Weakest topic',performance.length>1 && performance.at(-1).rate<performance[0].rate?metric(performance.at(-1)):'No difference yet'],
    ['Avg. active time',average?Math.floor(average/60)+'m '+average%60+'s':'No timings yet'],['For revision',questions.filter(q=>record(q.id).due).length]];
  return `<section id="activity" class="card padded" tabindex="-1">
    <div class="between"><h2>Practice activity</h2><button class="link" data-view="roadmap">Topic progress ${icon('arrow',16)}</button></div>
    <div class="analytics">
      <div><p class="sub">Last 12 weeks · ${dateLabel(dates[0])} – ${dateLabel(day())}</p>
      <div class="heat" aria-label="Daily activity, use arrow keys for individual days">${cells}</div>
      <div class="between sub"><span id="tip" aria-live="polite">Select a day to see details</span><span class="scale">Less ${[0,1,2,3,4].map(n=>`<i class="intensity-${n}"></i>`).join('')} More</span></div></div>
      <dl>${pairs.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
    <p class="sub">Each day counts distinct questions, including successful reviews. Topic rates use passed example checks per attempt. Time covers active practice before a first completion.</p>
  </section>`;
}
export function dashboard(s) {
  const h=new Date().getHours(), greeting=h<12?'morning':h<18?'afternoon':'evening';
  const today=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  const ids=plan(), n=todayIds().length, achieved=n>=data.goal;
  const line=done.size===questions.length?'You’ve completed every question. Keep your skills sharp with a review.':
    achieved?'Daily goal achieved! Great work today.':!done.size?'Start with one question and build your interview skills.':
    s.streak>1?`You’re on a ${s.streak}-day streak. Keep it going with today’s challenge.`:
    `${data.goal-n} more ${data.goal-n===1?'question':'questions'} to reach your goal today.`;
  return `<section class="hero">
    ${landscape()}<div class="hero-copy">
      <div class="eyebrow">${icon('calendar',15)} ${today}</div>
      <h1>Good ${data.name?greeting+', ':''}<em>${data.name?esc(data.name):greeting}!</em></h1>
      <p>${line}</p>
      <div class="row"><button class="primary" data-action="continue">${achieved?'Solve One More':'Continue Practising'} ${icon('arrow')}</button>
      <button class="outline" data-action="interview">${icon('interview',17)} Interview Mode</button></div>
    </div>
  </section>
  ${statsCards(s)}
  <div class="dash-grid">
    <section class="card challenge" id="challenge">
      <div class="between">
        <div><h2>Today’s <em>Challenge</em></h2><p class="sub">${achieved?'Daily goal achieved! Great work today.':`${ids.filter(id=>todayIds().includes(id)).length} of ${ids.length} planned questions solved today`}</p></div>
        <span class="bonus">${icon('bolt',15)} ${data.days[day()]?.bonus?'30 XP earned':'+30 XP daily bonus'}</span>
      </div>
      ${ids.map((id,i)=>row(questions[id-1],'daily',i)).join('')}
      <button class="link" data-view="questions">View all ${questions.length} questions ${icon('arrow',16)}</button>
    </section>
    ${side()}
  </div>${activity(s)}`;
}
const heading=(a,b,desc)=>`<div class="heading"><h1>${a} <em>${b}</em></h1><p>${desc}</p></div>`;
export function roadmap() {
  return heading('Learning','Roadmap','Start with Strings and Arrays, or choose any topic. A question can teach more than one pattern.')+
    `<div class="tiles">${Object.entries(topics).map(([key,name],i)=>{
      const list=byTopic(key), n=count(list), t=list.length;
      return `<article class="card padded topic"><div class="between"><span class="symbol">${icon(key,23)}</span><span class="eyebrow">${n===t?icon('check')+' Complete':pad(i+1)+(i<2?' · Recommended':'')}</span></div>
        <h2>${name}</h2><div class="between sub">${n} of ${t} completed <b>${pct(n,t)}%</b></div>
        ${bar(n,t,name)}<div class="between sub">${t-n} remaining <button class="link" data-topic="${key}">${n===t?'Review':n?'Continue':'Start'} ${icon('arrow',16)}</button></div></article>`;
    }).join('')}</div>`;
}
export function gallery(s) {
  const list=badges(s);
  return heading('Your','Achievements',`${list.filter(b=>b.unlocked).length} of ${list.length} unlocked · Level ${s.level} · ${levels[s.level-1]} · ${s.xp} XP`)+
    `<div class="tiles">${list.map(b=>`<article class="card padded badge-card ${b.unlocked?'won':''}">
    <div class="between"><span class="emblem">${icon(b.id>10?'medal':b.id>6?'fire':b.id%2?'star':'trophy',29)}</span>
    <span class="eyebrow">${icon(b.unlocked?'check':'lock',14)} ${b.unlocked?'Unlocked':'Locked'}</span></div>
    <h2>${b.name}</h2><p>${b.total} ${b.total===1?b.label.replace('questions','question'):b.label}</p>
    ${bar(b.n,b.total,b.name)}<span class="sub">${Math.min(b.n,b.total)} / ${b.total}</span></article>`).join('')}</div>`;
}
export const defaultFilters=()=>({search:'',difficulty:'all',topic:'all',status:'all',bookmarked:false,revision:false,sort:'number',page:1});
export function filtered(f,view) {
  const list=questions.filter(q=>{
    const r=record(q.id),text=`#${q.id} ${q.title} ${q.topics.map(t=>topics[t]).join(' ')}`.toLowerCase();
    return (f.difficulty==='all'||q.difficulty===f.difficulty) && (f.topic==='all'||q.topics.includes(f.topic))
      && (!(view==='bookmarks'||f.bookmarked)||r.bookmark) && (!f.revision||r.due)
      && (f.status==='all'|| (f.status==='Completed'?done.has(q.id):f.status==='Needs Revision'?!!r.due:state(q)===f.status))
      && text.includes(f.search.trim().toLowerCase());
  });
  if(f.sort==='title') list.sort((a,b)=>a.title.localeCompare(b.title));
  if(f.sort==='difficulty') list.sort((a,b)=>rewards[b.difficulty]-rewards[a.difficulty]);
  if(f.sort==='unfinished') list.sort((a,b)=>Number(done.has(a.id))-Number(done.has(b.id)));
  if(f.sort==='xp') list.sort((a,b)=>available(b)-available(a));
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
  return heading(view==='questions'?'All':'Your',view==='questions'?'Questions':'Bookmarks',`${done.size} of ${questions.length} questions completed`)+
    `<div class="filters card">
    <label class="search">${icon('search')}<input id="search" type="search" aria-label="Search questions" placeholder="Search questions, number or topic" value="${esc(f.search)}"></label>
    <select data-filter="difficulty" aria-label="Difficulty">${options({all:'All difficulties',easy:'Easy',medium:'Medium',hard:'Hard'},f.difficulty)}</select>
    <select data-filter="topic" aria-label="Topic">${options({all:'All topics',...topics},f.topic)}</select>
    <select data-filter="status" aria-label="Status">${options({all:'All statuses',...Object.fromEntries(statuses.map(v=>[v,v]))},f.status)}</select>
    <select data-filter="sort" aria-label="Sort questions">${options({number:'Question number',title:'Title A–Z',difficulty:'Hardest first',unfinished:'Unsolved first',xp:'Highest XP'},f.sort)}</select>
    <div class="row">${view==='bookmarks'?'':`<label><input type="checkbox" data-filter="bookmarked" ${f.bookmarked?'checked':''}> Bookmarked</label>`}
    <label><input type="checkbox" data-filter="revision" ${f.revision?'checked':''}> Needs Revision</label>
    <button class="link" id="resetFilters" data-action="reset-filters" aria-label="Reset all filters">${icon('reset',16)} Reset filters</button></div></div>
    <section id="results" aria-label="Filtered questions">${results(f,view)}</section>`;
}
export function revision(filter) {
  const groups={
    due:['Due Today',q=>record(q.id).due===day()],
    overdue:['Overdue',q=>record(q.id).due<day()],
    future:['Upcoming',q=>record(q.id).due>day()],
    completed:['Revision Completed',q=>revisions(record(q.id))>0],
    more:['Attempted & saved',q=>record(q.id).attempted || record(q.id).bookmark || done.has(q.id)]
  };
  const lists=Object.values(groups).map(([,fn])=>questions.filter(fn));
  const first=[...lists[1],...lists[0],...lists[4],...lists[2]][0];
  const chosen=questions.filter(groups[filter][1]).sort((a,b)=>(record(a.id).due||'').localeCompare(record(b.id).due||''));
  return heading('Spaced','Revision','Review after 1, 3, 7 and 14 days. Pass the examples on or after a scheduled date to earn 5 XP.')+
    `<div class="between"><p>${stats().revisionCount} scheduled reviews completed</p>${first?`<button class="primary" data-action="revise" data-id="${first.id}">Start Revision ${icon('arrow')}</button>`:''}</div>
    <div class="row groups">${Object.entries(groups).map(([key,[name]],i)=>`<button data-group="${key}" class="outline" aria-pressed="${filter===key}">${name} · ${lists[i].length}</button>`).join('')}</div>
    <div class="card">${chosen.map(q=>row(q,'review')+(filter==='completed'?`<p class="history">Reviewed ${record(q.id).history.map(dateLabel).join(' · ')}</p>`:'')).join('')||
    '<p class="empty">Nothing in this group yet. Schedule a review from any question, or practise an earlier attempt.</p>'}</div>`;
}
