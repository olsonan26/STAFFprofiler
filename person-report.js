import {buildCompatibilityIdentity,buildPersonChart,formatCompound} from './assets/chart-engine.js';
import {DESCRIPTION_INDEX,DESCRIPTION_TEXTS,FULL_DESCRIPTION_INDEX,FULL_DESCRIPTION_TEXTS} from './report-descriptions.js';
import {annualBars,patternIndicator} from './pattern-indicators.js';
import {COMPACT_DESCRIPTION_INDEX,FULL_COMPACT_DESCRIPTION_TEXTS} from './compact-report-descriptions.js';

const REFERENCE_INDEX={...FULL_DESCRIPTION_INDEX,...COMPACT_DESCRIPTION_INDEX};
const REFERENCE_TOPICS={
  'First Name Number':'First-name reflection',
  'Called Name':'Everyday-name reflection',
  'Destiny':'Life approach reflection',
  'Hearts desire':'What matters to me',
  'Day':'Birth-day reflection',
  'Birth Force':'Growth reflection',
  'Essence':'Yearly feeling reflection',
  'Personal Year':'Year topics reflection',
  'Combiner':'Year approach reflection',
  'Stack - Mini Ess':'Yearly feeling (short reading)',
  'Stack - Mini Com':'Year approach (short reading)',
  'Stack - Mini PY':'Year topics (short reading)',
  'Scanner - Personal Month Essence':'Monthly feeling (Scanner edition)',
  'Personal Month Combiner':'Monthly approach reflection',
  'Scanner - Personal Month':'Monthly topics (short reading)',
};
// Only the private local practitioner module renders this technical archive.
// No UI copy is proof of authenticated access.
const REFLECTION_CONTEXT='These model interpretations are for reflection, not facts, predictions, or employment decisions.';
// Presentation only. The caller must establish ownership; a practitioner/demo
// flag or a matching name never makes a report the viewer’s own.
export function reportSubjectName(person){
  return String(person?.CalledName||person?.FirstName||person?.FullName||'').trim().split(/\s+/)[0]||'This person';
}
function ownPresentation(person,isOwnReport){return isOwnReport===true&&person?.demo!==true;}
// An exact-key reference lookup, never a personal interpretation or number reduction.
export function referenceEntry(category, number){
  if(!Object.hasOwn(REFERENCE_INDEX,category)||!Number.isInteger(number)||
     !Object.hasOwn(REFERENCE_INDEX[category],number))return null;
  const compact=Object.hasOwn(COMPACT_DESCRIPTION_INDEX,category);
  return {text:(compact?FULL_COMPACT_DESCRIPTION_TEXTS:FULL_DESCRIPTION_TEXTS)[REFERENCE_INDEX[category][number]]};
}

export function renderDescriptionLibrary(category='First Name Number',number,esc){
  const known=Object.hasOwn(REFERENCE_INDEX,category);
  const numbers=known?Object.keys(REFERENCE_INDEX[category]).map(Number).sort((a,b)=>a-b):[];
  // Category changes select the first written key. Explicit missing/invalid keys stay unavailable.
  if(number===undefined&&known)number=numbers[0];
  const entry=referenceEntry(category,number), safeNumber=Number.isInteger(number)?String(number):'';
  const option=(key,selected)=>'<option value="'+esc(key)+'" '+(selected?'selected':'')+'>'+esc((REFERENCE_TOPICS[key]||key)+' ('+key+')')+'</option>';
  const heading='<h3>'+esc(category)+' · '+safeNumber+'</h3><p>'+esc(REFERENCE_TOPICS[category]||'Topic not found')+'</p>';
  const warning='<aside class="report-reference-warning"><strong>Private source archive. Not a personal assessment.</strong><p>Choose a topic and number to see its saved wording. These are the historically saved, clarity-edited reference texts. These are reference texts, not claims about an individual or instructions for work decisions.</p></aside>';
  let body='<p class="report-unavailable">There is no saved reading for this topic and number.</p>';
  if(entry)body=narrative(entry.text,esc,true);
  return '<article class="description-library"><button class="text-button report-back" data-chart-action="back-to-report">← Back to reflection report</button>'+warning+
    '<div class="report-controls"><label>Topic <select data-description-category>'+
    (!known?'<option selected disabled>Topic not found</option>':'')+Object.keys(REFERENCE_INDEX).map(key=>option(key,key===category)).join('')+
    '</select></label><label>Number <select data-description-number data-category="'+esc(category)+'">'+
    (!entry?'<option selected disabled>Number not written</option>':'')+numbers.map(value=>'<option value="'+value+'" '+(value===number?'selected':'')+'>'+value+'</option>').join('')+
    '</select></label></div>'+heading+'<div class="report-section">'+body+'</div></article>';
}


