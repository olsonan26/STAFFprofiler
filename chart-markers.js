import {buildPersonChart,formatCompound} from './assets/chart-engine.js';
import {compoundAlert} from './pattern-indicators.js';

const SIGNIFICANT=new Set(['A','J','S']);
export const toneLabel=tone=>tone==='yellow'?'Yellow rule':tone==='red'?'Red rule':tone==='green'?'No red or yellow rule':'No chart data';

// Letter markers follow the displayed StudentTimeline rows, not annual essence inputs.
export function annualMarkers(calc,year){
  const annual=calc?.years?.find(value=>value.calendarYear===year);
  if(!annual||!calc.report||!calc.identity)return null;
  const age=year-calc.identity.year;
  const active=calc.report.getYearSet(age,1).names;
  const letters=active.flatMap((value,index)=>{
    const letter=value.trim().toUpperCase();
    if(!SIGNIFICANT.has(letter))return [];
    const position=index===0?'first':index===active.length-1?'surname':'middle';
    return [{letter,position,name:calc.report.names[index],line:index+1,trail:letter==='A'?'1':letter==='J'?'10/1':'19/10/1'}];
  });
  const first=letters.some(value=>value.position==='first'),surname=letters.some(value=>value.position==='surname');
  const letterGroup=first&&surname?'both':first?'first':surname?'surname':letters.length?'middle':'none';
  const ends=letters.filter(value=>value.position==='first'||value.position==='surname').map(value=>value.letter);
  const pair=first&&surname?{letters:ends,label:ends.join(' + '),repeated:ends[0]===ends[1],as:ends.includes('A')&&ends.includes('S')}:null;
  const pye=compoundAlert(annual.ess),py=compoundAlert(annual.py);
  return {year,age,letters,letterGroup,pair,pye:{...pye,value:formatCompound(annual.ess)},py:{...py,value:formatCompound(annual.py)},
    bandGroup:pye.active&&py.active?'both':pye.active?'pye':py.active?'py':'none'};
}

export function personAnnualMarkers(person,year=new Date().getFullYear()){
  try{return annualMarkers(buildPersonChart(person,year,0),year);}catch{return null;}
}

export const bandLabel=group=>({both:'Both year-number bars',pye:'Top year-essence bar (PYE)',py:'Bottom personal-year bar (PY)',none:'Neither year-number path includes 11, 13 or 16'})[group]||'No year chart values available';
export const letterLabel=group=>({both:'A, J or S in first and last name cycles',first:'A, J or S in first-name cycle',surname:'A, J or S in last-name cycle',middle:'A, J or S only in middle-name cycle',none:'No A, J or S in name cycles'})[group]||'No letter-cycle data available';
export function matchesReview(signal,{color='all',annual='all',letters='all'}={}){
  if(!signal)return color==='all'&&annual==='all'&&letters==='all';
  const marker=signal.annualMarkers;
  const colorMatch=color==='all'||color==='elevated'&&signal.tone!=='green'||signal.tone===color;
  const annualMatch=annual==='all'||annual==='any'&&marker&&marker.bandGroup!=='none'||annual==='pye'&&marker?.pye.active||annual==='py'&&marker?.py.active||marker?.bandGroup===annual;
  const letterMatch=letters==='all'||letters==='paired-as'&&marker?.pair?.as||letters==='repeated'&&marker?.pair?.repeated||letters==='any'&&marker&&marker.letters.length>0||letters==='first'&&marker?.letters.some(value=>value.position==='first')||letters==='surname'&&marker?.letters.some(value=>value.position==='surname')||marker?.letterGroup===letters;
  return Boolean(colorMatch&&annualMatch&&letterMatch);
}

// A run includes both sides of the selected month, bounded by verified visible data.
export function monthlyColorRun(months,index){
  const tone=months[index]?.tone;if(!tone)return null;
  let start=index,end=index;
  while(start>0&&months[start-1]?.tone===tone)start--;
  while(end+1<months.length&&months[end+1]?.tone===tone)end++;
  return {tone,start,end,length:end-start+1,throughSelected:index-start+1,bounded:start===0||end===months.length-1};
}

