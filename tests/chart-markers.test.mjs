import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPersonChart,buildTimelineChart} from '../assets/chart-engine.js';
import {annualMarkers,personAnnualMarkers,matchesReview,monthlyColorRun,renderAnnualMarkers} from '../chart-markers.js';

test('A/J/S markers use displayed letter rows for the selected age and every middle name',()=>{
  const year=2023,person={FullName:'Ann James Susan Jones',txtBirthdate:'12-12-1963'};
  const calc=buildPersonChart(person,year,0),sheet=buildTimelineChart(person,year),markers=annualMarkers(calc,year);
  const offset=sheet.focusAge-sheet.yearly.start;
  const displayed=sheet.yearly.names.map(row=>row[offset]);
  assert.equal(markers.age,60);
  assert.deepEqual(markers.letters.map(x=>[x.line,x.letter]),displayed.flatMap((letter,i)=>['A','J','S'].includes(letter)?[[i+1,letter]]:[]));
  for(const match of markers.letters)assert.equal(match.name,calc.report.names[match.line-1]);
  assert.deepEqual(personAnnualMarkers({...person,CalledName:'Different Called Name'},year),markers);
  assert.equal(personAnnualMarkers({...person,NeedsReview:true},year),null);
  assert.equal(personAnnualMarkers({CalledName:'Ann'},year),null);
});

test('both name ends, middle-only, annual bars and filters remain independent',()=>{
  const calc={identity:{year:1963},report:{names:['Ann','James','Smith'],getYearSet:()=>({names:['A','J','S']})},years:[{calendarYear:2023,ess:{trail:[29,11,2]},py:{trail:[13,4]}}]};
  const both=annualMarkers(calc,2023);
  assert.equal(both.letterGroup,'both');assert.equal(both.bandGroup,'both');
  assert.equal(both.pair.label,'A + S');assert.equal(both.pair.as,true);assert.equal(both.pair.repeated,false);
  assert.equal(matchesReview({tone:'green',annualMarkers:both},{letters:'paired-as'}),true);
  assert.deepEqual(both.letters.map(x=>[x.position,x.trail]),[['first','1'],['middle','10/1'],['surname','19/10/1']]);
  const signal={tone:'green',score:0,annualMarkers:both};
  assert.equal(matchesReview(signal,{color:'green',annual:'both',letters:'both'}),true);
  assert.equal(matchesReview(signal,{color:'red',annual:'both'}),false);
  assert.equal(matchesReview(signal,{letters:'middle'}),false);
  for(const letter of ['A','J','S']){
    calc.report.getYearSet=()=>({names:[letter,'B',letter]});
    const repeated=annualMarkers(calc,2023);
    assert.equal(repeated.pair.repeated,true);assert.equal(repeated.pair.label,letter+' + '+letter);
    assert.equal(matchesReview({tone:'green',annualMarkers:repeated},{letters:'repeated'}),true);
  }
  calc.report.getYearSet=()=>({names:['B','S','I']});calc.years[0].ess={trail:[4]};calc.years[0].py={trail:[9]};
  const middle=annualMarkers(calc,2023);
  assert.equal(middle.letterGroup,'middle');assert.equal(middle.bandGroup,'none','PY 9 is not an annual 11/13/16 bar');
  assert.equal(matchesReview({tone:'yellow',annualMarkers:middle},{color:'yellow',letters:'middle',annual:'none'}),true);
  assert.equal(matchesReview({tone:'yellow',annualMarkers:middle},{annual:'any'}),false);
  assert.equal(matchesReview(null,{color:'green'}),false);
  assert.equal(annualMarkers(calc,2024),null);
});

test('colour runs span year boundaries and stop at changes or missing calculations',()=>{
  const months=['green','red','red','red','yellow','yellow',null,'yellow','green'].map(tone=>tone?{tone}:null);
  assert.deepEqual(monthlyColorRun(months,2),{tone:'red',start:1,end:3,length:3,throughSelected:2,bounded:false});
  assert.deepEqual(monthlyColorRun(months,5),{tone:'yellow',start:4,end:5,length:2,throughSelected:2,bounded:false});
  assert.equal(monthlyColorRun(months,7).length,1);
  assert.equal(monthlyColorRun(months,0).bounded,true);
  assert.equal(monthlyColorRun(months,8).bounded,true);
  assert.equal(monthlyColorRun(months,6),null);
});

test('marker cards escape names and keep interpretation separate from work outcomes',()=>{
  const calc={identity:{year:2000},report:{names:['<Ann>','Smith'],getYearSet:()=>({names:['A','S']})},years:[{calendarYear:2026,ess:{trail:[11,2]},py:{trail:[4]}}]};
  const html=renderAnnualMarkers(annualMarkers(calc,2026),s=>String(s).replaceAll('<','&lt;').replaceAll('>','&gt;'));
  assert.match(html,/&lt;Ann&gt;/);assert.doesNotMatch(html,/<Ann>/);
  assert.match(html,/A, J or S in first and last name cycles/);
  assert.match(html,/cannot tell you how someone is doing, what they plan, or whether they need support/);
});
