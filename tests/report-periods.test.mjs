import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {buildPersonChart} from '../assets/chart-engine.js';
import {buildReportPeriod,renderReportPeriod} from '../report-periods.js';
import {descriptionFor,renderDescriptionLibrary,buildReportYearExplorer,renderReportYearExplorer} from '../person-report.js';
import {COMPACT_DESCRIPTION_INDEX as index,COMPACT_DESCRIPTION_TEXTS as texts,FULL_COMPACT_DESCRIPTION_TEXTS as full} from '../compact-report-descriptions.js';
const audit=JSON.parse(await fs.readFile(new URL('../docs/compact-report-narrative-audit.json',import.meta.url),'utf8'));
const person={id:'a',FullName:'Anthony Albanese',CalledName:'Anthony Albanese',txtBirthdate:'02-03-1963'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');

test('every populated compact entry is retained, independently audited and available in full reference',()=>{
  const counts={'Stack - Mini Ess':114,'Stack - Mini Com':114,'Stack - Mini PY':111,'Scanner - Personal Month Essence':114,'Personal Month Combiner':65,'Scanner - Personal Month':111};
  assert.deepEqual(Object.fromEntries(Object.entries(index).map(([k,v])=>[k,Object.keys(v).length])),counts);
  assert.equal(audit.entries.length,629);
  for(const entry of audit.entries){
    const text=full[index[entry.category][entry.number]];
    assert.equal(sha(entry.source),entry.sourceHash);
    assert.equal(sha(text),entry.correctedHash);
    assert.equal(text,entry.corrected);
    assert.equal(text.split(/\n\s*\n/).filter(p=>p.trim()).length,entry.source.split(/\n\s*\n/).filter(p=>p.trim()).length,'all source paragraphs retained');
    const html=renderDescriptionLibrary(entry.category,entry.number,esc);
    for(const paragraph of text.split(/\n\s*\n/))assert.ok(html.includes(esc(paragraph.trim())));
    assert.doesNotMatch(text.replace(/\bi\.e\./gi,'that is'),/\b(i|me|my|mine|myself|we|us|our|ours|ourselves|you|your|yours|yourself|yourselves)\b/i,entry.category+' '+entry.number);
    assert.doesNotMatch(text,/\bthey (is|has|was|does|needs|wants)\b|should do not|should balance is|\bmindfull\b|\bthem self\b|\bto to\b/i);
  }
});

test('annual previews read feelings, circumstances, then approach: PYE, PY, COM',()=>{
  for(const year of [2020,2026,2032]){
    const calc=buildPersonChart(person,year,0).focus,period=buildReportPeriod(person,year);
    assert.deepEqual(period.sections.map(s=>s.key),['ess','py','com']);
    assert.equal(period.title,`For the Year ${year}`);
    for(const section of period.sections){assert.deepEqual(section.value,calc[section.key]);assert.deepEqual(section.description,descriptionFor(section.category,calc[section.key],index,texts));}
    checkReadingOrderAndText(period);
  }
});

test('each month reads PME, PM, MCOM while retaining its own canonical values and descriptions',()=>{
  const calc=buildPersonChart(person,2026,0).focus;
  for(let month=1;month<=12;month++){
    const period=buildReportPeriod(person,2026,month);
    assert.deepEqual(period.sections.map(s=>s.key),['pme','pm','mcom']);
    for(const section of period.sections){assert.deepEqual(section.value,calc.months[month-1][section.key]);assert.deepEqual(section.description,descriptionFor(section.category,section.value,index,texts));}
    checkReadingOrderAndText(period);
  }
  assert.equal(buildReportPeriod(person,2026,3).title,'For March 2026');
  assert.notDeepEqual(buildReportPeriod(person,2026,3).sections,buildReportPeriod(person,2026,6).sections);
  assert.throws(()=>buildReportPeriod(person,2026,0));assert.throws(()=>buildReportPeriod(person,2026,13));
});

function checkReadingOrderAndText(period){
  for(const pinned of [false,true]){
    const html=renderReportPeriod(period,esc,pinned);
    const headings=[...html.matchAll(/<h4>(.*?)<\/h4>/g)].map(match=>match[1]);
    const n=period.subjectName;
    assert.deepEqual(headings,(period.month===null?['How '+n+' may feel about the year','What '+n+' may be noticing around them','How '+n+' might approach the year']:['How '+n+' may feel this month','What '+n+' may be noticing this month','How '+n+' might approach this month']).map(esc));
    for(const section of period.sections){
      // The renderer omits only a redundant catalogue heading. Every body
      // paragraph remains, in both the hover preview and pinned reading.
      for(const paragraph of (section.description.text||'').trim().split(/\n\s*\n/).slice(1))assert.ok(html.includes(esc(paragraph.trim())));
    }
  }
}

test('missing identities do not fabricate periods; rendered text is escaped and pin state is explicit',()=>{
  const missing=buildReportPeriod({...person,NeedsReview:true},2026,3);
  assert.ok(missing.error);assert.ok(missing.sections.every(s=>s.description.text===null));
  const period=buildReportPeriod(person,2026,3);period.sections[0].description.text='<script>alert(1)</script>';
  const html=renderReportPeriod(period,esc,true);
  assert.doesNotMatch(html,/<script>/);assert.match(html,/&lt;script&gt;/);assert.match(html,/Click × to close this reading/);assert.match(html,/Close reflection/);
  assert.match(renderReportPeriod(period,esc,false),/Preview. Select this date/);
});

test('every year exposes twelve accessible month buttons while keeping canonical colors',()=>{
  const explorer=buildReportYearExplorer(person,2026),html=renderReportYearExplorer(explorer,esc);
  assert.equal((html.match(/data-chart-action="report-explore-month"/g)||[]).length,156);
  assert.match(html,/aria-label="Explore March 2026"/);
  assert.match(html,/data-month="3"/);
  const narrow=renderReportYearExplorer(buildReportYearExplorer(person,1963),esc);
  assert.doesNotMatch(narrow,/data-year="1962"/);
});


test('private month/year reading topics ask about experience, not predictions',()=>{
  for(const month of [null,4]){
    const period=buildReportPeriod(person,2026,month);
    const html=renderReportPeriod(period,esc,true);
    assert.equal((html.match(/Try this question:/g)||[]).length,3);
    assert.doesNotMatch(html,/not facts, forecasts or employment decisions/);
    assert.match(renderReportPeriod(period,esc,true,{showContext:true}),/not facts, forecasts or employment decisions/);
    assert.doesNotMatch(html,/<h4>Predictive Drivers<\/h4>|<h4>Monthly Projections<\/h4>/);
  }
});

test('neutral month and year reading displays the same source prose without technical source labels',()=>{
  for(const month of [null,4]){
    const period=buildReportPeriod(person,2026,month),html=renderReportPeriod(period,esc,true);
    assert.equal((html.match(/Try this question:/g)||[]).length,3);
    const codes=period.sections.map(s=>s.canonical);
    for(const code of codes){assert.ok(!html.includes('<small>'+esc(code)+'</small>'));assert.ok(renderReportPeriod(period,esc,true,{canVerifyTimeline:true}).includes('<small>'+esc(code)+'</small>'));}
  }
});

test('year and month sample readings name Taylor and do not imply speaker is subject',()=>{
 const example={id:'fictional-taylor',FullName:'Taylor Sample',CalledName:'Taylor Sample',txtBirthdate:'03-02-1990',demo:true};
 for(const month of [null,4]){
   const period=buildReportPeriod(example,2026,month),html=renderReportPeriod(period,esc,true);
   assert.match(html,month===null?/How Taylor may feel about the year/:/How Taylor may feel this month/);
   assert.match(html,/How does Taylor/);
   assert.doesNotMatch(html,/How I feel/);
   assert.doesNotMatch(renderReportPeriod(period,esc,true,{isOwnReport:true}),/How I feel/);
   assert.match(renderReportPeriod(buildReportPeriod({...example,demo:false},2026,month),esc,true,{isOwnReport:true}),/How I feel/);
 }
});
