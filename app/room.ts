export function start(){
const $=(id:string)=>document.getElementById(id) as any
const user=crypto.randomUUID()
if(!/^#[a-f0-9-]{36}$/.test(location.hash))history.replaceState(null,'','#'+crypto.randomUUID())
const key=location.hash.slice(1),v=$('film'),local=new MediaStream(),remote=new MediaStream()
let last=0,dead=false,toast:any,peer='',pc:RTCPeerConnection|undefined,leader=false,source='',pending:any,tracks:any={},ice:any[]=[],seen=new Map<string,number>(),pulse=0
function note(t:string){$('toast').hidden=false;$('toast').textContent=t;clearTimeout(toast);toast=setTimeout(()=>$('toast').hidden=true,4300)}
function chat(t:string,mine:boolean){
 $('hint').hidden=true
 const p=document.createElement('p'),b=document.createElement('b'),a=document.querySelector('article')!
 b.textContent=mine?'Вы  ':'Собеседник  ';p.appendChild(b);p.appendChild(document.createTextNode(t));a.appendChild(p);a.scrollTop=a.scrollHeight
}
const queue:any[]=[]
function send(m:any){if(peer)queue.push({...m,to:peer})}
function state(){return {source,pos:v.currentTime,playing:!v.paused}}
function sync(){if(source)send({sync:state()})}
function open(url:string,id:string,name:string){
 if(v.src.startsWith('blob:'))URL.revokeObjectURL(v.src)
 source=id;v.src=url;$('title').textContent=name;$('empty').hidden=true;$('controls').hidden=false
}
async function play(){try{await v.play()}catch{note('Нажмите ▶ для запуска воспроизведения')}}
function apply(s:any,age:number){
 if(s.source==="demo"&&source!=="demo")open("/test.webm","demo","Проверка синхронизации")
 if(!s.source)return
 if(source!==s.source){
 if(/^https:\/\//.test(s.source))open(s.source,s.source,'Общее видео')
 else {pending=s;$('title').textContent='Выберите тот же файл · '+s.source.slice(6);return}
 }
 const pos=s.pos+(s.playing?age/1000:0)
 if(Number.isFinite(pos)&&Math.abs(v.currentTime-pos)>.65)v.currentTime=pos
 if(!s.playing)v.pause();else if(v.paused)void play()
}
function reset(){
 if(peer){local.getTracks().forEach(t=>{local.removeTrack(t);t.stop()});for(const id of ["camera","mic"]){$(id).classList.remove("on");$(id).lastChild.textContent=id==="camera"?"Камера":"Микрофон"}}
 $('other').parentElement.querySelector('button')?.remove();pc?.close();pc=undefined;tracks={};ice=[];remote.getTracks().forEach(t=>remote.removeTrack(t));$('other').srcObject=null;peer='';queue.length=0
}
async function connect(config:RTCConfiguration={iceServers:[{urls:'stun:stun.l.google.com:19302'}]}){
 const c=pc=new RTCPeerConnection(config)
 if(leader)for(const kind of ['video','audio'] as const){
 const tr=c.addTransceiver(kind,{direction:'sendrecv'})
 tracks[kind]=tr.sender
 await tr.sender.replaceTrack(local.getTracks().find(t=>t.kind===kind)||null)
 }
 const video=$('other')
 const resume=document.createElement('button')
 resume.textContent='Включить видео и звук'
 resume.style.cssText='position:absolute;z-index:2;max-width:95%'
 async function playRemote(){
 if(pc!==c)return
 try{await video.play();resume.remove()}
 catch{if(pc===c&&video.paused)video.parentElement.appendChild(resume)}
 }
 resume.onclick=playRemote
 c.ontrack=e=>{
 if(pc!==c)return
 remote.addTrack(e.track)
 if(video.srcObject!==remote)video.srcObject=remote
 e.track.onunmute=playRemote
 void playRemote()
 }
 c.onicecandidate=e=>{if(e.candidate&&pc===c)send({ice:e.candidate.toJSON()})}
 c.onconnectionstatechange=()=>{if(c.connectionState==='failed')note('Камеры не соединились. Попробуйте другую сеть.')}
 if(leader){await c.setLocalDescription(await c.createOffer());send({desc:c.localDescription?.toJSON()})}
}
async function receive(m:any,age:number){
 if(m.text)chat(String(m.text),false)
 if(m.sync)apply(m.sync,age)
 if(m.beat&&m.state&& !leader)apply(m.state,age)
 if(m.desc&&pc){
 await pc.setRemoteDescription(m.desc)
 if(m.desc.type==='offer'){for(const tr of pc.getTransceivers()){const kind=tr.receiver.track.kind;tr.direction='sendrecv';tracks[kind]=tr.sender;await tr.sender.replaceTrack(local.getTracks().find(t=>t.kind===kind)||null)};await pc.setLocalDescription(await pc.createAnswer());send({desc:pc.localDescription?.toJSON()})}
 for(const i of ice)await pc.addIceCandidate(i);ice=[]
 }
 if(m.ice){if(pc?.remoteDescription)await pc.addIceCandidate(m.ice);else ice.push(m.ice)}
}
async function poll(){
 if(dead)return
 const batch=queue.splice(0,20)
 if(Date.now()-pulse>3000){batch.push({beat:true,state:leader?state():null});pulse=Date.now()}
 try{
 const r=await fetch('/signal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,user,last,msg:batch.length?batch:null}),signal:AbortSignal.timeout(6000)})
 if(!r.ok)throw Error()
 const {rows,now}:any=await r.json()
 for(const row of rows){row.msg=JSON.parse(row.body);if(row.msg.some((m:any)=>m.beat))seen.set(row.sender,row.stamp);last=row.id}
 for(const [id,t] of seen)if(now-t>10500)seen.delete(id)
 const ids=[...seen.keys()].slice(0,2)
 const next=ids.includes(user)?ids.find(x=>x!==user)||'':''
 if(peer!==next){reset();peer=next;leader=ids[0]===user;if(peer)await connect()}
 $('count').textContent=peer?'2':'1';$('status').textContent=peer?'Вдвоём':ids.length===2?'Комната занята':'Ждём гостя'
 $('other').nextElementSibling.textContent=peer?'Собеседник':'Ожидаем гостя'
 for(const row of rows)if(row.sender===peer)for(const m of row.msg)if(m.to===user||m.beat)try{await receive(m,now-row.stamp)}catch{note('Ошибка соединения камер')}
 }catch{queue.unshift(...batch);$('status').textContent='Восстанавливаем связь…'}
 setTimeout(poll,queue.length?50:peer?450:1200)
}
$('me').srcObject=local
const quality=document.querySelector('select')!
async function toggle(kind:string,renew=false){
 const old=local.getTracks().find(t=>t.kind===kind),video=kind==='video',btn=$(video?'camera':'mic')
 btn.disabled=true
 try{
 const h=Number(quality.value)
 const t=old&&!renew?null:(await navigator.mediaDevices.getUserMedia(video?{video:{width:{ideal:Math.round(h*16/9)},height:{ideal:h,max:h},frameRate:{ideal:30,max:30}}}:{audio:{echoCancellation:true,noiseSuppression:true}})).getTracks()[0]
 if(old){local.removeTrack(old);old.stop()}
 if(t)local.addTrack(t)
 btn.classList.toggle('on',!!t);btn.lastChild.textContent=(video?'Камера':'Микрофон')+(t?' вкл.':'')
 await tracks[kind]?.replaceTrack(t)
 }catch{note('Проверьте устройство и разрешения браузера')}finally{btn.disabled=false}
}
quality.onchange=()=>{if(local.getVideoTracks().length)void toggle('video',true)}
$('camera').onclick=()=>toggle('video');$('mic').onclick=()=>toggle('audio')
for(const id of ['me','other']){
 const el=$(id);el.onresize=()=>el.nextElementSibling.nextElementSibling.textContent=el.videoHeight?el.videoHeight+'p':''
 el.ondblclick=()=>el.requestFullscreen()
}
$('exit').onclick=()=>{local.getTracks().forEach(t=>t.stop());location.replace(location.pathname+'#'+crypto.randomUUID());location.reload()}
$('invite').onclick=()=>{$('address').value=location.href;$('share').showModal()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('address').value);$('share').close();note('Ссылка скопирована')}catch{$('address').select()}}
document.querySelectorAll<HTMLElement>('.close').forEach(b=>b.onclick=()=>b.closest('dialog')!.close())
$('options').onclick=()=>$('settings').showModal()
$('add').onclick=$('change').onclick=()=>$('source').showModal()
$('load').onclick=()=>{
 const url=$('url').value.trim()
 if(!/^https:\/\/.+/.test(url))return $('url').focus()
 $('source').close();open(url,url,'Общее видео');sync()
}
$('pick').onclick=()=>$('file').click()
$('file').onchange=()=>{
 const f=$('file').files[0];if(!f)return
 $('source').close();open(URL.createObjectURL(f),'local:'+f.size,f.name)
 if(pending?.source===source)apply(pending,0);else sync()
 pending=null
}
v.onerror=()=>{note('Видео недоступно. Проверьте ссылку и формат.');source='';$('empty').hidden=false;$('controls').hidden=true}
v.onplay=()=>$('play').textContent='Ⅱ';v.onpause=()=>$('play').textContent='▶'
$('play').onclick=v.onclick=async()=>{if(v.paused)await play();else v.pause();sync()}
$('seek').onchange=()=>{if(isFinite(v.duration)){v.currentTime=v.duration*$('seek').value/1000;sync()}}
$('volume').oninput=()=>v.volume=$('volume').value
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('screen').requestFullscreen?.()??v.webkitEnterFullscreen?.()
v.ontimeupdate=()=>{
 if(!$('seek').matches(':active'))$('seek').value=v.currentTime/v.duration*1000||0
 $('time').textContent=[v.currentTime,v.duration||0].map(x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0')).join(' / ')
 $('res').textContent=v.videoHeight?v.videoHeight+'p':''
}
function post(text:string){if(!peer)return note('Дождитесь второго зрителя');if(text){chat(text,true);send({text})}}
document.querySelector('form')!.onsubmit=e=>{e.preventDefault();const input=document.querySelector('form input') as HTMLInputElement;post(input.value.trim());if(peer)input.value=''}
document.querySelectorAll<HTMLButtonElement>('#emoji button').forEach(b=>b.onclick=()=>post(b.innerText))
$("demo").onclick=()=>{$("source").close();open("/test.webm","demo","Проверка синхронизации");sync()}
void poll()
return ()=>{dead=true;reset();local.getTracks().forEach(t=>t.stop())}
}
