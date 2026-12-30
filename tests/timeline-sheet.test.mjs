import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {buildPersonChart,buildTimelineChart,formatCompound} from '../assets/chart-engine.js';
import {renderTimelineSheet,TIMELINE_COLORS} from '../timeline-sheet.js';

const person={FullName:'Amelia Rose Morgan',CalledName:'Amelia Morgan',txtBirthdate:'01-02-1970'};
const rowData=html=>[...html.matchAll(/data-row="([^"]*)"><div class="print-character-row print-tone-([^"]*)" style="--print-columns:(\d+)">([\s\S]*?)<\/div><span class="print-row-label/g)].map(([,label,tone,length,content])=>({label,tone,length:Number(length),values:content.replace(/<[^>]*>/g,'').replaceAll('&nbsp;',' ')}));
const section=(html,variant)=>html.match(new RegExp(`<section class="print-year-section print-year-${variant}"[\\s\\S]*?<\\/section>`))[0];

test('all five LFS presentation references retain their pinned bytes',()=>{
  const manifest=JSON.parse(fs.readFileSync(new URL('../vendor/lfs/presentation-manifest.json',import.meta.url)));
  assert.equal(manifest.commit,'463d8919faae0210a47eb16395285652c247b993');
  assert.equal(manifest.files.length,5);
  for(const file of manifest.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(new URL('../vendor/lfs/'+file.file,import.meta.url))).digest('hex'),file.sha256,file.source);
});

test('chart text colors exactly match the LFS screen palette',()=>{
  const css=fs.readFileSync(new URL('../vendor/lfs/reference-ui/src/components/StudentTimeline.css',import.meta.url),'utf8');
  for(const [tone,color] of Object.entries(TIMELINE_COLORS))assert.equal(css.match(new RegExp(`\\.print-tone-${tone} \\{ color:([^;]+); \\}`))[1],color);
  const html=renderTimelineSheet(buildTimelineChart(person,2026));
  for(const [tone,color] of Object.entries(TIMELINE_COLORS))assert.ok(html.includes(`--timeline-${tone}:${color}`));
});

test('sheet restores identity, 30-year, 36-month and 80-year sections in source order',()=>{
  const calc=buildTimelineChart(person,2026),html=renderTimelineSheet(calc,{selectedMonth:10,date:'03/10/2026'});
  const titles=['Name and birth-date number calculations','Year-by-year number chart','Year and month number chart','Longer chart · Ages'];
  titles.forEach((title,index)=>assert.ok(html.indexOf(title)> (index?html.indexOf(titles[index-1]):-1)));
  assert.equal(calc.focusAge,56);assert.equal(calc.yearly.start,42);assert.equal(calc.extended.start,16);
  assert.equal(calc.yearly.states.length,30);assert.equal(calc.extended.states.length,80);
  assert.deepEqual(calc.monthly.map(year=>year.year),[2025,2026,2027]);
  assert.deepEqual(calc.monthly.map(year=>year.months.length),[12,12,12]);
  for(const variant of ['focus','lifetime'])assert.ok(rowData(section(html,variant)).every(row=>row.length===(variant==='focus'?30:80)));
  const monthRows=rowData(html.match(/<section class="print-month-section"[\s\S]*?<\/section>/)[0]);
  assert.deepEqual(monthRows.map(row=>[row.label,row.tone,row.length]),[['PYE','red',36],['PME','blue',36],['MCOM','cyan',36],['PM','blue',36],['CM','green',36],['PY','red',36]]);
});

test('annual rows preserve source letter sequences, core digits, colors and full compound tooltips',()=>{
  const calc=buildTimelineChart(person,2026),html=renderTimelineSheet(calc);
  for(const [variant,data] of [['focus',calc.yearly],['lifetime',calc.extended]]){
    const rows=rowData(section(html,variant)),letters=rows.filter(row=>row.tone==='red'&&!row.label).filter(row=>row.values!==':'.repeat(data.length)&&!row.values.includes('*'));
    assert.deepEqual(letters.map(row=>row.values),calc.report.getYearSet(data.start,data.length).names);
    for(const [label,key,tone] of [['PYE','ess','blue'],['COM','com','cyan'],['PY','py','blue'],['CY','cy','green']]){
      const row=rows.find(row=>row.label===label);
      assert.equal(row.tone,tone);assert.equal(row.values,data.states.map(state=>state[key].root).join(''));
    }
  }
  assert.ok(html.includes(`PYE: ${formatCompound(calc.focus.ess)}`));
  const previous=buildPersonChart(person,2026);
  for(const key of ['ess','py','com','cy'])assert.deepEqual(calc.focus[key],previous.focus[key]);
});

test('monthly rows use each actual annual state, retain all arithmetic, and mark the selected month',()=>{
  const calc=buildTimelineChart(person,2026),html=renderTimelineSheet(calc,{selectedMonth:7});
  const rows=rowData(html.match(/<section class="print-month-section"[\s\S]*?<\/section>/)[0]);
  for(const [label,key] of [['PYE','ess'],['PME','pme'],['MCOM','mcom'],['PM','pm'],['PY','py']])assert.equal(rows.find(row=>row.label===label).values,calc.monthly.flatMap(year=>year.months.map(month=>month[key].root)).join(''));
  assert.equal(rows.find(row=>row.label==='CM').values,'JFMAMJJASOND'.repeat(3));
  assert.match(html,/data-year="2026" data-month="7" aria-pressed="true"/);
  assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
  assert.ok(html.includes(`PME: ${formatCompound(calc.monthly[1].months[6].pme)}`));
});

test('birth-year and last selectable year keep complete sequences with no invented pre-birth values',()=>{
  for(const focusYear of [1970,2224]){
    const calc=buildTimelineChart(person,focusYear);
    assert.equal(calc.yearly.states.length,30);assert.equal(calc.extended.states.length,80);
    assert.ok(calc.extended.states.every(Boolean));
    assert.equal(calc.focus.calendarYear,focusYear);
    assert.ok(renderTimelineSheet(calc).includes('Full symbolic sample number chart'));
  }
  const calc=buildTimelineChart(person,1970),html=renderTimelineSheet(calc);
  assert.equal(calc.yearly.names[0][0],' ','source name cycles begin with a birth placeholder');
  assert.equal(calc.monthly[0].months.length,0);
  const rows=rowData(html.match(/<section class="print-month-section"[\s\S]*?<\/section>/)[0]);
  assert.equal(rows.find(row=>row.label==='PYE').values.slice(0,12),'.'.repeat(12));
  assert.match(html,/Before the birth year/);
  assert.throws(()=>buildTimelineChart(person,1969));assert.throws(()=>buildTimelineChart(person,2225));
});
