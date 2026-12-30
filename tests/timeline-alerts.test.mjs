import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildPersonChart,buildTimelineChart,reduceWithTrail,calculatePersonalMonthEssence,calculateMonthlyCombiner} from '../assets/chart-engine.js';
import {compoundAlert,timelineCalculations,patternIndicator,periodChartSummary} from '../pattern-indicators.js';
import {renderTimelineSheet} from '../timeline-sheet.js';
const person={id:'chart-staff-12',FullName:'Oliver Lewis',txtBirthdate:'12-12-1981'};
const chart=buildPersonChart(person,2026,2);
const golden2026=[['8','11/2','19/10/1'],['9','12/3','12/3'],['10/1','4','5'],['11/2','14/5','16/7'],['12/3','6','9'],['13/4','16/7','20/2'],['14/5','8','13/4'],['15/6','9','15/6'],['16/7','19/10/1','17/8'],['8','11/2','19/10/1'],['9','12/3','12/3'],['10/1','4','5']];
test('12 months match independently checked canonical arithmetic, not annual copies',()=>{
  const a=chart.focus;
  assert.deepEqual(a.py.trail,[25,7]);assert.deepEqual(a.ess.trail,[21,3]);assert.deepEqual(a.com.trail,[46,10,1]);
  assert.deepEqual(a.months.map(m=>[m.pm,m.pme,m.mcom].map(v=>v.trail.join('/'))),golden2026);
  for(const m of a.months){
    assert.deepEqual(m.py,a.py);assert.deepEqual(m.ess,a.ess);
    const records=timelineCalculations(a,m,person.id,chart.identity);
    for(const r of records){assert.equal(r.personId,person.id);assert.equal(r.inputs.reduce((a,b)=>a+b,0),r.raw);}
    assert.equal(records.find(r=>r.source==='COM').raw,46);
    assert.notEqual(m.mcom.raw,46);
  }
  // Regression for the exact May screenshot: MCOM 9 is not a compound alert.
  assert.notEqual(patternIndicator(a,a.months[4],12,4).tone,'red');
  assert.match(periodChartSummary(a,a.months[4]),/Combined month \(MCOM\): 9\nNo 11, 13 or 16 rule matched/);
});
test('ordered pairs qualify only through actual canonical sum functions',()=>{
  for(const [left,right,marker] of [[7,4,11],[4,7,11],[9,4,13],[4,9,13],[8,5,13],[5,8,13],[9,7,16],[7,9,16],[8,8,16]]){
    for(const v of [calculatePersonalMonthEssence(left,reduceWithTrail(right)),calculateMonthlyCombiner(reduceWithTrail(left),reduceWithTrail(right))]){
      assert.equal(v.raw,marker);assert.deepEqual(compoundAlert(v).markers,[marker]);
    }
  }
  for(const raw of [2,4,7,9,18,113])assert.equal(compoundAlert(reduceWithTrail(raw)).active,false);
  for(const [raw,marker] of [[29,11],[49,13],[79,16]])assert.deepEqual(compoundAlert(reduceWithTrail(raw)).markers,[marker]);
  assert.deepEqual(compoundAlert({trail:[11,13,16]}).markers,[11,13,16],'detector retains every supplied exact stage');
});
test('row alerts, annual bands, monthly periods, and leap/year boundaries are independent',()=>{
  const a=chart.focus;
  for(const mi of [1,4,6,7,9,10]){
    const m=a.months[mi-1],rs=timelineCalculations(a,m,person.id,chart.identity);
    for(const r of rs){assert.equal(r.start,r.month?`2026-${String(mi).padStart(2,'0')}-01`:'2026-01-01');assert.equal(r.end,r.month?`2026-${String(mi+1).padStart(2,'0')}-01`:'2027-01-01');}
  }
  const jan=timelineCalculations(a,a.months[0]);
  assert.deepEqual(jan.filter(r=>r.active).map(r=>r.source),['PME']);
  const jul=timelineCalculations(a,a.months[6]);
  assert.deepEqual(jul.filter(r=>r.active).map(r=>r.source),['MCOM']);
  assert.equal(timelineCalculations(a,a.months[11]).find(r=>r.source==='PM').end,'2027-01-01');
  const leap=chart.years.find(a=>a.calendarYear===2024);
  assert.equal(timelineCalculations(leap,leap.months[1]).find(r=>r.source==='PM').end,'2024-03-01');
  const next=chart.years.find(a=>a.calendarYear===2027);
  assert.deepEqual(next.py.trail,[26,8]);assert.deepEqual(next.ess.trail,[28,10,1]);
  assert.deepEqual(next.months.slice(0,6).map(m=>[m.pm,m.pme,m.mcom].map(v=>v.trail.join('/'))),[['9','10/1','10/1'],['10/1','2','3'],['11/2','12/3','14/5'],['12/3','4','7'],['13/4','14/5','18/9'],['14/5','6','11/2']]);
  // Annual marker applies to its band for every month, without painting each PM.
  const marked={...a,ess:reduceWithTrail(13)};
  for(const m of a.months)assert.equal(patternIndicator(marked,m,12,m.monthIndex-1).topBar,'red');
  assert.notEqual(patternIndicator(marked,a.months[4],12,4).tone,'red');
});
test('sheet marks only its own calculation, preserves digits/colors and labels PYE',()=>{
  const calc=buildTimelineChart(person,2026),html=renderTimelineSheet(calc);
  assert.doesNotMatch(html,/data-row="ESS"/);assert.match(html,/data-row="PYE"/);
  for(const [key,label] of [['pme','PME'],['pm','PM'],['mcom','MCOM']]){
    const row=html.match(new RegExp(`data-row="${label}"[\\s\\S]*?</div><span class="print-row-label`))[0];
    const expected=calc.monthly.flatMap(y=>y.months).filter(m=>compoundAlert(m[key]).active).length;
    assert.equal((row.match(new RegExp(`data-alert-source="${label}"`,'g'))||[]).length,expected);
    assert.equal((row.match(/data-alert-source=/g)||[]).length,expected);
  }
});
test('single-month and consecutive PME indicators never contaminate PM or MCOM rows',()=>{
  const calc=buildTimelineChart(person,2026);
  const reset=()=>calc.monthly.forEach(y=>y.months.forEach(m=>{m.pme=reduceWithTrail(5);m.pm=reduceWithTrail(6);m.mcom=reduceWithTrail(2);}));
  const count=(html,source)=>(html.match(new RegExp(`data-alert-source="${source}"`,'g'))||[]).length;
  reset();calc.monthly[1].months[2].pme=reduceWithTrail(13);
  let html=renderTimelineSheet(calc);assert.equal(count(html,'PME'),1);assert.equal(count(html,'PM'),0);assert.equal(count(html,'MCOM'),0);
  for(const mi of [3,4])calc.monthly[1].months[mi].pme=reduceWithTrail(11);
  html=renderTimelineSheet(calc);assert.equal(count(html,'PME'),3);assert.equal(count(html,'PM'),0);
  assert.match(html,/March 2026 · PME: 13\/4 · Matching number rule 13/);
  assert.match(html,/April 2026 · PME: 11\/2 · Matching number rule 11/);
  assert.match(html,/May 2026 · PME: 11\/2 · Matching number rule 11/);
});
test('different people and changed inputs cannot reuse monthly data; no monthly cache exists',()=>{
  const other={id:'other',FullName:'Amelia Morgan',txtBirthdate:'01-01-1970'};
  const b=buildPersonChart(other,2026,1),edited=buildPersonChart({...person,txtBirthdate:'13-12-1981'},2026,1);
  assert.notDeepEqual(b.focus.months.map(m=>m.pm.raw),chart.focus.months.map(m=>m.pm.raw));
  assert.notDeepEqual(edited.focus.months.map(m=>m.pm.raw),chart.focus.months.map(m=>m.pm.raw));
  assert.deepEqual(buildPersonChart(person,2026,2).focus.months,chart.focus.months);
  const source=fs.readFileSync(new URL('../engine-adapter.ts',import.meta.url),'utf8');
  assert.doesNotMatch(source,/monthlyCache|monthCache/);
});