export function markerSummary(markers){
  if(!markers)return 'No year-number rules available';
  const bars=[markers.pye.active?'PYE '+markers.pye.value:null,markers.py.active?'PY '+markers.py.value:null].filter(Boolean);
  const letters=markers.letters.map(value=>`${value.position==='first'?'First name':value.position==='surname'?'Last name':'Middle name '+value.line}: ${value.letter} (${value.trail})`);
  return [bars.length?bars.join(' · '):'Neither year-number path includes 11, 13 or 16',letters.length?letters.join(' · '):'No A, J or S in this year’s name cycles'].join(' | ');
}

export function renderAnnualMarkers(markers,esc){
  if(!markers)return '';
  const letters=markers.letters.map(value=>`<li><strong>${esc(value.letter)} (${esc(value.trail)})</strong> · ${esc(value.position==='first'?'First name':value.position==='surname'?'Last name':'Middle name')} · ${esc(value.name)}</li>`).join('');
  return `<section class="annual-marker-card${markers.pair?' marker-paired':''}" aria-label="Year-number and letter rules"><h3>Number rules for ${markers.year}</h3><p>${esc(bandLabel(markers.bandGroup))} · PYE ${esc(markers.pye.value)} · PY ${esc(markers.py.value)}</p>${letters?`<h4>A, J and S in name cycles</h4><p>${esc(letterLabel(markers.letterGroup))}${markers.pair?' · Both name ends: '+esc(markers.pair.label):''} · Age ${markers.age}</p><ul>${letters}</ul><p class="marker-context">These are number rules from the name-letter cycle. They cannot tell you how someone is doing, what they plan, or whether they need support. A private reflection is optional; managers should offer the same check-in to everyone.</p>`:'<p>No A, J or S in this year’s name cycles in the displayed name rows for this year.</p>'}</section>`;
}

export function reviewGroup(signal,group){
  const marker=signal?.annualMarkers;
  return group==='annual'?bandLabel(marker?.bandGroup):group==='letters'?letterLabel(marker?.letterGroup):group==='color'?toneLabel(signal?.tone):'';
}

export function reviewControls(review,periods,index,esc){
  const select=(key,label,choices)=>`<label>${label}<select data-chart-review-${key} aria-label="${label}">${choices.map(([value,title])=>`<option value="${value}" ${review[key]===value?'selected':''}>${title}</option>`).join('')}</select></label>`;
  return `<div class="chart-review-controls"><label>Choose month<select data-chart-review-period aria-label="Choose month">${periods.map((period,i)=>`<option value="${i}" ${i===index?'selected':''}>${esc(new Date(period.year,period.monthIndex,1).toLocaleDateString('en',{month:'long',year:'numeric'}))}</option>`).join('')}</select></label>`+
    select('color','Month number rule',[['all','All number rules'],['red','Red rule only'],['yellow','Yellow rule only'],['green','No red or yellow rule'],['elevated','Red or yellow rule']])+
    select('annual','Year-number bars',[['all','All year number rules'],['any','Either year path includes 11, 13 or 16'],['pye','Top year-essence bar (PYE)'],['py','Bottom personal-year bar (PY)'],['both','Both year-number bars'],['none','Neither year-number rule']])+
    select('letters','Name cycle letters A, J, S',[['all','All name cycles'],['any','Any A, J or S'],['first','First name'],['surname','Last name'],['both','First and last name'],['paired-as','A and S at first and last name ends'],['repeated','Same letter at first and last name ends'],['middle','Middle name only'],['none','No A, J or S']])+
    select('display','Show sample charts',[['highlight','Highlight matching number rules'],['only','Only matching sample charts']])+
    select('emphasis','Highlight number rules',[['normal','Normal display'],['paired','Highlight letters at both name ends']])+
    select('group','Group sample charts',[['none','Keep current sample order'],['color','Month number rule'],['annual','Year-number bars'],['letters','Letter-cycle location']])+`<p>Filters use this month and year. The sample average still includes all charts with values.</p></div>`;
}
