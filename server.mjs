import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const projectRoot=path.dirname(fileURLToPath(import.meta.url));
const privatePreview=process.argv.includes('--private-preview');
const ownerReview=process.argv.includes('--owner-review');
const root=path.join(projectRoot,privatePreview?'dist-private':ownerReview?'dist-owner-review':'dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
 try {
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const target=path.resolve(root,'.'+pathname);
  if(target!==root && !target.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  let file=target;
  if(!path.extname(pathname))file=path.join(root,'index.html');
  const data=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'"});
  res.end(data);
 }catch{res.writeHead(404);res.end('Not found');}
});
const port=Number(process.env.PORT||4186);
server.listen(port,'127.0.0.1',()=>console.log(`Staff Profiler recreation: http://127.0.0.1:${port}`));
