import test from 'node:test';
import assert from 'node:assert/strict';
import {reduceWithTrail,buildPersonChart} from '../assets/chart-engine.js';
import {patternIndicator,annualChartSummary,annualBars,compoundAlert} from '../pattern-indicators.js';
import {createChartWorkspace} from '../charts.js';
const cv=reduceWithTrail;
const annual=(ess=3,py=4,com=7)=>({ess:cv(ess),py:cv(py),com:cv(com)});
const monthly=(pme=5,pm=6,mcom=2)=>({pme:cv(pme),pm:cv(pm),mcom:cv(mcom)});

test('monthly fields detect authentic powers while annual bands remain independent',()=>{
  for(const raw of [11,13,16,29,49,79]){
    for(const field of ['ess','py','com']){const a=annual();a[field]=cv(raw);assert.notEqual(patternIndicator(a,monthly(),3,2).tone,'red');assert.equal(compoundAlert(a[field]).active,true);}
    for(const field of ['pme','pm','mcom']){const m=monthly();m[field]=cv(raw);assert.equal(patternIndicator(annual(),m,3,2).tone,'red');}
  }
  for(const raw of [2,4,7])assert.notEqual(patternIndicator(annual(raw),monthly(),3,2).tone,'red','a matching root alone is not a power compound');
});
test('standalone 9 never triggers a compound red alert',()=>{
  for(const field of ['py','com']){const a=annual();a[field]=cv(18);assert.notEqual(patternIndicator(a,monthly(),1,0).tone,'red');}
  assert.equal(patternIndicator(annual(),monthly(5,6,18),1,0).tone,'green');
  assert.equal(patternIndicator(annual(9),monthly(),1,0).tone,'green');
  assert.equal(patternIndicator(annual(4,4,13),monthly(),1,0).tone,'yellow');
});
test('yellow compares reduced essence/year/month digits in all four specified pairings',()=>{
  for(const [a,m] of [[annual(10,1),monthly()],[annual(3),monthly(5,12)],[annual(),monthly(4,6)],[annual(),monthly(15,6)]]){
    assert.equal(patternIndicator(a,m,1,0).tone,'yellow');
  }
});
test('PYE top and PY bottom bars follow independent annual compounds; leaves follow birthdays',()=>{
  for(const py of [9,18,11,29,13,49,16,79])for(let month=0;month<12;month++)assert.equal(Boolean(patternIndicator(annual(3,py),monthly(),3,month).bottomBar),true);
  assert.equal(patternIndicator(annual(11,4),monthly(),3,2).bottomBar,null);
  for(const birthday of [1,3,6,12])for(let month=0;month<12;month++)assert.equal(patternIndicator(annual(),monthly(),birthday,month).leaf,month+1>=birthday);
  assert.deepEqual(patternIndicator(null,null,null,0),{tone:'unavailable',leaf:false,topBar:null,bottomBar:null,reasons:['No chart values available.']});
});

function workspace(person){
  const host={innerHTML:'',className:''},root={querySelector:()=>host,querySelectorAll:()=>[],addEventListener:()=>{}};
  globalThis.addEventListener=()=>{};
  const charts=createChartWorkspace({canVerifyTimeline:()=>true,db:{account:{ShowTimelineCalculations:true},activeClient:'test',staff:[person,{id:"reference",client:"test",CalledName:"Reference"}],applicants:[]},root,modal:()=>{},closeDialog:()=>{},go:()=>{},notify:()=>{},visible:()=>[person],esc:v=>String(v??'').replaceAll('"','&quot;')});
  return {charts,host};
}
test('jobs without matching results still render actual chart indicators and no invented scores',()=>{
  const p={id:'p',client:'test',FullName:'Amelia Morgan',txtBirthdate:'01-03-1970',CalledName:'Amelia'};
  const {charts,host}=workspace(p),job={id:'job',mode:'shuffle',Job:'Test','job-selection-ids':[p.id]};
  charts.render(job);
  const html=host.innerHTML,cells=[...html.matchAll(/class="month-cell ([^"]+)"[^>]+data-year="(\d+)" data-month="(\d+)"/g)];
  assert.equal(cells.length,60);
  const calc=buildPersonChart(p,new Date().getFullYear(),3);
  for(const [,classes,year,month] of cells){
    const a=calc.years.find(a=>a.calendarYear===Number(year)),indicator=patternIndicator(a,a.months[Number(month)],3,Number(month));
    assert.ok(classes.includes(`pattern-${indicator.tone}`));
    assert.equal(classes.includes('leaf-cell'),indicator.leaf);
    assert.equal(classes.includes('pye-bar-red'),indicator.topBar==='red');
    assert.equal(classes.includes('py-bar-red'),indicator.bottomBar==='red');
    assert.equal(classes.includes('py-bar-orange'),indicator.bottomBar==='orange');
  }
  assert.match(html,/class="compatibility-bar-row"/);
  assert.doesNotMatch(html,/Sample matching band/);
  for(const [,tooltip] of html.matchAll(/data-tooltip="([^"]*)"/g))assert.doesNotMatch(tooltip,/Birth Day \(|ESS raw \(|PY root \(/,'arithmetic remains internal, never displayed in hover');
  charts.handleClick({preventDefault:()=>{},target:{closest:()=>({dataset:{chartAction:'reshuffle',person:'reference'}})}});
  assert.equal([...host.innerHTML.matchAll(/class="month-cell ([^"]+)"/g)].filter(m=>m[1].includes('pattern-red')).length,cells.filter(m=>m[1].includes('pattern-red')).length,'blueprint changes preserve personal indicators');
  charts.handleClick({preventDefault:()=>{},target:{closest:()=>({dataset:{chartAction:'daily'}})}});
  assert.equal([...host.innerHTML.matchAll(/class="month-cell /g)].length,60);
});

test('annual summary matches requested 38/11/2, 51/6, 13/4 example without arithmetic',()=>{
  const a=annual(38,13,51);
  assert.deepEqual(annualBars(a),{topBar:'red',bottomBar:'red'});
  assert.equal(annualChartSummary(a),'Year essence (PYE): 38/11/2\nCombined year (COM): 51/6\nPersonal year (PY): 13/4');
  assert.deepEqual(annualBars(annual(3,18)),{topBar:null,bottomBar:'orange'});
  assert.deepEqual(annualBars(annual(2,4,11)),{topBar:null,bottomBar:null});
});
