;(()=>{
const {replayKit,scenarios,isPlaying,durationSelect,storyboard,camera,views,T,ui,simulate,disaster,nodes,get,pause,move}=window.closeupAPI
const {planReplay,resolve,origin,latest,title,modes,category,examples,hypothetical,snapshot}=replayKit
const film=document.createElement('dialog')
film.id='film'
film.innerHTML=`<div class="bar"><div class="flow"><div class="brandfilm">Cascade<span>IQ</span></div><small>Incident view &nbsp; / &nbsp; Fictional simulation</small></div><div class="flow controls-film">${durationSelect(ui.duration)}<button class="presenter">Present</button><button class="exit">Return to live ✕</button></div></div>
<div class="layout"><div class="stage"><div class="world"></div><div class="hud"><div class="read"></div><h1></h1><small class="sub"></small><div class="local"></div><div class="impact"></div></div><div class="tools"><select aria-label="Incident camera" class="angle">${views.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select><button class="full">Fullscreen</button><button class="reset">Reset camera</button></div></div>
<div class="infos"><label class="ey">Replay mode<select class="mode"></select></label><label class="ey" for="facility">Inspect facility</label><select id="facility"></select>
<div class="scope"><button class="single">Replay facility</button><button class="cascade">Full cascade</button></div><div class="ey">Dependency path</div><div class="chain"></div>
<div class="meter"><div class="ey"></div><strong></strong><canvas width="620" height="126" aria-label="Simulated service state over three hours"></canvas><small>Service timeline · 0 to 180 minutes</small></div>
<div class="why"></div><div class="ey">What changed?</div><div class="caption"></div><button class="example">Hypothetical outage</button></div></div>
<div class="strip"><div class="director"><button class="center">Replay Center</button><button class="prev">Previous event</button><button class="follow">Auto follow</button><button class="next">Next event</button><button class="all">All events</button><span></span></div><div class="events" hidden></div><div class="moments"></div><div class="transport"><button class="restart" aria-label="Restart replay">↺</button><button class="accent"></button><time></time><input aria-label="Incident minute" type="range" min="0" max="180"><small>03:00</small><button class="rate">5×</button></div></div>`
document.body.append(film)
const $=s=>film.querySelector(s),colors=['#4ee2b0','#ffca59','#ff6978','#65baff'],clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
let actions,t,id,events,playing=false,example=false,speed=5,scene,interval
const label=(n,state)=>state===1&&n.generator&&n.type==='hospital'?'On backup':ui.status[state]
function trace(n,data,seen=[]){
 if(seen.includes(n.id))return []
 const parent=n.parents.map(i=>data[i]).sort((a,b)=>Number(b.state>0)-Number(a.state>0))[0]
 return [...(parent?trace(parent,data,[...seen,n.id]):[]),n]
}
let board,index=0,elapsed=0,directing=false,before=false,stamp=0,resumeTimer,anchor,priorTime
const format=v=>v.toLocaleString('en-IN')
const duration=()=>+$('.duration').value
function prepare(source){
 board=planReplay(actions,duration(),mode,target,source)
 events=board.events;cursor=-1
 film.dataset.origin=origin(source)??''
 film.dataset.mode=mode
 $('.events').innerHTML=events.map((e,j)=>'<button data-event="'+j+'">'+clock(e.t)+' · '+e.s+'</button>').join('')
}
function shot(i,advance=true){
 index=Math.max(0,Math.min(i,board.shots.length-1))
 let a=board.shots[index]
 if(advance)elapsed=a.at
 before=a.kind==='before'
 t=a.t;ui.shotLength=a.length;ui.summary=a.kind==='summary';ui.before=before;ui.tourPaused=false
 setNode(a.id)
 if(before||ui.summary)camera('region')
 else if(a.kind==='path'&&nodes[id].parents.length)camera('path',[nodes[nodes[id].parents[0]],nodes[id]])
 let m=$('.moments').querySelector('.here');if(m)$('.moments').scrollLeft=Math.max(0,m.offsetLeft-80)
}
function manual(){
 clearTimeout(resumeTimer);directing=false;ui.before=false;ui.tourPaused=false;before=false;ui.summary=false;ui.shotLength=null
 $('.follow').textContent='Auto follow'
}
function follow(i){
 clearTimeout(resumeTimer);directing=true
 $('.follow').textContent='Explore'
 shot(i)
}
let saved,mode,target,source,cursor=-1
function enter(node,standalone=false,automatic=false,list=get(),method=automatic?'disaster':'facility',minute=automatic?0:ui.time,base){
 if(!nodes[node])return openCenter()
 if(!film.open){
 saved={playing:isPlaying(),camera:ui.captureView?.(),compare:ui.compare,incident:ui.incident,minute:ui.minute,preview:ui.preview,clock:ui.captureClock(),date:ui.date,hour:ui.hour}
 pause();film.showModal()
 }
 run(false);manual()
 ui.compare=false;ui.preview=method==='compare'?{left:ui.sim,right:ui.sim}:null;ui.focusId=null
 example=standalone;mode=method;actions=structuredClone(list);ui.replayActions=actions
 source=latest(actions,list===get()?ui.time:minute)||latest(actions)
 target=id=node;t=minute;priorTime=null
 $('.mode').value=mode;$('.layout').scrollTop=0;$('.infos').scrollTop=0;$('.events').hidden=true
 $('.duration').value=ui.duration;speed=5;anchor=base||(example?{date:saved.date,hour:saved.hour}:saved.clock)
 $('#facility').replaceChildren(...nodes.map(n=>new Option(n.name,n.id)))
 prepare(source)
 ui.override=()=>{if(directing){run(false);manual();$('.follow').textContent='Resume tour'}}
 index=elapsed=0
 if(automatic&&duration()){follow(0);run(true)}
 else{setNode(id);run(false)}
}
function changeMode(method){
 manual();run(false);mode=method;$('.mode').value=method
 target=id;prepare(source);index=elapsed=0
 $('.events').hidden=true
 if(ui.preview||method==='compare'){
 ui.preview=method==='compare'?{left:board.model,right:board.model}:null
 ui.focusId=null
 }
 if(method!=='facility'&&duration()){follow(0);run(true)}
 else setNode(id)
}
$('.mode').onchange=e=>{e.stopPropagation();changeMode(e.target.value)}
function setNode(i){
 id=i;$('#facility').value=i
 if(!scene||ui.inspect!==id){scene?.dispose();scene=build($('.world'),nodes[id])}else if(!before&&!ui.summary&&ui.focusId!==id)scene.home()
 const n=nodes[id]
 const steps=board.model.log.slice().reverse().filter(e=>e.id===id&&!e.action)
 
 const marks=[{t:0,text:'Start'},...steps.map(e=>({t:e.t,text:label(n,e.state)}))].sort((a,b)=>a.t-b.t)
 $('.moments').innerHTML=marks.map(m=>'<button data-minute="'+m.t+'">'+clock(m.t)+' '+m.text+'</button>').join('')
 const c=$('.meter canvas'),g=c.getContext('2d')
 function chart(){
 g.clearRect(0,0,620,126)
 for(let x=0;x<=600;x+=100){g.fillStyle='#29384c';g.fillRect(10+x,5,2,116)}
 let previous=0,x=10,y=15
 for(let e of [...steps,{t:180,state:0}]){
 let end=10+e.t*600/180,next=[15,61,111,84][e.state]
 g.fillStyle=colors[previous]+'20';g.fillRect(x,y,end-x,120-y)
 g.strokeStyle=colors[previous];g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.lineTo(end,y);if(e.t<180)g.lineTo(end,next);g.stroke()
 x=end;y=next;previous=e.state
 }
 g.fillStyle='#fff';g.fillRect(8+t*600/180,0,4,126)
 }
 scene.chart=chart;update()
}
function update(){
 const list=before?actions.filter(a=>a!==board.source):actions
 const {result,baseline}=snapshot(list,t,mode)
 ui.preview=baseline?{left:baseline,right:result}:null
 const data=result.data,n=data[id],s=n.state,h=n.type==='hospital',path=trace(n,data)
 film.style.setProperty('--tone',colors[s])
 $('.read').textContent=label(n,s)+' · '+clock(t)
 $('h1').textContent=n.name
 $('.sub').textContent=(example?'Hypothetical · ':'')+title(id)+' · Educational simulation'
 $('.chain').innerHTML=path.map(d=>'<button data-node="'+d.id+'"><b style="color:'+colors[d.state]+'"></b><span>'+d.name+'</span><em style="color:'+colors[d.state]+'">'+label(d,d.state)+'</em></button>').join('')
 $('.meter .ey').textContent=s===1?(h?'Generator reserve':'Remaining reserve'):s===3?'Recovery countdown':s===2?'Service interruption':'Service status'
 $('.meter strong').textContent=s===1?n.left+' min left':s===3?Math.max(0,n.back-t)+' min left':s===2?'Offline':n.extra>t?'Temporary supply':'Online'
 const parent=path.at(-2)
 $('.caption').textContent=s===1?(parent?.name||'Upstream service')+' is disrupted. '+(h?'The hospital is using its generator. Only essential lighting remains on.':'The facility is drawing on its reserve.'):s===2?(n.until>t?'This facility has a direct outage.':(parent?.name||'The supplier')+' is unavailable and the reserve is exhausted. '+(h?'Hospital service is offline in this simulation.':'')):s===3?'Supply is available again. Service is restarting in stages.':n.extra>t?'A temporary supply is active.':n.name+' is operating normally.'
 if(s&&ui.serviceSummary){
 $('.caption').textContent=ui.serviceSummary(n,t,data)
 if(s===1&&!n.generator){$('.meter .ey').textContent='Operational capacity';$('.meter strong').textContent=Math.round(100*n.output)+'%'}
 }
 $('.transport time').textContent=clock(t);$('input').value=t
 let buttons=[...film.querySelectorAll('[data-minute]')]
 buttons.forEach((b,i)=>b.classList.toggle('here',+b.dataset.minute<=t&&(!buttons[i+1]||+buttons[i+1].dataset.minute>t)))
 ui.replay=result;ui.minute=t;ui.quakeSeed=directing?elapsed+.35:t*.75+.35;ui.quakeSnap=true;ui.incident=ui.activeIncident(before?actions.filter(a=>a!==board.source):actions,t,data)
 $('.sub').textContent+=' · '+result.pop.toLocaleString('en-IN')+' affected · '+n.repair+' min repair estimate'
 ui.setMoment?.(anchor,t,priorTime==null||t<priorTime);priorTime=t;$('.local').textContent=ui.localTime()
 let direct=n.until>t,served=s>=2?n.pop:0,eta=events.find(e=>e.id===id&&e.t>t&&!e.action&&e.state===0)
 let cause=list.findLast(a=>a.kind==='fail'&&a.ids.includes(id)&&a.t<=t&&a.t+a.duration>t)
 let reason=direct?(['Generation offline','Flood disruption','Earthquake damage','Cyclone disruption','Water supply cut','Telecom outage','Multiple failures','Transport interruption','Grid blackout'][cause?.k]||'Direct outage'):s===3?'Service restarting':s?'Dependent on '+(parent?.name||'upstream service'):'Service available'
 if(s&&ui.serviceSummary)reason=ui.serviceSummary(n,t,data)
 let reserve=s===1&&n.generator&&!ui.serviceSummary?' · '+n.left+' min '+(h?'generator':'reserve'):''
 let upstream=n.parents.map(i=>nodes[i].name),down=n.children.map(i=>nodes[i].name)
 $('.why').innerHTML='<div class="ey">Local impact</div><p>'+reason+reserve+'<br>'+(n.pop?format(served)+' without service · '+format(n.pop-served)+' served':n.children.length+' direct dependent services')+(s?'<br>Restoration '+(eta?'in '+(eta.t-t)+' min':'beyond timeline'):'')+'</p><details><summary>Suppliers and dependents</summary><p>Suppliers · '+(upstream.join(', ')||'None')+'</p><p>Dependents · '+(down.join(', ')||'None')+'</p></details>'
 let peak=Math.max(...result.history.map(m=>m.pop))
 $('.impact').textContent=before?'Before incident · '+result.up+'/'+nodes.length+' services available':ui.summary?'Peak affected '+format(peak)+' · Now '+format(result.pop)+' · '+result.up+'/'+nodes.length+' online · Resilience '+result.score+'/100':reason+reserve+(served?' · '+format(served)+' affected here':'')+' · '+format(result.pop)+' affected citywide'
 if(ui.summary||before){$('h1').textContent=before?'Nayapur before the incident':'Citywide impact';$('.read').textContent=clock(t)+' · Educational simulation';$('.sub').textContent=ui.summary?format(peak-result.pop)+' fewer people without service than at peak':'Fictional city · Synthetic population'}
 if(board.shots[index]?.kind==='repair'&&directing&&t===board.shots[index].t)$('.impact').textContent=events.find(e=>e.action&&e.t===board.shots[index].t)?.s||reason
 $('.director span').textContent=directing?(index+1)+' / '+board.shots.length+' · '+Math.round(elapsed)+'s':'Manual exploration'
 scene.chart();
 if(mode==='facility'&&!events.some(e=>!e.action&&e.state!==0)){
 $('.caption').textContent='Uninterrupted service throughout this timeline. Try a separate hypothetical outage.'
 $('.impact').textContent='Uninterrupted service · '+(n.pop?format(n.pop)+' served':n.children.length+' direct dependents')
 }
 if(mode==='recovery'&&!events.length)$('.impact').textContent='No repairs or restorations recorded'
 if(baseline)$('.impact').textContent='Left · Without interventions '+baseline.up+' online     |     Right · With plan '+result.up+' online'+(actions.some(a=>a.kind!=='fail')?'':' · No interventions scheduled')
 $('.example').textContent='Simulate outage · '+category(n)
 film.dataset.minute=t
}
function run(v){
 ui.tourPaused=directing&&!v;ui.replayPlaying=v;ui.quakeRate=directing?speed/5:1;clearInterval(interval);stamp=performance.now();playing=v;$('.accent').textContent=v?'Pause':'Play';$('.rate').textContent=(directing?speed/5:speed)+'×'
 if(!v)return
 interval=setInterval(()=>{
 if(!directing){
 let next=events.find(e=>e.t>t&&e.id===id)
 t=Math.min(t+speed,next?.t??180,180);update();if(t===180)run(false);return
 }
 let now=performance.now();elapsed+=(now-stamp)/1000*speed/5;stamp=now
 let shots=board.shots,a=shots[index],next=shots[index+1]
 if(next&&elapsed>=next.at){shot(index+1,false);return}
 if(!next&&elapsed>=a.at+a.length){run(false);ui.tourPaused=false;return}
 let target=next&&!before?Math.floor(a.t+(next.t-a.t)*Math.max(0,(elapsed-a.at)/a.length-.62)/.38):a.t
 if(target!==t){t=target;update()}
 },directing?90:850)
}
function exit(){
 if(!saved)return
 run(false);manual();ui.override=null
 film.classList.remove('showcase','wideView');$('.presenter').textContent='Present'
 if(ownFull&&document.fullscreenElement)document.exitFullscreen()
 ownFull=false;scene?.dispose();scene=null
 const {camera:view,playing:resume,clock,...restore}=saved
 saved=null
 Object.assign(ui,restore,{replay:null,replayPlaying:false,inspect:null,replayActions:null,sync:true,refreshWater:true,quakeSnap:true,quakeSeed:restore.minute*.75+.35})
 ui.restoreView?.(view)
 if(resume)window.closeupAPI.play()
}
film.onclose=()=>{if(!film.open)exit()}
 let ownFull=false
$('.duration').onchange=e=>{e.stopPropagation();prepare(board.source);run(false);if(duration()){follow(0);run(true)}else{manual();update()}}
$('.angle').onchange=e=>{e.stopPropagation();manual();run(false);update();camera('view',+e.target.value)}
 ui.onFacility=i=>{id=i;changeMode('facility')}
film.onclick=e=>{
 e.stopPropagation();let b=e.target.closest('button');if(!b)return
 if(b.matches('.full')){ownFull=!document.fullscreenElement;if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>film.classList.toggle('wideView'))}
 if(b.matches('.exit')){film.close();exit();return}
 if(b.matches('.center'))return openCenter()
 if(b.matches('.cascade'))return changeMode('cascade')
 if(b.matches('.single')){t=0;changeMode('facility');follow(0);run(true);return}
 if(b.matches('.presenter')){
 let on=film.classList.toggle('showcase');b.textContent=on?'Exit presentation':'Present'
 if(on){if(!document.fullscreenElement){ownFull=true;document.documentElement.requestFullscreen?.().catch(()=>{})}
 if(!directing){follow(0);run(true)}}
 else if(ownFull&&document.fullscreenElement){document.exitFullscreen();ownFull=false}
 }
 if(b.matches('.prev,.next')){clearTimeout(resumeTimer);manual();run(false)
 const forward=b.matches('.next')
 if(events[cursor]?.t===t&&events[cursor].id===id)cursor+=forward?1:-1
 else cursor=forward?events.findIndex(e=>e.t>t):events.findLastIndex(e=>e.t<t)
 const e=events[cursor]
 t=e?.t??(b.matches('.next')?180:0)
 index=Math.max(0,board.shots.findLastIndex(a=>a.t<=t));setNode(e?.id??id)}
 if(b.matches('.follow')){if(directing&&playing){manual();run(false);update()}else{follow(index);run(true)}}
 if(b.matches('.all')){$('.events').hidden=!$('.events').hidden;if(!$('.events').hidden)run(false)}
 if(b.dataset.event){manual();run(false);cursor=+b.dataset.event;let e=events[cursor];t=e.t;index=Math.max(0,board.shots.findLastIndex(a=>a.t<=t));setNode(e.id);$('.events').hidden=true}
 if(b.matches('.example'))enter(id,true,true,hypothetical(id),'facility',0)
 if(b.matches('.reset')){manual();run(false);camera('home');$('.angle').value=0;update()}
 if(b.matches('.rate')){speed=speed===5?10:speed===10?1:5;b.textContent=(directing?speed/5:speed)+'×'}
 if(b.matches('.accent')){clearTimeout(resumeTimer);if(!playing&&directing&&elapsed>=duration()&&duration())follow(0);else if(!directing&&t===180){t=0;update()}run(!playing)}
 if(b.matches('.restart')){if(directing)follow(0);else{t=0;update()}run(true)}
 if(b.dataset.minute){manual();run(false);t=+b.dataset.minute;setNode(id)}
 if(b.dataset.node)ui.onFacility(+b.dataset.node)
}
$('#facility').onchange=e=>{e.stopPropagation();ui.onFacility(+e.target.value)}
$('input').oninput=e=>{e.stopPropagation();manual();run(false);cursor=-1;t=+e.target.value;index=Math.max(0,board.shots.findLastIndex(a=>a.t<=t));update()}
const center=document.createElement('dialog')
center.id='replayCenter'
center.innerHTML=`<div class="head">Replay Center<button type="button" aria-label="Close Replay Center">✕</button></div>
<p>Educational simulation · Live decisions remain unchanged.</p>
<label>Search infrastructure<input type="search" placeholder="Find a facility"></label>
<label>Category<select id="category"></select></label>
<label>Facility<select id="target"></select></label>
<label>Timeline<select id="record"></select></label>
<label>Replay mode<select id="method"></select></label>
<button class="primary wide launch">Start replay</button><button data-ten="Replay">Quick Impact Intro · Export Replay Clip</button><p class="hint"></p>`
document.body.append(center)
const field=s=>center.querySelector(s)
const recent=[]
function remember(){
 const a=latest(get())
 if(!a)return
 const key=JSON.stringify(get())
 if(recent[0]?.key===key)return
 recent.unshift({name:(scenarios[a.k]||'Outage')+' · '+nodes[origin(a)].name+' · '+clock(a.t),key,actions:structuredClone(get()),anchor:ui.clockOrigin()})
 recent.length=Math.min(recent.length,6)
}
function populate(){
 const q=field('input').value.toLowerCase(),kind=field('#category').value,list=field('#target')
 const prev=list.value
 list.replaceChildren(...nodes.filter(n=>(!kind||category(n)===kind)&&n.name.toLowerCase().includes(q)).map(n=>new Option(n.name,n.id)))
 if([...list.options].some(o=>o.value===prev))list.value=prev
 field('.launch').disabled=!list.options.length
}
function options(select){select.replaceChildren(...Object.entries(modes).map(([key,label])=>new Option(label,key)))}
options(field('#method'));options($('.mode'))
field('#category').append(new Option('All categories',''),...[...new Set(nodes.map(category))].sort().map(k=>new Option(k,k)))
field('input').oninput=field('#category').onchange=populate
for(let type of ['input','change','click'])center.addEventListener(type,e=>e.stopPropagation())
field('.head button').onclick=()=>center.close()
let records=[]
function openCenter(){
 if(film.open)run(false)
 remember()
 field('input').value=field('#category').value=''
 populate()
 field('#target').value=String((film.open?id:resolve(ui))??0)
 records=[{name:get().length?'Current simulation':'Current city · no incident',actions:get()},...recent,...examples]
 field('#record').replaceChildren(...records.map((r,i)=>new Option((i>0&&i<=recent.length?'Recent · ':i>recent.length?'Example · ':'')+r.name,i)))
 field('#method').value='facility'
 field('.hint').textContent='Select an example for a simulated disaster, or use the current timeline to check uninterrupted service.'
 center.showModal()
}
field('#record').onchange=()=>{
 const rec=records[+field('#record').value],src=latest(rec.actions)
 if(src){field('input').value=field('#category').value='';populate();field('#target').value=origin(src)}
 field('#method').value=src?'disaster':'facility'
}
field('.launch').onclick=()=>{
 const r=+field('#record').value,rec=records[r],method=field('#method').value
 center.close()
 enter(+field('#target').value,r>recent.length,method!=='facility',rec.actions,method,0,rec.anchor)
}
ui.openReplayCenter=openCenter
ui.openReplay=(node,minute)=>enter(node,false,false,get(),'facility',minute)
ui.rememberReplay=remember
function attach(){
 const demo=document.querySelector('#demo')
 let b=demo.querySelector('.cinBtn')
 if(!b){
 b=document.createElement('button');b.className='cinBtn';demo.prepend(b)
 b.onclick=()=>{const i=resolve(ui);if(i==null)openCenter();else enter(i,false,false,get(),'facility',0)}
 }
 const name=title(resolve(ui))
 if(b.textContent!==name)b.textContent=name
 const fail=document.querySelector('aside [data-cmd="fail"]')
 if(fail&&!document.querySelector('aside .cinBtn')){
 const local=document.createElement('button')
 local.className='cinBtn wide';local.textContent=title(ui.sel);local.onclick=()=>enter(ui.sel);fail.before(local)
 }
}
ui.syncReplay=attach;attach()
document.addEventListener('click',e=>{
 const cmd=e.target.closest('button')?.dataset.cmd
 if(!['start','fail'].includes(cmd))return
 setTimeout(()=>{const a=get().filter(a=>a.kind==='fail').at(-1);if(!a||a.kind!=='fail')return
 remember()
 enter(cmd==='fail'?ui.sel:origin(a),false,true,get(),cmd==='fail'?'facility':'disaster',a.t)})
},true)
function build(host,n){
 const map=document.querySelector('#map'),canvas=map.querySelector('canvas')
 ui.inspect=n.id
 if(canvas)host.append(canvas)
 else host.textContent='WebGL unavailable · Use the service timeline below.'
 function home(){$('.angle').value=6;camera('focus',n)}
 home()
 return {home,dispose(){if(canvas)map.prepend(canvas)}}
}
})()
