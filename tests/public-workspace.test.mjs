import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanWorkspace,fresh,publicFields,publicRoute,SAMPLE_PERSON,freshPractice,safePracticeWorkspace,practiceFields} from '../public-workspace-source.js';
test('ordinary records retain only safe local company/role labels and fictional preset observations',()=>{
 assert.deepEqual(cleanWorkspace({clients:[{id:'real',Client:'private@example.test'}],staff:[{id:'real',FullName:'Real Person',txtBirthdate:'01-01-2000'}]}),fresh());
 const d=cleanWorkspace({clients:[{id:'example',Client:'Harbor Studio (example)',Contact:'not allowed'}],staff:[{id:'staff',client:'example',FullName:'Sam Example',CalledName:'other',Notes:'arbitrary',txtBirthdate:'01-01-2000'}],activeClient:'example'});
 assert.deepEqual(d.staff,[{id:'staff',client:'example',FullName:'Sam Example',CalledName:'Sam Example',Notes:'No note yet.',IsActive:true,demo:true}]);
 assert.deepEqual(d.clients,[{id:'example',Client:'Harbor Studio (example)',parent:'root',IsActive:true}]);
 assert.equal(publicFields('staff',{FullName:'Someone else',Notes:'No note yet.'}),null);
 assert.equal(publicFields('clients',{Client:'Actual private company'}),null);
 assert.equal(publicFields('staff',{FullName:'Sam Example',Notes:'No note yet.',txtBirthdate:'01-01-2000'}).txtBirthdate,undefined);
 assert.ok(SAMPLE_PERSON.demo);
});
test('public route gate is limited to actual company/team/fictional reading workspace',()=>{
 for(const r of ['dashboard','clients','staff','sample-reports','practice-tools'])assert.equal(publicRoute(r),true,r);
 for(const r of ['jobs','applicants','users','account','admin','login','logout'])assert.equal(publicRoute(r),false,r);
 assert.equal(publicRoute('sample-reports','named-person'),false);
 assert.equal(publicRoute('sample-comparison','results'),true);
 assert.equal(publicRoute('sample-comparison','actual-person'),false);
});

test('custom labels are explicit and exclude contact data and arbitrary extra fields',()=>{
 assert.deepEqual(publicFields('clients',{Client:'__custom',CustomLabel:'My Company LLC',Email:'private@example.test'}),{Client:'My Company LLC',IsActive:true});
 assert.equal(publicFields('clients',{Client:'__custom',CustomLabel:'private@example.test'}),null);
 const team=publicFields('staff',{FullName:'__custom',CustomLabel:'Workshop role A',Notes:'No note yet.',txtBirthdate:'01-01-2000'});
 assert.equal(team.FullName,'Workshop role A');assert.equal(team.txtBirthdate,undefined);
});
test('full fictional owner practice safely keeps all actual feature fixture groups separate',()=>{
 const original=freshPractice(),safe=safePracticeWorkspace(original);
 assert.equal(safe.clients.length,2);assert.equal(safe.staff.length,3);assert.equal(safe.applicants.length,2);assert.equal(safe.jobs.length,2);assert.equal(safe.users.length,1);
 assert.equal(safe.clients[1].parent,safe.clients[0].id);
 assert.equal(safe.jobs[0]['job-selection-ids'].length,3);assert.equal(safe.jobs[1]['job-selection-ids'].length,2);
 assert.equal(safePracticeWorkspace({...original,staff:[{id:'bad',client:'practice-company',FullName:'Unapproved name',txtBirthdate:'01-01-2000'}]}).staff.length,0);
 assert.deepEqual(practiceFields('account',{Display:'Practice Owner',Password:'not accepted',Email:'person@example.com'}),{Display:'Practice Owner'});
});
