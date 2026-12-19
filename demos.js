import {storage as localStorage} from './stability.js'
import {human} from './clip.js'
import {nodes,types,statuses,simulate,scenarios} from './engine.js'
import {provides,labels,faults} from './services.js'
import {plan,frame,modes,durations,pct,purpose,provided,affected,read} from './demoPlan.js'
import {solarDay} from './solar'
import {resolve} from './replay.js'
const btn=(key,title,cls='')=>'<button class="'+cls+'" data-fx="'+key+'">'+title+'</button>'
const opts=(items,selected)=>Object.entries(items).map(([k,v])=>'<option value="'+k+'" '+(String(selected)===k?'selected':'')+'>'+v+'</option>').join('')
const names=a=>a.map(n=>n.name).join(', ')||'None'
const live=(n,t)=>Object.keys(n.limits).filter(k=>n.limits[k]>t)
const missing=n=>Object.keys(labels).filter(k=>read(n,k)<.999)
const reserve=n=>'Battery / generator '+Math.ceil(n.charge)+' min · Water '+Math.round(n.storage)+' L ('+Math.floor(n.storage/n.demand)+' min) · Radio '+Math.ceil(n.signal)+' min'
function chain(n,k,data,t){
 let a=[n],seen=new Set([n.id])
 while(n.sources[k]!=null&&!seen.has(n.sources[k])&&!(n.limits[k]>t)){
 n=data[n.sources[k]];seen.add(n.id);a.unshift(n)
 if(n.output===0&&!live(n,t).length&&!n.grid)k='power'
 }
 return names(a).replaceAll(', ',' → ')
}
function summary(n,t,data){
 let keys=missing(n),local=live(n,t)
 return [local.map(k=>faults[k]).join(', '),keys.map(k=>labels[k]+' '+pct(read(n,k))+' · '+chain(n,k,data,t)).join('. '),n.generator?'Emergency power · '+Math.ceil(n.charge)+' min left':n.lit?'Power available':'No effective power',n.pressure<1?'Stored water '+Math.round(n.storage)+' L':'',n.delay?n.detour+' km detour · '+n.delay+' min delay':'',n.back>t?'Restart in '+(n.back-t)+' min':''].filter(Boolean).join('. ')
}
export function toolsHTML(n,t){
 return '<div class="fx">'+btn('inspect','Inspect facility')+btn('play','Play facility demo','primary')+btn('normal','Normal operation')+btn('deps','Dependencies')+btn('impact','Community impact')+btn('repair','Simulate recovery')+btn('replay','View replay')+
 '<h3>Live services · '+pct(n.output)+' capacity</h3><div class="svc">'+Object.entries(labels).map(([k,v])=>btn('why-'+k,(read(n,k)<1?'◌ ':'✓ ')+v+' '+pct(n.services[k]),k)).join('')+'</div><p>'+reserve(n)+'<br>Pressure '+pct(n.pressure)+' · Grid '+pct(n.grid)+' · Signal '+pct(n.coverage)+'<br>Structure '+pct(n.integrity)+' · Access delay '+n.delay+' min'+(n.until>t?'<br>Work progress '+pct(n.progress):'')+'</p>'+
 btn('why-auto','Why did this happen?')+'<select id="fault" aria-label="Service to disrupt">'+opts(faults,provides(n))+'</select>'+btn('break','Start disruption','danger')+
 live(n,t).map(k=>btn('fix-'+k,'Restore '+faults[k]+' · '+(n.limits[k]-t)+' min')).join('')+'</div>'
}
export function install(ui,api){
 ui.serviceSummary=summary
 document.body.insertAdjacentHTML('beforeend','<dialog id="demoHub"></dialog><dialog id="causeBox"></dialog>')
 const hub=document.querySelector('#demoHub'),box=document.querySelector('#causeBox'),q=s=>hub.querySelector(s)
 let id=15,key='equipment',save,canvas,prog,seconds,elapsed,last,playing,index,timer,voice=false,recent=[],minute,model
 try{let ids=JSON.parse(localStorage.getItem('iqRecent')||'[]');if(Array.isArray(ids))recent=ids.filter(i=>Number.isInteger(i)&&nodes[i]).slice(0,20)}catch{}
 function why(k){
 const data=ui.sim.data,n=data[ui.sel],t=ui.time
 if(k==='auto')k=live(n,t)[0]||missing(n)[0]||provides(n)
 const e=n.edges.find(a=>a.service===k),alt=({power:n.transfer,radio:n.signalRoute,water:n.waterRoute,waste:data[19].redirect?7:null})[k]
 const future=simulate(ui.actions,t+240,false,{seed:ui.sim})
 const eta=future.log.filter(a=>a.id===n.id&&a.t>t&&!a.action&&!a.state).at(-1)?.t
 const impacts=affected(data,n.id,k)
 box.innerHTML=btn('dismiss','Close')+'<h2>'+n.name+' · '+faults[k]+'</h2><p>'+chain(n,k,data,t)+'</p><h3>Supply '+pct(read(n,k))+' · Effective '+pct(n.services[k]??n.output)+'</h3><p>'+summary(n,t,data)+'</p><p>'+reserve(n)+'</p><p>Alternative · '+(alt!=null?nodes[alt].name+' active':e?.alternative!=null?nodes[e.alternative].name+' standby / conditional':'No secondary route')+'</p><p>Available · '+Object.keys(labels).filter(v=>n.services[v]===1).map(v=>labels[v]).join(', ')+'</p><p>Downstream disruptions · '+names(impacts)+'</p><p>Recovery · '+(n.state?'Repair '+(nodes[n.sources[k]]?.name||n.name)+' or restore the local service. '+(eta?'Projected normal operation at T+'+eta+' min.':'Outside forecast horizon.'):'No current restriction.')+'</p><p>'+(n.generator?'Essential loads will stop when reserves run out.':n.pressure<1?'Stored water will run down without incoming flow.':n.delay?'Allow additional time for responders.':'')+'</p>'
 box.showModal()
 }
 document.addEventListener('click',e=>{
 const b=e.target.closest('[data-fx]');if(!b||hub.contains(b)||(!b.closest('aside')&&!box.contains(b)))return
 const [a,k]=b.dataset.fx.split('-'),i=ui.sel
 if(a==='dismiss')return box.close()
 if(a==='why')return why(k)
 if(a==='replay')return ui.openReplay(i,ui.time)
 if(a==='inspect')return api.camera('focus',nodes[i])
 const service=k||document.querySelector('#fault')?.value
 if(a==='break'||a==='fix')return api.event({kind:a==='break'?'fail':'restore',service,ids:[i],center:i,duration:120})
 open(i,service)
 if(a!=='play')start(i,({normal:0,deps:2,impact:2,repair:3})[a],service,60)
 })
 function open(i=resolve(ui)??15,service=provides(nodes[i])){
 if(hub.open)return
 id=i;key=service;canvas=document.querySelector('#map canvas')
 save={playing:api.read(),view:ui.captureView?.(),fields:Object.fromEntries('hour date weather minute replay incident replayActions preview compare highlight xray sel inspect summary before onFacility layers flood demoRoot demoKey'.split(' ').map(k=>[k,ui[k]]))}
 api.pause();Object.assign(ui,{replay:ui.sim,preview:null,compare:false,xray:0,layers:{},summary:false,before:false,onFacility:i=>prog?api.camera('focus',nodes[i]):choose(i)})
 hub.innerHTML='<div class="hubTop"><b>CASCADE<span>IQ</span>　 /　 V10.1</b>'+btn('exit','Exit ×')+'</div><div class="catalog"><div class="library"><h2>Infrastructure Demo Center</h2><div class="feature"><small>03:00　 /　 CITY TOUR</small><h2>Explore Nayapur — Living City</h2><select id="hazard" aria-label="City disaster">'+opts(scenarios)+'</select>'+btn('city','Start city demo','primary')+'</div><input id="queryDemo" placeholder="Search facilities or categories"><select id="op">'+opts({all:'Any status',...statuses},'all')+'</select><select id="demoCategory">'+opts({all:'All services',...types,waste:'Waste management'})+'</select><select id="ordering">'+opts(['Alphabetical','Recently viewed'])+'</select><div class="choices"></div></div><div class="studio"><div class="world"></div><div class="sheet"></div></div></div><div class="screen" hidden></div>'
 if(canvas)q('.world').append(canvas)
 hub.showModal();list();choose(i,service)
 }
 ui.openDemos=()=>open()
 function list(){
 const term=q('#queryDemo').value.toLowerCase(),cat=q('#demoCategory').value,op=q('#op').value
 let rows=ui.sim.data.filter(n=>(op==='all'||n.state==op)&&(cat==='all'||n.type===cat||cat==='waste'&&n.id===19)&&(n.name+' '+types[n.type]+' '+provided(n)).toLowerCase().includes(term)).sort((a,b)=>a.name.localeCompare(b.name))
 if(+q('#ordering').value)rows=recent.map(i=>rows.find(n=>n.id===i)).filter(Boolean)
 q('.choices').innerHTML=rows.map(n=>btn('node-'+n.id,n.name+'<small>'+types[n.type]+' · '+statuses[n.state]+'</small>',id===n.id?'active':'')).join('')||'<p>No matching facilities</p>'
 }
 function choose(i,k){
 id=i;key=k||(i===19?'waste':provides(nodes[i]))
 const n=ui.sim.data[i];ui.inspect=i;ui.sel=i;api.camera('focus',n)
 q('.sheet').innerHTML='<small>'+types[n.type]+'　 /　 GRID '+n.x+', '+n.z+'　 /　 '+statuses[n.state]+'</small><h2>'+n.name+'</h2><p>'+provided(n)+' · '+purpose[n.type]+'</p><p>Suppliers · '+names([...new Set(Object.values(n.sources))].filter(j=>j!==i).map(j=>nodes[j]))+'</p><p>'+reserve(n)+'</p><select id="lesson" aria-label="Mode">'+opts(modes,4)+'</select><select id="service" aria-label="Failure">'+opts(faults,key)+'</select><select id="length" aria-label="Duration">'+opts(Object.fromEntries(durations.map(d=>[d,d?d+' seconds':'Manual exploration'])),60)+'</select>'+btn('begin','Start demo','primary')
 list()
 }
 function start(i,m,k,d,h=0){
 id=i;key=k;seconds=d;elapsed=0;index=-1;minute=-1;playing=!!d;last=performance.now()
 prog=plan(i,m,k,h)
 if(i>=0){recent=[i,...recent.filter(j=>j!==i)].slice(0,20);try{localStorage.setItem('iqRecent',JSON.stringify(recent))}catch{}}
 ui.replayActions=prog.actions;ui.flood=prog.actions.find(a=>a.k===1)
 q('.catalog').hidden=true
 const s=q('.screen');s.hidden=false
 s.innerHTML='<div class="world"></div><div class="trackDemo"><div></div></div><div class="lesson"></div><div class="controlDemo">'+btn('prev','Previous')+btn('toggle','Pause','primary')+btn('next','Next / skip')+btn('restart','Replay')+btn('full','Fullscreen')+btn('voice','Narration off')+btn('library','Demo Center')+'</div>'
 if(canvas)s.firstChild.append(canvas)
 tick();clearInterval(timer);timer=setInterval(tick,150)
 }
 function speak(){
 if(!voice||!window.speechSynthesis)return
 speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(q('.lesson h2').textContent+'. '+q('.lesson p').textContent))
 }
 function tick(){
 const now=performance.now()
 if(playing)elapsed=Math.min(seconds,elapsed+(now-last)/1000)
 last=now
 if(seconds&&elapsed>=seconds)playing=false
 const f=elapsed/(seconds||1),{step,i,t}=frame(prog,f),[at,,title,target,text]=step,{city,root,actions}=prog
 q('[data-fx=toggle]').textContent=seconds?playing?'Pause':f>=1?'Restart':'Resume':'Next step'
 q('.trackDemo div').style.width=pct(f)
 ui.replayPlaying=playing;ui.quakeSeed=elapsed+.35;if(!playing)ui.quakeSnap=true
 if(t===minute&&i===index){if(seconds)q('.lesson small').textContent=q('.lesson small').textContent.replace(/^\d+ /,Math.floor(elapsed)+' ');return}
 minute=t
 model=ui.replay=simulate(actions,t,false,model&&model.history.length<=t&&index>=0?{seed:model}:{})
 const data=model.data,n=data[target??root.id],r=data[root.id],plant=data[19],isWaste=key==='waste'||city&&at===54
 ui.minute=t;ui.incident=actions.find(a=>a.kind==='fail'&&a.t<=t&&a.ids.some(j=>data[j].until>t))
 ui.xray=city?Number(at===80):Number(['Distribution','Carrier coverage','Electrical demand','Power connection','Route access'].includes(title)||title.includes('connections')||title.includes('Dependency'))
 ui.demoRoot=city?target??root.id:root.id;ui.demoKey=city?(at===54?'waste':provides(n)):key
 if(city)ui.hour=solarDay(ui.date).rise-.15+f*11
 const compare=title==='Before and after'
 ui.preview=compare?{left:prog.impact,right:model}:null
 const hit=affected(data,root.id,key),house=data.filter(a=>a.type==='home'),sum=k=>house.reduce((s,a)=>s+a[k],0).toFixed(1)
 const count=house.filter(a=>a.services.waste<1).length
 const metrics=isWaste?'Generated '+sum('generated')+' kg · Collected '+sum('collected')+' kg · Queue '+sum('wasteKg')+' kg · Sorting '+plant.processing.toFixed(1)+' kg/min · Free storage '+Math.max(0,5000-plant.stock).toFixed(1)+' kg · '+count+' neighborhoods delayed up to '+Math.max(...house.map(a=>a.collectionDelay))+' min · '+(plant.redirect?'Diverting to Emergency Dispatch':'Primary route')+' · Repair '+Math.max(0,(plant.limits.waste||0)-t)+' min':reserve(n)+' · Pressure '+pct(n.pressure)+' · Signal '+pct(n.coverage)+' · Grid '+pct(n.grid)
 q('.lesson').innerHTML='<small>'+(seconds?Math.floor(elapsed)+' / '+seconds+' s':'MANUAL')+'　 /　 T+'+t+' min　 /　 '+(city?'NAYAPUR':root.name)+'　 /　 '+(i+1)+' of '+prog.steps.length+'</small><h2>'+title+' · '+(target==null?'Nayapur':n.name)+'</h2><p>'+(ui.community?human(model):text||purpose[n.type])+' '+(compare?'Left at T+39 · '+prog.impact.pop.toLocaleString()+' without operations. Right now · '+model.pop.toLocaleString()+'.':summary(n,t,data))+'</p><div>'+metrics+'</div><div>'+r.name+' · '+pct(isWaste?plant.processing/80:r.output)+' capacity · '+hit.length+' downstream disruptions · '+(hit.reduce((s,n)=>s+n.pop,0)+(r.state?r.pop:0)).toLocaleString()+' people served by affected sites · '+(actions.some(a=>a.kind==='crew'&&a.t<=t)?actions.filter(a=>a.kind==='crew').map(a=>nodes[a.ids[0]].name+' crew '+pct(Math.max(0,Math.min(1,(t-a.t)/a.length)))).join(' · '):'Electricity '+pct(n.services.power)+' · Water '+pct(n.services.water)+' · Telecom '+pct(n.services.radio))+'</div>'
 if(index!==i){
 index=i;ui.sel=ui.inspect=target??root.id
 if(target==null)api.camera('view',3)
 else if(ui.xray&&target!==root.id)api.camera('path',[root,n])
 else api.camera('focus',n)
 speak()
 }
 }
 function jump(j){
 elapsed=(seconds||1)*(prog.steps[Math.max(0,j)]?.[0]??prog.span)/prog.span
 last=performance.now();tick()
 }
 function exit(){
 clearInterval(timer);if(voice)window.speechSynthesis?.cancel()
 voice=false;prog=model=null
 if(canvas)document.querySelector('#map').prepend(canvas)
 Object.assign(ui,save.fields,{replayPlaying:false});if(save.view)ui.restoreView(save.view);api.resume(save.playing)
 if(document.fullscreenElement===document.documentElement&&save.full)document.exitFullscreen()
 hub.close();hub.innerHTML=''
 }
 hub.oncancel=e=>{e.preventDefault();exit()}
 hub.oninput=e=>{e.stopPropagation();if(['queryDemo','ordering','demoCategory','op'].includes(e.target.id)){
 list()
 const first=q('.choices button')
 if(first&&!q('.choices .active'))choose(+first.dataset.fx.split('-')[1])
 }}
 hub.onclick=e=>{
 e.stopPropagation()
 const b=e.target.closest('[data-fx]');if(!b)return
 const [a,v]=b.dataset.fx.split('-')
 if(a==='node')choose(+v)
 if(a==='city')start(-1,4,'equipment',180,+q('#hazard').value)
 if(a==='begin')start(id,+q('#lesson').value,q('#service').value,+q('#length').value)
 if(a==='next'||a==='toggle'&&!seconds)jump(index+1)
 if(a==='prev')jump(index-1)
 if(a==='toggle'&&seconds){playing=!playing;if(elapsed>=seconds)jump(0);last=performance.now();if(voice)playing?window.speechSynthesis?.resume():window.speechSynthesis?.pause();tick()}
 if(a==='restart'){playing=!!seconds;jump(0)}
 if(a==='voice'){voice=!voice;b.textContent=window.speechSynthesis?'Narration '+(voice?'on':'off'):'Narration unavailable';if(voice)speak();else window.speechSynthesis?.cancel()}
 if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else{save.full=true;document.documentElement.requestFullscreen?.().catch(()=>{})}}
 if(a==='exit'||a==='library'){exit();if(a==='library')open(id<0?(resolve(ui)??15):id)}
 }
}
