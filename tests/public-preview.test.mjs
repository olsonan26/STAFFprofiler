import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COMPANY_CHOICES,SAMPLE_TEAM,SCENARIOS,makePlan,parseState,normalizeRoute,ROUTES,dateISO} from '../public-preview/preview.js';
test('public preview accepts only fixed fictional choices, rejects personal payloads',()=>{
 assert.deepEqual(parseState('{"company":"Actual employer","name":"example","team":true,"dob":"2000-01-01"}'),{company:null,team:false,plan:null});
 assert.deepEqual(parseState('invalid'),{company:null,team:false,plan:null});
 const plan=makePlan('handoffs','Team together',14);
 assert.deepEqual(parseState(JSON.stringify({company:'harbor',team:true,plan:{...plan,name:'Not stored',birthdate:'2000-01-01'}})),{company:'harbor',team:true,plan});
 assert.throws(()=>makePlan('unknown','Team together',14));
 assert.throws(()=>makePlan('handoffs','Private Name',14));
 assert.throws(()=>makePlan('handoffs','Team together',99));
 assert.equal(plan.revisitDate,dateISO(14));
 assert.deepEqual(makePlan('handoffs','Team together',14,plan),plan);
});
test('all public example routes are explicitly enumerated; arbitrary links default to Home',()=>{
 for(const r of ROUTES)assert.equal(normalizeRoute('#'+r),r);
 for(const r of ['#admin/private-employee','#report/real-person','#company/actual','#datafiles_staffprofiler.php'])assert.equal(normalizeRoute(r),'home');
 assert.equal(COMPANY_CHOICES.length,2);assert.equal(SAMPLE_TEAM.length,2);assert.equal(SCENARIOS.length,3);
});
test('public build has an exact positive allowlist independent of private workspace',()=>{
 const build=readFileSync(new URL('../build-public-preview.mjs',import.meta.url),'utf8');
 assert.ok(build.includes("const files=['index.html','preview.css','preview.js']"));
 const source=readFileSync(new URL('../public-preview/preview.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/from\s+['"].*(report-descriptions|chart-engine|\-staff|presets|chart-data)|fetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/);
 assert.doesNotMatch(source,/<input\b|<textarea\b|contenteditable/i);
 const packageJson=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 assert.equal(packageJson.scripts.build,'node build-public-preview.mjs');
});

