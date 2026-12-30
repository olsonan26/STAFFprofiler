import {renderAnnualMarkers,personAnnualMarkers} from './chart-markers.js';
import {buildPersonReport} from './person-report.js';
import {formatCompound} from './assets/chart-engine.js';
import {buildReportPeriod,renderReportPeriod} from './report-periods.js';

const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const CHANNELS=[
  {source:'PME',title:'Personal Month Essence',focus:'Source theme: reflection on how I actually feel'},
  {source:'PM',title:'Personal Month',focus:'Source theme: circumstances I actually notice'},
  {source:'MCOM',title:'Monthly Combiner',focus:'Source theme: how I choose to approach the month'}
];
// Questions are prompts for conversation, NOT claimed canonical interpretations or predictions.
const REVIEW_QUESTIONS={
  11:'Would additional demands or heightened sensitivity be useful to discuss?',
  13:'Are changes, interruptions or practical adjustments worth checking?',
  16:'Are any decisions, expectations or priorities due for reassessment?'
};
const TONES=new Set(['red','yellow','green']);
const formatPercent=value=>Number.isFinite(value)?value.toFixed(1)+'%':'Unavailable';
const paragraphs=(value,esc)=>String(value||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('');

export function buildFlaggedMonthReport(person,period,signal){
  if(!person||!period||!Number.isInteger(period.year)||!Number.isInteger(period.monthIndex)||period.monthIndex<0||period.monthIndex>11)throw new Error('Choose a valid person and calendar month.');
  if(!signal||!TONES.has(signal.tone)||signal.personId!==person.id||signal.year!==period.year||signal.month!==period.monthIndex+1)throw new Error('The selected month does not match this person’s calculated alert.');
  const channels=CHANNELS.map(({source,title,focus})=>{
    const alerts=(signal.monthlyAlerts||[]).filter(x=>x.source===source&&x.active);
    const values=signal.monthlyValues?.[source];
    return {source,title,focus,value:values||null,alerts,active:alerts.length>0,markers:[...new Set(alerts.flatMap(x=>x.markers||[]))]};
  });
  const annual=buildPersonReport(person,period.year);
  const markers=[...new Set(channels.flatMap(c=>c.markers))].sort((a,b)=>a-b);
  return {
    person,year:period.year,monthIndex:period.monthIndex,
    monthName:MONTHS[period.monthIndex],signal,channels,markers,
    questions:markers.map(n=>({marker:n,text:REVIEW_QUESTIONS[n]})).filter(x=>x.text),
    annualSections:annual.sections.filter(section=>section.annual),
    annualError:annual.annualError
  };
}

export function renderFlaggedMonthReport(report,esc,{canVerifyTimeline=false}={}){
  // Normal view deliberately contains no score, classes, chart reasons, markers,
  // source codes, person identity or calculation actions. This is a public-safe
  // presentation path for a *fictional* example; callers enforce that boundary.
  if(!canVerifyTimeline)return '<article class="plain-month-reflection">'+renderReportPeriod(buildReportPeriod(report.person,report.year,report.monthIndex+1),esc,true).replace('data-chart-action="close-report-year"','data-close')+'</article>';
  const {person,year,monthName,signal,channels,markers,questions,annualSections}=report;
  const name=person.CalledName||person.FullName||signal.name||'Person';
  const type=signal.tone==='red'?'Number trail highlighted':signal.tone==='yellow'?'Matching final digits':'No highlighted pattern';
  const sourceCount=signal.pressure?.activeCount??channels.filter(c=>c.active).length;
  const explain=signal.tone==='red'
    ?sourceCount+' of 3 PM / PME / MCOM calculations contain 11, 13 or 16 in their number trail. This is an arithmetic rule.'
    :signal.tone==='yellow'?'An equal-final-digit rule applies; no 11, 13 or 16 trail rule applies.'
    :'Neither number-pattern rule applies.';
  const identity=[person.FullName!==name?person.FullName:null,person.CountryLocation,person.txtBirthdate?'Born '+person.txtBirthdate:null].filter(Boolean).map(esc).join(' · ');
  const triggerRows=channels.map(channel=>{
    const markersText=channel.markers.length?channel.markers.join(', '):'No 11 / 13 / 16 trail highlight';
    return '<section class="flagged-month-channel '+(channel.active?'is-flagged':'')+'"><div class="flagged-month-channel-heading"><div><span class="flagged-month-source">'+esc(channel.source)+'</span><h4>'+esc(channel.title)+'</h4><p>'+esc(channel.focus)+'</p></div><span class="flagged-month-code">'+esc(channel.value||'Unavailable')+'</span></div><p class="flagged-month-trigger">'+esc(channel.active?'Highlighted trail value(s): '+markersText:markersText)+'</p></section>';
  }).join('');
  const exactReasons=(signal.reasons||[]).map(reason=>'<li>'+esc(reason)+'</li>').join('');
  const annualBlocks=annualSections.map(section=>{
    const value=section.value?formatCompound(section.value):'Unavailable';
    return '<details class="flagged-month-annual"><summary><strong>'+esc(section.intro)+'</strong> <span>'+esc(value)+'</span></summary><p class="flagged-month-annual-label">'+esc(section.title)+'</p>'+(section.description.text?paragraphs(section.description.text,esc):'<p>No saved source reading for this value.</p>')+'</details>';
  }).join('');
  const checkIn='<h3>Optional self-reflection</h3><p>These questions are the same for any month and are not chosen by the numbers. Use them only for yourself or a fictional example.</p><ul><li>What actually happened this month?</li><li>What matters to me right now?</li><li>What small action would help?</li></ul>';
  return '<article class="flagged-month-report" aria-label="'+esc(monthName+' '+year+' private number study for '+name)+'">'
    +'<header class="flagged-month-cover"><span class="eyebrow">MONTHLY LETTROLOGY NUMBER STUDY</span><h3>'+esc(name)+'</h3><p>'+identity+'</p><div class="flagged-month-headline"><span class="pressure-pill pressure-pill-'+signal.tone+'">'+esc(type)+'</span><strong>'+formatPercent(signal.score)+'</strong><span>Calculation-rule share (model display)</span></div><p><strong>'+esc(monthName+' '+year)+'</strong> · '+esc(explain)+'</p></header>'
    +'<section class="flagged-month-section"><h3>Why these numbers are highlighted</h3><p>The existing calculation highlights a monthly number when its trail includes 11, 13 or 16. This does not identify risk, an event, or a condition about anyone.</p><ul class="flagged-month-reasons">'+exactReasons+'</ul><div class="flagged-month-channels">'+triggerRows+'</div></section>'
    +'<section class="flagged-month-section"><h3>How this model percentage is calculated</h3><p>'+esc(signal.tone==='red'?sourceCount+' distinct highlighted monthly sources ÷ 3 total monthly sources × 100 = '+formatPercent(signal.score):signal.tone==='yellow'?'The system assigns 25% to the matching-final-digit rule; this is a configured calculation weight.':'No monthly rule applies, resulting in 0%.')+'</p><p>This is the share or weight of calculation rules, not the likelihood of anything happening, a level of stress, a health assessment, or a measure of work performance. It must not be used to compare, rank or make decisions about people.</p></section>'
    +(checkIn?'<section class="flagged-month-section">'+checkIn+'</section>':'')
    +renderAnnualMarkers(signal.annualMarkers||personAnnualMarkers(person,year),esc)
    +'<section class="flagged-month-section"><h3>Saved yearly reflection topics</h3><p>These saved yearly texts are optional source study, not a statement about circumstances or feelings. They do not add to the monthly calculation.</p>'+annualBlocks+'</section>'
    +'<footer class="flagged-month-actions"><button type="button" class="btn btn-primary" data-chart-action="report" data-person="'+esc(person.id)+'">Open private reflection report</button><button type="button" class="btn btn-outline-secondary" data-chart-action="chart" data-person="'+esc(person.id)+'">Open private number chart</button></footer>'
    +'<p class="flagged-month-disclaimer">Private practitioner study for self-reflection or fictional examples only. Never infer illness, distress, ability, safety, work performance or employment suitability from numbers, and never use them for workplace decisions.</p></article>';
}
