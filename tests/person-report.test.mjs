import test from 'node:test';
import assert from 'node:assert/strict';
import {REPORT_SECTIONS,descriptionFor,buildPersonReport,renderPersonReport,renderDescriptionLibrary,buildReportYearExplorer,renderReportYearExplorer,renderReportYearInsights,renderPrintablePersonReport} from '../person-report.js';
import {annualBars,patternIndicator} from '../pattern-indicators.js';
import {DESCRIPTION_INDEX,DESCRIPTION_TEXTS,FULL_DESCRIPTION_INDEX,FULL_DESCRIPTION_TEXTS} from '../report-descriptions.js';
import {buildCompatibilityIdentity,buildPersonChart} from '../assets/chart-engine.js';
const person={id:'p',FullName:'Alex Jordan Smith',CalledName:'Alex Smith',txtBirthdate:'29-01-1970',CountryLocation:'New Zealand'};
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

test('all 941 defined source entries remain available in the complete reference catalogue',()=>{
  const counts={'First Name Number':115,'Called Name':125,Destiny:137,'Hearts desire':114,Day:31,'Birth Force':114,Essence:114,'Personal Year':80,Combiner:111};
  assert.equal(Object.keys(FULL_DESCRIPTION_INDEX).length,9);
  for(const [category,count] of Object.entries(counts)){
    assert.equal(Object.keys(FULL_DESCRIPTION_INDEX[category]).length,count);
    assert.deepEqual(Object.keys(DESCRIPTION_INDEX[category]),Object.keys(FULL_DESCRIPTION_INDEX[category]));
    for(const index of Object.values(FULL_DESCRIPTION_INDEX[category]))assert.ok(FULL_DESCRIPTION_TEXTS[index].trim());
  }
  assert.equal(Object.values(FULL_DESCRIPTION_INDEX).reduce((sum,index)=>sum+Object.keys(index).length,0),941);
  assert.match(FULL_DESCRIPTION_TEXTS[FULL_DESCRIPTION_INDEX.Destiny[1]],/Resonant Personality/);
  assert.match(FULL_DESCRIPTION_TEXTS[FULL_DESCRIPTION_INDEX.Destiny[1]],/Performance Expectations/);
  assert.match(FULL_DESCRIPTION_TEXTS[FULL_DESCRIPTION_INDEX.Destiny[1]],/Potential Undesirable Qualities for Reference Checks/);
  assert.ok(FULL_DESCRIPTION_TEXTS.some(text=>/prescription drugs/.test(text)),'complete reference text is retained');
});

test('exact number wins, only the real reduction trail supplies fallback, and absent text is unavailable',()=>{
  const index={Test:{2:0,11:1,38:2}},texts=['root','compound','exact'];
  assert.deepEqual(descriptionFor('Test',{raw:38,trail:[38,11,2],root:2},index,texts),{text:'exact',number:38,exact:true});
  assert.deepEqual(descriptionFor('Test',{raw:29,trail:[29,11,2],root:2},index,texts),{text:'compound',number:11,exact:false});
  assert.equal(descriptionFor('Test',{raw:100,trail:[100,1],root:1},index,texts).text,null);
  assert.equal(descriptionFor('Test',null,index,texts).text,null);
});

test('nine sections use their own canonical calculations and year changes only annual values',()=>{
  const current=buildPersonReport(person,2026),next=buildPersonReport(person,2027);
  assert.equal(current.sections.length,9);assert.equal(REPORT_SECTIONS.filter(section=>section.annual).length,3);
  const identity=buildCompatibilityIdentity(person),annual=buildPersonChart(person,2026,0).focus;
  for(const section of current.sections){
    assert.deepEqual(section.value,section.annual?annual[section.key]:identity.positions[section.key]);
    assert.ok(section.description.text);
  }
  assert.deepEqual(current.sections.slice(0,6),next.sections.slice(0,6));
  assert.notDeepEqual(current.sections.slice(6).map(section=>section.value),next.sections.slice(6).map(section=>section.value));
  assert.match(current.sections.find(section=>section.key==='whole').description.text,/Performance Expectations/);
  assert.deepEqual(REPORT_SECTIONS.map(section=>section.key),['first','called','whole','heart','day','birth','ess','py','com']);
});

test('missing and unverified fields cannot fabricate values or interpretations',()=>{
  const missing=buildPersonReport({...person,txtBirthdate:''},2026);
  assert.ok(missing.sections.find(section=>section.key==='called').description.text);
  for(const key of ['day','birth','ess','py','com'])assert.equal(missing.sections.find(section=>section.key===key).description.text,null);
  assert.ok(buildPersonReport({...person,NeedsReview:true},2026).sections.every(section=>section.description.text===null));
  assert.throws(()=>buildPersonReport(person,2026.5));
});

