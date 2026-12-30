import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import * as catalogue from '../report-descriptions.js';
import {buildPersonReport,renderPersonReport,renderPrintablePersonReport,renderReportYearInsights,renderDescriptionLibrary} from '../person-report.js';
import {buildPersonChart} from '../assets/chart-engine.js';
import {personMonthlyPressure} from '../pressure-index.js';
import {buildFlaggedMonthReport,renderFlaggedMonthReport} from '../flagged-month-report.js';

const audit=JSON.parse(await fs.readFile(new URL('../docs/report-narrative-audit.json',import.meta.url),'utf8'));
const sha=text=>crypto.createHash('sha256').update(text).digest('hex');
const paragraphs=text=>text.split(/\n\s*\n/).filter(x=>x.trim());
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// i.e. is an abbreviation, not a first-person pronoun. No quoted-pronoun exceptions.
function checkVoice(text,label){
  const words=text.replace(/\bi\.e\./gi,'that is').match(/\b(?:i|me|my|mine|myself|we|us|our|ours|ourselves|you|your|yours|yourself|yourselves)\b/gi)||[];
  assert.deepEqual(words,[],label);
  assert.doesNotMatch(text,/\bthey\s+(?:is|has|was|does|needs|wants)\b/i,label);
  assert.doesNotMatch(text,/(?:^|[.!?]\s+)(?:Seek|Watch|Check|Look for|Allow|Make sure|Keep alert|Observe|Discover|Find out|Investigate|Ask|Help others|Stop pushing|Slow down|Use the)\b/,label);
}

test('every saved text in both catalogues uses third-person narrative, including quotes and reference advice',()=>{
  for(const name of ['DESCRIPTION_TEXTS','FULL_DESCRIPTION_TEXTS']){
    assert.equal(catalogue[name].length,341);
    catalogue[name].forEach((text,i)=>checkVoice(text,`${name}[${i}]`));
  }
});

test('editorial audit preserves every original paragraph and all content outside recorded phrase edits',()=>{
  for(const [name,entries] of Object.entries(audit.collections)){
    assert.equal(entries.length,catalogue[name].length);
    entries.forEach((entry,i)=>{
      const text=catalogue[name][i];
      assert.equal(sha(text),entry.correctedHash,`${name}[${i}] changed without review`);
      assert.equal(paragraphs(text).length,entry.paragraphs,`${name}[${i}] paragraph lost`);
      let original=text;
      for(const {at,before,after} of [...entry.operations].reverse()){
        assert.equal(original.slice(at,at+after.length),after,`${name}[${i}] editorial span`);
        original=original.slice(0,at)+before+original.slice(at+after.length);
      }
      assert.equal(sha(original),entry.originalHash,`${name}[${i}] content outside edits lost`);
    });
  }
});

test('all 941 reference entries render every complete corrected paragraph and retain the required reference sentence',()=>{
  let count=0;
  for(const [category,index] of Object.entries(catalogue.FULL_DESCRIPTION_INDEX)){
    assert.deepEqual(Object.keys(index),Object.keys(catalogue.DESCRIPTION_INDEX[category]));
    for(const [number,id] of Object.entries(index)){
      const html=renderDescriptionLibrary(category,Number(number),esc);
      assert.ok(html.includes('Choose a topic and number to see its saved wording.'));
      for(const paragraph of paragraphs(catalogue.FULL_DESCRIPTION_TEXTS[id]))assert.ok(html.includes(esc(paragraph.trim())),`${category} ${number}: paragraph omitted`);
      checkVoice(catalogue.FULL_DESCRIPTION_TEXTS[id],`${category} ${number}`);
      count++;
    }
  }
  assert.equal(count,941);
});

test('personal, annual, monthly and printable reports share the corrected narratives across people and years',()=>{
  const people=[
    {id:'alex',FullName:'Alex Jordan Smith',CalledName:'Alex Smith',txtBirthdate:'29-01-1970'},
    {id:'oliver',FullName:'Oliver Lewis',CalledName:'Oliver Lewis',txtBirthdate:'12-12-1981'},
    {id:'maria',FullName:'Maria Elizabeth Williams',CalledName:'Maria Williams',txtBirthdate:'16-08-1986'}
  ];
  for(const person of people)for(const year of [2024,2026,2027,2028]){
    const report=buildPersonReport(person,year);
    const personal=renderPersonReport(report,esc),print=renderPrintablePersonReport(report,esc),annual=renderReportYearInsights(report,esc);
    for(const section of report.sections){
      assert.ok(section.description.text);
      checkVoice(section.description.text,`${person.id} ${year} ${section.key}`);
      // Descriptive paragraphs must appear in ordinary and print views; redundant source titles may be hidden.
      for(const p of paragraphs(section.description.text).filter(p=>p.length>100)){
        assert.ok(personal.includes(esc(p.trim())));
        assert.ok(print.includes(esc(p.trim())));
        if(section.annual)assert.ok(annual.includes(esc(p.trim())));
      }
    }
    const calculation=buildPersonChart(person,year,0);
    for(let monthIndex=0;monthIndex<12;monthIndex++){
      const signal=personMonthlyPressure({annual:calculation.focus,month:calculation.focus.months[monthIndex],birthMonth:calculation.identity.month,monthIndex,personId:person.id});
      const monthly=renderFlaggedMonthReport(buildFlaggedMonthReport(person,{year,monthIndex},signal),esc,{canVerifyTimeline:true});
      for(const section of report.sections.filter(s=>s.annual))for(const p of paragraphs(section.description.text))assert.ok(monthly.includes(esc(p.trim())));
    }
  }
});
