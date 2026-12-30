import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import './compile-engine.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
if(!process.argv.includes('--private'))throw Error('Use npm run build for the public fictional review. The legacy workspace is local/private only.');
const output=path.join(root,'dist-private');
const files=[
  'index.html','app.js','workspace-source.js','charts.js','compatibility.js','compatibility-view.js','pattern-indicators.js','chart-markers.js','pressure-index.js','pressure-dashboard.js','company-report.js','flagged-month-report.js','personal-chart.js','person-report.js','report-descriptions.js','report-periods.js','compact-report-descriptions.js','timeline-sheet.js','chart-data.js','blennerhassett-staff.js','world-leaders-staff.js','nz-political-watch-staff.js','pmei.js','app.css','design.css','timeline-sheet.css','pressure-dashboard.css','workspace.js','ui-copy.js','tutorial.js','tutorial-content.js','icons.js','assets/chart-engine.js','templates.json','presets.json',
  'assets/source.css','assets/fontawesome.woff2',
  'assets/icons/staffprofiler6_white.svg'
];
// Fail the build if a page or JS module refers to a local asset that is not
// shipped in dist. A successful syntax check alone cannot catch 404 imports.
const included=new Set(files);
for(const file of files){
  const source=(await fs.readFile(path.join(root,file))).toString('utf8');
  const refs=[];
  if(file.endsWith('.js'))for(const match of source.matchAll(/\b(?:import|export)\s+(?:[^'"\n]*?\s+from\s*)?['"]([^'"]+)['"]/g))refs.push(match[1]);
  if(file==='index.html')for(const match of source.matchAll(/(?:src|href)="(\/[^"]+)"/g))refs.push(match[1]);
  for(const ref of refs){
    if(!ref.startsWith('.')&&!ref.startsWith('/'))continue;
    const resolved=ref.startsWith('/')?ref.slice(1):path.posix.normalize(path.posix.join(path.posix.dirname(file),ref));
    if(!included.has(resolved))throw new Error(`Missing deployment asset: ${file} imports ${ref}, but ${resolved} is not in the build manifest.`);
  }
}
// Read and validate everything before replacing the generated output.
const contents=await Promise.all(files.map(file=>fs.readFile(path.join(root,file))));
for(const filename of ['templates.json','presets.json']) {
  JSON.parse(contents[files.indexOf(filename)].toString('utf8'));
}
if(path.resolve(output)!==path.resolve(root,'dist-private') || path.dirname(output)!==root) {
  throw new Error('Build output must be the project dist directory.');
}
await fs.rm(output,{recursive:true,force:true});
for(let i=0;i<files.length;i++) {
  const destination=path.join(output,files[i]);
  await fs.mkdir(path.dirname(destination),{recursive:true});
  await fs.writeFile(destination,contents[i]);
}
console.log(`Built ${files.length} legacy local files in dist-private. No environment variables required.`);
