import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregatePressureMonth} from '../pressure-index.js';
import {buildCompanyReport,classifyCompanyMonth,renderCompanyReport} from '../company-report.js';
import {patternIndicator} from '../pattern-indicators.js';

const person=(id,tone,score,red,yellow)=>({personId:id,name:id,tone,score,flags:{red,yellow}});
const base=[
  person('red-only','red',100/3,true,false),
  person('yellow-only','yellow',25,false,true),
  person('overlap','red',200/3,true,true),
  person('neither','green',0,false,false),
  null
];
const people=base.map((signal,i)=>({personId:'p'+i,months:[signal,signal,signal]}));
const periods=[{year:2026,monthIndex:9},{year:2026,monthIndex:10},{year:2026,monthIndex:11}];
const series=Array.from({length:3},(_,i)=>aggregatePressureMonth(people.map(p=>p.months[i])));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('red, yellow and overlapping flags create mutually exclusive headcounts with missing records excluded',()=>{
  const m=classifyCompanyMonth(people,0);
  assert.deepEqual({redOnly:m.redOnly,yellowOnly:m.yellowOnly,both:m.both,neither:m.neither,unavailable:m.unavailable},{redOnly:1,yellowOnly:1,both:1,neither:1,unavailable:1});
  assert.equal(m.eligible,4);assert.equal(m.total,5);
  assert.equal(m.anyRed,2);assert.equal(m.anyYellow,2);assert.equal(m.anyFlag,3);
  assert.equal(m.anyFlagShare,75);
  assert.equal(m.redOnly+m.yellowOnly+m.both+m.neither,m.eligible);
  assert.equal(series[0].pressure,(100/3+25+200/3)/4);
});

test('company report uses the same month-by-month index and exports accessible charts and explanations',()=>{
  const r=buildCompanyReport({groupName:'Sample Company',periods,series,personMonths:people,selectedIndex:0,generatedAt:new Date('2026-10-09T00:00:00Z')});
  assert.equal(r.months.length,3);assert.equal(r.selected.anyFlag,3);
  assert.equal(r.selected.pressure,series[0].pressure);
  assert.equal(r.selected.unavailable,1);
  assert.equal(r.highest.pressure,series[0].pressure);
  const html=renderCompanyReport(r,esc);
  for(const expected of ['Sample chart summary','This month at a glance','Counts for each number rule','Number-rule average by month','Numbers by month','What the number rules show in this example','Red number rule only','Yellow number rule only','Both number rules','Neither rule','Print sample summary / Save PDF','Fictional sample only'])assert.ok(html.includes(expected),expected);
  assert.equal((html.match(/class="company-report-trend-month/g)||[]).length,3);
  assert.ok(html.includes('data-chart-action="print-company-report"'));
  assert.ok(html.includes('4 of 5 sample charts have values')||html.includes('4 of 5'));
  assert.ok(html.includes('75.0% of sample charts with values'));
  assert.ok(!html.includes('employee will be stressed'));
});

test('report excludes unavailable employees without treating them as green and handles zero eligible safely',()=>{
  const p=[{personId:'x',months:[null]}];
  const s=[aggregatePressureMonth([null])];
  const r=buildCompanyReport({groupName:'Empty',periods:periods.slice(0,1),series:s,personMonths:p,selectedIndex:0});
  assert.equal(r.selected.eligible,0);
  assert.equal(r.selected.unavailable,1);
  assert.equal(r.selected.anyFlagShare,null);
  assert.equal(r.selected.pressure,null);
  const html=renderCompanyReport(r,esc);
  assert.match(html,/Unavailable/);
  assert.doesNotMatch(html,/NaN%|Infinity%/);
});

test('report rejects inconsistent or invalid calendar data rather than printing misleading totals',()=>{
  assert.throws(()=>buildCompanyReport({groupName:'x',periods,series,personMonths:people,selectedIndex:3}),/Choose a month, then open the summary/);
  const bogus=series.map(x=>({...x,redCount:0}));
  assert.throws(()=>buildCompanyReport({groupName:'x',periods,series:bogus,personMonths:people,selectedIndex:0}),/do not match/);
});

test('simultaneous yellow mirrors remain available when a red monthly warning takes priority',()=>{
  const p={trail:[22,4],raw:22,root:4};
  const annual={ess:p,py:{trail:[5],raw:5,root:5}};
  const month={pme:{trail:[13,4],raw:13,root:4},pm:{trail:[31,4],raw:31,root:4},mcom:{trail:[12,3],raw:12,root:3}};
  const result=patternIndicator(annual,month,1,0);
  assert.equal(result.tone,'red');
  assert.ok(result.redReasons.some(x=>x.includes('PME 13/4')));
  assert.ok(result.yellowReasons.some(x=>x.includes('end at the same reduced number')));
});

test('company report escapes user-supplied group titles',()=>{
  const r=buildCompanyReport({groupName:'<img src=x onerror=alert(1)>',periods,series,personMonths:people,selectedIndex:0});
  const html=renderCompanyReport(r,esc);
  assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('<img src='));
});
