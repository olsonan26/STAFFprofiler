import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanWorkspace,fresh,publicFields,publicRoute,SAMPLE_PERSON} from '../public-workspace-source.js';
test('public records are allowlisted fictional fields only, never unrelated real values',()=>{
 assert.deepEqual(cleanWorkspace({clients:[{id:'real',Client:'Private company'}],staff:[{id:'real',FullName:'Real Person',txtBirthdate:'01-01-2000'}]}),fresh());
 const d=cleanWorkspace({clients:[{id:'example',Client:'Harbor Studio (example)',Contact:'not allowed'}],staff:[{id:'staff',client:'example',FullName:'Sam Example',CalledName:'other',Notes:'arbitrary',txtBirthdate:'01-01-2000'}],activeClient:'example'});
 assert.deepEqual(d.staff,[{id:'staff',client:'example',FullName:'Sam Example',CalledName:'Sam Example',Notes:'No note yet.',IsActive:true,demo:true}]);
 assert.deepEqual(d.clients,[{id:'example',Client:'Harbor Studio (example)',parent:'root',IsActive:true}]);
 assert.equal(publicFields('staff',{FullName:'Someone else',Notes:'No note yet.'}),null);
 assert.equal(publicFields('clients',{Client:'Actual private company'}),null);
 assert.equal(publicFields('staff',{FullName:'Sam Example',Notes:'No note yet.',txtBirthdate:'01-01-2000'}).txtBirthdate,undefined);
 assert.ok(SAMPLE_PERSON.demo);
});
test('public route gate is limited to actual company/team/fictional reading workspace',()=>{
 for(const r of ['dashboard','clients','staff','sample-reports'])assert.equal(publicRoute(r),true,r);
 for(const r of ['jobs','applicants','users','account','admin','login','logout'])assert.equal(publicRoute(r),false,r);
 assert.equal(publicRoute('sample-reports','named-person'),false);
 assert.equal(publicRoute('sample-comparison','results'),true);
 assert.equal(publicRoute('sample-comparison','actual-person'),false);
});
