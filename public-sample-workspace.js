// The public route uses the actual existing personal-report calculator and
// renderer, but only on this one fixed fictional reading, separate from staff.
import {createPersonalCharts} from './personal-chart.js';
import {buildReportPeriod,renderReportPeriod} from './report-periods.js';
import {SAMPLE_PERSON} from './workspace-source.js';
import {icon} from './icons.js';
import {createChartWorkspace as createComparisonWorkspace} from './owner-comparison.js';
export function createChartWorkspace(options){
 if(options.ownerPractice)return createComparisonWorkspace(options);
 const {modal,closeDialog,esc,notify,root,go}=options;
 const examples=[
  {id:'sample-ref-one',FullName:'Avery Quinn Example',CalledName:'Avery Example',txtBirthdate:'01-02-1970'},
  {id:'sample-ref-two',FullName:'Morgan Lee Example',CalledName:'Morgan Example',txtBirthdate:'17-04-1981'},
  {id:'sample-ref-three',FullName:'Robin Sage Example',CalledName:'Robin Example',txtBirthdate:'22-09-1990'}
 ].map(p=>({...p,client:'fictional-comparison',demo:true,IsActive:true}));
 const comparisonDb={activeClient:'fictional-comparison',staff:examples,applicants:[],jobs:[],clients:[],account:{ShowTimelineCalculations:false}};
 const comparisonJob={id:'fictional-group',client:'fictional-comparison',Job:'Fictional group chart comparison',mode:'shuffle',StaffID:examples[0].id,ReferencePersonID:examples[0].id,CompatibilitySort:'whole','job-selection-ids':examples.map(p=>p.id),demoChart:true};
 comparisonDb.jobs=[comparisonJob];
 const compareKey='staffprofiler.ownerFictionalComparison.v1';
 try{const saved=JSON.parse(sessionStorage.getItem(compareKey)||'null');if(examples.some(p=>p.id===saved?.reference))comparisonJob.ReferencePersonID=saved.reference;if(['whole','alphabetical'].includes(saved?.sort))comparisonJob.CompatibilitySort=saved.sort}catch{}
 // The existing comparison workspace is given a separate immutable-input fictional
 // roster, never the actual company/team db. Only the sample reference setting persists.
 const persistComparison=()=>{try{sessionStorage.setItem(compareKey,JSON.stringify({reference:comparisonJob.ReferencePersonID,sort:comparisonJob.CompatibilitySort}));return true}catch{return false}};
 const inComparison=()=>location.pathname==='/sample-comparison/results';
 const comparison=createComparisonWorkspace({db:comparisonDb,root,modal,closeDialog,go:path=>{if(path==='/sample-reports'){go(path);return}notify('This fictional comparison is fixed. Use Sample reports to return.');},notify,visible:g=>comparisonDb[g]||[],esc,persist:persistComparison,canVerifyTimeline:inComparison,isActive:inComparison,fixedComparison:true,startTutorial:()=>dialog('How to use this fictional chart comparison','<p>Compare only the three made-up sample charts. Bright green top: Full name comparison. Faded green bottom: Everyday name comparison. These are symbolic calculation values, not measured skills or chances of success.</p><p>Open a sample row to read its report or choose it as the comparison reference. Changing the reference recalculates the same model; it does not change a job or employee record.</p><button class="btn btn-primary" data-close>Close help</button>')});

 const dialog=(title,body,large=false)=>modal(`<div class="dialog-content ${large?'dialog-content-lg':''}" role="dialog" aria-modal="true" aria-labelledby="chart-dialog-title"><button class="dialog-close" data-close aria-label="Close this window">${icon('close')}</button><div class="dialog-body"><h2 id="chart-dialog-title">${esc(title.replace(/^Private reflection study: /,'Fictional reflection example: '))}</h2>${body}</div></div>`);
 let directPeriod=false;
 const personal=createPersonalCharts({personFor:id=>id===SAMPLE_PERSON.id?SAMPLE_PERSON:null,dialog,esc,canBrowseDescriptions:()=>false,canVerifyTimeline:()=>false,isActive:()=>!inComparison()&&!directPeriod});
 const permitted=new Set(['report-section','report-explore-year','report-explore-month','close-report-year','report-year-range','back-to-report','update-report-year','print-report','print-report-now']);
 function labelPeriod(kind){const h=document.querySelector('#report-year-panel .report-year-panel-heading h3');if(h&&!h.textContent.startsWith('Taylor'))h.textContent=`Taylor’s ${kind==='month'?'monthly':'yearly'} reflection · ${h.textContent.replace(/^For (the Year )?/,'')}`;}
 function openDirectPeriod(kind,year,month){
  directPeriod=true;
  const m=kind==='month'?month:null;
  const period=buildReportPeriod(SAMPLE_PERSON,year,m);
  const years=Array.from({length:101},(_,i)=>1970+i);
  const months=Array.from({length:12},(_,i)=>new Date(2000,i,1).toLocaleString('en',{month:'long'}));
  const fields=`<div class="report-controls"><label>Choose a year <select class="form-control" data-direct-year>${years.map(y=>'<option value="'+y+'" '+(y===year?'selected':'')+'>'+y+'</option>').join('')}</select></label>${kind==='month'?'<label>Choose a month <select class="form-control" data-direct-month>'+months.map((name,i)=>'<option value="'+(i+1)+'" '+(i+1===month?'selected':'')+'>'+name+'</option>').join('')+'</select></label>':''}</div>`;
  const body=renderReportPeriod(period,esc,true).replace('data-chart-action="close-report-year"','data-close');
  dialog('Taylor Example’s report',`<button class="text-button report-back" data-sample-report="full">Back to full report</button><p class="eyebrow">FICTIONAL SAMPLE</p>${fields}<section class="direct-period" data-direct-period="${kind}">${body}</section>`,true);
 }
 function openSampleReport(kind='full'){
  const today=new Date(),year=today.getFullYear();
  if(kind==='year'||kind==='month'){openDirectPeriod(kind,year,today.getMonth()+1);return;}
  directPeriod=false;personal.report(SAMPLE_PERSON.id,year);
 }
 function tidyComparison(){document.querySelector('[data-results-host] .page-heading .heading-actions')?.remove();}
 function handleClick(e){
  if(inComparison()){const handled=comparison.handleClick(e);tidyComparison();return handled;}
  const t=e.target.closest('[data-sample-report],[data-chart-action]');
  if(!t)return false;
  if(t.dataset.sampleReport){openSampleReport(t.dataset.sampleReport);return true}
  if(t.dataset.chartAction==='person'){closeDialog();return true}
  if(permitted.has(t.dataset.chartAction)){personal.handleClick(t);if(['report-explore-year','report-explore-month'].includes(t.dataset.chartAction))labelPeriod(t.dataset.chartAction==='report-explore-month'?'month':'year');}
  return true;
 }
 // No personMenu/report target from a team record, no comparative result routes.
 return {openSampleReport,openComparison:()=>{comparison.render(comparisonJob);tidyComparison()},personMenu:()=>notify('Personal readings are separate from team records. Use Sample reports.'),render:()=>{},handleClick,handleInput:e=>{if(inComparison())comparison.handleInput(e)},handleChange:e=>{if(inComparison())comparison.handleChange(e);else if(e.target.matches('[data-direct-year],[data-direct-month]')){const region=document.querySelector('[data-direct-period]');if(region)openDirectPeriod(region.dataset.directPeriod,Number(document.querySelector('[data-direct-year]').value),Number(document.querySelector('[data-direct-month]')?.value||1));}else if(e.target.matches('[data-report-year]'))personal.handleChange(e);}};
}
