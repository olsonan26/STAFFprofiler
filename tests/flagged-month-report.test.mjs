import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPersonChart} from '../assets/chart-engine.js';
import {personMonthlyPressure} from '../pressure-index.js';
import {buildFlaggedMonthReport,renderFlaggedMonthReport} from '../flagged-month-report.js';

const person={id:'p',FullName:'Oliver Lewis',CalledName:'Oliver Lewis',CountryLocation:'New Zealand',txtBirthdate:'12-12-1981'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function example(){
  const calc=buildPersonChart(person,2026,0),annual=calc.focus;
  const monthIndex=annual.months.findIndex((month,i)=>personMonthlyPressure({annual,month,birthMonth:12,monthIndex:i,personId:'p'})?.tone==='red');
  assert.ok(monthIndex>=0,'test fixture must have a real red month');
  const signal=personMonthlyPressure({annual,month:annual.months[monthIndex],birthMonth:12,monthIndex,personId:'p'});
  return {period:{year:2026,monthIndex},signal};
}
test('monthly report reuses the exact triggered PM PME and MCOM alerts and existing year descriptions',()=>{
  const {period,signal}=example();
  const report=buildFlaggedMonthReport(person,period,signal);
  assert.equal(report.person.id,person.id);
  assert.equal(report.monthIndex,period.monthIndex);
  assert.equal(report.channels.length,3);
  assert.deepEqual(report.channels.map(c=>c.source),['PME','PM','MCOM']);
  for(const channel of report.channels){
    assert.equal(channel.value,signal.monthlyValues[channel.source]);
    assert.equal(channel.active,signal.monthlyAlerts.some(r=>r.source===channel.source&&r.active));
  }
  assert.deepEqual(report.markers,[...new Set(signal.monthlyAlerts.flatMap(x=>x.markers))].sort((a,b)=>a-b));
  assert.deepEqual(report.annualSections.map(s=>s.key),['ess','py','com']);
  const html=renderFlaggedMonthReport(report,esc,{canVerifyTimeline:true});
  assert.deepEqual([...html.matchAll(/class="flagged-month-source">(.*?)<\/span>/g)].map(match=>match[1]),['PME','PM','MCOM']);
  assert.match(html,/Why these numbers are highlighted/);
  assert.match(html,/How this model percentage is calculated/);
  assert.match(html,/Saved yearly reflection topics/);
  assert.match(html,/data-chart-action="report"/);
  assert.match(html,/data-chart-action="chart"/);
  assert.ok(html.includes('Monthly Lettrology')||html.includes('MONTHLY LETTROLOGY'));
  assert.ok(html.includes(signal.score.toFixed(1)+'%'));
  assert.ok(!html.includes('this person will be ill'));
});
test('red month interpretation preserves the month, protects data and rejects mismatched people or periods',()=>{
  const {period,signal}=example();
  const altered={...person,CountryLocation:'<img src=x onerror=alert(1)>'};
  const html=renderFlaggedMonthReport(buildFlaggedMonthReport(altered,period,signal),esc,{canVerifyTimeline:true});
  assert.doesNotMatch(html,/<img src=/);
  assert.match(html,/&lt;img/);
  assert.throws(()=>buildFlaggedMonthReport(person,{...period,year:2025},signal),/does not match/);
  assert.throws(()=>buildFlaggedMonthReport({...person,id:'other'},period,signal),/does not match/);
  assert.throws(()=>buildFlaggedMonthReport(person,{...period,monthIndex:12},signal),/valid person and calendar month/);
});

test('private calculation study separates generic reflection questions from number rules',()=>{
  const {period,signal}=example();
  const report=buildFlaggedMonthReport(person,period,signal);
  const html=renderFlaggedMonthReport(report,esc,{canVerifyTimeline:true});
  assert.match(html,/These questions are the same for any month and are not chosen by the numbers/);
  assert.match(html,/must not be used to compare, rank or make decisions about people/);
  assert.doesNotMatch(html,/Monthly pattern-pressure index|Red warning|Why this month was flagged/);
  assert.match(html,/What actually happened this month\?/);
  assert.equal(html,renderFlaggedMonthReport({...report,questions:[]},esc,{canVerifyTimeline:true}));
});

test('plain fictional month view hides calculation and identity controls',()=>{
  const {period,signal}=example(),report=buildFlaggedMonthReport(person,period,signal);
  const html=renderFlaggedMonthReport(report,esc);
  assert.equal((html.match(/Try this question:/g)||[]).length,3);
  assert.doesNotMatch(html,/flagged-month-code|pressure-pill|flagged-month-source|Calculation-rule share|private source topic|data-chart-action="chart"|Oliver Lewis|12-12-1981/);
});