export function buildReportYearExplorer(person,center){
  try{
    const calc=buildPersonChart(person,center,6);
    return {center,min:calc.identity.year,max:calc.identity.year+254,years:calc.years.map(annual=>{
      const months=annual.months.map((month,i)=>patternIndicator(annual,month,calc.identity.month,i));
      const bars=annualBars(annual);
      return {year:annual.calendarYear,months,...bars,attention:bars.topBar==='red'||bars.bottomBar==='red'||months.some(month=>month.tone==='red')};
    })};
  }catch(error){return {center,years:[],error:error.message};}
}

export function renderReportYearInsights(report,esc,{canVerifyTimeline=false,isOwnReport=false}={}){
  const sections=report.sections.filter(section=>section.annual).map(section=>personalizeReportTopic(section,report.person,isOwnReport));
  return `<div class="report-year-panel-heading"><div><span class="eyebrow">YEAR REFLECTION</span><h3>${report.year}</h3><p>This year stays open until you close it.</p></div><button class="icon-button" data-chart-action="close-report-year" aria-label="Close year">×</button></div><div class="report-year-panel-reading">${sections.map(section=>`<section class="report-year-insight">${canVerifyTimeline?`<span class="eyebrow">${esc(section.intro)}${section.value?' · '+esc(formatCompound(section.value)):''}</span>`:''}<h4>${esc(section.title)}</h4>${sectionReading(section,esc,report.annualError||'No written reading for this number.')}</section>`).join('')}</div>`;
}

