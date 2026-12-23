// Dedicated worker keeps inference off the main thread.
importScripts('./ort.wasm.min.js')
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('./',self.location.href).href
let session
async function loadModel(){
 const bytes=new Uint8Array(87333629)
 let count=0
 const parts=Array.from({length:9},(_,i)=>i)
 async function fetchPart(){
  while(parts.length){
   const i=parts.shift()
   const res=await fetch('./weights-0'+i)
   if(!res.ok)throw Error('Model download failed')
   const part=new Uint8Array(await res.arrayBuffer())
   if(part.length!==Math.min(10000000,bytes.length-i*10000000))throw Error('Incomplete model file')
   bytes.set(part,i*10000000)
   postMessage({progress:++count})
  }
 }
 await Promise.all([fetchPart(),fetchPart(),fetchPart()])
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
 if(hash!=='11a8189f453b9bd7f3bbb6527f8aa5a116e6b6559ca933951ed434abf6ac8d95')throw Error('Model integrity check failed')
 return ort.InferenceSession.create(bytes,{executionProviders:['wasm']})
}
self.onmessage=async({data:{id,pixels}})=>{
 try{
  session??=loadModel()
  const net=await session
  const output=await net.run({pixel_values:new ort.Tensor('float32',pixels,[1,3,224,224])})
  const logits=output.logits.data
  if(logits.length!==2||!logits.every(Number.isFinite))throw Error('Invalid model response')
  // config.json maps class 0 to REAL and class 1 to FAKE.
  const ai=1/(1+Math.exp(logits[0]-logits[1]))
  postMessage({id,ai})
 }catch(e){session=null;postMessage({id,error:String(e.message)})}
}
