import test from 'node:test';
import assert from 'node:assert/strict';
import {createChartWorkspace} from '../charts.js';
import {pressureGraphRow} from '../pressure-dashboard.js';
import {aggregatePressureMonth} from '../pressure-index.js';
import {pressureFocus} from '../pressure-dashboard.js';

test('overview filters highlight or isolate people without changing the aggregate or compatibility order',()=>{
  const {host,change,action}=setup();
  const average=host.innerHTML.match(/<strong>([\d.]+%)<\/strong>/)[1];
  change('data-chart-review-color','green');
  assert.match(host.innerHTML,/class="review-(?:match|muted)"/);
  change('data-chart-review-display','only');
  assert.equal(host.innerHTML.match(/<strong>([\d.]+%)<\/strong>/)[1],average);
  change('data-chart-review-color','all');
  change('data-chart-review-group','annual');
  assert.match(host.innerHTML,/review-group-heading/);
  change('data-chart-review-letters','any');
  change('data-chart-review-period','10');
  assert.match(host.innerHTML,/data-pressure-index="10"[^>]*aria-pressed="true"/);
  action('daily');
  assert.doesNotMatch(host.innerHTML,/class="chart-review-controls"/,'daily copies cannot receive monthly review filtering');
  action('monthly');
  assert.match(host.innerHTML,/class="chart-review-controls"/);
});

test('month investigation isolates amber and green and reports complete colour runs',()=>{
  const make=(id,tone,month)=>({personId:id,tone,year:2026,month,score:tone==='yellow'?25:0,reasons:[],pressure:{activeCount:0,totalSources:3}});
  const rows=[{personId:'a',name:'Amber Person',months:[make('a','yellow',1),make('a','yellow',2),make('a','green',3)]},
    {personId:'b',name:'Green Person',months:[make('b','green',1),make('b','green',2),make('b','green',3)]}];
  const props={series:[0,1,2].map(i=>aggregatePressureMonth(rows.map(row=>row.months[i]))),personMonths:rows,periods:[0,1,2].map(monthIndex=>({year:2026,monthIndex})),selectedIndex:1,esc:String};
  const amber=pressureFocus({...props,filter:'yellow'});
  assert.match(amber,/data-review-person="a"/);assert.doesNotMatch(amber,/data-review-person="b"/);
  assert.match(amber,/2 months with Yellow rule · January 2026–February 2026/);
  const green=pressureFocus({...props,filter:'green'});
  assert.match(green,/data-review-person="b"/);assert.doesNotMatch(green,/data-review-person="a"/);
  assert.match(green,/3 months with No red or yellow rule · January 2026–March 2026/);
});

