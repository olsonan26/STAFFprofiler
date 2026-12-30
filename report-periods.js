import {buildPersonChart} from './assets/chart-engine.js';
import {descriptionFor,reportSubjectName} from './person-report.js';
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
  return {year,month,title,error,subjectName:reportSubjectName(person),fictional:person?.demo===true,sections:(month===null?annualSections:monthlySections).map(([key,category,title,canonical,prompt])=>({
    key,category,title,canonical,prompt,value:values?.[key],description:descriptionFor(category,values?.[key],COMPACT_DESCRIPTION_INDEX,COMPACT_DESCRIPTION_TEXTS)
  }))};
}

// Retain every body paragraph. Catalogue headings are displayed once as section titles.
function bodyText(text){
  const parts=text.trim().split(/\n\s*\n/);
  if(/^(How they are feeling this year|Present Disposition|Performance Indicator|Approach for best Results|Annual Overview|Workplace conditions|Circumstances they have to deal with|Predictive Drivers|How they should approach their work for best results|Monthly Projections|Monthly conditions|What to expect this month)$/i.test(parts[0].trim()))parts.shift();
  return parts;
}
// Topic labels and optional questions use the subject’s name. Source text and
// arithmetic are unchanged. Explicit own-report context is never inferred.
const NAMED_PERIOD_TOPICS={
  ess:n=>['How '+n+' may feel about the year','How does '+n+' actually feel about the year?'],
  py:n=>['What '+n+' may be noticing around them','What real circumstances is '+n+' paying attention to?'],
  com:n=>['How '+n+' might approach the year','What small step would '+n+' choose for this year?'],
  pme:n=>['How '+n+' may feel this month','How does '+n+' feel this month based on their own experience?'],
  pm:n=>['What '+n+' may be noticing this month','What actual circumstances would '+n+' like to reflect on?'],
  mcom:n=>['How '+n+' might approach this month','What small action matters to '+n+' this month?']
};
function namedPeriodTopic(section,period,isOwnReport){
  if((isOwnReport===true&&!period.fictional)||!NAMED_PERIOD_TOPICS[section.key])return section;
  const [title,prompt]=NAMED_PERIOD_TOPICS[section.key](period.subjectName||'This person');
  return {...section,title,prompt};
}
export function renderReportPeriod(period,esc,pinned=false,{canVerifyTimeline=false,isOwnReport=false,showContext=false}={}){
  const sections=period.sections.map(section=>namedPeriodTopic(section,period,isOwnReport));
  const heading=(isOwnReport===true&&!period.fictional?'My':(period.subjectName||'This person')+'’s')+' '+(period.month===null?'yearly':'monthly')+' reflection · '+period.title.replace(/^For (the Year )?/,'');
  return `<div class="report-year-panel-heading"><div><span class="eyebrow">${period.month===null?'YEAR':'MONTH'} REFLECTION</span><h3>${esc(heading)}</h3><p>${pinned?'Click × to close this reading.':'Preview. Select this date to read more.'}</p></div><button class="icon-button" data-chart-action="close-report-year" aria-label="Close reflection">×</button></div>${showContext?'<p class="report-context">Fictional sample. Model interpretations for reflection, not facts, forecasts or employment decisions.</p>':''}<div class="report-year-panel-reading">${sections.map(section=>`<section class="report-year-insight"><h4>${esc(section.title)}</h4>${canVerifyTimeline?`<small>${esc(section.canonical)}</small>`:''}<p><strong>Try this question:</strong> ${esc(section.prompt)}</p>${section.description.text?bodyText(section.description.text).map(part=>`<p>${esc(part.trim())}</p>`).join(''):`<p class="report-unavailable">${esc(period.error||'No written reading for this number.')}</p>`}</section>`).join('')}</div>`;
}