export function renderReportYearExplorer(explorer,esc,{canVerifyTimeline=false}={}){
  if(!explorer.years.length)return `<p class="report-unavailable">${esc(explorer.error)}</p>`;
  const names=['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `<div class="report-year-range"><button class="text-button" data-chart-action="report-year-range" data-year="${Math.max(explorer.min,explorer.center-13)}" ${explorer.years[0].year===explorer.min?'disabled':''}>← Earlier years</button><strong>${explorer.years[0].year}–${explorer.years.at(-1).year}</strong><button class="text-button" data-chart-action="report-year-range" data-year="${Math.min(explorer.max,explorer.center+13)}" ${explorer.years.at(-1).year===explorer.max?'disabled':''}>Later years →</button></div><div class="report-year-cards">${explorer.years.map(item=>`<article class="report-period-column ${canVerifyTimeline&&item.attention?'has-year-alert':''}"><button class="report-year-card" data-chart-action="report-explore-year" data-report-period data-year="${item.year}" aria-expanded="false" aria-controls="report-year-panel" aria-label="Explore ${item.year}${canVerifyTimeline&&item.attention?', number pattern highlighted':''}"><strong>${item.year}</strong>${canVerifyTimeline?`<i class="report-year-band band-${item.topBar||'none'}"></i><i class="report-year-band band-${item.bottomBar||'none'}"></i>`:''}<small>${canVerifyTimeline&&item.attention?'Number pattern highlighted':'Open year'}</small></button><div class="report-year-months">${item.months.map((month,i)=>`<button class="report-month-button" data-report-period data-chart-action="report-explore-month" data-year="${item.year}" data-month="${i+1}" aria-label="Explore ${names[i]} ${item.year}" aria-expanded="false" aria-controls="report-year-panel">${canVerifyTimeline?`<i class="year-month tone-${month.tone} ${month.leaf?'is-leaf':''}" aria-hidden="true"></i>`:'<i class="year-month" style="background:#e3e9e1" aria-hidden="true"></i>'}<span aria-hidden="true">${names[i][0]}</span></button>`).join('')}</div></article>`).join('')}</div>${canVerifyTimeline?`<p class="report-year-legend"><span><i class="tone-green"></i>No highlighted pattern</span><span><i class="tone-yellow"></i>Matching final digits</span><span><i class="tone-red"></i>Number trail includes 11, 13 or 16</span><span>Top stripe: yearly name-letter number (PYE). Bottom: personal year number (PY); orange means PY ends in 9. Highlights reflect calculation rules, not danger or outcomes.</span></p>`:'<p class="report-year-legend">Choose any year or month to read the saved study topics. </p>'}`;
}

export const REPORT_SECTIONS=[
  {key:'first',category:'First Name Number',title:'First impressions I notice',intro:'First Name',prompt:'How would I like to introduce myself?',meaning:'This topic offers a question about how we introduce ourselves.'},
  {key:'called',category:'Called Name',title:'How I come across',intro:'Called Name',prompt:'What feedback have I actually heard about how I communicate?',meaning:'This topic invites reflection on how we communicate and the feedback we actually receive.'},
  {key:'whole',category:'Destiny',title:'How I approach things',intro:'Whole Name',prompt:'What approach has worked for me lately?',meaning:'This topic offers a moment to consider personal approaches to tasks and choices.'},
  {key:'heart',category:'Hearts desire',title:'What matters to me',intro:'Heart’s Desire',prompt:'What values or needs matter to me right now?',meaning:'This topic is about the values and needs we choose to pay attention to.'},
  {key:'day',category:'Day',title:'Habits I notice',intro:'Day of Birth',prompt:'What habit would I like to keep or change?',meaning:'This topic invites reflection on habits we observe in ourselves.'},
  {key:'birth',category:'Birth Force',title:'Strengths I choose to build',intro:'Birth Force',prompt:'What skill would I like to practice?',meaning:'This topic is an opportunity to choose a skill to learn or practice, not identify ability from a number.'},
  {key:'ess',category:'Essence',title:'How I feel about this year',intro:'Personal Year Essence',prompt:'How do I actually feel about this year?',meaning:'This topic invites reflection on how the chosen year feels to us.',annual:true},
  {key:'py',category:'Personal Year',title:'What I want to notice this year',intro:'Personal Year',prompt:'What is happening in my life that deserves my attention?',meaning:'This topic invites reflection on real circumstances in the chosen year, not forecasting them.',annual:true},
  {key:'com',category:'Combiner',title:'How I want to approach the year',intro:'Yearly Combiner',prompt:'What small step would help me approach this year well?',meaning:'This topic gives a place to think about one personally chosen next step.',annual:true}
];

// Keep historical source paragraphs untouched. These short display labels are
// questions for reflection, not factual descriptions of someone's traits.
const NAMED_REPORT_TOPICS={
  first:n=>['First impressions '+n+' may make','How would '+n+' like to introduce themselves?','Consider introductions and the impressions people may form.'],
  called:n=>['How '+n+' may come across','What feedback has '+n+' actually received about how they communicate?','Consider communication and actual feedback.'],
  whole:n=>['How '+n+' might approach things','What approach has worked for '+n+' lately?','Consider approaches to tasks and everyday choices.'],
  heart:n=>['What may matter to '+n,'What values or needs would '+n+' say matter to them right now?','Explore values and needs the person chooses to identify.'],
  day:n=>['Habits '+n+' may reflect on','What habit would '+n+' like to keep or change?','Consider habits the person has actually noticed.'],
  birth:n=>['Strengths '+n+' might choose to build','What skill would '+n+' like to practice?','Explore skills the person chooses to learn or practice.'],
  ess:n=>['How '+n+' may feel about this year','How does '+n+' actually feel about this year?','Consider the person’s own experience of the selected year.'],
  py:n=>['What '+n+' may want to notice this year','What is happening in '+n+'’s life that deserves their attention?','Consider real circumstances in the selected year.'],
  com:n=>['How '+n+' might approach the year','What small step would help '+n+' approach this year well?','Consider a personally chosen next step.']
};
export function personalizeReportTopic(section,person,isOwnReport=false){
  if(ownPresentation(person,isOwnReport)||!NAMED_REPORT_TOPICS[section.key])return section;
  const [title,prompt,meaning]=NAMED_REPORT_TOPICS[section.key](reportSubjectName(person));
  return {...section,title,prompt,meaning};
}

export function descriptionFor(category,value,index=DESCRIPTION_INDEX,texts=DESCRIPTION_TEXTS){
  if(!value||!Number.isInteger(value.raw))return {text:null,number:null,exact:false};
  const candidates=[...new Set([value.raw,...(value.trail||[]),value.root])];
  for(const number of candidates){
    if(!Object.hasOwn(index[category]||{},number))continue;
    const text=texts[index[category][number]];
    if(typeof text==='string'&&text.trim())return {text,number,exact:number===value.raw};
  }
  return {text:null,number:null,exact:false};
}

export function buildPersonReport(person,year=new Date().getFullYear()){
  if(!Number.isInteger(year))throw new Error('Choose a whole-number year.');
  const identity=buildCompatibilityIdentity(person);
  let annual=null,annualError='';
  try{annual=buildPersonChart(person,year,0).focus;}catch(error){annualError=error.message;}
  return {person,year,annualError,sections:REPORT_SECTIONS.map(section=>{
    const value=section.annual?annual?.[section.key]:identity.positions[section.key];
    return {...section,value,description:descriptionFor(section.category,value)};
  })};
}

const headings=new Set(['Resonant Personality','Performance Expectations','Potential Undesirable Qualities for Reference Checks','Negative indicator check','Negatives','Positives']);
function narrative(text,esc,retainTitles=false){
  return text.split(/\n\s*\n/).map(part=>{
    const trimmed=part.trim();
    if(headings.has(trimmed)){
      // Keep source wording in the archive. Report headings are study labels only,
      // never a person's trait, performance or reference-check assessment.
      const studyLabels={'Resonant Personality':'Archived self-reflection wording','Performance Expectations':'Archived source wording (not a performance assessment)','Potential Undesirable Qualities for Reference Checks':'Archived source wording (not for reference checks)','Negative indicator check':'Archived source wording (not a checklist)','Negatives':'Archived source cautions','Positives':'Archived source notes'};
      return `<h4>${esc(retainTitles?trimmed:studyLabels[trimmed])}</h4>`;
    }
    // Remove only redundant section titles; retain their descriptive paragraphs.
    if(!retainTitles&&/^(How others see them|Emotional Drivers|Their Traits|Skills & Characteristics|Present attitude toward life|Annual trends,\s*index|\(Predictive indexing for the year\)|How they should approach matters this year)$/i.test(trimmed))return '';
    return `<p>${esc(trimmed)}</p>`;
  }).join('');
}

function sectionReading(section,esc,missing='This saved reading is not available.'){
  return `<p class="report-context">${esc(section.meaning)}</p><p class="report-context"><strong>Try this question:</strong> ${esc(section.prompt)}</p>${section.description.text?'<div class="report-reading-source">'+narrative(section.description.text,esc)+'</div>':`<p class="report-unavailable">${esc(missing)}</p>`}`;
}

export function renderPersonReport(report,esc,{canBrowseDescriptions=false,canVerifyTimeline=false,isOwnReport=false}={}){
  const {person,year}=report,own=ownPresentation(person,isOwnReport);
  const sections=report.sections.map(section=>personalizeReportTopic(section,person,own));
  return `<article class="person-report" aria-label="Private reflection report">
    <button class="text-button report-back" data-chart-action="person" data-person="${esc(person.id)}">${esc(canVerifyTimeline?"Back to "+reportSubjectName(person)+"’s options":"Back to sample reports")}</button>
    <header class="report-cover"><span class="eyebrow">${own?'MY PRIVATE REPORT':'FICTIONAL SAMPLE'}</span><h3>${own?'My report':esc(person.CalledName||person.FullName)+'’s report'}</h3><p class="report-identity">${canVerifyTimeline?[person.FullName!==person.CalledName?person.FullName:'',person.CountryLocation,person.txtBirthdate?'Born '+person.txtBirthdate:''].filter(Boolean).map(esc).join(' · '):own?'Personal report':''}</p><div class="report-controls"><label for="person-report-year">Choose a year <input id="person-report-year" data-report-year data-person="${esc(person.id)}" type="number" step="1" min="${esc(Number(person.txtBirthdate?.slice(-4))||1000)}" max="${esc((Number(person.txtBirthdate?.slice(-4))||new Date().getFullYear())+254)}" value="${year}" required></label><button class="btn btn-outline-secondary" data-chart-action="update-report-year" data-person="${esc(person.id)}">View report for selected year</button><div class="report-cover-actions"><button class="btn btn-outline-secondary" data-chart-action="print-report">Print or save report</button>${canBrowseDescriptions&&canVerifyTimeline?'<button class="btn btn-outline-secondary" data-chart-action="description-library">Browse private source archive</button>':''}</div></div><p class="report-context">${esc(REFLECTION_CONTEXT)}</p></header>
    <nav class="report-contents" aria-label="Reflection topics">${sections.map((section,i)=>`<a href="#report-section-${i}" data-chart-action="report-section" data-section="report-section-${i}"><span>${String(i+1).padStart(2,'0')}</span>${esc(section.title)}</a>`).join('')}<a href="#report-years" data-chart-action="report-section" data-section="report-years"><span>10</span>Choose another year</a></nav>
    <div class="report-reading">${sections.map((section,i)=>`<section id="report-section-${i}" class="report-section" aria-labelledby="report-heading-${i}"><div class="report-section-heading"><span class="report-section-number">${String(i+1).padStart(2,'0')}</span><div><span class="eyebrow">${section.annual?'YEAR TO EXPLORE · '+year:'PERSONAL REFLECTION'}</span><h3 id="report-heading-${i}">${esc(section.title)}</h3>${canVerifyTimeline?`<small>${esc(section.intro)}</small>`:''}</div></div>${sectionReading(section,esc,section.value?'No written reading for this number.':section.annual&&report.annualError?report.annualError:'This reading needs the name or birth date specified by the calculation.')}</section>`).join('')}</div>
    <section id="report-years" class="report-year-explorer" aria-labelledby="report-years-heading"><span class="eyebrow">YEARS TO EXPLORE</span><h3 id="report-years-heading">Browse years and months</h3><p>Select a year or month to read that report. Use × to close the reading.</p><div data-report-year-range>${renderReportYearExplorer(buildReportYearExplorer(person,year),esc,{canVerifyTimeline})}</div><div id="report-year-panel" class="report-year-panel" role="region" aria-label="Year or month reflection" tabindex="-1" hidden></div></section>
    <footer class="report-print-footer">STAFF PROFILER · ${esc(person.CalledName||person.FullName)} · Report year ${year}</footer>
  </article>`;
}

export function renderPrintablePersonReport(report,esc,{canVerifyTimeline=false,isOwnReport=false}={}){
  const {person,year}=report,own=ownPresentation(person,isOwnReport);
  const sections=report.sections.map(section=>personalizeReportTopic(section,person,own));
  return `<div class="report-print-toolbar"><button class="text-button" data-chart-action="back-to-report">← Back to reflection report</button><button class="btn btn-primary" data-chart-action="print-report-now">Print or save private copy</button></div><article class="person-report report-print-view"><header class="report-print-cover"><div class="report-print-brand">STAFF PROFILER<span>${own?'MY PRIVATE REPORT':'FICTIONAL SAMPLE'}</span></div><p class="eyebrow">REFLECTION REPORT · ${year}</p><h1>${own?'My report':esc(person.CalledName||person.FullName)+'’s report'}</h1><p>${canVerifyTimeline?[person.FullName!==person.CalledName?person.FullName:'',person.CountryLocation,person.txtBirthdate?'Born '+person.txtBirthdate:''].filter(Boolean).map(esc).join(' · '):own?'Personal report':''}</p><p class="report-context">${esc(REFLECTION_CONTEXT)}</p></header><div class="report-print-reading">${sections.map((section,i)=>`<section class="report-section"><div class="report-section-heading"><span class="report-section-number">${String(i+1).padStart(2,'0')}</span><div><span class="eyebrow">${section.annual?'YEAR TO EXPLORE '+year:'PERSONAL REFLECTION'}</span><h3>${esc(section.title)}</h3></div></div>${sectionReading(section,esc,section.annual&&report.annualError?report.annualError:'This saved reading is not available.')}</section>`).join('')}</div><footer class="report-print-footer">STAFF PROFILER · ${esc(person.CalledName||person.FullName)} · ${year}<span>Keep this copy private.</span></footer></article>`;
}
