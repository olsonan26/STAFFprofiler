import test from 'node:test';
import assert from 'node:assert/strict';
import {RESULTS_GUIDE,PUBLIC_GUIDE,tutorialSteps,createTutorial,renderGuideLesson} from '../tutorial.js';
import {REPORT_SECTIONS} from '../person-report.js';
import {readFileSync} from 'node:fs';

test('guide covers every review control and explains separate graph and people filters',()=>{
  for(const target of ['.pressure-views','[data-chart-sort]','[data-chart-pressure-metric]','.pressure-color-controls',
    ...['period','color','annual','letters','display','emphasis','group'].map(key=>'[data-chart-review-'+key+']'),
    '.timeline-verification','.pressure-focus','.pressure-people-table','.company-report-launch','.timeline-person']){
    assert.ok(RESULTS_GUIDE.some(step=>step.target===target),target);
  }
  const text=RESULTS_GUIDE.map(step=>step.text).join(' ');
  assert.match(text,/33\.3%.*66\.7%.*100%/);
  assert.match(text,/checkboxes control the graph, while Monthly colour filters people/);
  assert.match(text,/Hidden people stay in the company average/);
  assert.match(text,/A\+A, J\+J, S\+S, A\+S/);
  assert.match(text,/brief hover previews.*pin the full year or month reading/);
  assert.match(text,/without independent daily calculations/);
  assert.doesNotMatch(text,/matching formulas can be connected separately|Hover or focus any month/);
});

test('guide paths use an actual job and empty workspaces get only general steps',()=>{
  const path='/jobs/actual-job/results';
  assert.ok(tutorialSteps(path,true).every(step=>step.path===path));
  assert.equal(tutorialSteps(null).length,8);
  assert.equal(tutorialSteps(null,true).length,0);
  assert.ok(tutorialSteps(path).length>RESULTS_GUIDE.length);
});

test('every dashboard and workspace lesson teaches meaning, use, an example and interpretation',()=>{
  for(const step of tutorialSteps('/jobs/actual/results')){
    assert.ok(step.sections?.length>=4,step.title);
    const text=step.sections.flatMap(section=>[...(section.paragraphs||[]),...(section.items||[])]).join(' ');
    assert.ok(text.split(/\s+/).length>=90,step.title+' needs a substantive beginner explanation');
    assert.ok(step.sections.some(section=>section.heading==='Example'),step.title);
    const html=renderGuideLesson(step);
    assert.ok(html.includes('guide-lesson-section'),step.title);
  }
});

test('all personal report contents and period/reference/print controls have dedicated lessons',()=>{
  const plain={first:'First impressions I notice',called:'How I come across',whole:'How I approach things',heart:'What matters to me',day:'Habits I notice',birth:'Strengths I choose to build',ess:'How I feel about this year',py:'What I want to notice this year',com:'How I want to approach the year'};
  for(const section of REPORT_SECTIONS){
    assert.ok(RESULTS_GUIDE.some(step=>step.title==='Report: '+plain[section.key]),section.key);
  }
  const text=RESULTS_GUIDE.map(step=>JSON.stringify(step)).join(' ');
  for(const label of ['Category','Number','Report year','Update report','Predictive Drivers','Monthly Projections','Chart size','Explore by age','Print / Save as PDF'])assert.ok(text.includes(label),label);
  assert.match(text,/Choose a topic and number to see its saved wording\./);
  assert.match(text,/31\.25%/);
  assert.match(text,/3 through selected month/);
  assert.match(text,/channel-based formula/);
});

test('shared detailed explanations render safely in both tour and Help',()=>{
  const html=renderGuideLesson({text:'A & B',sections:[{heading:'<script>',paragraphs:['<b>example</b>'],items:['A > B']}]});
  assert.match(html,/A &amp; B/);assert.match(html,/&lt;script&gt;/);assert.match(html,/&lt;b&gt;example&lt;\/b&gt;/);assert.match(html,/A &gt; B/);
  assert.doesNotMatch(html,/<script>|<b>example/);
  const workspace=readFileSync(new URL('../workspace.js',import.meta.url),'utf8');
  assert.match(workspace,/renderGuideLesson\(step\)/,'Help must retain full lesson content rather than only the brief introduction');
  const {tour,host}=setup();tour.start('results');
  assert.match(host.innerHTML,/class="tour-reading" role="region" tabindex="0"/);
  assert.match(host.innerHTML,/What this shows/);assert.match(host.innerHTML,/Example/);
});

