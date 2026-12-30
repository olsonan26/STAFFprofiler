import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
// Positive allowlist: no legacy workspace, report catalogue, roster, engine, or generated files.
const root=path.dirname(fileURLToPath(import.meta.url));
const source=path.join(root,'public-preview');
const output=path.join(root,'dist');
const files=['index.html','preview.css','preview.js'];
const contents=await Promise.all(files.map(f=>fs.readFile(path.join(source,f))));
const html=contents[0].toString('utf8');
for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 const ref=match[1];if(ref.startsWith('#'))continue;
 if(!files.includes(ref.replace(/^\.\//,'')))throw Error('Unexpected public asset: '+ref);
}
const js=contents[2].toString('utf8');
if(/\b(?:import\s*(?:\(|['"]|[^\n]*?from\s+)|fetch\s*\(|XMLHttpRequest\b|WebSocket\b|sendBeacon\b)/.test(js))throw Error('Unexpected public dependency or network API.');
if(/@import\b|url\s*\(/i.test(contents[1].toString('utf8')))throw Error('Unexpected CSS dependency.');
await fs.rm(output,{recursive:true,force:true});
await fs.mkdir(output,{recursive:true});
for(let i=0;i<files.length;i++){
 await fs.writeFile(path.join(output,files[i]),contents[i]);
 console.log(files[i]+' '+createHash('sha256').update(contents[i]).digest('hex'));
}
console.log('Public preview: '+files.length+' allowlisted files. No roster, report catalogue, private calculator, or real-data intake.');

