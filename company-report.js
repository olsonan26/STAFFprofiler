// Executive group report built from the same month-by-person signals as the live timeline.
// This is a symbolic alert summary, not a validated prediction of wellbeing or business results.
import {periodLabel} from './pressure-dashboard.js';

const pct=value=>value===null||!Number.isFinite(value)?'Unavailable':value.toFixed(1)+'%';
const monthShort=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const eligible=signal=>signal&&Number.isFinite(signal.score)&&['red','yellow','green'].includes(signal.tone);

export function classifyCompanyMonth(personMonths,monthIndex){
  const totals={redOnly:0,yellowOnly:0,both:0,neither:0,unavailable:0};
  for(const row of personMonths){
    const signal=row?.months?.[monthIndex];
    if(!eligible(signal)){totals.unavailable++;continue;}
    const red=signal.flags?.red??signal.tone==='red';
    const yellow=signal.flags?.yellow??signal.tone==='yellow';
    if(red&&yellow)totals.both++;
    else if(red)totals.redOnly++;
    else if(yellow)totals.yellowOnly++;
    else totals.neither++;
  }
  const count=totals.redOnly+totals.yellowOnly+totals.both+totals.neither;
  return {
    ...totals,eligible:count,total:personMonths.length,
    anyRed:totals.redOnly+totals.both,
    anyYellow:totals.yellowOnly+totals.both,
    anyFlag:totals.redOnly+totals.yellowOnly+totals.both,
    anyFlagShare:count?totals.redOnly*100/count+totals.yellowOnly*100/count+totals.both*100/count:null
  };
}

export function buildCompanyReport({groupName,periods,series,personMonths,selectedIndex,generatedAt=new Date(),windowSize=12}){
  if(!Array.isArray(periods)||!Array.isArray(series)||periods.length!==series.length||!Number.isInteger(selectedIndex)||selectedIndex<0||selectedIndex>=periods.length)throw new Error('Choose a month, then open the summary.');
  if(!Array.isArray(personMonths)||!Number.isInteger(windowSize)||windowSize<1)throw new Error('Choose the sample group and time range.');
  const record=(index)=>{
    const population=classifyCompanyMonth(personMonths,index);
    const summary=series[index];
    if(!summary||population.eligible!==summary.eligible||population.anyRed!==summary.redCount)throw new Error('The sample chart totals do not match. Check the values before continuing.');
    return {period:periods[index],index,...population,pressure:summary.pressure,coverage:summary.coverage,redShare:summary.redShare};
  };
  const selected=record(selectedIndex);
  const previous=selectedIndex?record(selectedIndex-1):null;
  const months=periods.slice(selectedIndex,selectedIndex+windowSize).map((_,offset)=>record(selectedIndex+offset));
  const highest=months.filter(m=>m.pressure!==null).reduce((best,m)=>!best||m.pressure>best.pressure?m:best,null);
  const delta=selected.pressure!==null&&previous?.pressure!=null?selected.pressure-previous.pressure:null;
  return {groupName:String(groupName||'Sample group'),selected,previous,months,highest,delta,generatedAt:new Date(generatedAt)};
}