test('colour shares use every eligible monthly cell and retain the original average',()=>{
  const series=[aggregatePressureMonth([{tone:'red',score:100},{tone:'yellow',score:25},{tone:'green',score:0},{tone:'green',score:0},null])];
  const props={series,periods:[{year:2026,monthIndex:0}],selectedIndex:0,esc:String,metric:'colors'};
  const before=structuredClone(series);
  const green=pressureGraphRow({...props,colors:['green']});
  assert.match(green,/No red or yellow rule 2 \/ 4 \(50.0%\)/);
  assert.match(green,/pressure-color-green" style="height:50%"/);
  assert.doesNotMatch(green,/pressure-color-segment pressure-color-red/);
  assert.match(green,/<strong>31.3%<\/strong>/);
  const all=pressureGraphRow({...props,colors:['red','yellow','green']});
  assert.match(all,/Red rule 1 \/ 4 \(25.0%\).*Yellow rule 1 \/ 4 \(25.0%\).*No red or yellow rule 2 \/ 4 \(50.0%\)/);
  assert.equal((all.match(/pressure-color-segment/g)||[]).length,3);
  assert.match(all,/1 records missing/);
  assert.deepEqual(series,before);
  const empty=pressureGraphRow({...props,series:[aggregatePressureMonth([null])],colors:['green']});
  assert.match(empty,/No red or yellow rule 0 \/ 0 \(Not available\)/);
  assert.doesNotMatch(empty,/NaN|Infinity/);
});

test('independent colour checkboxes switch the graph and can return to the average',()=>{
  const {host,chart,change,action}=setup();
  const toggle=(tone,checked)=>chart.handleChange({target:{dataset:{chartPressureColor:tone},checked,matches:s=>s==='[data-chart-pressure-color]'}});
  toggle('green',true);
  assert.match(host.innerHTML,/data-chart-pressure-color="green" checked/);
  assert.equal((host.innerHTML.match(/pressure-color-segment pressure-color-green/g)||[]).length,60);
  toggle('yellow',true);toggle('red',true);
  assert.equal((host.innerHTML.match(/pressure-color-segment/g)||[]).length,180);
  change('data-chart-pressure-metric','pressure');
  assert.match(host.innerHTML,/class="pressure-bar /);
  change('data-chart-pressure-metric','colors');
  action('pressure-later');
  assert.equal((host.innerHTML.match(/pressure-color-segment/g)||[]).length,180);
  toggle('red',false);toggle('yellow',false);toggle('green',false);
  assert.doesNotMatch(host.innerHTML,/pressure-color-segment/);
  assert.match(host.innerHTML,/value="pressure" selected/);
});

function setup(){
  const people=[
    {id:'staff-a',client:'test',FullName:'Oliver Lewis',CalledName:'Oliver Lewis',CountryLocation:'Australia',txtBirthdate:'12-12-1981'},
    {id:'staff-b',client:'test',FullName:'Amelia Morgan',CalledName:'Amelia Morgan',CountryLocation:'New Zealand',txtBirthdate:'01-01-1970'}
  ];
  const db={activeClient:'test',staff:people,applicants:[],account:{ShowTimelineCalculations:true}};
  const host={innerHTML:'',className:''},listeners={},dialogs=[];
  const root={
    querySelector:selector=>selector==='[data-results-host]'?host:null,
    querySelectorAll:()=>[],
    addEventListener:(type,listener)=>{listeners[type]=listener}
  };
  globalThis.addEventListener=()=>{};
  const chart=createChartWorkspace({
    db,root,modal:html=>dialogs.push(html),closeDialog:()=>{},go:()=>{},notify:()=>{},visible:()=>people,
    esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
    canVerifyTimeline:()=>true,persist:()=>true
  });
  const job={id:'test-job',Job:'Staff Analysis',mode:'shuffle',StaffID:'staff-a','job-selection-ids':people.map(p=>p.id)};
  chart.render(job);
  const action=(chartAction,other={})=>chart.handleClick({preventDefault(){},target:{closest:()=>({dataset:{chartAction,...other}})}});
  const change=(attr,value)=>chart.handleChange({target:{value,matches:s=>s==='['+attr+']'}});
  return {host,chart,action,change,dialogs};
}

test('overview includes computed pressure chart aligned inside the existing 60-month timeline',()=>{
  const {host}=setup();
  const html=host.innerHTML;
  assert.match(html,/class="company-pressure-row"/);
  assert.match(html,/Sample<br>number-rule graph/);
  assert.match(html,/Monthly counts and averages of the sample number rules/);
  assert.equal((html.match(/data-chart-action="select-pressure-month"/g)||[]).length,60);
  assert.equal((html.match(/data-pressure-index="/g)||[]).length,60);
  assert.doesNotMatch(html,/class="histogram-row"|overall-compatibility-graph|Overall compatibility ·/,'the original green compatibility histogram must not be rendered');
  assert.match(html,/class="score-cell"/,'existing per-person compatibility bars remain intact');
  assert.match(html,/<thead><tr class="company-pressure-row"/,'new pressure chart remains the first graph above the timeline');
  assert.match(html,/Sample month readings/);
});

test('month selection, graph metrics, and year navigation remain connected to the overview',()=>{
  const {host,action,change}=setup();
  action('select-pressure-month',{pressureIndex:'10'});
  assert.match(host.innerHTML,/class="pressure-focus"/,'clicking a graph bar opens the month investigation');
  assert.match(host.innerHTML,/data-chart-pressure-period/);
  action('pressure-overview');
  assert.match(host.innerHTML,/data-pressure-index="10"[^>]*aria-label=/);
  assert.match(host.innerHTML,/data-pressure-index="10"[^>]*aria-pressed="true"/);
  change('data-chart-pressure-metric','redCount');
  assert.match(host.innerHTML,/Sample charts with red rules/);
  action('pressure-later');
  assert.match(host.innerHTML,/data-chart-action="pressure-earlier"/);
  assert.match(host.innerHTML,/data-chart-action="select-pressure-month"/);
});

test('People Under Pressure filters and month picker display individual model results',()=>{
  const {host,action,change}=setup();
  action('pressure-people');
  assert.match(host.innerHTML,/class="pressure-focus"/);
  assert.match(host.innerHTML,/data-chart-pressure-period/);
  assert.match(host.innerHTML,/data-chart-pressure-filter/);
  assert.match(host.innerHTML,/Sample charts with values/);
  change('data-chart-pressure-filter','all');
  assert.match(host.innerHTML,/Oliver Lewis/);
  assert.match(host.innerHTML,/Amelia Morgan/);
  assert.match(host.innerHTML,/data-chart-action="open-pressure-report"/);
  action('pressure-overview');
  assert.match(host.innerHTML,/class="company-pressure-row"/);
});

test('pressure columns share each year-month key with the timeline month letters',()=>{
  const {host,action}=setup();
  function keys(){
    const tags=host.innerHTML.match(/<(?:button|span)[^>]*data-month-key="[^"]+"[^>]*>/g)||[];
    const bars=tags.filter(x=>x.includes('pressure-column')).map(x=>x.match(/data-month-key="([^"]+)"/)[1]);
    const labels=tags.filter(x=>x.includes('<span')).map(x=>x.match(/data-month-key="([^"]+)"/)[1]);
    assert.equal(bars.length,60);
    assert.deepEqual(bars,labels);
  }
  keys();
  action('pressure-later');
  keys();
});

test('individual monthly pressure display shows a percentage and exact formula basis',()=>{
  const {host,action,change}=setup();
  action('select-pressure-month',{pressureIndex:'30'});
  change('data-chart-pressure-filter','all');
  assert.ok(host.innerHTML.includes('Rule weight (sample %)'));
  assert.ok(host.innerHTML.includes('pressure-person-score'));
  assert.ok(host.innerHTML.includes('pressure-person-track'));
  assert.ok(host.innerHTML.includes('Red rule weight = matching monthly formulas'));
  assert.ok(!host.innerHTML.includes('100/100'));
  assert.ok(host.innerHTML.includes('pressure-person-track'), 'at least one modeled percent must be rendered');
});

test('flagged-person name opens report for selected month instead of opening the chart',()=>{
  const {host,action,change,dialogs}=setup();
  action('pressure-people');
  change('data-chart-pressure-filter','all');
  assert.ok(host.innerHTML.includes('data-chart-action="open-pressure-report"'));
  const selected=host.innerHTML.match(/data-chart-action="open-pressure-report" data-person="([^"]+)"/);
  assert.ok(selected,'a rendered person must be selectable');
  action('open-pressure-report',{person:selected[1]});
  assert.ok(dialogs.length>0,'the selected person must open a modal');
  const plain=dialogs.at(-1);
  assert.ok(plain.includes('plain-month-reflection'),'a monthly written report must be shown first');
  assert.ok(plain.includes('View sample calculation details'));
  assert.ok(!plain.includes('How this model percentage is calculated'));
  action('open-pressure-study',{person:selected[1]});
  const html=dialogs.at(-1);
  assert.ok(html.includes('flagged-month-report'),'owner study preserves original monthly calculation view');
  assert.ok(html.includes('Why these numbers are highlighted'));
  assert.ok(html.includes('How this model percentage is calculated'));
  assert.ok(html.includes('Saved yearly reflection topics'));
  assert.ok(!html.includes('personal-chart-viewport'),'the chart must not be the default view');
  assert.ok(html.includes('data-chart-action="chart"'),'the chart remains optional');
  assert.ok(html.includes('data-chart-action="report"'),'the full person report remains optional');
});

test('Company Report button opens the selected-month leadership report without changing employee views',()=>{
  const {host,action,dialogs}=setup();
  assert.ok(host.innerHTML.includes('data-chart-action="open-company-report"'));
  action('select-pressure-month',{pressureIndex:'21'});
  action('open-company-report');
  assert.ok(dialogs.length>0);
  const html=dialogs.at(-1);
  assert.ok(html.includes('company-report'));
  assert.ok(html.includes('Sample chart summary'));
  assert.ok(html.includes('October 2025'));
  assert.ok(html.includes('Print sample summary / Save PDF'));
  assert.ok(html.includes('Both number rules'));
  assert.ok(html.includes('Number-rule average by month'));
  assert.ok(html.includes('Numbers by month'));
  assert.ok(!html.includes('personal-chart-viewport'));
});

test('sample timeline has explicit full and selected-month reading buttons with the correct destinations',()=>{
  const {host,action,change,dialogs}=setup();
  change('data-chart-review-period','21');
  const selectedDate=new Date(new Date().getFullYear()-1,9,1).toLocaleDateString('en',{month:'long',year:'numeric'});
  assert.match(host.innerHTML,/data-chart-action="report" data-person="staff-b"[^>]*>Read full sample report<\/button>/);
  assert.ok(host.innerHTML.includes('Read '+selectedDate+' report</button>'));
  action('report',{person:'staff-b'});
  assert.ok(dialogs.at(-1).includes('person-report'));
  action('open-pressure-report',{person:'staff-b'});
  assert.ok(dialogs.at(-1).includes('plain-month-reflection'));
  assert.ok(dialogs.at(-1).includes(selectedDate));
});
