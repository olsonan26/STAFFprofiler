// The only public data in this UI are invented fixed examples. There is no employee intake,
// network request, chart engine, preference prediction, or access to the private source catalogue.
export const COMPANY_CHOICES=Object.freeze([{id:'harbor',name:'Harbor Studio',kind:'Design studio'},{id:'oak',name:'Oak Workshop',kind:'Project team'}]);
export const SAMPLE_TEAM=Object.freeze([
 {id:'sam',name:'Sam · sample teammate',role:'Project coordinator',work:'Keeps project handoffs moving.',feedback:'I sometimes receive instructions after work has started.',share:'Shared for the next team check-in.',question:'Which details would make the next handoff easier?'},
 {id:'riley',name:'Riley · sample teammate',role:'Team member',work:'Coordinates the last project review.',feedback:'It is not always clear who owns the final handoff.',share:'Shared for the next team check-in.',question:'Who should own the handoff, and how will we know it is done?'}
]);
export const SCENARIOS=Object.freeze([
 {id:'handoffs',title:'Handoffs are getting missed.',summary:'Clarify who does what.',observations:['Sam says instructions often arrive after work has started.','Riley says it is unclear who owns the final handoff.'],question:'Where does the handoff become unclear, and what would make the next one easier?',action:'At the next handoff, agree on the owner, due date, and what “done” looks like.'},
 {id:'workload',title:'Workload feels uneven.',summary:'Talk about how much work people have.',observations:['Sam says interruptions keep piling up.','Riley says there is extra capacity on some mornings.'],question:'Which tasks or interruptions are taking more time than expected, and what could we share differently?',action:'At the next check-in, list the team’s current tasks and agree on one small change to try.'},
 {id:'meetings',title:'Meetings go in circles.',summary:'Make the next meeting more useful.',observations:['Sam says decisions are often hard to find later.','Riley says it is difficult to tell what happens next.'],question:'What could we do at the end of a meeting so everyone knows the decision and next step?',action:'Close the next meeting by reading back one decision, its owner, and the next check-in date.'}
]);
export const OWNERS=['Team lead','Team together','Meeting facilitator'];
export const REVISIT_DAYS=[3,7,14];
export const STORE='staffprofiler.publicSample.v1';
export const ROUTES=['home','how','company','setup','team','note-sam','note-riley','check-ins','scenario-handoffs','scenario-workload','scenario-meetings','personal-example','sample-report','sample-year','sample-month'];
const byId=(list,id)=>list.find(x=>x.id===id);
export const dateISO=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
export const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00'));
export function parseState(text){
 let raw;try{raw=JSON.parse(text||'null')}catch{}
 const company=byId(COMPANY_CHOICES,raw?.company)?.id||null;
 const p=raw?.plan;
 const plan=byId(SCENARIOS,p?.scenario)&&OWNERS.includes(p?.owner)&&REVISIT_DAYS.includes(p?.days)&&validDate(p?.savedOn)&&validDate(p?.revisitDate)
   ? {scenario:p.scenario,owner:p.owner,days:p.days,savedOn:p.savedOn,revisitDate:p.revisitDate}:null;
 return {company,team:!!company&&raw?.team===true,plan};
}
export const makePlan=(scenario,owner,days,previous)=> {
 if(!byId(SCENARIOS,scenario)||!OWNERS.includes(owner)||!REVISIT_DAYS.includes(days))throw Error('Choose an available example.');
 const same=previous?.scenario===scenario&&previous?.days===days;
 return {scenario,owner,days,savedOn:same?previous.savedOn:dateISO(),revisitDate:same?previous.revisitDate:dateISO(days)};
};
export const normalizeRoute=hash=>ROUTES.includes(hash.replace(/^#/,''))?hash.replace(/^#/,''):'home';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(route,label,secondary=false)=>`<a class="btn${secondary?' secondary':''}" href="#${route}">${esc(label)}</a>`;
const button=(action,label,id='',secondary=false)=>`<button type="button" class="btn${secondary?' secondary':''}" data-action="${action}"${id?` data-id="${esc(id)}"`:''}>${esc(label)}</button>`;
const title=(name,summary,label='YOUR WORKSPACE')=>`<header><p class="eyebrow">${esc(label)}</p><h1>${esc(name)}</h1><p class="lede">${esc(summary)}</p></header>`;
const caution=(s)=>`<aside class="notice"><p>${esc(s)}</p></aside>`;
const crumb=(r,l)=>`<a class="crumb" href="#${r}">← ${esc(l)}</a>`;
const selected=(values,active,label=v=>v)=>values.map(v=>`<option value="${esc(v)}" ${String(v)===String(active)?'selected':''}>${esc(label(v))}</option>`).join('');
const labelDate=iso=>new Date(iso+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const monthNames=Array.from({length:12},(_,i)=>new Date(2000,i,1).toLocaleDateString('en-US',{month:'long'}));
const date=new Date();
function init(){
 const main=document.getElementById('content'),nav=document.getElementById('nav'),notice=document.getElementById('notice'),dialog=document.getElementById('confirm');
 let state;try{state=parseState(localStorage.getItem(STORE))}catch{state=parseState(null)}
 let readingYear=date.getFullYear(),readingMonth=date.getMonth()+1;
 const navItems=[['home','Home','⌂'],['company','My company','▣'],['team','My team','◎'],['check-ins','Check-ins','✓']];
 function go(r){if(normalizeRoute(location.hash)===r){render(true)}else{location.hash=r}}
 function save(next,message){
   const safe=parseState(JSON.stringify(next));
   try{localStorage.setItem(STORE,JSON.stringify(safe));state=safe;notice.textContent=message;return true}
   catch{notice.textContent='This browser could not save the example.';main.insertAdjacentHTML('afterbegin',caution('This browser could not save the example. You can still read the sample.'));return false}
 }
 const company=()=>byId(COMPANY_CHOICES,state.company);
 function savedCard(){
   const p=state.plan;if(!p)return '';
   const s=byId(SCENARIOS,p.scenario);
   return `<section class="card" aria-label="Saved sample plan"><p class="eyebrow">SAVED ON THIS BROWSER</p><h2>Your next check-in</h2><h3>${esc(s.title)}</h3><p>${esc(s.question)}</p><p><strong>Follow-up:</strong> ${esc(p.owner)} · ${esc(labelDate(p.revisitDate))}</p><div class="row">${link('scenario-'+p.scenario,'Continue my sample plan')}${button('ask-clear','Clear sample plan','',true)}</div></section>`;
 }
 function home(){return title('Welcome to Staff Profiler','See the work your team is sharing, ask better questions, and agree on what to do next.')+
   `<section class="hero"><p class="eyebrow">TRY THE WORKSPACE</p><h2>Start with the right conversation.</h2><p>Walk through a fictional team situation. Learn how to turn what people have said into one practical next step.</p>${link('how','See how it works')}</section>`+
   savedCard()+`<div class="grid"><section class="card"><h2>My company</h2><p>Keep work and check-ins organized by company. Try it with a fictional company; no real details needed.</p>${link(state.company?'company':'setup',state.company?'View my company':'Add my company',true)}</section><section class="card"><h2>My team</h2><p>See what teammates have shared about their work and what they want to talk about.</p>${link('team','View my team',true)}</section></div>`;
 }
 function how(){return crumb('home','Home')+title('See how it works','Try the steps with the fictional Harbor Studio team.','QUICK START')+
   `<ol class="steps"><li><strong>Start with what people said.</strong> Read their shared work notes, not assumptions about them.</li><li><strong>Ask one clear question.</strong> Give everyone a chance to say what would help.</li><li><strong>Agree on one next step.</strong> Pick someone to follow up and decide when to check back.</li></ol><section class="card"><h2>Choose a team situation</h2><p>No birth details, employee records or sign-up.</p>${scenarios()}</section>`;
 }
 function scenarios(){return '<div class="choices">'+SCENARIOS.map(s=>`<a class="choice" href="#scenario-${s.id}"><span><strong>${esc(s.title)}</strong><small>${esc(s.summary)}</small></span><span aria-hidden="true">→</span></a>`).join('')+'</div>'}
 function setup(){return crumb('company','My company')+title('Add my company','This screen shows how company setup works. Choose a fictional workspace instead of entering real details.')+
   caution('Real company creation, logins and employee records are unavailable in this public preview.')+
   `<section class="card"><h2>Choose a sample company</h2><div class="choices">${COMPANY_CHOICES.map(c=>`<button class="choice" data-action="select-company" data-id="${c.id}"><span><strong>${esc(c.name)}</strong><small>${esc(c.kind)} · fictional example</small></span><span aria-hidden="true">→</span></button>`).join('')}</div></section>`;
 }
 function companyPage(){const c=company();return title('My company','Keep company information and team follow-ups together.')+
   (!c?`<section class="card empty"><h2>No company in this example yet</h2><p>Choose a sample company first. You can then learn how team notes and check-ins fit together.</p>${link('setup','Add my company')}</section>`:
   `<section class="card"><span class="pill">Fictional company</span><h2>${esc(c.name)}</h2><p>${esc(c.kind)}</p><p>Company overview: see your sample team’s shared work notes, not a staff rating.</p><div class="row">${link('team','View my team')}${link('check-ins','View my check-ins',true)}${link('setup','Switch sample company',true)}</div></section>`)+
   caution('Private company records and advanced reports require separate access. They are not loaded in this preview.');
 }
 function teamPage(){return title('My team','Read only the fictional work notes teammates have chosen to share.')+
   (!state.team?`<section class="card empty"><h2>No sample team loaded yet</h2><p>Try a fictional team to see how shared notes, conversations and follow-ups work. Nothing about a real employee is needed.</p>${button('load-team','Load fictional team')}${!company()?'<p class="muted">This also selects the fictional Harbor Studio company.</p>':''}</section>`:
   `<section class="card"><p class="eyebrow">${esc(company().name)} · FICTIONAL TEAM</p><h2>Shared work notes</h2>${SAMPLE_TEAM.map(p=>`<div class="person-row"><div><h3>${esc(p.name)}</h3><p>${esc(p.role)} · ${esc(p.work)}</p></div>${link('note-'+p.id,'View shared notes for '+p.name.split(' · ')[0],true)}</div>`).join('')}</section>`)+
   caution('The notes show fictional contributions, not personal readings, staff rankings, predicted performance or suitability.');
 }
 function note(id){const p=byId(SAMPLE_TEAM,id);if(!p||!state.team)return teamPage();return crumb('team','My team')+title('Shared work notes',p.name,'FICTIONAL TEAMMATE')+
   `<section class="card"><h2>Work they are helping with</h2><p>${esc(p.role)} · ${esc(p.work)}</p></section><section class="card"><h2>What they chose to share</h2><p>“${esc(p.feedback)}”</p><small>${esc(p.share)}</small><div class="question"><p><strong>A question to ask together</strong></p><p>${esc(p.question)}</p></div>${link('scenario-handoffs','Plan a team check-in')}</section>`;
 }
 function checkIns(){return title('Check-ins','Agree on a practical change, then check whether it helped.')+savedCard()+
   (!state.plan?`<div class="card"><h2>No check-in saved yet</h2><p>Try an example to create a follow-up plan.</p></div>`:'')+
   `<section class="card"><h2>Choose a situation</h2>${scenarios()}</section>`;
 }
 function scenario(id){const s=byId(SCENARIOS,id);if(!s)return checkIns();const p=state.plan?.scenario===id?state.plan:null;
   return crumb('check-ins','Check-ins')+title('Your next check-in',s.title,'FICTIONAL TEAM SITUATION')+
   `<section class="card"><h2>What the team has said</h2><ul>${s.observations.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>
   <div class="question"><p class="eyebrow">ONE QUESTION TO ASK</p><p><strong>${esc(s.question)}</strong></p></div><h2>One small thing to try</h2><p>${esc(s.action)}</p></section>
   <section class="card"><h2>Agree on a follow-up</h2><div class="grid"><label class="label">Who owns the follow-up?<select id="owner">${selected(OWNERS,p?.owner||OWNERS[0])}</select></label><label class="label">Check back in<select id="days">${selected(REVISIT_DAYS,p?.days||7,d=>d===7?'1 week':d===14?'2 weeks':'3 days')}</select></label></div><div class="row">${button('save-plan','Save sample plan',id)}${link('how','Choose another situation',true)}</div><small>Saves only these fictional choices in this browser.</small></section>`;
 }
 const personalNote='This is a fictional reading layout, not a calculated reading or a prediction. No real personal details or private interpretation catalogue is loaded. It is separate from team management.';
 const reflectionTopics=[
   ['First impressions I notice','Reflect on how I begin a conversation.','What happens when I meet someone or join a new group?','Notice one moment when I felt comfortable or unsure.'],
   ['How I come across','Think about how my words and actions are received.','When have I felt understood, and what helped?','Ask someone I trust for feedback if I want it.'],
   ['How I approach things','Notice the choices I make when I start or solve something.','When do I prefer to make a plan, and when do I prefer to try things out?','Choose one task and notice which approach feels useful.'],
   ['What matters to me','Make time to reflect on personal priorities.','What is important to me right now, and why?','Set aside a little time for one priority.'],
   ['Habits I notice','Look at routines that I can observe in my own life.','Which habit is helping me, and which habit might I like to change?','Try one small adjustment and check whether it helps.'],
   ['Strengths I choose to build','Think about skills I would like to practice.','What have I enjoyed learning, and what would I like to get better at?','Choose a small way to practice that skill.']
 ];
 const yearTopics=[
   ['How I feel about this year','Pause to consider what this period means to me.','How do I feel about this year based on what I have actually experienced?','Name one feeling without judging it.'],
   ['What I want to notice this year','Think about the situations I want to pay attention to.','What changes, commitments or opportunities are actually present in my life?','Write down one thing I would like to check on later.'],
   ['How I want to approach the year','Choose a direction without treating the year as fixed.','What is one thing I can do to make room for what matters?','Try a small step that is within my control.']
 ];
 const monthTopics=[
   ['How I feel this month','Notice how I am experiencing this month, if it is underway.','What am I feeling now, and what might help me reflect on it?','Make a little space to check in with myself.'],
   ['What I am noticing this month','Look at real circumstances rather than forecast them.','What has changed in my everyday life, or what is coming up on my calendar?','Choose one real event or commitment to prepare for.'],
   ['How I want to approach this month','Decide how to use my time and attention.','What can I choose to do differently this month?','Pick a manageable action and review how it goes.']
 ];
 function personalExample(){return crumb('home','Back to Home')+title('Fictional personal reading example','Explore the layout of a personal reflection, separately from managing a team.','SEPARATE PERSONAL EXAMPLE')+
   caution(personalNote)+`<section class="card"><p class="eyebrow">ONE FICTIONAL PERSON</p><h2>Taylor · sample reader</h2><p>Taylor chose to reflect on managing their time and keeping a routine that matters to them.</p><div class="row">${link('sample-report','View sample personal report')}${link('sample-year','Read a year',true)}${link('sample-month','Read a month',true)}</div></section>`;
 }
 function topicCards(topics){
   return topics.map(([heading,why,question,action],i)=>`<section class="card reflection-card" aria-labelledby="topic-${i}"><h2 id="topic-${i}" tabindex="-1">${esc(heading)}</h2><p class="muted">${esc(why)}</p><div class="question"><p class="eyebrow">A QUESTION FOR ME</p><p><strong>${esc(question)}</strong></p></div><p><strong>One thing I could try:</strong> ${esc(action)}</p></section>`).join('');
 }
 function personalReading(route){const isYear=route==='sample-year',isMonth=route==='sample-month',period=isMonth?`${monthNames[readingMonth-1]} ${readingYear}`:isYear?String(readingYear):'Sample personal report';
   const topics=isMonth?monthTopics:isYear?yearTopics:[...reflectionTopics,...yearTopics];
   return crumb('personal-example','Personal reading example')+title(period,'Taylor · fictional reader','PERSONAL REFLECTION SAMPLE')+
   caution(personalNote)+
   `<section class="card"><h2>${isMonth?'Choose a month and year':'Choose a year'}</h2><div class="grid"><label class="label">Year<select id="reading-year">${selected([date.getFullYear()-1,date.getFullYear(),date.getFullYear()+1],readingYear)}</select></label>${isMonth?`<label class="label">Month<select id="reading-month">${selected(Array.from({length:12},(_,i)=>i+1),readingMonth,m=>monthNames[m-1])}</select></label>`:''}</div><small>This changes the period you want to reflect on; the sample prompts are not forecasts.</small></section>`+
   `<section class="card"><h2>Report topics</h2><p>Jump to a topic that interests you.</p><div class="topic-list">${topics.map(([heading],i)=>button('topic',heading,String(i),true)).join('')}</div></section>`+
   (isYear||isMonth?topicCards(topics):topicCards(reflectionTopics)+`<p class="eyebrow">YEAR TO EXPLORE · ${readingYear}</p>`+topicCards(yearTopics).replace(/topic-(\d+)/g,(_,i)=>'topic-'+(+i+reflectionTopics.length)))+
   `<div class="row">${link('sample-report','View sample personal report',true)}${link('sample-year','Read a year',true)}${link('sample-month','Read a month',true)}${button('print','Print sample','',true)}</div>`;
 }
 function render(focus=false){
   const route=normalizeRoute(location.hash);
   document.title='Staff Profiler · '+({'home':'Home','company':'My company','team':'My team','check-ins':'Check-ins','setup':'Add my company','how':'See how it works'}[route]||'Fictional example');
   const active=route.startsWith('note-')?'team':route.startsWith('scenario-')?'check-ins':route==='setup'?'company':route==='how'?'home':route;
   nav.innerHTML=navItems.map(([r,name,icon])=>`<a href="#${r}"${active===r?' aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${icon}</span>${name}</a>`).join('');
   main.innerHTML=route==='home'?home():route==='how'?how():route==='setup'?setup():route==='company'?companyPage():route==='team'?teamPage():route.startsWith('note-')?note(route.slice(5)):route==='check-ins'?checkIns():route.startsWith('scenario-')?scenario(route.slice(9)):route==='personal-example'?personalExample():personalReading(route);
   if(focus){main.focus();window.scrollTo(0,0)}
 }
 function askClear(){dialog.innerHTML='<h2 id="confirm-title">Clear the saved sample plan?</h2><p>Only the practice plan on this browser will be removed. Your sample company and team will stay.</p><form method="dialog" class="row"><button class="btn secondary" value="cancel">Keep sample</button><button type="button" class="btn" data-action="clear-plan">Clear sample</button></form>';dialog.showModal()}
 document.addEventListener('click',e=>{
   const t=e.target.closest('[data-action]');if(!t)return;
   const a=t.dataset.action,id=t.dataset.id;
   if(a==='skip'){e.preventDefault();main.focus();return}
   if(a==='select-company'&&byId(COMPANY_CHOICES,id)){if(save({...state,company:id,team:state.company===id&&state.team},'Sample company selected.'))go('company')}
   if(a==='load-team'){if(save({...state,company:state.company||'harbor',team:true},'Fictional team loaded.'))render()}
   if(a==='save-plan'){let plan;try{plan=makePlan(id,document.getElementById('owner').value,Number(document.getElementById('days').value),state.plan)}catch{return}if(save({...state,plan},'Sample plan saved.'))go('check-ins')}
   if(a==='ask-clear')askClear();
   if(a==='clear-plan'){if(save({...state,plan:null},'Sample plan cleared.')){dialog.close();render()}}
   if(a==='topic'&&/^[0-8]$/.test(id||'')){const h=document.getElementById('topic-'+id);if(h){h.focus({preventScroll:true});h.scrollIntoView({block:'start'})}}
   if(a==='print')window.print();
 });
 main.addEventListener('change',e=>{
   if(e.target.id==='reading-year'){const y=Number(e.target.value);if([date.getFullYear()-1,date.getFullYear(),date.getFullYear()+1].includes(y))readingYear=y;render()}
   if(e.target.id==='reading-month'){const m=Number(e.target.value);if(m>=1&&m<=12)readingMonth=m;render()}
 });
 window.addEventListener('hashchange',()=>render(true));
 render();
}
if(typeof document!=='undefined')init();