test('report rendering escapes identities and narrative, preserves full library text and provides year navigation',()=>{
  const report=buildPersonReport({...person,CountryLocation:'<script>bad()</script>'},2026);
  report.sections[0].description.text='<img src=x onerror=bad()>\n\nA second paragraph.';
  const html=renderPersonReport(report,esc);
  assert.doesNotMatch(html,/<script>|<img src=x/);assert.match(html,/&lt;img/);assert.match(html,/data-report-year/);
  assert.equal((html.match(/id="report-section-\d"/g)||[]).length,9);
  assert.match(html,/data-chart-action="print-report"/);
  assert.doesNotMatch(html,/data-chart-action="description-library"/,'full library is administrator-only');
  assert.match(renderPersonReport(report,esc,{canBrowseDescriptions:true,canVerifyTimeline:true}),/data-chart-action="description-library">Browse private source archive/);
  assert.match(html,/data-chart-action="update-report-year"/);
  const library=renderDescriptionLibrary('Hearts desire',1,esc);
  assert.match(library,/Emotional Drivers/);assert.match(library,/data-description-category/);
  const unavailable=renderDescriptionLibrary('unknown',999,esc);
  assert.match(unavailable,/unknown · 999/);assert.match(unavailable,/There is no saved reading/);
  assert.doesNotMatch(unavailable,/First Name Number · 1/);
  assert.match(library,/Private source archive. Not a personal assessment/);
});

test('personal descriptions exclude sensitive health inferences while complete references retain source passages',()=>{
  const clinical=/\b(prescription|drugs?|alcohol(?:ism|ic)?|diagnos\w*|depress\w*|anxiety|sexual\w*|suicid\w*)\b/i;
  assert.ok(DESCRIPTION_TEXTS.every(text=>!clinical.test(text)));
  assert.ok(FULL_DESCRIPTION_TEXTS.some(text=>clinical.test(text)));
  assert.ok(DESCRIPTION_TEXTS.some(text=>/reflect their personality/.test(text)));
  assert.ok(FULL_DESCRIPTION_TEXTS.every(text=>!/reflect of their personality|\bthem self\b|\bthem selves\b/.test(text)));
});

