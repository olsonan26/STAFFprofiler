import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCompatibilityIdentity,buildPersonChart,formatCompound} from '../assets/chart-engine.js';
import {MATRIX,DEFAULT_CONFIG,POSITIONS,matrixScore,coefficient,directional,compareIdentities,compareGroup,rankComparisons,validateConfig,identityFor,NAME_CENTERED_TERMS,weightedNameScores} from '../compatibility.js';
import {scoreBars,overallGraph,compatibilityDetails,percent} from '../compatibility-view.js';
import {createChartWorkspace} from '../charts.js';
const identity=(id,values)=>({id,positions:Object.fromEntries(POSITIONS.map((p,i)=>[p.key,values[i]===null?null:{root:values[i],raw:values[i],trail:[values[i]]}]))});
const a=identity('a',[3,3,4,5,2,7,2]),b=identity('b',[1,1,6,4,4,7,4]);
const person=(id,name,called=name)=>({id,client:'test',FullName:name,CalledName:called,txtBirthdate:'29-01-1970'});
test('matrix is exactly 81 ordered valid values and supports directionality',()=>{
  assert.equal(MATRIX.flat().length,81);validateConfig();
  assert.equal(matrixScore(3,1),95);assert.equal(matrixScore(1,3),80);
  assert.equal(matrixScore(4,6),95);assert.equal(matrixScore(6,4),80);
  for(const value of [0,10,1.5,NaN])assert.throws(()=>matrixScore(value,1));
  assert.throws(()=>validateConfig({...DEFAULT_CONFIG,weights:{...DEFAULT_CONFIG.weights,called:1}}));
});
test('primary scores remain independent, directional, mutual and signed gap correct',()=>{
  const c=compareIdentities(a,b);
  assert.equal(c.called,95);assert.equal(c.whole,88.75);assert.equal(c.reverse.layers.called,80);assert.equal(c.reverse.layers.whole,80);
  assert.equal(c.mutualLayers.called,87.5);assert.equal(c.mutualLayers.whole,87.5);
  const html=scoreBars({called:80,whole:95},v=>v);assert.match(html,/compatibility-whole" style="width:95%/);assert.match(html,/compatibility-called" style="width:80%/);
  const c2=compareIdentities(identity('r',[1,1,4,1,1,1,1]),identity('e',[1,3,6,1,1,1,1]));assert.ok(Math.abs(c2.gap-11.25)<1e-12);
  assert.equal(compareIdentities(b,a).forward.overall,c.reverse.overall);
});
test('all 49 grid entries and all 42 cross pairs have exact coefficients and normalization',()=>{
  const d=directional(a,b);assert.equal(d.grid.length,49);assert.equal(d.grid.filter(e=>e.referencePosition!==e.comparedPosition).length,42);
  assert.ok(Math.abs(d.denominator-.7914)<1e-12);
  assert.equal(coefficient('heart','called'),.7);assert.equal(coefficient('called','heart'),.5);
  for(const p of POSITIONS)for(const q of POSITIONS)if(p!==q)assert.ok(coefficient(p.key,q.key)>0);
  const i=identity('i',[3,3,3,3,3,3,3]),same=directional(i,i);assert.equal(same.grid.find(e=>e.referencePosition==='first'&&e.comparedPosition==='day').adjusted,65);
  const expectedDirect=POSITIONS.reduce((sum,p)=>sum+p.weight*matrixScore(a.positions[p.key].root,b.positions[p.key].root),0);
  assert.equal(d.direct,expectedDirect);assert.ok(Math.abs(d.overall-(.85*d.direct+.15*d.cross))<1e-12);
  assert.equal(directTotal(),1);
  function directTotal(){return Number(POSITIONS.reduce((sum,p)=>sum+p.weight,0).toFixed(10));}
});
test('matching identities agree with canonical report, preserve trails and keep missing fields unavailable',()=>{
  const p=person('p','Alex Jordan Smith','Alex Smith'),i=buildCompatibilityIdentity(p),chart=buildPersonChart(p,2026,0);
  assert.equal(formatCompound(i.positions.whole),chart.report.fullLettersTotal);
  assert.equal(formatCompound(i.positions.heart),chart.report.hdcTotal);
  assert.equal(formatCompound(i.positions.goal),chart.report.ultimateGoal);
  assert.equal(i.positions.birth.root,Number(chart.report.birthForce.at(-1)));
  assert.equal(formatCompound(i.positions.day),'29/11/2');
  const missing=buildCompatibilityIdentity({id:'m',CalledName:'Alex Smith'});
  assert.ok(missing.positions.called);assert.equal(missing.positions.whole,null);assert.equal(missing.positions.birth,null);
  const c=compareIdentities(i,missing);assert.notEqual(c.forward.layers.called,null);assert.equal(c.called,null);assert.equal(c.whole,null);assert.equal(c.forward.overall,null);assert.equal(c.forward.cross,null);
  assert.equal(buildCompatibilityIdentity({FullName:'Алекс'}).positions.whole,null);
});
test('ranking excludes reference, resolves ties, puts missing metric last and switches direction',()=>{
  const people=[person('a','Alex Smith'),person('b','Sarah Jones'),{id:'c',CalledName:'Sam',client:'test'}];
  const rows=compareGroup(people[0],people);assert.equal(rows.length,2);assert.equal(rows.at(-1).personId,'c');
  const reverse=compareGroup(people[1],people).find(r=>r.personId==='a');assert.equal(rows.find(r=>r.personId==='b').comparison.reverse.nameCentered.called,reverse.comparison.called);
  const mock=(id,whole,called,overall)=>({personId:id,name:id,comparison:{whole,called,gap:whole-called,forward:{overall}}});
  assert.deepEqual(rankComparisons([mock('z',95,80,90),mock('a',95,95,70),mock('b',80,95,95)]).map(r=>r.personId),['a','z','b']);
  assert.deepEqual(rankComparisons([mock('z',95,100,100),mock('a',95,20,20),mock('b',80,100,100)]).map(r=>r.personId),['a','z','b']);
  assert.deepEqual(rankComparisons([mock('z',95,80,90),mock('a',95,95,70)],'alphabetical').map(r=>r.personId),['a','z']);
});
test('all outputs bounded and custom configuration changes overall without overwriting primary bars',()=>{
  for(let n=1;n<=9;n++)for(let m=1;m<=9;m++){
    const c=compareIdentities(identity('r',Array(7).fill(n)),identity('e',Array(7).fill(m)));
    for(const value of [c.called,c.whole,c.forward.direct,c.forward.cross,c.forward.overall,c.reverse.overall,c.mutual])assert.ok(value>=0&&value<=100);
  }
  const standard=compareIdentities(a,b),custom=compareIdentities(a,b,{...DEFAULT_CONFIG,directInfluence:1});
  assert.equal(custom.forward.overall,custom.forward.direct);assert.equal(custom.called,standard.called);assert.equal(custom.whole,standard.whole);
});
test('workspace shuffles repeatedly, saves reference and sort, and preserves personal charts',()=>{
  const people=[person('a','Alex Smith'),person('b','Sarah Jones'),person('c','Michael Thomas')],host={innerHTML:'',className:''},root={querySelector:()=>host,querySelectorAll:()=>[],addEventListener:()=>{}};
  globalThis.addEventListener=()=>{};globalThis.location={pathname:'/jobs/test/results'};
  let saves=0,dialog='';const db={activeClient:'test',staff:people,applicants:[]};
  const create=()=>createChartWorkspace({db,root,modal:html=>dialog=html,closeDialog:()=>{},go:()=>{},notify:()=>{},visible:()=>people,esc:v=>String(v??'').replaceAll('"','&quot;'),persist:()=>{saves++;return true;}});
  const charts=create(),job={id:'test',mode:'shuffle',StaffID:'a',CompatibilitySort:'called',Job:'Test','job-selection-ids':people.map(p=>p.id)};
  charts.render(job);assert.equal((host.innerHTML.match(/class="month-cell /g)||[]).length,120);assert.match(host.innerHTML,/compatibility-whole/);assert.doesNotMatch(host.innerHTML,/Sample matching aggregate/);
  charts.handleChange({target:{matches:selector=>selector==='[data-chart-sort]',value:'called'}});assert.equal(job.CompatibilitySort,'whole');
  charts.handleChange({target:{matches:selector=>selector==='[data-chart-sort]',value:'alphabetical'}});assert.equal(job.CompatibilitySort,'alphabetical');
  for(const id of ['b','c','a']){charts.handleClick({preventDefault:()=>{},target:{closest:()=>({dataset:{chartAction:'reshuffle',person:id}})}});assert.equal(job.ReferencePersonID,id);assert.match(host.innerHTML,/<option value="whole" selected>Full-name number result \(highest first\)/);assert.doesNotMatch(host.innerHTML,/<option value="called"/);assert.equal((host.innerHTML.match(/class="month-cell /g)||[]).length,120);
    const expected=compareGroup(people.find(p=>p.id===id),people,'whole');
    assert.deepEqual([...host.innerHTML.matchAll(/compatibility-whole" style="width:([^%]+)%/g)].map(m=>Number(m[1])),expected.map(row=>row.comparison.whole));
    assert.deepEqual([...host.innerHTML.matchAll(/compatibility-called" style="width:([^%]+)%/g)].map(m=>Number(m[1])),expected.map(row=>row.comparison.called));
    assert.deepEqual([...host.innerHTML.matchAll(/<tr data-record="([^"]+)"/g)].map(m=>m[1]),expected.map(row=>row.name.toLowerCase()));
  }
  create().render(job);assert.match(host.innerHTML,/<option value="whole" selected>/);assert.equal(saves,5);
  charts.personMenu('b');assert.match(dialog,/Show all sample number calculations/);assert.match(dialog,/as comparison reference/);
  assert.equal(buildPersonChart(people[0],2026,0).report.fullLettersTotal,formatCompound(buildCompatibilityIdentity(people[0]).positions.whole));
});

test('identity caching refreshes changed names and dates without mutating canonical values',()=>{
 const p=person('cached','Alex Smith');const first=identityFor(p);assert.equal(identityFor(p),first);
 p.CalledName='Alexander Smith';const changed=identityFor(p);assert.notEqual(changed,first);assert.notEqual(changed.positions.called.raw,first.positions.called.raw);
 p.txtBirthdate='';assert.equal(identityFor(p).positions.birth,null);assert.ok(first.positions.birth);
});
test('summary graph uses overall weighted results and numeric details contain no descriptions',()=>{
 const people=[person('a','Alex Smith'),person('b','Sarah Jane Jones','Sarah Jones'),person('c','Michael Thomas')];
 const before=compareGroup(people[0],people),after=compareGroup(people[1],people);
 for(const rows of [before,after]){const graph=overallGraph(rows,'Reference',v=>v);for(const row of rows)assert.ok(graph.includes(`height:${row.comparison.forward.overall}%`));assert.equal((graph.match(/overall-person-column/g)||[]).length,2);}
 const c=before[0].comparison,details=compatibilityDetails(c,'Alex','Sarah',v=>v);
 assert.doesNotMatch(details,/description|personality|appreciates|not been supplied/i);
 assert.match(details,/Combined math result · For Alex/);assert.match(details,/They are not a measurement of workplace performance/);
});

test('weighted name coefficients and exact directional fixture preserve raw and overall scores',()=>{
 for(const formula of Object.values(NAME_CENTERED_TERMS))assert.ok(Math.abs(formula.reduce((sum,term)=>sum+term[2],0)-1)<1e-12);
 const c=compareIdentities(a,b),reversed=compareIdentities(b,a);
 assert.equal(c.called,95);assert.equal(c.whole,88.75);assert.equal(c.forward.layers.whole,95);
 assert.equal(c.reverse.nameCentered.called,80);assert.ok(Math.abs(c.reverse.nameCentered.whole-77.2)<1e-12);
 assert.equal(reversed.called,c.reverse.nameCentered.called);assert.equal(reversed.whole,c.reverse.nameCentered.whole);
 assert.equal(c.forward.overall,directional(a,b).overall);assert.ok(Math.abs(c.forward.overall-83.69024071266111)<1e-12);
 assert.ok(Math.abs(c.mutualNameCentered.whole-(88.75+77.2)/2)<1e-12);
 const varied=compareIdentities(identity('r',[1,3,4,5,2,7,2]),identity('e',[3,1,6,4,4,7,4]));
 assert.equal(varied.called,91.25);assert.equal(varied.whole,88.75);
 const custom=compareIdentities(a,b,{...DEFAULT_CONFIG,weights:{first:.1,called:.2,whole:.2,heart:.1,day:.2,birth:.1,goal:.1},directInfluence:.5});
 assert.equal(custom.called,c.called);assert.equal(custom.whole,c.whole);assert.notEqual(custom.forward.overall,c.forward.overall);
});
test('weighted missing fields disable only affected formula without renormalization or substitutes',()=>{
 for(const key of ['first','called','whole','day','heart','birth','goal'])for(const side of ['reference','compared']){
   const r=structuredClone(a),e=structuredClone(b);(side==='reference'?r:e).positions[key]=null;
   const weighted=weightedNameScores(r,e);
   assert.equal(weighted.called,['first','called'].includes(key)?null:95);
   assert.equal(weighted.whole,key==='first'?88.75:null);
 }
});
test('weighted bars retain precise fill widths and display exactly one decimal place',()=>{
 const c=compareIdentities(a,b),html=scoreBars(c,v=>v),details=compatibilityDetails(c,'Reference','Compared',v=>v);
 assert.ok(html.includes('width:88.75%'));assert.ok(html.includes('88.8%'));assert.ok(html.includes('95.0%'));
 assert.equal(percent(88.75),'88.8%');assert.equal(percent(80),'80.0%');assert.equal(c.whole,88.75);
 assert.equal(percent(77.04999999999998),'77.1%');
 assert.match(details,/These bars show the model’s comparison with/);assert.match(details,/Full-name numbers compared · For Reference: 95.0%/);
 assert.match(details,/Full-name calculation details/);assert.match(details,/Daily-name calculation details/);
});
