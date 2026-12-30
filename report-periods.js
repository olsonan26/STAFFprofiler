import {buildPersonChart} from './assets/chart-engine.js';
import {descriptionFor} from './person-report.js';
import {COMPACT_DESCRIPTION_INDEX,COMPACT_DESCRIPTION_TEXTS} from './compact-report-descriptions.js';

export const PERIOD_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const annualSections=[
  ['ess','Stack - Mini Ess','How I feel about the year','Personal Year Essence (PYE)','How do I actually feel about the year?'],
  ['py','Stack - Mini PY','What am I noticing around me?','Personal Year (PY)','What is going on in my life that I want to pay attention to?'],
  ['com','Stack - Mini Com','How do I want to approach the year?','Yearly Combiner (COM)','What small step can I choose for this year?']
];
const monthlySections=[
  ['pme','Scanner - Personal Month Essence','How I feel this month','Personal Month Essence (PME)','How do I feel about this month based on my own experience?'],
  ['pm','Scanner - Personal Month','What am I noticing this month?','Personal Month (PM)','What real circumstances would I like to reflect on?'],
  ['mcom','Personal Month Combiner','How do I want to approach this month?','Monthly Combiner (MCOM)','What small action matters to me this month?']
];

export function buildReportPeriod(person,year,month=null){
  if(month!==null&&(!Number.isInteger(month)||month<1||month>12))throw new Error('Choose a month from January to December.');
  const title=month===null?`For the Year ${year}`:`For ${PERIOD_MONTHS[month-1]} ${year}`;
  let values,error='';
  try{const annual=buildPersonChart(person,year,0).focus;values=month===null?annual:annual.months[month-1];}catch(e){error=e.message;}
  return {year,month,title,error,sections:(month===null?annualSections:monthlySections).map(([key,category,title,canonical,prompt])=>({
    key,category,title,canonical,prompt,value:values?.[key],description:descriptionFor(category,values?.[key],COMPACT_DESCRIPTION_INDEX,COMPACT_DESCRIPTION_TEXTS)
  }))};
}

// Retain every body paragraph. Catalogue headings are displayed once as section titles.
function bodyText(text){
  const parts=text.trim().split(/\n\s*\n/);
  if(/^(How they are feeling this year|Present Disposition|Performance Indicator|Approach for best Results|Annual Overview|Workplace conditions|Circumstances they have to deal with|Predictive Drivers|How they should approach their work for best results|Monthly Projections|Monthly conditions|What to expect this month)$/i.test(parts[0].trim()))parts.shift();
  return parts;
}
export function renderReportPeriod(period,esc,pinned=false,{canVerifyTimeline=false}={}){
  return `<div class="report-year-panel-heading"><div><span class="eyebrow">${period.month===null?'YEAR':'MONTH'} REFLECTION</span><h3>${esc(period.title)}</h3><p>${pinned?'Click × to close this reading.':'Preview. Select this date to read more.'}</p></div><button class="icon-button" data-chart-action="close-report-year" aria-label="Close reflection">×</button></div><p class="report-context">This is a symbolic personal reading, not a fact, forecast, or job assessment.</p><div class="report-year-panel-reading">${period.sections.map(section=>`<section class="report-year-insight"><h4>${esc(section.title)}</h4>${canVerifyTimeline?`<small>${esc(section.canonical)} · private source topic</small>`:''}<p><strong>Try this question:</strong> ${esc(section.prompt)}</p><p class="eyebrow">REPORT DESCRIPTION</p>${section.description.text?bodyText(section.description.text).map(part=>`<p>${esc(part.trim())}</p>`).join(''):`<p class="report-unavailable">${esc(period.error||'No written reading for this number.')}</p>`}</section>`).join('')}</div>`;
}
