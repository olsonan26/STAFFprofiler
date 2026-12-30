import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import './compile-engine.mjs';

const root=path.dirname(fileURLToPath(import.meta.url)),output=path.join(root,'dist-owner-review');
// OWNER REVIEW ONLY. This positive allowlist is an actual application build, not a copy of the repository.
// The public chart entry is the existing personal-reading controller on a fixed fictional subject.
// No roster installers, private sample data, whole archive, comparison page, or real company/person scoring. The owner-only comparison route uses only fixed fictional samples.
const unchanged=['index.html','app.js','workspace.js','ui-copy.js','tutorial.js','tutorial-content.js',
 'personal-chart.js','person-report.js','report-periods.js','report-descriptions.js','compact-report-descriptions.js',
 'pattern-indicators.js','chart-markers.js','timeline-sheet.js','pmei.js','icons.js',
 'app.css','design.css','timeline-sheet.css','pressure-dashboard.css',
 'compatibility.js','compatibility-view.js','pressure-index.js','pressure-dashboard.js','company-report.js','flagged-month-report.js',
 'assets/chart-engine.js','assets/source.css','assets/fontawesome.woff2','assets/icons/staffprofiler6_white.svg'];
const map=new Map(unchanged.map(f=>[f,f]));
map.set('workspace-source.js','public-workspace-source.js');
map.set('charts.js','public-sample-workspace.js');
map.set('owner-comparison.js','charts.js');
const contents=new Map();
for(const [dest,src] of map)contents.set(dest,await fs.readFile(path.join(root,src)));
const original=JSON.parse(await fs.readFile(path.join(root,'templates.json'),'utf8'));
// Only the original form layouts needed for fictional company/team CRUD are shipped.
// Actual records come from the fixed fictional adapter, never captured template table rows.
const layoutKeys=['client-new','staff-new','applicant-new','user-new','user-reports','user-datafiles','user-abilities','user-fees','job-details','job-selection','account','job-dialog'];
const templates={header:'',dashboard:'<h4></h4>',clients:'<table><tbody></tbody></table>',staff:'<table><tbody></tbody></table>',applicants:'<table><tbody></tbody></table>',jobs:'<table><tbody></tbody></table>',users:'<table><tbody></tbody></table>'};
for(const k of layoutKeys){
 if(typeof original[k]!=='string'||/<iframe|<script|<object|<embed|<form[^>]*action=/i.test(original[k]))throw Error('Unexpected owner practice form template '+k);
 // Original form layouts only. No list/roster screenshot rows.
 templates[k]=original[k].replace(/<input([^>]*type="password"[^>]*)>/gi, '<input$1 disabled>');
}
contents.set('templates.json',Buffer.from(JSON.stringify(templates)));
contents.set('presets.json',await fs.readFile(path.join(root,'presets.json')));
const files=[...contents.keys()];
for(const [file,buf] of contents){
 const source=buf.toString('utf8'),refs=[];
 if(file.endsWith('.js'))for(const match of source.matchAll(/\b(?:import|export)\s+(?:[^'"\n]*?\s+from\s*)?['"]([^'"]+)['"]/g))refs.push(match[1]);
 if(file==='index.html')for(const match of source.matchAll(/(?:src|href)="(\/[^"]+)"/g))refs.push(match[1]);
 for(const ref of refs){if(!ref.startsWith('.')&&!ref.startsWith('/'))continue;const dest=ref.startsWith('/')?ref.slice(1):path.posix.normalize(path.posix.join(path.posix.dirname(file),ref));if(!contents.has(dest))throw Error('Missing public asset: '+file+' imports '+ref);}
}
if(files.some(f=>/staff\.js$|chart-data\.js|supplemental-reference/i.test(f)))throw Error('Private asset unexpectedly included.');
await fs.rm(output,{recursive:true,force:true});
for(const [file,buf] of contents){const target=path.join(output,file);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,buf);console.log(file+' '+buf.length+' '+createHash('sha256').update(buf).digest('hex'));}
console.log('OWNER-ONLY actual Staff Profiler fictional review: '+files.length+' allowlisted files.');
