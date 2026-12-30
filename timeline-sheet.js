// Static adaptation of the pinned LFS StudentTimeline, Timeline and ReportIdentity.
// Exact reference sources and hashes: vendor/lfs/presentation-manifest.json.
import {formatCompound} from './assets/chart-engine.js';
import {compoundAlert} from './pattern-indicators.js';

export const TIMELINE_COLORS={black:'#07111c',red:'#d60000',blue:'#153dd1',cyan:'#008ea1',green:'#078a24'};
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const annualRows=[['PYE','ess','blue'],['COM','com','cyan'],['PY','py','blue'],['CY','cy','green']];
const monthlyRows=[['PYE','ess','red'],['PME','pme','blue'],['MCOM','mcom','cyan'],['PM','pm','blue']];
const compoundTitle=(label,value,date)=>`${date} · ${label}: ${formatCompound(value)}${label!=='CY'&&compoundAlert(value).active?' · Matching number rule '+compoundAlert(value).markers.join(', '):''}`;
const alertAttrs=(source,value)=>compoundAlert(value).active?` class="timeline-compound-alert" data-alert-source="${source}" data-alert-markers="${compoundAlert(value).markers.join(',')}"`:'';

function row(values,tone,label='',titles=[],actions=[],compounds=[]) {
  return `<div class="print-data-row" data-row="${label}"><div class="print-character-row print-tone-${tone}" style="--print-columns:${values.length}">${values.map((value,i)=>actions[i]?`<button class="timeline-cell-action" ${actions[i]} title="${esc(titles[i])}" aria-label="${esc(titles[i])}">${esc(value)||'&nbsp;'}</button>`:`<span${compounds[i]?alertAttrs(label,compounds[i]):''}${titles[i]?` title="${esc(titles[i])}"`:''}>${esc(value)||'&nbsp;'}</span>`).join('')}</div><span class="print-row-label print-tone-${tone}">${label}</span></div>`;
}

function yearSection(section,calc,variant,personId) {
  const {start,length,names,states}=section;
  const ages=Array.from({length},(_,i)=>start+i);
  const ageTitles=ages.map(age=>`Open ${calc.identity.year+age} chart · Age ${age}`);
  const actions=ages.map(age=>age<=254?`data-chart-action="focus-year" data-year="${calc.identity.year+age}" data-person="${esc(personId)}"`:null);
  return `<section class="print-year-section print-year-${variant}" aria-label="${variant==='focus'?'30-year chart':'80-year chart'}">
    ${variant==='focus'?row(ages.map(age=>age===calc.focusAge?'*':''),'red'):''}
    ${row(ages.map(age=>age%10===0?Math.floor(age/10)%10:''),'black')}
    ${row(ages.map(age=>age%10),'black','',ageTitles,actions)}
    ${names.map((value,i)=>row([...value],'red','',ages.map(age=>`${calc.report.names[i]} · name-letter cycle at age ${age}`))).join('')}
    ${row(Array(length).fill(':'),'red')}${row(Array(length).fill(':'),'red')}
    ${annualRows.map(([label,key,tone])=>row(states.map(state=>state[key].root),tone,label,states.map(state=>compoundTitle(label,state[key],state.calendarYear)),[],key==='cy'?[]:states.map(state=>state[key]))).join('')}
  </section>`;
}