test('every explorer year reuses canonical monthly colors, birthday leaves and separate annual bands',()=>{
  const explorer=buildReportYearExplorer(person,2026),calc=buildPersonChart(person,2026,6);
  assert.deepEqual(explorer.years.map(item=>item.year),Array.from({length:13},(_,i)=>2020+i));
  for(const [i,item] of explorer.years.entries()){
    const annual=calc.years[i],bands=annualBars(annual);
    assert.equal(item.topBar,bands.topBar);assert.equal(item.bottomBar,bands.bottomBar);
    assert.deepEqual(item.months,annual.months.map((month,index)=>patternIndicator(annual,month,1,index)));
    assert.equal(item.attention,bands.topBar==='red'||bands.bottomBar==='red'||item.months.some(month=>month.tone==='red'));
  }
  const html=renderReportYearExplorer(explorer,esc,{canVerifyTimeline:true});
  assert.equal((html.match(/data-chart-action="report-explore-year"/g)||[]).length,13);
  assert.equal((html.match(/class="year-month /g)||[]).length,156);
  assert.match(html,/data-year="2013"/);assert.match(html,/data-year="2039"/);
  assert.match(html,/aria-expanded="false" aria-controls="report-year-panel"/);
});

test('year bounds and incomplete identities never produce invented colors or descriptions',()=>{
  const first=buildReportYearExplorer(person,1970),last=buildReportYearExplorer(person,2224);
  assert.equal(first.years[0].year,1970);assert.equal(last.years.at(-1).year,2224);
  assert.match(renderReportYearExplorer(first,esc),/disabled>← Earlier years/);
  assert.match(renderReportYearExplorer(last,esc),/disabled>Later years/);
  assert.equal(buildReportYearExplorer(person,1969).years.length,0);
  assert.equal(buildReportYearExplorer({...person,NeedsReview:true},2026).years.length,0);
  const missing=buildReportYearExplorer({...person,txtBirthdate:''},2026);
  assert.equal(missing.years.length,0);assert.ok(missing.error);
  assert.doesNotMatch(renderReportYearExplorer(missing,esc),/report-year-card/);
});

test('selected year narratives stay ordered PYE, PY, COM and are independent of the main report year',()=>{
  const selected=buildPersonReport(person,2028),html=renderReportYearInsights(selected,esc);
  assert.ok(html.indexOf('How Alex may feel about this year')<html.indexOf('What Alex may want to notice this year'));
  assert.ok(html.indexOf('What Alex may want to notice this year')<html.indexOf('How Alex might approach the year'));
  for(const section of selected.sections.filter(section=>section.annual))assert.ok(html.includes(esc(section.description.text.split(/\n\s*\n/).at(-1).trim())));
  assert.match(html,/2028/);assert.match(html,/close-report-year/);
  const report=renderPersonReport(buildPersonReport(person,2026),esc);
  assert.doesNotMatch(report,/Description sources|report-source-details/);
  assert.match(report,/data-chart-action="report-section" data-section="report-section-0"/);
  assert.match(report,/id="report-year-panel"[^>]*hidden/);
  const library=renderDescriptionLibrary('Destiny',1,esc);
  assert.match(library,/back-to-report/);assert.doesNotMatch(library,/a warning does not make/);
});

test('print preview contains all nine narratives in an uncluttered branded document',()=>{
  const report=buildPersonReport(person,2026),html=renderPrintablePersonReport(report,esc);
  assert.equal((html.match(/class="report-section"/g)||[]).length,9);
  assert.match(html,/STAFF PROFILER/);assert.match(html,/REFLECTION REPORT · 2026/);
  assert.match(html,/print-report-now/);assert.match(html,/back-to-report/);
  assert.doesNotMatch(html,/report-year-explorer|Description sources|<input|<select/);
  const annualTitles=['How Alex may feel about this year','What Alex may want to notice this year','How Alex might approach the year'];
  for(const rendered of [html,renderPersonReport(report,esc)]){
    assert.ok(rendered.indexOf(annualTitles[0])<rendered.indexOf(annualTitles[1]));
    assert.ok(rendered.indexOf(annualTitles[1])<rendered.indexOf(annualTitles[2]));
  }
  for(const section of report.sections)assert.ok(html.includes(esc(section.description.text.split(/\n\s*\n/).at(-1).trim())));
});

test('private reflection questions are visible, source writing is separated, archive keys are stable',()=>{
  const html=renderPersonReport(buildPersonReport(person,2026),esc,{canBrowseDescriptions:true,canVerifyTimeline:true});
  assert.match(html,/Try this question:/);
  assert.equal((html.match(/Try this question:/g)||[]).length,9);
  assert.match(html,/report-reading-source/);
  assert.match(html,/not facts, predictions, or employment decisions/);
  assert.doesNotMatch(html,/<h4>Performance Expectations<\/h4>|<h4>Potential Undesirable Qualities for Reference Checks<\/h4>/);
  const print=renderPrintablePersonReport(buildPersonReport(person,2026),esc);
  assert.match(print,/Keep this copy private/);
  const source=renderDescriptionLibrary('Stack - Mini Com',1,esc);
  assert.match(source,/value="Stack - Mini Com" selected>Year approach \(short reading\) \(Stack - Mini Com\)/);
  assert.match(source,/Private source archive. Not a personal assessment./);
  const explorer=renderReportYearExplorer(buildReportYearExplorer(person,2026),esc,{canVerifyTimeline:true});
  assert.match(explorer,/Highlights reflect calculation rules, not danger or outcomes/);
});

test('standard fictional report never exposes practitioner labels, number-pattern classes or archive buttons',()=>{
  const report=buildPersonReport(person,2026),html=renderPersonReport(report,esc,{canBrowseDescriptions:true});
  assert.equal((html.match(/Try this question:/g)||[]).length,9);
  assert.match(html,/FICTIONAL SAMPLE/);
  assert.doesNotMatch(html,/private source topic|description-library|has-year-alert|band-red|tone-red|is-leaf|Number trail includes/);
  assert.match(html,/Browse years and months/);
  const annual=renderReportYearInsights(report,esc);
  assert.doesNotMatch(annual,/<span class="eyebrow">Personal Year Essence/);
  const printed=renderPrintablePersonReport(report,esc);
  assert.doesNotMatch(printed,/Born 29-01-1970/);
  assert.match(printed,/Keep this copy private/);
});

test('sample report headings/questions use the named subject consistently; self voice requires explicit genuine-own context',()=>{
  const example={id:'fictional-taylor',FullName:'Taylor Sample',CalledName:'Taylor Sample',txtBirthdate:'03-02-1990',demo:true};
  const report=buildPersonReport(example,2026),html=renderPersonReport(report,esc);
  assert.match(html,/Taylor Sample’s report/);
  assert.match(html,/First impressions Taylor may make/);
  assert.match(html,/How Taylor may come across/);
  assert.match(html,/What feedback has Taylor actually received/);
  assert.match(html,/How Taylor may feel about this year/);
  assert.doesNotMatch(html,/How I come across|How do I actually feel about this year/);
  assert.equal((html.match(/not facts, predictions, or employment decisions/g)||[]).length,1);
  const print=renderPrintablePersonReport(report,esc);
  assert.match(print,/How Taylor may come across/);
  assert.match(renderReportYearInsights(report,esc),/How Taylor may feel about this year/);
  // A demo never becomes a self-report by switching a presentation option.
  assert.match(renderPersonReport(report,esc,{isOwnReport:true}),/How Taylor may come across/);
  const simulatedOwn=buildPersonReport({...example,demo:false},2026);
  assert.match(renderPersonReport(simulatedOwn,esc,{isOwnReport:true}),/How I come across/);
  assert.doesNotMatch(renderPersonReport(simulatedOwn,esc,{isOwnReport:true}),/How Taylor may come across/);
  assert.match(renderPrintablePersonReport(simulatedOwn,esc,{isOwnReport:true}),/How I come across/);
});
