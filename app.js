const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal')
const icons={
pin:'M20 10Q20 15 12 22 4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
plus:'M5 12h14M12 5v14',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
bell:'M3 18h18l-2-4v-4a7 7 0 0 0-14 0v4zM10 21q2 2 4 0M12 1v2',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
bot:'M5 7h14q2 0 2 3v7q0 3-3 3H6q-3 0-3-3v-7q0-3 2-3M12 7V3M10 3h4M1 12v4m22-4v4M8 12v2m8-2v2M10 17h4',
x:'M6 6l12 12M18 6L6 18',next:'M9 6l6 6-6 6',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
water:'M12 2Q9 6 6 10a7.5 7.5 0 1 0 12 0Q15 6 12 2M8 14q0 3 3 3.5',
road:'M7 3L2 21M17 3l5 18M12 3v3m0 4v3m0 4v4',
light:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4M12 17v-6m-2-2 2 2 2-2',
drain:'M3 3h10a6 6 0 0 1 6 6v3h-6V9H3zM6 2v8m5 2h10M2 16q2-2 5 0t5 0 5 0 5 0M2 21q2-2 5 0t5 0 5 0 5 0',
more:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"><path d="'+icons[k]+'"/></svg>'}
const colors=['#e0f7eb;color:#068758','#e1f1ff;color:#157bd0','#ffebdf;color:#da6127','#fff3cc;color:#b87900','#ede9ff;color:#7856ca','#e2f6f7;color:#09858e']
function symbol(i,mini=true){i=[0,1,2,3,4,1,4,0,0,4,5,5,5,1,5][i];return '<span class="symbol '+(mini?'mini':'')+'" style="background:'+colors[i]+'">'+icon(['trash','water','road','light','drain','more'][i])+'</span>'}
const cats=['Garbage collection','Water supply','Road damage','Streetlight failure','Drainage blockage','Water leakage','Sewage overflow','Mosquito problem','Illegal dumping','Public toilet','Fallen tree','Stray animals','Park maintenance','Rainwater stagnation','Other civic issue']
const dept=['Solid Waste Management','Water Supply','Road Maintenance','Electrical Maintenance','Drainage','Water Supply','Sewerage','Public Health','Sanitation','Sanitation','Parks & Maintenance','Animal Management','Parks & Maintenance','Stormwater Drainage','General Administration']
const match=[/garbage|trash|waste|rubbish|kup+p?a[iy]|குப்பை/i,/water|thanni|tanni|தண்ணீ|குடிநீர்|நீர்/i,/pothole|pot hole|road|salai|kuzhi|சாலை|குழி/i,/light|lamp|velicham|விளக்கு|லைட்|wire|மின்/i,/drain|sakkad|saakad|சாக்கடை|வடிகால்/i,/leak|pipe burst|கசிவு|உடைந்த குழாய்/i,/sewage|sewer|கழிவுநீர்/i,/mosquito|kosu|கொசு/i,/dump|கொட்ட/i,/toilet|கழிப்பறை/i,/\btrees?\b|maram|மரம்/i,/dog|stray|naai|நாய்/i,/park\b|பூங்கா/i,/flood|stagn|waterlog|மழைநீர்/i]
function classify(t){return [8,9,10,11,12,13,7,6,5,4,3,0,1,2].find(i=>match[i].test(t))??14}
const hours=[24,12,96,36,24,12,12,48,36,24,12,48,72,24,48]
function predict(c,t){
let p=/exposed|live wire|electroc|sparking|மின்கம்பி|immediate danger/i.test(t)?'Critical':/school|hospital|urgent|பள்ளி|மருத்துவ|[3-9] days/i.test(t)||[1,5,6,10,13].includes(c)?'High':c===12?'Low':'Medium'
let h=Math.round(hours[c]*(p==='High'?.75:1))
return {p,eta:p==='Critical'?'Immediate review needed':h+'–'+(h*2)+' hours'}}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
let rows=[],page=0,draft,lang=0,historyChat=[],step=0,chatText=''
const date=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
const when=t=>date(t)+' · '+new Date(t).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})
function show(title,html){modal.className="";modal.innerHTML='<div class="line"><h2>'+title+'</h2><button class="round" aria-label="Close" onclick="modal.close()">'+icon('x')+'</button></div>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
$('#lang').innerHTML=icon('globe')+' EN';$('.bell').innerHTML=icon('bell');$('#bot').innerHTML=icon('bot')+' Ask CityCare'
function badge(r){return '<span class="pill s'+r.s+'">'+statuses[r.s]+'</span>'}
function list(rr){return rr.length?'<div class="thead"><span>Complaint</span><span>Location</span><span>Reported on</span><span>Status</span><span></span></div>'+rr.map(r=>`<button class="record" onclick="detail('${r.id}')"><span class="flex">${symbol(r.c)}<span><strong>${esc(r.text.slice(0,52))}${r.text.length>52?'…':''}</strong><small>${r.id}</small></span></span><span>${esc(r.loc)}</span><span>${date(r.time)}</span>${badge(r)}${icon('next')}</button>`).join(''):'<p class="empty">No matching complaints.</p>'}
const reportBtn='<button class="btn primary" onclick="report()">'+icon('plus')+' Report an issue</button>'
function go(i){page=i;modal.close();render();scrollTo(0,0)}
function track(){show('Track complaint',`<form onsubmit="event.preventDefault();lookup()"><label>Complaint ID<input required id="lookup" placeholder="e.g. CCA-1048"></label><p id="error"></p><button class="btn primary full">Track complaint</button></form>`)}
function lookup(){let r=visible().find(r=>r.id===$('#lookup').value.trim().toUpperCase());if(r)detail(r.id);else $('#error').textContent='No matching ID in this browser. Try CCA-1048.'}
function categories(){show('Choose a category','<div class="choices">'+cats.map((c,i)=>'<button class="btn" onclick="report('+i+')">'+symbol(i)+c+'</button>').join('')+'</div>')}
function options(arr,v){return arr.map((s,i)=>'<option '+(i===v?'selected':'')+'>'+s+'</option>').join('')}
const L=(...a)=>a[lang]
function chat(i=lang){lang=i;$('#lang').innerHTML=icon('globe')+' '+['EN','தமிழ்','TA–EN'][i];step=0;historyChat=[L('Hello! Describe a civic issue or enter a complaint ID to track it.','வணக்கம்! உங்கள் புகாரை எழுதவும் அல்லது புகார் எண்ணை உள்ளிடவும்.','Vanakkam! Unga problem enna? Track panna complaint ID type pannunga.')];drawChat()}
function drawChat(){show('Ask CityCare',`<div class="tabs">${['English','தமிழ்','Tanglish'].map((n,i)=>'<button class="'+(lang===i?'primary':'')+'" onclick="chat('+i+')">'+n+'</button>').join('')}</div><br><small>Guided demo · Changing language restarts chat.</small><div id="messages" aria-live="polite">${historyChat.map((n,i)=>'<div class="bubble '+(i%2?'me':'')+'">'+esc(n)+'</div>').join('')}</div>${step===2?'<button class="btn primary full" onclick="report(classify(chatText),chatText,chatLocation)">'+L('Review report','புகாரைச் சரிபார்க்கவும்','Complaint check pannunga')+'</button>':`<form class="chatForm" onsubmit="event.preventDefault();say(this.q.value)"><input name="q" aria-label="Chat message" maxlength="${step?100:750}" placeholder="${L('Type a message…','இங்கே எழுதவும்…','Inga type pannunga…')}" required><button class="btn primary">${L('Send','அனுப்பு','Send')}</button></form>`}${historyChat.length===1?'<button class="btn full" onclick="say(this.textContent)">'+L('Streetlight is not working','தெருவிளக்கு வேலை செய்யவில்லை','Street light eriyala')+'</button>':''}`);$('#messages').scrollTop=99999;$('.chatForm input')?.focus()}
let chatLocation
function say(q){q=q.trim();if(!q)return;historyChat.push(q);let id=q.toUpperCase().match(/CCA-\d+/)?.[0],reply
if(id){if(visible().some(r=>r.id===id)){detail(id);return}reply=L('ID not found. Check the number.','புகார் எண் கிடைக்கவில்லை.','ID kidaikala. Check pannunga.')}
else if(step===1){chatLocation=q;step=2;reply=L('Please review the category and location before submitting.','புகார் வகையையும் இடத்தையும் சரிபார்க்கவும்.','Category um location um check pannunga.')+' '+cats[classify(chatText)]+' · '+q}
else if(/track|status|நிலை/i.test(q))reply=L('Enter the ID, for example CCA-1048.','புகார் எண்ணை உள்ளிடவும். உதாரணம் CCA-1048.','Complaint ID type pannunga. Example CCA-1048.')
else if(/^(hello|hi|help|வணக்கம்|vanakkam|report an issue)[!. ]*$/i.test(q))reply=L('What happened? For example, a drain is blocked.','என்ன பிரச்சனை? உதாரணம், வடிகால் அடைப்பு.','Enna problem? Example, drainage block aagiduchu.')
else{chatText=q;step=1;reply=L('Where in Erode? Enter a street or landmark.','ஈரோட்டில் எந்த இடம்? தெரு அல்லது அடையாளத்தை எழுதவும்.','Erodela entha area? Street illa landmark sollunga.')}
historyChat.push(reply);drawChat()}
const roles=['Citizen','Officer','Field worker'], accounts=['citizen','officer','worker'],pins=['1111','2222','3333']
const statuses=['Photo review','Assigned','In progress','Proof review','Closed','Rejected'],pages=['Home','My complaints','Issue map','Messages']
const priorityNames=['Critical','High','Medium','Low']
let active=-1,loginRole=0,recordID='',channel='',cacheVersion=0,db,busy=false,toastTimer
function toast(t){clearTimeout(toastTimer);$('#toast').hidden=false;$('#toast').textContent=t;toastTimer=setTimeout(()=>$('#toast').hidden=true,4200)}
function login(i=0){
loginRole=i;document.body.className='login'
app.innerHTML=`<div class="entry"><section class="scene"><div class="eyebrow">${icon('pin')} Erode City Municipal Corporation</div><h1>A better Erode<br><span>starts with you.</span></h1><p>Report a problem, talk to your municipal officer and see the repair through to completion.</p></section>
<section class="access"><h2>Sign in</h2><p>Choose your CityCare workspace.</p><div class="tabs">${roles.map((n,j)=>'<button class="'+(i===j?'selected':'')+'" onclick="login('+j+')">'+n+'</button>').join('')}</div>
<form id="accessForm" autocomplete="off"><label>${roles[i]} ID<input id="account" placeholder="Enter your demo ID" required autocomplete="off"></label><label>Demo PIN<input type="password" id="pin" maxlength="4" inputmode="numeric" placeholder="4-digit demo PIN" required autocomplete="off"></label><div id="bad" role="alert"></div><button class="btn primary full">Sign in as ${roles[i].toLowerCase()}</button></form>
<div class="notice"><div class="line" style="margin:0 0 5px"><b>Demo account</b><button onclick="fillLogin()">Fill details</button></div>ID &nbsp;<b>${accounts[i]}</b> &nbsp; · &nbsp; PIN &nbsp;<b>${pins[i]}</b></div>
<small>Use only the sample credentials. This demo shares data between tabs in the same browser.</small></section></div>`
$('#accessForm').onsubmit=e=>{e.preventDefault();if($('#account').value.trim().toLowerCase()!==accounts[i]||$('#pin').value!==pins[i]){$('#bad').textContent='Use the demo ID and PIN for this role.';return}active=i;try{sessionStorage.setItem('ccDemoRole',String(i))}catch{}go(0)}
}
function fillLogin(){$('#account').value=accounts[loginRole];$('#pin').value=pins[loginRole]}
function logout(){try{sessionStorage.removeItem('ccDemoRole')}catch{}modal.close();active=-1;draft=null;recordID='';channel='';login();scrollTo(0,0)}
function profile(){show('Demo account','<h3>'+roles[active]+' · '+accounts[active]+'</h3><p>Sign out to try another role in this browser.</p><button class="btn full" onclick="logout()">Sign out</button>')}
function visible(){return rows.filter(r=>active===1||active===0&&r.mine||active===2&&r.worker==='worker'&&r.s!==5)}
function seed(){
let old;try{old=JSON.parse(localStorage.getItem('citycare-1'))}catch{}
if(!Array.isArray(old)||!old.length)old=[['Streetlight not working','Perundurai Road',3,2],['Garbage not collected','Brough Road',0,1],['Water pipeline leakage','Surampatti',5,4]].map(([text,loc,c,s],i)=>{let time=Date.now()-(i*36+5)*3600000;return {id:'CCA-'+(1048-i),text,loc,c,s,time,...predict(c,text),mine:true,log:[['Sample case',time]]}})
return old.map(r=>({...r,worker:r.s?'worker':'',legacy:true,citizen:[],team:r.s?[[1,'Please inspect this location and report back.',r.time]]:[],s:r.s===3?2:r.s}))
}
function loading(){return new Promise((resolve,reject)=>{
let request=indexedDB.open('citycare-portal',1)
request.onupgradeneeded=()=>request.result.createObjectStore('data')
request.onerror=()=>reject(request.error)
request.onsuccess=()=>{db=request.result;let tx=db.transaction('data','readwrite'),store=tx.objectStore('data'),get=store.get('state')
get.onsuccess=()=>{let state=get.result;if(!state){state={rows:seed(),v:1};store.put(state,'state')}rows=state.rows;cacheVersion=state.v}
tx.oncomplete=resolve;tx.onabort=reject}
})}
function persist(next){
if(!db){rows=next;return Promise.resolve()}
return new Promise((resolve,reject)=>{let tx=db.transaction('data','readwrite'),st=tx.objectStore('data'),get=st.get('state')
get.onsuccess=()=>{if(get.result.v!==cacheVersion){tx.abort();return}st.put({rows:next,v:cacheVersion+1},'state')}
tx.oncomplete=()=>{rows=next;cacheVersion++;sync?.postMessage(cacheVersion);resolve()};tx.onabort=()=>reject(Error('Could not save. Refresh to check for newer updates or free browser storage.'))})
}
const sync=typeof BroadcastChannel==='function'?new BroadcastChannel('citycare-sync'):null
async function refresh(){
if(!db||busy)return
let g=db.transaction('data').objectStore('data').get('state')
g.onsuccess=()=>{if(busy||g.result.v<=cacheVersion)return;cacheVersion=g.result.v;rows=g.result.rows
if(active<0)return
if(!modal.open){render();toast('Complaint updates received.')}
else if($('#feed')&&recordID){let txt=$('#msgBody')?.value;openChat(recordID,channel);if($('#msgBody'))$('#msgBody').value=txt||''}
else if($('#caseView')&&getCase(recordID)?.s!==Number($('#caseView').dataset.state))detail(recordID)
else if($('#proofCase')&&getCase(recordID)?.s!==2){$('#proofError').textContent='This complaint changed. Reopen it before sending proof.';$('#proofSubmit').disabled=true}
}}
if(sync)sync.onmessage=refresh
window.addEventListener('focus',refresh)
function alertsBox(){show('Recent updates',visible().sort((a,b)=>b.log.at(-1)[1]-a.log.at(-1)[1]).map(r=>`<button class="btn full" onclick="detail('${r.id}')">${r.id} · ${esc(r.log.at(-1)[0])}</button>`).join('')||'No updates.');$('.bell').classList.remove('new')}
function render(){
if(active<0)return login()
document.body.className=''
$('#lang').hidden=$('#bot').hidden=active!==0
$('.avatar').textContent=['CT','OF','FW'][active]
$('.bell').classList.toggle('new',visible().some(r=>[...(active!==2?r.citizen:[]),...(active!==0?r.team:[])].some(m=>m[0]!==active&&!m[4])))
let tabs=active===0?pages:[roles[active]+' dashboard',active===1?'All cases':'My tasks','','Messages']
$('#nav').innerHTML=tabs.map((n,i)=>n?'<button class="'+(page===i?'on':'')+'" onclick="go('+i+')">'+n+'</button>':'').join('')
let rr=visible()
if(active===0){
if(!page){app.innerHTML=`<section class="hero"><div><div class="eyebrow">${icon('pin')} Citizen dashboard · Erode</div><h1>How can we help?</h1><p>Report civic issues, track your complaints, and help make Erode a better place to live.</p><div class="actions">${reportBtn}<button class="btn" onclick="track()">${icon('search')} Track complaint</button></div></div></section>
<div class="line"><h2>Report by category</h2><button class="link" onclick="categories()">View all categories</button></div>
<section class="grid">${['Garbage','Water supply','Roads','Streetlights','Drainage','Other issues'].map((n,i)=>'<button class="card" onclick="'+(i===5?'categories()':'report('+i+')')+'">'+symbol(i===5?14:i,false)+n+'</button>').join('')}</section>
<div class="line"><h2>Recent complaints</h2><button class="link" onclick="go(1)">View all complaints</button></div><section class="panel">${list(rows.filter(r=>r.mine).slice(0,3))}</section>`;return}
if(page===2){app.innerHTML='<div class="line"><h2>Erode issue map</h2>'+reportBtn+'</div><p>Illustrative area map of open reports in this demo. Pins are grouped by locality and are not GPS coordinates.</p><br><div class="map panel">'+[...new Set(rr.filter(r=>r.s<3).map(r=>r.loc))].map(l=>'<button class="btn" onclick="area('+rows.findIndex(r=>r.loc===l)+')">'+icon('pin')+esc(l)+' ('+rr.filter(r=>r.loc===l&&r.s<3).length+')</button>').join('')+'</div>';if(!$('.map').children.length)$('.map').textContent='No open reports';return}
}
if(page===3){let entries=rr.flatMap(r=>(active===0?['citizen']:active===2?['team']:r.worker?['citizen','team']:['citizen']).map(k=>({r,k,last:r[k].at(-1)}))).sort((a,b)=>(b.last?.[2]||0)-(a.last?.[2]||0))
app.innerHTML='<div class="line"><h2>Messages</h2></div><p>Each conversation belongs to one complaint.</p><br><div class="panel">'+(entries.map(({r,k,last})=>`<button class="record" onclick="openChat('${r.id}','${k}')"><span><strong>${r.id} · ${other(k)}</strong><small>${esc(r.text.slice(0,48))}</small><small>${esc(last?.[1]?.slice(0,60)||'Start a conversation')}</small></span><span>${esc(r.loc)}</span><span>${last?date(last[2]):''}</span><span class="pill s1">${r[k].some(m=>m[0]!==active&&!m[4])?'Unread':'Open chat'}</span>${icon('next')}</button>`).join('')||'<p class="empty">No conversations yet.</p>')+'</div>';return}
app.innerHTML='<div class="line"><h2>'+tabs[page]+'</h2>'+(active===0?reportBtn:'')+'</div>'+(!page?'<p>'+(active===1?'Review new photos, dispatch work and verify repair evidence.':'Open an assigned complaint to talk to the officer and submit repair photos.')+'</p><br><div class="stats">'+(active===1?[0,1,2,3,4]:[1,2,3,4]).map(s=>'<button class="panel pad" onclick="filterBy('+s+')"><span>'+statuses[s]+'<b>'+rr.filter(r=>r.s===s).length+'</b></span></button>').join('')+'</div><br>':'')+`<div class="filters"><input aria-label="Search complaints" id="query" placeholder="Search ID, issue or location" oninput="filterRows()"><select aria-label="Filter status" id="filter" onchange="filterRows()"><option>All statuses</option>${statuses.map(n=>'<option>'+n+'</option>').join('')}</select></div><section id="results" class="panel"></section>`;filterRows()
}
function filterBy(s){$('#filter').selectedIndex=s+1;filterRows()}
function filterRows(){$('#results').innerHTML=list(visible().filter(r=>[r.id,r.text,r.loc,cats[r.c],dept[r.c]].join(' ').toLowerCase().includes($('#query').value.toLowerCase())&&(!$('#filter').selectedIndex||r.s===$('#filter').selectedIndex-1)))}
function area(i){show('Open reports','<div class="choices">'+visible().filter(r=>r.loc===rows[i].loc&&r.s<3).map(r=>'<button class="btn" onclick="detail(\''+r.id+'\')">'+symbol(r.c)+esc(cats[r.c])+' · '+r.id+'</button>').join('')+'</div>')}
function photoFields(after=false){
return `<section class="screening"><div class="flex"><span class="round">${icon('search')}</span><div><h3>Photo verification</h3><small>AI screening on this device · Initial download about 98 MB</small></div></div>
<label>${after?'Repair':'Issue'} photo · JPEG, PNG, WebP or AVIF · up to 25 MB<input type="file" id="upload" accept="image/jpeg,image/png,image/webp,image/avif" required></label>
<div id="preview"></div><div id="analysis" aria-live="polite"></div>
<small id="webState">Web coverage · Embedded source markers and locally flagged photos only. No live web search.</small>
<label class="agree"><input id="source" type="checkbox" required>I took this photo myself and did not generate it with AI or download it from a website.</label>
<small>Results can be wrong. A passing photo still needs officer review. For this demo use non-sensitive images only.</small></section>`
}
function checkReuse(img){return rows.some(r=>(r.photo===img&&r.s!==5)||r.team.some(m=>m[3]===img))}
async function inspectPhoto(file,progress=()=>{}){
if(!file||file.size>25*1024*1024)throw Error('Choose a photo up to 25 MB. For larger photos export a smaller JPEG.')
let data=new Uint8Array(await file.arrayBuffer()),raw=new TextDecoder('latin1').decode(data)
if(!(/^(\xff\xd8\xff|\x89PNG\r\n\x1a\n|RIFF....WEBP|....ftypavif)/s.test(raw)))throw Error('Unsupported format. For HEIC or HEIF, export the photo as JPEG before uploading.')
let b
try{b=await createImageBitmap(file)}catch{throw Error('The image cannot be opened. Please select another file.')}
if(b.width*b.height>65000000){b.close();throw Error('Choose an image under 65 megapixels.')}

let cv=document.createElement('canvas'),scale=Math.min(1,1100/Math.max(b.width,b.height))
cv.width=Math.max(1,Math.round(b.width*scale));cv.height=Math.max(1,Math.round(b.height*scale))
cv.getContext('2d').drawImage(b,0,0,cv.width,cv.height);let img=cv.toDataURL('image/jpeg',.8),size=b.width+' × '+b.height;b.close()
if(checkReuse(img))throw Error('This exact photo is already in a report. Check My complaints or take another picture.')
// Free-form metadata and similarity can be wrong. Never treat a tag as a verdict.
const markers=[]
if(/trainedAlgorithmicMedia|stable diffusion|Midjourney|DALL[·-]E|ComfyUI|AI-generated/i.test(raw))markers.push('Possible generator metadata')
if(/https?:\/\/(www\.)?(images\.unsplash\.com|unsplash\.com|pexels\.com|shutterstock\.com|pixabay\.com|gettyimages\.com|i\.pinimg\.com)\//i.test(raw))markers.push('Web reference in metadata')
const fp=signature(cv)
if(webReference(fp))markers.push('Similar to a locally flagged image')
const verdict=await assessViews(cv,progress)
const info=[verdict.assessment,...markers,size].join(' · ')
return {img,fp,ai:verdict.ai,info}
}
function bindCheck(initial){
const upload=$('#upload'),source=$('#source'),result=$('#analysis'),preview=$('#preview'),button=$('#nextPhoto'),web=$('#webState')
let photo=initial,reason='',token=0,checking=false,progress='',webReady=false,webRunning=false
function paint(){
 button.disabled=checking||webRunning||!photo||!source.checked||(webReady&&!photo.web)
 result.className=reason?'notice warning':checking||photo?'notice':''
 result.textContent=checking?progress:reason?'Upload blocked · '+reason:photo?photo.info:''
 if(!photo&&!checking&&!reason)result.textContent='Choose a photo to run the AI check.'
 if(photo&&!source.checked)result.textContent+=' Confirm the photo source below to continue.'
 if(photo&&/unavailable|Inconclusive|Possible|reference|Similar|Small image|disagree/i.test(photo.info))result.className='notice warning'
}
function showImage(img){
 preview.innerHTML=''
 if(img){const pic=new Image();pic.className='preview';pic.alt='Photo being checked';pic.src=img;preview.append(pic)}
}
function onlineUI(){
 web.innerHTML='<b>Google Vision web search enabled</b><br>Checking sends a resized copy without EXIF to Google. Use only a sample image you have permission to share.'
 let scan=document.createElement('button');scan.type='button';scan.textContent='Allow and check online';scan.className='btn full';web.append(scan)
 scan.onclick=async()=>{
  if(!photo||checking||webRunning)return
  const n=token;webRunning=true;scan.disabled=true;reason='';paint();result.textContent='Checking for web matches…'
  try{const answer=await webCheck(photo.img);if(n===token){photo.web=answer;photo.info+=' · '+answer;scan.hidden=true}}
  catch(e){if(n===token){if(e.message.startsWith('Matching photo')){reason=e.message;photo=null}else{photo.web='Online search unavailable';photo.info+=' · Online search unavailable. Manual review required.'}}}
  finally{if(n===token){webRunning=false;scan.disabled=false;paint()}}
 }
}
if(initial){upload.required=false;source.checked=true;showImage(initial.img)}
source.onchange=paint
if(location.hostname==='127.0.0.1'||location.hostname==='localhost'){
 webReady=true
 fetch('/api/verification-status',{signal:AbortSignal.timeout(4000)}).then(r=>r.ok&&r.headers.get('content-type')?.includes('application/json')?r.json():{}).then(x=>{webReady=x.enabled===true;if(webReady)onlineUI();paint()}).catch(()=>{webReady=false;paint()})
}
upload.onchange=async()=>{
 const id=++token,file=upload.files[0];checking=true;webRunning=false;photo=null;reason='';progress='Reading image and checking source markers…';paint()
 showImage('');if(webReady)onlineUI()
 if(file?.type.startsWith('image/')&&file.size<=26214400){const url=URL.createObjectURL(file);showImage(url);preview.firstChild.onload=()=>URL.revokeObjectURL(url)}
 try{const answer=await inspectPhoto(file,n=>{if(id===token){progress=typeof n==='string'?n:n===9?'Running the AI model…':'Loading image classifier · '+n+' of 9 parts';paint()}})
 if(id===token){photo=answer;showImage(photo.img)}}catch(e){if(id===token)reason=e.message}
 if(id===token){checking=false;paint()}
}
paint();return ()=>!button.disabled&&source.checked&&photo
}
function report(c=-1,text='',loc='',initial=null){
if(active!==0)return
show('Report an issue',`<form id="form"><label>Describe the problem<textarea required id="desc" rows="2" maxlength="750" placeholder="English, தமிழ் or Tanglish">${esc(text)}</textarea></label>
<label>Category<select id="cat">${options(['Auto-detect',...cats],c+1)}</select></label><label>Location in Erode<input required id="loc" maxlength="100" placeholder="Street or landmark" value="${esc(loc)}"></label>${photoFields()}<div id="msg" class="bad"></div><button class="btn primary full" id="nextPhoto">Review complaint</button></form>`)
let read=bindCheck(initial)
$('#form').onsubmit=e=>{e.preventDefault();let image=read(),t=$('#desc').value.trim(),l=$('#loc').value.trim(),i=$('#cat').selectedIndex-1;if(!t||!l||!image){$('#msg').textContent='Complete all fields and choose an eligible photo.';return}if(i<0)i=classify(t);draft={text:t,loc:l,c:i,photo:image.img,info:image.info+(image.web?'':' · Live web search not performed.'),fp:image.fp,ai:image.ai,web:image.web,...predict(i,t)};review()}
}
function details(r){return `<div class="flex">${symbol(r.c)}<div><h3>${cats[r.c]}</h3><small>${dept[r.c]}</small></div></div><br><p>${esc(r.text)}</p><p>${icon('pin')} ${esc(r.loc)}</p><div class="notice ${r.p==='Critical'?'warning':''}"><b>${r.p} priority</b> · ${esc(r.eta)}<small>Rule-based estimate · Demo only</small>${r.p==='Critical'?'This demo cannot send help. Contact local emergency services directly for immediate danger.':''}</div>`}
function review(){
let d=draft,norm=t=>t.toLowerCase().replace(/[.,]/g,'').replace(/\s+/g,' ').trim(),r=visible().find(a=>a.c===d.c&&a.s<3&&(norm(a.loc)===norm(d.loc)||Math.min(a.loc.length,d.loc.length)>5&&(norm(a.loc).includes(norm(d.loc))||norm(d.loc).includes(norm(a.loc)))))
show('Review complaint',details(d)+'<img class="preview" alt="Issue photo" src="'+d.photo+'"><small>'+esc(d.info)+'</small>'+(r?`<div class="notice warning">Possible duplicate · ${r.id}<br>${esc(r.text)} · ${esc(r.loc)}<button class="btn full" onclick="detail('${r.id}')">View existing report</button></div>`:'')+'<p class="notice">An officer must review the photo before accepting this complaint. Review the source checks above. The model alone cannot establish authenticity.</p><div class="actions"><button class="btn" onclick="report(draft.c,draft.text,draft.loc,{img:draft.photo,info:draft.info,fp:draft.fp,ai:draft.ai,web:draft.web})">Edit</button><button class="btn primary" onclick="submitReport()">Submit for photo review</button></div>')}
function errorMsg(msg){let box=document.createElement('div');box.className='bad';box.textContent=msg;modal.append(box);box.scrollIntoView()}
async function submitReport(){
if(busy||active!==0||!draft)return
if(!draft.photo||!draft.info)return errorMsg('Please attach a readable photo.')
if(checkReuse(draft.photo))return errorMsg('This image has already been submitted.')
let time=Date.now(),id='CCA-'+(1+Math.max(1048,...rows.map(r=>Number(r.id.split('-')[1]))))
busy=true
try{await persist([{...draft,id,s:0,time,mine:true,worker:'',log:[['Awaiting officer photo review',time]],team:[],citizen:[]},...rows]);draft=null;go(1);show('Sent for photo review','<div class="notice"><h2>'+id+'</h2>Use this ID to track your complaint in this browser.</div><p>Sign out and use the officer demo account to review the photo.</p><button class="btn primary full" onclick="detail(\''+id+'\')">View complaint</button>')}catch(e){errorMsg(e.message)}finally{busy=false}
}
const getCase=id=>visible().find(r=>r.id===id)
const other=k=>active!==1?'Officer':k==='team'?'Field worker':'Citizen'
const allowed=(r,k)=>k==='team'?active!==0&&r.worker==='worker':active!==2
function message(r,k,t,img=''){r[k].push([active,t,Date.now(),img,false])}
async function update(id,edit,done){
let orig=getCase(id);if(!orig||busy)return;busy=true
try{let next=structuredClone(orig);edit(next);await persist(rows.map(r=>r.id===id?next:r));render();done?done():detail(id)}catch(e){errorMsg(e.message)}finally{busy=false}
}
function transition(r,s,t){r.s=s;r.log.push([t,Date.now()])}
function gallery(r){
let after=r.team.filter(m=>m[3]).at(-1)?.[3]
return '<div class="proof">'+(r.photo?'<button onclick="enlarge(0)">Issue photo<img alt="Reported issue" src="'+r.photo+'"></button>':'<small>Archived sample · No issue photo</small>')+(after&&(active!==0||r.s===4)?'<button onclick="enlarge(1)">Repair photo<img alt="Repair proof" src="'+after+'"></button>':'')+'</div><small>'+esc(r.info)+'</small>'}
function enlarge(i){let r=getCase(recordID),src=i?r.team.filter(m=>m[3]).at(-1)[3]:r.photo;show(r.id+' · '+(i?'Repair':'Issue'),'<img alt="Evidence" style="width:100%" src="'+src+'"><button class="btn full" onclick="detail(recordID)">Back to complaint</button>');modal.className='wide'}
function detail(id){
let r=getCase(id);if(!r)return
recordID=id;let task='',s=r.s
if(active===1&&s===0)task=`<section class="verify"><h3>Review the photo</h3><p class="muted">Check that the image supports the complaint. Metadata alone cannot establish its origin.</p>${r.photo?`<label><input type="checkbox" id="ok">I checked the photo and its source and accept it for this demo</label><label>Priority<select id="priority">${options(priorityNames,priorityNames.indexOf(r.p))}</select></label><label>Instructions to field worker<textarea id="instruction" maxlength="500">Please inspect ${esc(r.loc)}, fix the reported problem and send a repair photo.</textarea></label><button class="btn primary full" onclick="dispatchCase()">Accept & assign to field worker</button>`:'<p>Ask the citizen to submit a new report with a photo.</p>'}<button class="btn full danger" onclick="reasonForm(false)">Reject photo</button></section>`
if(active===2&&s===1)task='<button class="btn primary full" onclick="startWork()">Start work</button>'
if(active===2&&s===2)task='<button class="btn primary full" onclick="completion()">Task completed</button>'
if(active===1&&s===3)task=`<div class="verify"><h3>Verify the repair</h3><p>${esc(r.team.filter(m=>m[3]).at(-1)?.[1])}</p><label><input id="ok" type="checkbox">I reviewed the repair photo and verified the work</label><button class="btn primary full" onclick="notifyCitizen()">Verify & message citizen</button><button class="btn full" onclick="reasonForm(true)">Return to worker</button></div>`
if(active===0&&s===5)task='<div class="notice warning">'+esc(r.reason)+'</div><button class="btn full" onclick="retry()">Submit a new photo</button>'
if(active===0&&s===4)task='<div class="verify"><label>Rate the work<select id="rating">'+options(['5 stars','4 stars','3 stars','2 stars','1 star'],0)+'</select></label><button class="btn full" onclick="rate()">Submit feedback</button><button class="btn full" onclick="reopen()">Reopen complaint</button></div>'
show(id,`<div id="caseView" data-state="${r.s}">${badge(r)}<br><br>${details(r)}${gallery(r)}<div class="actions">${['citizen','team'].filter(k=>allowed(r,k)).map(k=>`<button class="btn" onclick="openChat(recordID,'${k}')">${other(k)} chat${r[k].some(m=>m[0]!==active&&!m[4])?' · New':''}</button>`).join('')}</div>${task}<details open><summary>Complaint history</summary><div class="steps">${r.log.map(([a,t])=>'<p>'+esc(a)+'<small>'+when(t)+'</small></p>').join('')}</div></details></div>`)
modal.className='wide'
}
function retry(){let r=getCase(recordID);report(r.c,r.text,r.loc)}
function rate(){let val=$('#rating').value;update(recordID,r=>{r.rating=val;r.log.push(['Feedback · '+val,Date.now()]);message(r,'citizen','My rating · '+val)})}
function reopen(){update(recordID,r=>{transition(r,2,'Reopened by citizen');message(r,'citizen','The issue is still unresolved. Please inspect again.');r.proofPending=false})}
function dispatchCase(){
let t=$('#instruction').value.trim(),p=$('#priority').value
if(!$('#ok').checked||!t)return errorMsg('Confirm the photo review and enter instructions.')
update(recordID,r=>{r.worker='worker';r.p=p;transition(r,1,'Photo accepted · Assigned to field worker');message(r,'team',t);message(r,'citizen','Your photo was accepted and a field worker has been assigned.')},()=>openChat(recordID,'team'))
}
function reasonForm(rework){
let k=rework?'team':'citizen'
show(recordID+' · '+(rework?'Return to worker':'Reject photo'),'<form id="reasonForm">'+(!rework&&getCase(recordID).fp?'<label class="agree"><input type="checkbox" id="webFlag"> I verified this photo was published online. Flag similar copies on this device.</label>':'')+'<label>Reason for the '+other(k).toLowerCase()+'<textarea required maxlength="500" id="why"></textarea></label><button class="btn primary full">Send reason</button></form>')
$('#reasonForm').onsubmit=e=>{e.preventDefault();let t=$('#why').value.trim();if(!t)return;update(recordID,r=>{transition(r,rework?2:5,rework?'Further work requested':'Photo rejected');r.reason=t;r.webReference=!!$('#webFlag')?.checked;r.proofPending=false;message(r,k,t)},()=>openChat(recordID,k))}
}
function startWork(){update(recordID,r=>{transition(r,2,'Work started');message(r,'team','I have started work on this task.')})}
function completion(){
const id=recordID
show(id+' · Officer chat',`<form id="proofCase"><div class="notice">Attach a new photo of the repair. Your message and photo will go to the officer under ${id}.</div>${photoFields(true)}<label>Completion message<textarea id="note" required maxlength="500">Task completed. Please verify the repair photo.</textarea></label><div id="proofError" class="bad"></div><div id="proofSubmit"><button class="btn primary full" id="nextPhoto">Send proof to officer</button></div></form>`)
let read=bindCheck()
$('#proofCase').onsubmit=e=>{e.preventDefault();let t=$('#note').value.trim(),proof=read();if(!t||!proof||$('#proofSubmit').disabled||checkReuse(proof.img))return errorMsg('Please check your message and attach a new repair photo.')
update(id,r=>{transition(r,3,'Repair proof sent to officer');r.proofPending=true;message(r,'team',id+' · '+t+' · '+proof.info,proof.img)},()=>openChat(id,'team'))}
}
function notifyCitizen(){if(!$('#ok').checked)return errorMsg('Confirm that you have reviewed the repair photo first.')
let id=recordID
show(id+' · Citizen chat',`<form id="finish"><p>Sending this message will close the complaint and share the verified repair photo with the reporting citizen.</p><label>Message to citizen<textarea id="note" required maxlength="500">Your reported problem has been fixed. I verified the repair photo. Thank you for helping improve Erode.</textarea></label><button class="btn primary full">Send message & close complaint</button></form>`)
$('#finish').onsubmit=e=>{e.preventDefault();let t=$('#note').value.trim();if(!t)return;update(id,r=>{if(r.s!==3||!r.proofPending)throw Error('Please review the updated case.');transition(r,4,'Repair verified · Citizen notified');message(r,'citizen',id+' · '+t,r.team.filter(m=>m[3]).at(-1)[3]);message(r,'team','Repair verified. The citizen has been notified.');r.proofPending=false},()=>openChat(id,'citizen'))}}
function openChat(id,k){
let r=getCase(id);if(!r||!allowed(r,k))return
recordID=id;channel=k
show(id+' · '+other(k)+' chat',`<button class="link" onclick="detail(recordID)">View complaint</button><p class="muted">${esc(cats[r.c])} · ${esc(r.loc)}</p><div id="feed" aria-live="polite">${r[k].map(([who,t,time,img])=>`<div class="bubble ${who===active?'me':''}"><small>${roles[who]} · ${when(time)}</small>${esc(t)}${img?'<img src="'+img+'" alt="Repair photo">':''}</div>`).join('')||'<p class="empty">Start a conversation about this complaint.</p>'}</div><form class="chatForm" id="sendForm"><input id="msgBody" aria-label="Message" placeholder="Write a message…" required maxlength="500"><button class="btn primary">Send</button></form>${active===2&&r.s===2?'<button class="btn full" onclick="completion()">Task completed</button>':''}`)
$('#feed').scrollTop=$('#feed').scrollHeight
$('#sendForm').onsubmit=e=>{e.preventDefault();let t=$('#msgBody').value.trim();if(t)update(id,a=>{message(a,k,t);a.log.push(['New message from '+roles[active],Date.now()])},()=>openChat(id,k))}
if(r[k].some(m=>m[0]!==active&&!m[4]))setTimeout(()=>{if(active>=0&&!busy&&modal.open&&$('#feed')&&recordID===id&&channel===k)update(id,a=>a[k].forEach(m=>{if(m[0]!==active)m[4]=true}),()=>{})},60)
}
async function init(){
try{await loading()}catch{db=null;rows=seed();$('footer').textContent='Temporary demo · Browser database unavailable. Changes last only until refresh.'}
try{let stored=sessionStorage.getItem('ccDemoRole');if(['0','1','2'].includes(stored))active=Number(stored)}catch{}
render()
}
init()