function monthSection(calc,selectedMonth) {
  const cells=calc.monthly.flatMap(year=>Array.from({length:12},(_,i)=>({year:year.year,month:i+1,state:year.months[i]})));
  const titles=(label,key)=>cells.map(cell=>cell.state?compoundTitle(label,cell.state[key],`${MONTHS[cell.month-1]} ${cell.year}`):'Before the birth year');
  const values=key=>cells.map(cell=>cell.state?cell.state[key].root:'.');
  const monthTitles=cells.map(cell=>`Open chart for ${MONTHS[cell.month-1]} ${cell.year}${cell.year===calc.focus.calendarYear&&cell.month===selectedMonth?' · Month shown':''}`);
  const actions=cells.map(cell=>cell.year>=calc.identity.year&&cell.year<=calc.identity.year+254?`data-chart-action="sheet-month" data-year="${cell.year}" data-month="${cell.month}" aria-pressed="${cell.year===calc.focus.calendarYear&&cell.month===selectedMonth}"`:null);
  return `<section class="print-month-section" aria-label="Month chart for three years around ${calc.focus.calendarYear}">
    <div class="print-month-ages">${calc.monthly.map(year=>`<span>${year.age<0?'Before the birth year':'Age '+year.age}</span>`).join('')}</div>
    ${monthlyRows.map(([label,key,tone])=>row(values(key),tone,label,titles(label,key),[],cells.map(cell=>cell.state?.[key]))).join('')}
    ${row(cells.map(cell=>MONTHS[cell.month-1][0]),'green','CM',monthTitles,actions)}
    ${row(values('py'),'red','PY',titles('PY','py'),[],cells.map(cell=>cell.state?.py))}
    <div class="print-month-years">${calc.monthly.map(year=>`<span>${year.year}</span>`).join('')}</div>
  </section>`;
}

function identity(calc,date) {
  const {report,identity}=calc;
  const groups=report.fullLetters.trim().split(/\s+/),totals=report.fullLettersTotalPart.trim().split(/\s+/);
  return `<section class="student-report-identity" aria-label="Name and birth-date number calculations">
    <header class="student-report-masthead"><div><h3>Sample number chart</h3><p>Full number chart · ${esc(date)}</p></div><div><span>Combined name and birth number (UG)</span><strong>UG: ${esc(report.ultimateGoal)}</strong></div></header>
    <div class="print-report-summary">
      <div class="print-summary-identity"><div class="print-name-lines"><code title="Heart’s Desire number (method label): ${esc(report.hdcTotal)}">${esc(report.hdc)}  ${esc(report.hdcTotal)}</code><code class="birth-name">${esc(identity.name)}</code></div>
      <div class="name-number-stack" style="grid-template-columns:repeat(${groups.length},max-content) max-content" aria-label="Name letter totals and reduced numbers">${groups.map((value,i)=>`<code style="grid-column:${i+1};grid-row:1" title="${esc(report.names[i])} letter-number values">${value}</code>`).join('')}<code style="grid-column:${groups.length+1};grid-row:1">${esc(report.fullLettersTotal)}</code>${totals.map((value,i)=>`<code style="grid-column:${i+1};grid-row:2">${esc(value)}</code>`).join('')}</div></div>
      <div class="print-summary-pmei"><span class="report-field-label">Four letter groups (PMEI)</span>${report.pmei.map((value,i)=>`<code>${['P','M','E','I'][i]} ${esc(value)}</code>`).join('')}</div>
      <div class="print-summary-birth"><span class="report-field-label">Birth date (day / month / year)</span><code>${identity.dob}</code><code>${esc(report.birthForce)}</code></div>
      <div class="print-summary-pincha"><code title="Pinnacle numbers">P: ${esc([...report.pin].join(' '))}</code><code title="Challenge numbers">C: ${esc([...report.cha].join(' '))}</code></div>
      <div class="print-summary-seasons"><code>Age ${calc.focusAge}</code>${report.seasons.map(season=>`<code>${esc(season)}</code>`).join('')}</div>
    </div>
  </section>`;
}

export function renderTimelineSheet(calc,{personId='',selectedMonth=1,date=new Date().toLocaleDateString('en-GB')}={}) {
  return `<article class="timeline-report-sheet" aria-label="Full symbolic sample number chart" style="${Object.entries(TIMELINE_COLORS).map(([tone,color])=>`--timeline-${tone}:${color}`).join(';')}">
    ${identity(calc,date)}
    <section class="timeline-chart-card"><h3>Year-by-year number chart</h3><div class="student-chart-paper">${yearSection(calc.yearly,calc,'focus',personId)}</div></section>
    <section class="timeline-chart-card"><h3>Year and month number chart</h3><div class="student-chart-paper">${monthSection(calc,selectedMonth)}</div></section>
    <section class="timeline-chart-card"><h3>Longer chart · Ages ${calc.extended.start}–${calc.extended.start+79}</h3><div class="student-chart-paper">${yearSection(calc.extended,calc,'lifetime',personId)}</div></section>
  </article>`;
}
