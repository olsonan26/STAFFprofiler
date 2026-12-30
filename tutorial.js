import {icon} from './icons.js';
import {DASHBOARD_LESSONS,REPORT_LESSONS,WORKSPACE_LESSONS} from './tutorial-content.js';

// Help and the guided tour share these explanations.
export const RESULTS_GUIDE=[
 ['.pressure-views','Switch between the full timeline and one month','Overview shows the company graph and everyone’s timeline. Sample month readings investigates the selected month: individual percentages, colour runs, annual bars, letters, and reports. Green people can be reviewed there too.'],
 ['.results-summary','See whose charts are being compared','The reference is the fictional chart used as the comparison starting point. A sample group chart comparison excludes the reference from the other chart rows. Without a reference, compatibility is unavailable. The summary shows the included population.'],
 ['[data-chart-sort]','Read the two name-comparison bars','The name-rule sorting option orders fictional charts by the existing mathematical comparison weight. It does not rank people’s abilities or relationship quality. Name gives an alphabetical view. Full Name and Called Name retain separate bars; Called Name does not break Full Name ties. Applicant placements retain their additional sorting options.'],
 ['[data-list-search]','Find someone in this review','Search the displayed job results without editing records or changing scores. The company average still uses the complete comparison population, rather than just the names visible after searching.'],
 ['.company-pressure-row','Read the group’s average chart value','The graph averages eligible monthly indices. Red contributes the share of PM, PME, and MCOM channels flagged: one of three is 33.3%, two is 66.7%, and three is 100%. Amber contributes 25%; Green contributes 0%. Missing calculations are excluded. This chart index does not measure stress or productivity.'],
 ['[data-chart-pressure-metric]','Choose what the graph shows','Average number-rule weight retains the original company index. Share of sample chart colors displays the checkbox colours. Share with red number rules measures the percentage of eligible people with a red month; Sample charts with red rules shows their headcount. Colour shares differ from the weighted pressure average.'],
 ['.pressure-color-controls','Choose colors on the graph','Tick one colour or several for their monthly graph shares. The selected month shows counts and percentages; bar tooltips give each month’s breakdown. All monthly cells count, including those before a birthday. Hidden colours stay in the denominator. These checkboxes control the graph, while Monthly colour filters people.'],
 ['[data-chart-review-period]','Choose a month to review','Review month sets the month used by people filters and highlights its timeline cells. Annual bars and letters use that month’s year. Clicking a graph bar selects its month and opens Sample month readings. Charts and reports opened from results follow the review year.'],
 ['[data-chart-review-color]','Filter by the color for one month','Monthly colour finds Red-only, Amber-only, Green-only, or combined Red + Amber people for the selected month. All colours removes this restriction. It filters people without recolouring charts or recalculating the company average.'],
 ['[data-chart-review-annual]','Filter by yearly chart marks','Annual bars checks exact 11, 13, or 16 stages in the PYE top bar and PY bottom bar. Choose either, both, any, or no such bars. Annual bars are separate from monthly colours. The orange PY 9 bar is context and does not qualify as an annual 11/13/16 bar.'],
 ['[data-chart-review-letters]','Find letters in name rows','A/J/S letters checks the displayed active letter rows for the review year. Filter first name, surname, both ends, A+S, repeated ends, middle-only, any markers, or none. Each middle name stays separate. Letter markers are symbolic; they do not establish performance or plans to leave.'],
 ['[data-chart-review-display]','Highlight matches or hide other rows','Highlight matches keeps all timelines and fades non-matches. Only matching people hides the others. Monthly colour, Annual bars, and A/J/S letters work together: each active restriction must match. Hidden people stay in the company average.'],
 ['[data-chart-review-emphasis]','Show paired end-letter marks','Marker emphasis gives paired first-name and surname A/J/S a stronger visual accent, including A+A, J+J, S+S, A+S, and other pairs. This visual emphasis does not add pressure or compatibility weights or measure personal intensity.'],
 ['[data-chart-review-group]','Group the rows','Group by Monthly colour, Annual bars, or A/J/S position. Compatibility order stays intact within each group. Keep compatibility order restores the original ranking. Grouping changes the view, not calculations or records.'],
 ['.pressure-period-picker','See earlier or later years','The five-year arrows move the timeline backward or forward. Select a Review month in the new range. Annual bars and letters can differ from the current year. Colour runs reaching the range edge are labelled as limited to that visible range.'],
 ['[aria-label="Timeline mode"]','Switch between monthly and daily views','Use Monthly for company pressure, colour shares, and people filters. Daily currently repeats parent-month indicators without independent daily calculations. The company investigation is therefore disabled in Daily rather than presenting those copies as daily results.'],
 ['.chart-legend','Read the timeline symbols','Red monthly cells have an 11, 13, or 16 stage in PM, PME, or MCOM. Amber shows mirrored digits; Green shows other months. Annual bars have separate rules. Leaf shapes run from the birthday month through December, but every monthly fill counts. The four-part profile shows full-birth-name letter composition separately from compatibility.'],
 ['.timeline-verification','See calculation details','In this local private practitioner lab, use Show number calculations for month values on hover, keyboard focus, or click. Popups start off. The control changes detail visibility, not scores or colours. If it is absent, detailed verification is unavailable for the current access.'],
 ['.pressure-focus','Review one month in detail','Sample month readings has a month picker, Severity colour filter, and Find person search. Rule weight (sample %) is the existing individual model index. Annual bars and A/J/S columns provide separate context. The summary retains the complete population even when the list is filtered.','people'],
 ['.pressure-people-table','Count months with the same color','Colour run includes consecutive same-colour months on both sides of the selected month, their dates, total months, and months through the selection. A colour change or unavailable calculation ends it. Future chart months may be included. It describes chart colours, not a confirmed period of personal difficulty or productivity decline.','people'],
 ['.pressure-table-wrap','Read one month’s report','Select a person’s name or Read [month year] sample for their selected-month channels, percentage, annual markers, and available descriptions. Open full personal report continues to their main report; View calculated chart opens the chart. Navigation follows the review year.','people'],
 ['.timeline-person','Choose a personal chart or reading','Select a name for Open sample chart, Open sample report, Edit their details, and—in a staff shuffle—Use this fictional comparison example. Charts explore years, months, and ages. Report tiles offer brief hover previews; click to pin the full year or month reading. Back returns to the person menu. Print report opens a printable view; permitted users can open Other Insights for complete reference descriptions.'],
 ['.company-report-launch','Read or print the group report','Sample chart summary opens the existing job and selected-month summary, with trends, coverage, and reporting breakdown. Print / Save as PDF prints that company report. Person-report printing is separate. Missing records remain identified rather than treated as Green.']
].map(([target,title,text,view],index)=>({target,title,text,view,sections:DASHBOARD_LESSONS[index]})).concat(REPORT_LESSONS);
const INTRO=[
 ['/', '.page-heading','Where to start','Use Next step and Previous step to learn in order, or Choose a tour topic for a specific control. Replay the tour from Help or the sidebar. Sample number charts has its own How to use this page button.'],
 ['/', '.client-switcher','Choose your company','Staff, applicants, and jobs belong to the selected organisation. The tour returns to the client and page where it started.'],
 ['/clients','.current-client','Find people in a company','Client totals link to Staff, Applicants, and Jobs. Open an organisation to review its own records. Return to primary opens the primary workspace.'],
 ['/staff','.people-surface','Find a team member','Search people, select a name for chart and report options, or use the pencil to edit. Personal calculations need full birth name and birthdate. A/J/S badges identify current-year name-row markers. Called Name controls the displayed name.'],
 ['/applicants','.page-heading','Find an applicant','Applicants use the same details, charts, reports, and current-year marker badges as staff, in a separate list. Add them before creating an applicant placement.'],
 ['/jobs','.job-guidance','Set up a sample group','The applicant chart and group chart options compare fictional calculations only. Do not use them for hiring, placement, or ranking. Create a job, choose its reference, select people in the selection tab, and save. Open the job for Sample number charts.']
].map(([path,target,title,text])=>({path,target,title,text}));
const OUTRO=[
 {path:'/users',target:'.page-heading',title:'Manage demo user settings',text:'Demo users and account are local practice records. The private chart lab is not authenticated access. A real service must enforce owner authorization before chart calculations or reference readings can be served.'},
 {path:'/',target:'.tour-card',title:'Find help again',text:'Help contains the same dashboard explanations as this guide. Replay the workspace tour from the sidebar or How to use this page on job results. This demo stores records in the current browser without cloud sync.'}
];
export const WORKSPACE_GUIDE=[...INTRO,...OUTRO].map((step,index)=>({...step,sections:WORKSPACE_LESSONS[index]}));
// Public demo teaches the original company/team/report screens only. Actual
// technical calculation details stay in the separately restricted full guide.
export const PUBLIC_GUIDE=[
 {path:'/',target:'.page-heading',title:'Where to start',text:'Open a company, view its team members, or read a sample report. Use fictional information in this review.'},
 {path:'/clients',target:'.current-client',title:'Choose a company',text:'Select a company to see its team. The current company appears in the top menu.'},
 {path:'/staff',target:'.people-surface',title:'Find a team member',text:'Open a name or choose Edit details to see that record. Use Add team member to add another example.'},
 {path:'/sample-reports',target:'.page-heading',title:'Open a sample report',text:'Open the personal report, or choose a year or month. Help explains how chart values are used.'}
];
export const OWNER_REVIEW_GUIDE=[...PUBLIC_GUIDE,
 {path:'/practice-tools',target:'.page-heading',title:'Explore the original tools',text:'Open Practice tools to explore the original chart views, group comparisons, reports, and legacy workspace screens. Return to the ordinary workspace when you are done.'}
];
export function tutorialSteps(resultsPath,resultsOnly=false){
 const results=resultsPath?RESULTS_GUIDE.map(step=>({...step,path:resultsPath})):[];
 return resultsOnly?results:[...WORKSPACE_GUIDE.slice(0,INTRO.length),...results,...WORKSPACE_GUIDE.slice(INTRO.length)];
}
// Every technical lesson is confined to the private local chart lab.
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderGuideLesson(step){
 return `<p class="guide-introduction">${esc(step.text)}</p>${(step.sections||[]).map(section=>`<section class="guide-lesson-section"><h3>${esc(section.heading)}</h3>${(section.paragraphs||[]).map(text=>`<p>${esc(text)}</p>`).join('')}${section.items?`<ul>${section.items.map(text=>`<li>${esc(text)}</li>`).join('')}</ul>`:''}</section>`).join('')}`;
}
export function createTutorial({db,go,persist,closeDialog,publicDemo=false,ownerReview=false,ownerPractice=false}){
 const host=document.querySelector('#tutorial');
 let index=-1,steps=[],returnPath='/',returnClient='root',focusReturn=null,resultsPath=null,resultsClient=null,resultsOnly=false,returnView=null;
 function position(){
  if(index<0)return;
  const target=document.querySelector(steps[index].target),ring=host.querySelector('.tour-spotlight');
  if(!ring)return;ring.hidden=!target;if(!target)return;
  const r=target.getBoundingClientRect(),left=Math.max(4,r.left-5),top=Math.max(4,r.top-5);
  const width=Math.max(0,Math.min(innerWidth-4,r.right+5)-left),height=Math.max(0,Math.min(innerHeight-4,r.bottom+5)-top);
  ring.hidden=!width||!height;ring.style.cssText=`top:${top}px;left:${left}px;width:${width}px;height:${height}px;`;
 }
 function show(){
  if(index<0)return;const step=steps[index],desiredClient=step.path===resultsPath?resultsClient:returnClient;
  if(location.pathname!==step.path||db.activeClient!==desiredClient){db.activeClient=desiredClient;go(step.path);}
  if(step.path===resultsPath){
   const monthly=document.querySelector('[data-chart-action="monthly"]');if(monthly?.getAttribute('aria-pressed')==='false')monthly.click();
   const view=step.view==='people'?'pressure-people':'pressure-overview',button=document.querySelector(`[data-chart-action="${view}"]`);
   if(button?.getAttribute('aria-pressed')==='false')button.click();
  }
  host.innerHTML=`<div class="tour-spotlight" aria-hidden="true"></div><section class="tour-popover" role="dialog" aria-modal="false" aria-labelledby="tour-title"><div class="tour-top"><span class="eyebrow">${resultsOnly?'PRIVATE CHART TOUR':'WORKSPACE TOUR'} / ${String(index+1).padStart(2,'0')}</span><button class="icon-button" data-tour-action="exit" aria-label="Leave tour">${icon('close')}</button></div><label class="tour-topic-label">Choose a tour topic<select data-tour-topic aria-label="Choose a tour topic">${steps.map((value,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1}. ${esc(value.title)}</option>`).join('')}</select></label><div class="tour-progress" aria-label="Step ${index+1} of ${steps.length}">${steps.map((_,i)=>`<i class="${i<=index?'filled':''}"></i>`).join('')}</div><h2 id="tour-title">${esc(step.title)}</h2><div class="tour-reading" role="region" tabindex="0" aria-label="About ${esc(step.title)}">${renderGuideLesson(step)}</div><div class="tour-controls"><button class="text-button" data-tour-action="previous" ${index===0?'disabled':''}>Previous step</button><span>${index+1} / ${steps.length}</span><button class="btn btn-primary" data-tour-action="next">${index===steps.length-1?'Finish and return':'Next step'}${icon(index===steps.length-1?'check':'arrow')}</button></div>${resultsOnly?'<button class="text-button tour-workspace-link" data-tour-action="workspace">Start full workspace tour</button>':''}</section>`;
  document.querySelector(step.target)?.scrollIntoView?.({block:'center',inline:'nearest',behavior:'instant'});position();host.querySelector('[data-tour-action="next"]').focus();
 }
 function exit(completed=false){
  if(index<0)return;index=-1;host.innerHTML='';db.activeClient=returnClient;persist();go(returnPath);
  if(returnView){for(const action of [returnView.people?'pressure-people':'pressure-overview',returnView.daily?'daily':'monthly']){const button=document.querySelector(`[data-chart-action="${action}"]`);if(button?.getAttribute('aria-pressed')==='false')button.click();}}
  if(completed){try{localStorage.setItem('staffprofiler.tourComplete','true');}catch{}}
  if(focusReturn?.isConnected)focusReturn.focus();else document.querySelector(returnPath.endsWith('/results')?'[data-chart-action="results-tutorial"]':'.tour-card')?.focus();
 }
 function start(scope='auto'){
  if(index>=0)return;focusReturn=document.activeElement;returnClient=db.activeClient;returnPath=location.pathname;returnView=returnPath.endsWith('/results')?{people:document.querySelector('[data-chart-action="pressure-people"]')?.getAttribute('aria-pressed')==='true',daily:document.querySelector('[data-chart-action="daily"]')?.getAttribute('aria-pressed')==='true'}:null;closeDialog();
  if(publicDemo){resultsPath=null;resultsClient=returnClient;resultsOnly=false;steps=ownerReview?OWNER_REVIEW_GUIDE:PUBLIC_GUIDE;index=0;show();return;}
  const currentJob=db.jobs?.find(job=>`/jobs/${job.id}/results`===returnPath&&job.client===returnClient);
  const job=currentJob||db.jobs?.find(job=>job.client===returnClient)||db.jobs?.find(job=>db.clients?.some(client=>client.id===job.client)||job.client==='root');
  resultsPath=job?`/jobs/${job.id}/results`:null;resultsClient=job?.client??returnClient;
  resultsOnly=Boolean(resultsPath&&(scope==='results'||scope==='auto'&&currentJob));steps=tutorialSteps(resultsPath,resultsOnly);index=0;show();
 }
 host.addEventListener('click',event=>{
  const action=event.target.closest('[data-tour-action]')?.dataset.tourAction;
  if(action==='exit')exit();if(action==='previous'&&index>0){index--;show();}
  if(action==='next'&&index>=0){if(index===steps.length-1)exit(true);else{index++;show();}}
  if(action==='workspace'&&index>=0){resultsOnly=false;steps=publicDemo?(ownerReview?OWNER_REVIEW_GUIDE:PUBLIC_GUIDE):tutorialSteps(resultsPath);index=0;show();}
 });
 host.addEventListener('change',event=>{if(index>=0&&event.target.matches('[data-tour-topic]')){const next=Number(event.target.value);if(Number.isInteger(next)&&steps[next]){index=next;show();}}});
 document.addEventListener('keydown',event=>{if(index>=0&&event.key==='Escape'){event.preventDefault();exit();}});
 addEventListener('resize',position);addEventListener('scroll',position,true);
 return {start,exit,active:()=>index>=0};
}
