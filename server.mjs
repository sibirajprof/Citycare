// Optional localhost-only server. Requires Node.js 20 or later.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {execFile} from 'node:child_process'
import {access} from 'node:fs/promises'
try { await access(new URL('./index.html',import.meta.url)) }
catch { console.error('Place server.mjs beside index.html in the extracted CityCare-AI folder.');process.exit(1) }
const host='localhost:8000', key=process.env.GOOGLE_VISION_API_KEY
const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.wasm':'application/wasm','.txt':'text/plain'}
createServer(async(req,res)=>{
 const json=(code,data)=>{res.writeHead(code,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(data))}
 try{
  if(![host,'127.0.0.1:8000'].includes(req.headers.host))return json(403,{})
  if(req.url==='/api/verification-status')return json(200,{enabled:!!key})
  if(req.url==='/api/web-match'){
   if(!key||req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return json(403,{})
   let raw=''
   for await(const d of req){raw+=d;if(raw.length>3000000)return json(413,{})}
   const {image}=JSON.parse(raw)
   if(typeof image!=='string'||!image.startsWith('/9j/')||!/^[A-Za-z0-9+/]+=*$/.test(image))return json(400,{})
   const response=await fetch('https://vision.googleapis.com/v1/images:annotate',{method:'POST',headers:{'Content-Type':'application/json','X-Goog-Api-Key':key},body:JSON.stringify({requests:[{image:{content:image},features:[{type:'WEB_DETECTION',maxResults:12}]}]}),signal:AbortSignal.timeout(20000)})
   if(!response.ok)return json(502,{})
   const item=(await response.json()).responses?.[0]
   if(!item?.webDetection||item.error)return json(502,{})
   const w=item.webDetection
   return json(200,{full:!!w.fullMatchingImages?.length||!!w.pagesWithMatchingImages?.some(p=>p.fullMatchingImages?.length),partial:!!w.partialMatchingImages?.length})
  }
  const p=req.url==='/'?'index.html':req.url.slice(1)
  if(!/^(index\.html|app\.js|verify\.js|city\.svg|portal\.css|detector\/[\w.-]+)$/.test(p))return json(404,{})
  const data=await readFile(new URL('./'+p,import.meta.url))
  res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(data)
 }catch{json(502,{})}
}).listen(8000,'127.0.0.1',()=>{
 console.log('CityCare AI running at http://'+host+'  |  Press Ctrl+C to stop.')
 if(process.platform==='win32')execFile('explorer.exe',['http://localhost:8000/'],()=>{})
}).on('error',err=>{console.error(err.code==='EADDRINUSE'?'Port 8000 is busy. Stop the previous server with Ctrl+C and try again.':err.message);process.exitCode=1})