export function renderCompanyReport(report,esc){
  const {groupName,selected,months,highest,delta,generatedAt}=report;
  const date=periodLabel(selected.period);
  const number=n=>Number.isFinite(n)?n.toLocaleString('en-US'):'—';
  const width=(count,total)=>total?((count/total)*100).toFixed(5):'0';
  const metric=(label,value,sub)=>'<div class="company-report-metric"><span>'+esc(label)+'</span><strong>'+value+'</strong><small>'+esc(sub)+'</small></div>';
  const columns=months.map(({period,pressure,anyRed,eligible:population,unavailable},i)=>{
    const value=pressure??0,bar=Number(value.toFixed(3));
    const title=periodLabel(period)+': '+pct(pressure)+' sample number-rule average; '+anyRed+' with red number rules out of '+population+' with chart values; '+unavailable+' unavailable';
    return '<div class="company-report-trend-month'+(i===0?' is-current':'')+'" title="'+esc(title)+'"><span class="company-report-trend-value">'+(pressure===null?'—':Math.round(value)+'%')+'</span><div class="company-report-trend-track"><span style="height:'+bar+'%"></span></div><small>'+monthShort[period.monthIndex]+'<span>'+String(period.year).slice(-2)+'</span></small></div>';
  }).join('');
  const categories=[
    {label:'Red number rule only',count:selected.redOnly,cls:'red'},
    {label:'Yellow number rule only',count:selected.yellowOnly,cls:'yellow'},
    {label:'Both number rules',count:selected.both,cls:'both'},
    {label:'Neither rule',count:selected.neither,cls:'neutral'}
  ];
  const segments=categories.map(c=>'<span class="company-report-dist-'+c.cls+'" style="width:'+width(c.count,selected.eligible)+'%" title="'+esc(c.label+': '+c.count)+'"></span>').join('');
  const legend=categories.map(c=>'<div class="company-report-dist-item"><i class="company-report-swatch company-report-dist-'+c.cls+'"></i><span>'+c.label+'</span><strong>'+number(c.count)+'</strong><small>'+pct(selected.eligible?100*c.count/selected.eligible:null)+'</small></div>').join('');
  const profileRows=months.map(m=>'<tr><th>'+esc(periodLabel(m.period))+'</th><td>'+pct(m.pressure)+'</td><td>'+number(m.anyRed)+'</td><td>'+number(m.anyYellow)+'</td><td>'+number(m.both)+'</td><td>'+number(m.eligible)+' / '+number(m.total)+'</td></tr>').join('');
  const observations=[
    selected.eligible?selected.anyRed+' of '+selected.eligible+' sample charts contain a red number rule in '+date+'.':'No sample chart values for this month.',
    selected.both?selected.both+' sample charts have both rules. Each counts once in the total.':'No sample charts have both rules this month.',
    delta===null?'No sample values for last month, so we cannot compare.':'The sample number-rule average is '+(delta>0?'up ':delta<0?'down ':'unchanged at ')+(delta===0?'0.0':Math.abs(delta).toFixed(1))+' percentage points compared with the preceding month.',
    highest?'The largest sample number-rule average in this '+months.length+'-month reporting window is '+pct(highest.pressure)+' in '+periodLabel(highest.period)+'.':'No sample chart values for these months.'
  ];
  const datestring=Number.isFinite(generatedAt.getTime())?generatedAt.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}):'';
  return '<article class="company-report" aria-label="Sample chart summary for '+esc(groupName)+'">'
    +'<div class="company-report-tools"><span>STAFF PROFILER / SAMPLE CHART SUMMARY</span><button type="button" class="btn btn-primary" data-chart-action="print-company-report">Print sample summary / Save PDF</button></div>'
    +'<header class="company-report-cover"><div><span class="company-report-kicker">FICTIONAL GROUP CHART EXAMPLE</span><h2>Sample chart summary</h2><p class="company-report-group">'+esc(groupName)+'</p><p>Month shown: <strong>'+esc(date)+'</strong> · Created '+esc(datestring)+'</p></div><div class="company-report-status"><span>NUMBER-RULE AVERAGE (SAMPLE)</span><strong>'+pct(selected.pressure)+'</strong><small>Average of assigned sample weights, 0–100%</small></div></header>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>01 / SAMPLE OVERVIEW</span><h3>This month at a glance</h3></div><p>'+number(selected.eligible)+' of '+number(selected.total)+' sample charts have values · '+number(selected.unavailable)+' unavailable</p></div><div class="company-report-metrics">'
    +metric('Red number rule',''+number(selected.anyRed),selected.redOnly+' red only + '+selected.both+' with both rules')
    +metric('Yellow number rule',''+number(selected.anyYellow),selected.yellowOnly+' yellow only + '+selected.both+' with both rules')
    +metric('Both number rules',''+number(selected.both),'Two number rules on the same chart')
    +metric('Any red or yellow rule',''+number(selected.anyFlag),pct(selected.anyFlagShare)+' of sample charts with values')
    +'</div><ul class="company-report-findings">'+observations.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>02 / MONTHLY SAMPLE COUNTS</span><h3>Counts for each number rule</h3></div><p>Each sample chart counts once.</p></div><div class="company-report-distribution" role="img" aria-label="'+esc(categories.map(c=>c.label+': '+c.count).join(', '))+'">'+segments+'</div><div class="company-report-dist-legend">'+legend+'</div><p class="company-report-note">Some sample charts have both rules. The four sections count each chart once, including the charts with both rules.</p></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>03 / SAMPLE MONTHS</span><h3>Number-rule average by month</h3></div><p>'+esc(periodLabel(months[0].period))+' – '+esc(periodLabel(months.at(-1).period))+'</p></div><p class="company-report-note">Each bar averages assigned number-rule weights for sample charts with values. It does not measure workplace stress or forecast events.</p><div class="company-report-chart"><div class="company-report-chart-axis"><span>100%</span><span>50%</span><span>0%</span></div><div class="company-report-chart-bars">'+columns+'</div></div></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>04 / MONTH DETAILS</span><h3>Numbers by month</h3></div><p>Month shown and the next '+(months.length-1)+' months</p></div><div class="company-report-table-scroll"><table class="company-report-table"><thead><tr><th>Month</th><th>Number-rule average</th><th>Red rule count</th><th>Yellow rule count</th><th>Both-rule count</th><th>Charts with values / all sample charts</th></tr></thead><tbody>'+profileRows+'</tbody></table></div></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>05 / WHAT THE SAMPLE SHOWS</span><h3>What the number rules show in this example</h3></div></div><div class="company-report-explain"><div><h4>Red number rule</h4><p>At least one monthly formula includes 11, 13 or 16. This is a number rule, not evidence about a person.</p></div><div><h4>Yellow number rule</h4><p>Two reduced numbers match. That tells us about the calculation only.</p></div><div><h4>Both number rules</h4><p>Both rules appear on one sample chart in the same month. Count that chart once.</p></div></div><div class="company-report-action"><h4>What managers can use instead</h4><p>Do not use sample number rules for staff decisions. Ask everyone the same open work question. Use volunteered feedback, actual tasks, deadlines and team outcomes to agree on follow-up. Never use symbolic calculations for health, hiring, discipline, promotion or work suitability.</p></div></section>'
    +'<footer class="company-report-footer"><strong>HOW WE COUNTED THE SAMPLE</strong><p>We average assigned rule weights across sample charts with values: red = share of three matching month formulas, yellow-only = 25%, no red or yellow rule = 0%. Both rule types can overlap. Missing charts are excluded. Future month numbers are calculations, not forecasts.</p><span>Staff Profiler · Generated '+esc(datestring)+' · Fictional sample only</span></footer>'
    +'</article>';
}