function setup({path='/jobs/real/results',client='mine',jobs=[{id:'real',client:'mine'}]}={}){
  const listeners={},keys={},navigation=[],clicks=[];
  const ring={style:{},hidden:false},next={focus(){}};
  const host={innerHTML:'',querySelector:selector=>selector==='.tour-spotlight'?ring:next,addEventListener:(type,fn)=>listeners[type]=fn};
  let people=false,daily=false;
  const button=action=>({focus(){},getAttribute:()=>String(action==='daily'?daily:action==='monthly'?!daily:action==='pressure-people'?people:!people),click(){clicks.push(action);if(action==='daily'||action==='monthly')daily=action==='daily';else people=action==='pressure-people';}});
  const target={focus(){},getBoundingClientRect:()=>({left:20,top:120,right:1600,bottom:800}),scrollIntoView(){},isConnected:false};
  const doc={activeElement:target,querySelector(selector){if(selector==='#tutorial')return host;const action=selector.match(/^\[data-chart-action="([^"]+)"\]$/)?.[1];return action?button(action):target;},addEventListener:(type,fn)=>keys[type]=fn};
  globalThis.document=doc;globalThis.location={pathname:path};globalThis.innerWidth=1000;globalThis.innerHeight=700;
  globalThis.addEventListener=()=>{};globalThis.localStorage={setItem(){}};
  const db={activeClient:client,clients:[{id:'other'}],jobs,staff:[{id:'keep',FullName:'Unchanged'}]};
  const before=structuredClone(db);
  const tour=createTutorial({db,go:to=>{navigation.push(to);globalThis.location.pathname=to;},persist:()=>true,closeDialog(){}});
  const action=value=>listeners.click({target:{closest:()=>({dataset:{tourAction:value}})}});
  const jump=index=>listeners.change({target:{value:String(index),matches:()=>true}});
  return {db,before,tour,host,ring,navigation,clicks,action,jump,keys};
}

test('section tour stays in its real client and job, supports topics/back and restores its view on exit',()=>{
  const {db,before,tour,host,ring,navigation,clicks,action,jump}=setup();
  tour.start('results');assert.match(host.innerHTML,/PRIVATE CHART TOUR/);
  assert.deepEqual(navigation,[],'next topics must not repeatedly navigate and reset the current job');
  assert.match(ring.style.cssText,/width:981px;height:581px/,'spotlight is clipped to the viewport');
  const peopleIndex=RESULTS_GUIDE.findIndex(step=>step.view==='people');jump(peopleIndex);
  assert.ok(clicks.includes('pressure-people'));assert.match(host.innerHTML,/Review one month in detail/);
  action('previous');assert.match(host.innerHTML,/See calculation details/);
  jump(RESULTS_GUIDE.length-1);action('next');
  assert.equal(tour.active(),false);assert.equal(host.innerHTML,'');assert.deepEqual(db,before);
  assert.deepEqual(navigation,['/jobs/real/results']);
});

test('workspace tour can show an available job without assuming a demo ID and Escape restores the original client',()=>{
  const {db,before,tour,host,jump,keys,navigation}=setup({path:'/staff',jobs:[{id:'remote-job',client:'other'}]});
  tour.start();assert.match(host.innerHTML,/WORKSPACE TOUR/);
  jump(6);assert.equal(db.activeClient,'other');assert.equal(navigation.at(-1),'/jobs/remote-job/results');
  keys.keydown({key:'Escape',preventDefault(){}});
  assert.deepEqual(db,before);assert.equal(navigation.at(-1),'/staff');assert.equal(tour.active(),false);
});

test('public tutorial stays on original sample company/team/report routes and excludes numeric controls',()=>{
 assert.deepEqual(PUBLIC_GUIDE.map(x=>x.path),['/','/clients','/staff','/sample-reports']);
 const text=PUBLIC_GUIDE.map(x=>x.text).join(' ');
 assert.doesNotMatch(text,/PYE|PME|MCOM|compatibility score|Show calculation details/);
 assert.match(text,/fictional information/);
});
