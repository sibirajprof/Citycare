// Photo screening is advisory. Never identify an individual from a picture.
let engine=null, pending=new Map(),serial=0
function stopEngine(){
 engine?.terminate();engine=null
 for(const task of pending.values())task.reject(Error('AI check unavailable. Retry on HTTPS or localhost.'))
 pending.clear()
}
function scorePhoto(canvas,progress,view='full'){
 const n=224*224
 const sample=document.createElement('canvas')
 sample.width=sample.height=224
 const ctx=sample.getContext('2d')
 ctx.imageSmoothingQuality='high'
 if(view==='mirror'){ctx.translate(224,0);ctx.scale(-1,1)}
 if(view==='center'){
  const side=Math.min(canvas.width,canvas.height)
  ctx.drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,side,side,0,0,224,224)
 }else ctx.drawImage(canvas,0,0,224,224)
 const data=ctx.getImageData(0,0,224,224).data,tensor=new Float32Array(n*3)
 for(let i=0;i<n;i++)for(let c=0;c<3;c++)tensor[c*n+i]=data[i*4+c]/127.5-1
 if(!engine){
  if(!window.isSecureContext||location.protocol==='file:')throw Error('Open the hosted website or use localhost to load the AI model.')
  engine=new Worker('detector/inference.js')
  engine.onerror=stopEngine
  engine.onmessage=({data})=>{
   if(data.progress){for(const t of pending.values())t.progress(data.progress);return}
   const task=pending.get(data.id)
   if(!task)return
   pending.delete(data.id)
   if(data.error||!Number.isFinite(data.ai))task.reject(Error('AI check did not finish. Retry in a recent version of Chrome or Edge.'))
   else task.resolve(data.ai)
  }
 }
 return new Promise((resolve,reject)=>{
  const id=++serial
  const timeout=setTimeout(()=>{if(pending.has(id))stopEngine()},45000)
  pending.set(id,{resolve:v=>{clearTimeout(timeout);resolve(v)},reject:e=>{clearTimeout(timeout);reject(e)},progress})
  engine.postMessage({id,pixels:tensor},[tensor.buffer])
 })
}
// Model scores are evidence for the reviewer, not proof of origin.
function imagePolicy(scores){
 if(!Array.isArray(scores)||scores.length!==3||scores.some(v=>!Number.isFinite(v)||v<0||v>1))
  return {ai:null,assessment:'AI unavailable. Manual review required.'}
 const [low,median,high]=[...scores].sort((a,b)=>a-b)
 let assessment='Inconclusive. You can submit for officer review.'
 if(low>=.95)assessment='Possible synthetic image across all views. Officer verification required.'
 else if(high<=.30)assessment='No strong AI signal. Officer review still required.'
 else if(high-low>.25)assessment='Image views disagree. Officer review required.'
 return {ai:median,assessment,range:[low,high]}
}
async function assessViews(cv,progress){
 if(Math.min(cv.width,cv.height)<224)return {ai:null,assessment:'Small image. Manual review required.'}
 const scores=[]
 try{
  for(const view of ['full','center','mirror']){
   progress('Checking photo view '+(scores.length+1)+' of 3…')
   scores.push(await scorePhoto(cv,progress,view))
  }
 }catch{return imagePolicy([])}
 return imagePolicy(scores)
}
function signature(canvas){
 const c=document.createElement('canvas');c.width=17;c.height=16
 const ctx=c.getContext('2d');ctx.drawImage(canvas,0,0,17,16)
 const p=ctx.getImageData(0,0,17,16).data
 let bits='',sum=[0,0,0]
 const gray=i=>p[i]*.299+p[i+1]*.587+p[i+2]*.114
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  let i=(y*17+x)*4
  bits+=gray(i)>gray(i+4)?'1':'0'
  for(let j=0;j<3;j++)sum[j]+=p[i+j]/256
 }
 return {bits,sum}
}
function similar(a,b){
 if(!a||!b)return false
 let diff=0
 for(let i=0;i<256;i++)if(a.bits[i]!==b.bits[i])diff++
 return diff<=10&&a.sum.every((v,i)=>Math.abs(v-b.sum[i])<=12)
}
function webReference(fp){return rows.some(r=>r.webReference&&similar(fp,r.fp))}
async function webCheck(img){
 const res=await fetch('/api/web-match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:img.split(',')[1]}),signal:AbortSignal.timeout(25000)})
 if(!res.ok)throw Error('Web check unavailable. No submission was made.')
 const x=await res.json()
 if(x.full===true)throw Error('Matching photo found online. Use a different original photo.')
 if(x.full!==false||typeof x.partial!=='boolean')throw Error('Web result unavailable. Retry later.')
 return x.partial?'Partial match online · officer review needed':'No full web match found'
}
