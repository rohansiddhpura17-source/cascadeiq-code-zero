import {activeIncident} from './engine.js'
import {faults} from './services'
import {install,toolsHTML} from './demos'
import * as replayKit from './replay.js'
import {solarDay,hhmm} from './solar'
import {graphics,adjust} from './graphics'
import Layers from './node_modules/lucide/dist/esm/icons/layers.js'
import {intelligence} from './workspace'
import {feasible,limits,defaults,busy,price} from './analysis'
import {controls as climateControls,season,seasons,atMinute,daylightHours} from './seasons'
import {durationSelect,storyboard} from './director'
import {weather,conditions,ambience} from './environment'
import {views} from './camera'
import {nodes,types,statuses,simulate,disaster,scenarios} from './engine'
import {city,palette} from './city3'
import createElement from './node_modules/lucide/dist/esm/createElement.js'
import Zap from './node_modules/lucide/dist/esm/icons/zap.js'
import Droplets from './node_modules/lucide/dist/esm/icons/droplets.js'
import Radio from './node_modules/lucide/dist/esm/icons/radio.js'
import TrainFront from './node_modules/lucide/dist/esm/icons/train-front.js'
import Hospital from './node_modules/lucide/dist/esm/icons/hospital.js'
import Flame from './node_modules/lucide/dist/esm/icons/flame.js'
import School from './node_modules/lucide/dist/esm/icons/school.js'
import Factory from './node_modules/lucide/dist/esm/icons/factory.js'
import Building2 from './node_modules/lucide/dist/esm/icons/building-2.js'
import MousePointer2 from './node_modules/lucide/dist/esm/icons/mouse-pointer-2.js'
import PanelRightClose from './node_modules/lucide/dist/esm/icons/panel-right-close.js'
import PanelRightOpen from './node_modules/lucide/dist/esm/icons/panel-right-open.js'
import TriangleAlert from './node_modules/lucide/dist/esm/icons/triangle-alert.js'
import Sun from './node_modules/lucide/dist/esm/icons/sun.js'
import Moon from './node_modules/lucide/dist/esm/icons/moon.js'
import Focus from './node_modules/lucide/dist/esm/icons/focus.js'
import Plus from './node_modules/lucide/dist/esm/icons/plus.js'
import Minus from './node_modules/lucide/dist/esm/icons/minus.js'
import Play from './node_modules/lucide/dist/esm/icons/play.js'
import Pause from './node_modules/lucide/dist/esm/icons/pause.js'
import RotateCcw from './node_modules/lucide/dist/esm/icons/rotate-ccw.js'
import Rewind from './node_modules/lucide/dist/esm/icons/rewind.js'
import Maximize from './node_modules/lucide/dist/esm/icons/maximize.js'
import Settings2 from './node_modules/lucide/dist/esm/icons/settings-2.js'
import ChevronDown from './node_modules/lucide/dist/esm/icons/chevron-down.js'
import ChevronLeft from './node_modules/lucide/dist/esm/icons/chevron-left.js'
import ChevronRight from './node_modules/lucide/dist/esm/icons/chevron-right.js'
import X from './node_modules/lucide/dist/esm/icons/x.js'
import Activity from './node_modules/lucide/dist/esm/icons/activity.js'
import ShieldCheck from './node_modules/lucide/dist/esm/icons/shield-check.js'
import CircleCheck from './node_modules/lucide/dist/esm/icons/circle-check.js'
import CircleX from './node_modules/lucide/dist/esm/icons/circle-x.js'
import Users from './node_modules/lucide/dist/esm/icons/users.js'
import OctagonAlert from './node_modules/lucide/dist/esm/icons/octagon-alert.js'
import Download from './node_modules/lucide/dist/esm/icons/download.js'
import Volume2 from './node_modules/lucide/dist/esm/icons/volume-2.js'
import VolumeX from './node_modules/lucide/dist/esm/icons/volume-x.js'
import MapPin from './node_modules/lucide/dist/esm/icons/map-pin.js'
import MonitorPlay from './node_modules/lucide/dist/esm/icons/monitor-play.js'
import Boxes from './node_modules/lucide/dist/esm/icons/boxes.js'
import ChartNoAxesCombined from './node_modules/lucide/dist/esm/icons/chart-no-axes-combined.js'
import Network from './node_modules/lucide/dist/esm/icons/network.js'
import Ambulance from './node_modules/lucide/dist/esm/icons/ambulance.js'
import History from './node_modules/lucide/dist/esm/icons/history.js'
import Split from './node_modules/lucide/dist/esm/icons/split.js'
import Clock3 from './node_modules/lucide/dist/esm/icons/clock-3.js'
import FlaskConical from './node_modules/lucide/dist/esm/icons/flask-conical.js'
import Compass from './node_modules/lucide/dist/esm/icons/compass.js'
import CloudLightning from './node_modules/lucide/dist/esm/icons/cloud-lightning.js'
import ArrowLeft from './node_modules/lucide/dist/esm/icons/arrow-left.js'
import Bus from './node_modules/lucide/dist/esm/icons/bus.js'
const $=s=>document.querySelector(s),I=(i,size=18)=>{let e=createElement(i);e.setAttribute('width',size);e.setAttribute('height',size);return e.outerHTML}
const ico=k=>I(({power:Zap,water:Droplets,radio:Radio,train:TrainFront,hospital:Hospital,fire:Flame,school:School,factory:Factory,bus:Bus,building:Ambulance})[k]||Building2,20)
const B=(title,i,cmd,label='',cls='')=>`<button class="${cls}" title="${title}" aria-label="${title}" data-cmd="${cmd}">${i?I(i):''}${label}</button>`
const fmt=n=>n.toLocaleString('en-IN'),clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
import {focusAfter} from './stability.js'
const ui={config:{funds:60,cap:[...limits],weights:[...defaults]},season:0,region:0,tuning:{},date:Math.floor((Date.now()+19800000)/86400000),duration:60,hour:18.14,weather:1,minute:0,night:0,wind:0,movie:null,time:0,sel:null,sim:simulate([],0),status:statuses,day:false,layers:{},compare:false,quality:1}
let actions=[],tab=0,rate=1,playing=false,collapsed=false,small=innerWidth<800,hidden=small,demo=false,muted=true,audio,scenario=0,query='',filter='',strategy=0,mode=0
addEventListener('resize',()=>{if(small!==(innerWidth<800)){small=hidden=innerWidth<800;render()}})
ui.hour=solarDay(ui.date).set-.26
let envRate=1,elapsed=0,previous=performance.now(),ambient,originalEnv
let camera=city($('#map'),ui,pick,ico)
const tabs=['Simulator','Infrastructure','Recovery Planner','Analytics','Predictions','Resilience Lab'],layers=['Electricity','Water','Telecom','Transport']
const state=(s)=>'<span class="state s'+s+'">'+statuses[s]+'</span>'
const row=d=>`<button class="row" data-id="${d.id}">${ico(d.type)}<span>${d.name}<small>${types[d.type]} · ${fmt(d.id===15?nodes.reduce((a,n)=>a+n.pop,0):d.pop)} served</small></span><i class="s${d.state}"></i></button>`
const stat=(name,val,i,cl='')=>`<div class="stat ${cl}">${i?I(i):''}${name}<b>${val}</b></div>`
const events=s=>`<h3>${I(Activity)}Event log <small class="live"></small></h3><div class="logs">${[...s.log,{s:'All services initialized',t:0,state:0},{s:'Dependency network loaded',t:0,state:3},{s:'Nayapur simulation ready',t:0,state:3}].map(e=>`<div ${e.id!=null?'tabindex="0" role="button" title="Replay this event" data-log="'+e.id+'" data-time="'+e.t+'"':''}><i class="s${e.state}"></i><span>${e.s}</span><time>${clock(e.t)}</time></div>`).join('')}</div>`
function overview(s){
 return `<div class="gauge" tabindex="0" role="button" data-ten="Score" aria-label="Explain score"><svg viewBox="0 0 220 128"><path id="arc" d="M20 109 A90 90 0 0 1 200 109" pathLength="100"/><use href="#arc" style="stroke:var(--green);stroke-dasharray:${s.score} 100"/><path d="M34 109 A76 76 0 0 1 186 109" stroke-dasharray="1.3 4" style="stroke:#586676;stroke-width:5;stroke-linecap:butt"/></svg><strong>${s.score}<em>/100</em></strong><span>City resilience</span></div>
 ${stat('Operational',s.count[0],CircleCheck,'s0')+stat('At risk',s.count[1],TriangleAlert,'s1')+stat('Failed',s.count[2],CircleX,'s2')+(s.count[3]?stat('Recovering',s.count[3],History,'s3'):'')+stat('Affected population',fmt(s.pop),Users)+stat('Active incidents',s.inc,OctagonAlert)}${ui.badge?.(s)||""}${events(s)}`
}
function detail(d,s){
 let reserve=d.type==='hospital'?'Generator':'Battery'
 return `<h2>${ico(d.type)}${d.name}</h2>${state(d.state)}<p>${types[d.type]} · ID ${d.id}</p>${toolsHTML(d,ui.time)}
 ${B('Simulate failure',TriangleAlert,'fail','Simulate failure','danger wide')}${d.until>ui.time?B('Restore service',RotateCcw,'restore','Restore service','wide primary'):''}
 ${(s.inc||s.count[3]?stat('Affected citywide',fmt(s.pop),Users)+stat('City resilience',s.score+'/100',ShieldCheck):'')+stat('Population served',fmt(d.id===15?nodes.reduce((a,n)=>a+n.pop,0):d.pop))+stat('Supply capacity',fmt(d.id===15?nodes.reduce((a,n)=>a+n.pop,0):d.capacity))+stat(reserve+' reserve',d.extra>ui.time?d.extra-ui.time+' min extra':d.left+' min')+stat('Repair estimate',d.repair+' min')+stat('Criticality',d.weight+'/5')}
 ${d.state?B('Open recovery planner',ShieldCheck,'tab2','Recovery planner','wide'):''}
 ${['Upstream suppliers','Downstream services'].map((name,j)=>{let list=j?d.children:d.parents;return '<h3>'+name+' · '+list.length+'</h3>'+list.map(i=>row(s.data[i])).join('')}).join('')}${events(s)}`
}
const resources=['crew','generator','water'],capacity=[3,2,2]
function remaining(j){return ui.config.cap[j]-busy(actions,ui.time,j)}
const forecasts=new Map()
function forecast(a,base=false){
 const key=JSON.stringify([a,base])
 if(!forecasts.has(key)){
 if(forecasts.size>=4)forecasts.delete(forecasts.keys().next().value)
 forecasts.set(key,simulate(a,480,base).history)
 }
 let h=forecasts.get(key).slice(ui.time,ui.time+301)
 let last=h.findLastIndex(d=>d.score<100||d.count[0]<nodes.length)
 return {...h[45],eta:last===300?'300+':last+1}
}
function planner(s){
 let f=forecast(actions),b=forecast(actions,true)
 let list=s.data.filter(d=>d.state===1||d.state===2)
 let priority=d=>(d.pop+1000+d.children.reduce((v,i)=>v+nodes[i].pop,0))*(strategy?1:d.weight**2)*(1+1/(1+d.left))/(strategy?1:d.repair)*(d.until>ui.time&&remaining(0)?3:1)
 return `${B('Recovery Intelligence Engine',Activity,'strategyLab','Compare five strategies','wide primary')}<p>Available resources</p>${resources.map((r,j)=>stat(['Repair crews','Generators','Water supplies'][j],remaining(j)+' / '+ui.config.cap[j])).join('')}
 ${B('Compare interventions',Split,'compare',ui.compare?'Exit comparison':'Compare outcomes','primary wide')}
 <h3>Forecast · next 45 min</h3>${stat('Full recovery',f.eta+' min')+stat('Services back online',Math.max(0,f.up-b.up))+stat('People reconnected',fmt(Math.max(0,b.pop-f.pop)))+stat('Still affected',fmt(f.pop))+stat('Resilience gain',f.score-b.score+' pts')}
 <h3>Recovery priorities</h3><select id="strategy"><option>Essential services first</option><option ${strategy?'selected':''}>Population first</option></select>
 ${list.length?list.sort((a,b)=>priority(b)-priority(a)).map(d=>`<article>${row(d)}${d.until>ui.time?(remaining(0)&&d.until-ui.time>d.repair?B('Assign repair crew',null,'crew'+d.id,'Crew · '+d.repair+' min'):'<small>Restoration in '+(d.until-ui.time)+' min</small>'):remaining(d.type==='water'?2:1)?B('Supply backup',null,(d.type==='water'?'water':'generator')+d.id,(d.type==='water'?'Water':'Generator')+' · 45 min'):''}</article>`).join(''):'<p>No disruptions. Start a scenario to plan repairs.</p>'+B('Select scenario',CloudLightning,'scenario','Select scenario','wide')}`
}
function analytics(s){
 return `<button data-ten="Model">Model Transparency</button> <button data-ten="Investigator">Cascade Investigator</button><h3>Resilience over time</h3><svg viewBox="0 0 280 120" style="width:100%;background:#101e2b"><polyline fill="none" stroke="#42deb2" stroke-width="3" points="${s.history.map((h,i)=>i*278/Math.max(1,ui.time)+','+(110-h.score)).join(' ')}"/></svg><p>00:00 — ${clock(ui.time)} · ${s.score}/100</p>
 ${stat('Peak affected',fmt(Math.max(...s.history.map(h=>h.pop))))+stat('Lowest resilience',Math.min(...s.history.map(h=>h.score)))+stat('Full recovery in',forecast(actions).eta+' min')}
 <h3>Service availability</h3>${[...new Set(Object.values(types))].map(t=>{let group=s.data.filter(d=>types[d.type]===t);return stat(t,Math.round(group.filter(d=>d.state<2).length/group.length*100)+'%')}).join('')}
 ${B('Export incident report',Download,'export','Export report','primary wide')}${events(s)}`
}
const htmlCache=new WeakMap()
function patch(el,next){
 if(htmlCache.get(el)===next)return
 const restore=focusAfter(el)
 el.innerHTML=next;htmlCache.set(el,next);restore()
}
let previousInputs
function render(){
 ui.actions=actions;ui.simPlaying=playing;ui.quakeRate=rate;const fingerprint=JSON.stringify(actions)
 const same=previousInputs===fingerprint,at=ui.sim.history.length-1
 if(!same||at!==ui.time){
 const seed=same&&at<ui.time?ui.sim:undefined
 ui.sim=simulate(actions,ui.time,false,{seed});previousInputs=fingerprint
 }
 let s=ui.sim,d=s.data[ui.sel]
 if(!ui.replay){ui.incident=activeIncident(actions,ui.time,s.data);ui.minute=ui.time}
 document.body.classList.toggle('cinema',demo)
 
 ui.flood=actions.find(a=>a.k===1&&a.t<=ui.time&&a.t+a.duration>ui.time)
 patch($('nav'),[0,1,4,2,5,3].map(i=>B(tabs[i],[Boxes,Network,ShieldCheck,ChartNoAxesCombined,Activity,FlaskConical][i],'tab'+i,tabs[i],(ui.work?({forecast:4,lab:5,recovery:2})[ui.work]:tab)===i?'active':'')).join(''))
 patch($('#actions'),B('Select scenario',CloudLightning,'scenario','<span>'+ (actions.length?faults[actions.findLast(a=>a.kind==='fail')?.service]||scenarios[scenario]||'Custom outage':'Select scenario')+'</span>'+I(ChevronDown,14),'border')+'<button data-ten="Library" title="Scenario Library · V10.1" aria-label="Scenario Library">▤ Library</button>'+B('Settings & guide',Settings2,'settings')+B('Fullscreen',Maximize,'full'))
 patch($('#location'),I(MapPin,17)+' Nayapur <small>Fictional city</small>')
 const replayButton=$('#demo .cinBtn'),replayText=replayKit.title(replayKit.resolve(ui))
 if(replayButton&&replayButton.textContent!==replayText)replayButton.textContent=replayText
 patch($('#demo'),B('Infrastructure Demo Center',MonitorPlay,'demoCenter','Demo Center','primary hubBtn')+B('Intelligence Demo',Activity,'intelligence','Intelligence Demo','intelDemo')+B('Guided demo',MonitorPlay,'demo',demo?'Exit demo':'Cinematic demo','primary'))
 patch($('#tools'),(collapsed?'':B('Select infrastructure',MousePointer2,'select','','chosen')+B('X-Ray Mode',Layers,'xray','',ui.xray?'chosen':'')+'<hr>'+layers.map((l,i)=>`<button title="${l} network" aria-label="${l} network" data-cmd="layer${i}" style="color:${ui.layers[l]===false?'#657282':palette[l]}">${ico(['power','water','radio','train'][i])}</button>`).join('')+'<hr>'+'<button data-ten="Heatmaps" title="Heatmaps" aria-label="Heatmaps">◉</button>'+B('Disaster tools',TriangleAlert,'scenario')+B('Reset camera',Focus,'home')+B('Day / night',ui.night<.5?Moon:Sun,'day')+'<hr>')+B('Toggle toolbar',collapsed?ChevronRight:ChevronLeft,'tools'))
 patch($('#camera'),B('Camera views',Boxes,'views')+B('Reset orientation',Compass,'home')+B('Zoom in',Plus,'in')+B('Zoom out',Minus,'out'))
 patch($('#legend'),statuses.map((v,i)=>'<span><i class="s'+i+'"></i>'+v+'</span>').join(''))
 let aside=$('aside'),top=aside.scrollTop
 aside.hidden=hidden;if(!hidden)$('section .open')?.remove()
 if(hidden){if(!$('section .open'))$('section').insertAdjacentHTML('beforeend',B('Open panel',PanelRightOpen,'panel','','open'))}
 else{
 if(!ui.work)patch(aside,'<div class="head">'+(d?B('Back',ArrowLeft,'back'):'')+(d?'Asset details':tab?tabs[tab]:'City overview')+B('Collapse panel',PanelRightClose,'panel')+'</div><div class="body">'+(d?detail(d,s):tab===0?overview(s):tab===1?'<input type="search" placeholder="Search infrastructure" aria-label="Search infrastructure"><select id="filter"><option value="">All statuses</option>'+statuses.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select><div id="list"></div>':tab===2?planner(s):analytics(s))+'</div>')
 if(!ui.work&&$('#list')){if($('aside input').value!==query)$('aside input').value=query;$('#filter').value=filter;listing()}
 aside.scrollTop=top
 }
 ui.syncReplay?.()
 patch($('#transport'),B('Restart timeline',RotateCcw,'restart')+B('Rewind 10 minutes',Rewind,'rewind')+B(playing?'Pause':'Play',playing?Pause:Play,'play','','primary'))
 patch($('#clock'),clock(ui.time)+'<small> / 03:00</small>')
 $('#track input').value=ui.time
 patch($('#marks'),actions.map(a=>'<i class="s'+(a.kind==='fail'?2:3)+'" style="left:'+a.t/1.8+'%" title="'+a.kind+' '+clock(a.t)+'"></i>').join(''))
 patch($('#speed'),B('Playback speed',null,'speed',rate+'× '+I(ChevronDown,14),'border')+B('Toggle sound',muted?VolumeX:Volume2,'sound'))
 $('#guide').textContent=demo?movieLabel(s):''
 $('#compare').innerHTML=ui.compare?[ui.base=simulate(actions,ui.time,true),s].map((v,i)=>`<div>${i?'With intervention':'No intervention'}<br>${v.up}/${nodes.length} online · ${fmt(v.pop)} affected<br>Recovery in ${forecast(actions,!i).eta} min</div>`).join('')+B('Exit comparison',X,'compare'):''
}
function listing(){patch($('#list'),ui.sim.data.filter(d=>d.name.toLowerCase().includes(query.toLowerCase())&&(filter===''||d.state==filter)).map(row).join('')||'<p>No matches</p>')}
function pick(id){if(ui.onInspect?.(id))return;ui.sel=id;hidden=id==null?hidden:false;$('aside').scrollTop=0;render()}
function modal(title,body){playing=false;render();$('dialog').innerHTML='<div class="head">'+title+B('Close',X,'close')+'</div>'+body;$('dialog').showModal()}
function choose(){
 modal('Disaster scenario',`<button data-ten="Builder" class="wide">Compound Scenario Builder</button><label>Scenario<select id="case">${scenarios.map((s,i)=>'<option value="'+i+'" '+(scenario===i?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <label>Epicenter<select id="center"><option value="">Scenario default</option>${nodes.map(d=>'<option value="'+d.id+'">'+d.name+'</option>').join('')}</select></label>
 <label>Affected radius<select id="radius"><option value="0">Target only</option><option value="15">Local · 1.5 km</option><option value="30">District · 3 km</option><option value="80">City · 8 km</option></select></label>
 <label>Severity<select id="severity"><option value="1">Low · 75% duration</option><option value="2" selected>Moderate · 100%</option><option value="3">Severe · 125%</option></select></label>
 <label>Impact demonstration ${durationSelect(ui.duration)}</label><label>Base duration in minutes<input id="duration" type="number" min="1" max="144" value="120"></label><label class="dispatch"><input type="checkbox" id="crewPlan" checked> Dispatch up to 3 repair crews after 30 simulated minutes when this speeds up recovery</label><p>Starting a scenario resets the current timeline.</p>${B('Start simulation',Play,'start','Start simulation','wide primary')+B('Clear all incidents',RotateCcw,'clear','Clear simulation','wide')}`)
}
function exitMovie(){
 if(originalEnv){[ui.hour,ui.weather,envRate]=originalEnv;originalEnv=null}
 ui.movie=null;demo=false;playing=false;rate=1;camera('home')
}
function reset(){ui.clearAnswers?.();ui.rememberReplay?.();if(demo)exitMovie();ui.time=0;ui.quakeClock=0;ui.quakeSeed=0;ui.quakeSnap=true;ui.sel=null;ui.compare=false;actions=[];playing=demo=false;rate=1;tab=0;camera('home')}
function resetEnd(i){ui.clearAnswers?.();actions=[];ui.time=0;ui.sel=i}
function add(kind,i){if(kind==='fail'&&actions.some(a=>a.kind===kind&&a.ids.includes(i)&&a.t===ui.time&&!a.service))return
 if(ui.time===180&&kind==='fail')resetEnd(i);actions.push({kind,ids:[i],t:ui.time,duration:120});playing=true;demo=false}
function command(cmd){
 if(cmd==='demoCenter')return ui.openDemos()
 if(extras.handle(cmd))return
 let match=cmd.match(/^(crew|generator|water)(\d+)$/)
 if(match){if(!feasible(actions,{kind:match[1],t:ui.time,ids:[+match[2]]},ui.config.cap,ui.config.funds))return modal('Resource unavailable','<p>Check funding and existing assignments in Recovery Intelligence.</p>');add(match[1],+match[2])}
 if(/^view[0-9]/.test(cmd)){camera('view',+cmd[4]);$('dialog').close()}
 if(cmd.startsWith('tab')){tab=+cmd[3];ui.sel=null;hidden=false;playing=false;$('aside').scrollTop=0}
 if(cmd.startsWith('layer')){let l=layers[+cmd[5]];ui.layers[l]=ui.layers[l]===false}
 switch(cmd){
 case 'back':case 'select':ui.sel=null;$('aside').scrollTop=0;break
 case 'panel':hidden=!hidden;break
 case 'tools':collapsed=!collapsed;break
 case 'day':ui.hour=ui.night>.5?12:21;envRate=1;if(actions.length)clockBase=atMinute(current(),-ui.time);break
 case 'env':return modal('Time & weather',`<label>Local time · IST <b id="readTime"></b><input aria-label="Time of day" id="hour" type="range" min="0" max="1439" value="${Math.floor(ui.hour*60)}"></label><label>Clock speed<select id="envRate">${[0,1,60,600,3600].map(v=>'<option value="'+v+'" '+(v===envRate?'selected':'')+'>'+(v===0?'Hold time':v===1?'Real time':v+'×')+'</option>').join('')}</select></label><div id="climateControls">${climateControls(ui)}</div><p>Flood and cyclone scenarios override local weather while active.</p>${B('Use current IST',Clock3,'now','Use current IST','wide')}${B('Done',null,'close','Done','primary wide')}`)
 case 'defaults':ui.tuning={};$('#climateControls').innerHTML=climateControls(ui);return
 case 'now':{ui.date=Math.floor((Date.now()+19800000)/86400000);let d=new Date(Date.now()+19800000);ui.hour=d.getUTCHours()+d.getUTCMinutes()/60;envRate=1;if(actions.length)clockBase=atMinute(current(),-ui.time);$('dialog').close()}break
 case 'views':return modal('Camera views',views.map((v,i)=>B(v,null,'view'+i,v,'wide')).join('')+'<p>Walk with WASD or arrow keys and drag to look around. Drag to interrupt automatic flight.</p>')
 case 'home':camera('home');break
 case 'in':case 'out':camera('zoom',cmd==='in'?.78:1.28);break
 case 'full':if(!ui.fullPending){ui.fullPending=true;Promise.resolve(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()).catch(()=>document.body.classList.toggle('present')).finally(()=>ui.fullPending=false)}break
 case 'play':if(demo&&elapsed>=90){elapsed=ui.movie=0;ui.time=0;camera('movie')}if(ui.time===180)ui.time=0;playing=!playing;break
 case 'restart':if(demo){elapsed=ui.movie=0;camera('movie')}ui.time=0;ui.quakeSeed=.35;ui.quakeSnap=true;playing=false;if(actions.length)ui.setMoment(clockBase,0,true);break
 case 'rewind':if(demo){exitMovie();hidden=small}ui.time=Math.max(0,ui.time-10);ui.quakeSeed=ui.time*.75+.35;ui.quakeSnap=true;if(actions.length)ui.setMoment(clockBase,ui.time,true);playing=false;break
 case 'speed':rate=({1:2,2:5,5:10,10:1})[rate];break
 case 'sound':muted=!muted;if(!muted){audio??=new AudioContext();audio.resume();ambient??=ambience(audio,ui);beep()}else audio?.suspend();break
 case 'scenario':return choose()
 case 'close':if($('#climateControls')&&actions.length)clockBase=atMinute(current(),-ui.time);$('dialog').close();break
 case 'clear':clockBase=null;reset();$('dialog').close();break
 case 'start':clockBase=current();ui.duration=+document.querySelector('dialog .duration').value;reset();scenario=+$('#case').value;actions=[disaster(scenario,$('#center').value===''?null:+$('#center').value,+$('#radius').value,+$('#severity').value,Math.round(Math.min(144,Math.max(1,+$('#duration').value))))];if($('#crewPlan').checked&&ui.duration){
 const event=actions[0]
 for(const i of event.ids.filter(i=>nodes[i].repair+30<event.duration).sort((a,b)=>nodes[b].weight-nodes[a].weight||nodes[b].children.length-nodes[a].children.length||nodes[b].pop-nodes[a].pop).slice(0,Math.min(3,ui.config.cap[0],Math.floor(ui.config.funds/6))))actions.push({kind:'crew',ids:[i],t:30})
 }playing=true;$('dialog').close();break
 case 'demo':if(demo){exitMovie();hidden=small;break}reset();originalEnv=[ui.hour,ui.weather,envRate];elapsed=ui.movie=0;previous=performance.now();ui.hour=solarDay(ui.date).set-.55;ui.weather=1;demo=playing=true;scenario=0;hidden=true;ui.layers={};actions=[{...disaster(0,null,0,2,120),t:30},{t:68,kind:'crew',ids:[15]}];camera('movie');break
 case 'compare':ui.compare=!ui.compare;if(small&&ui.compare)hidden=true;break
 case 'fail':if(!actions.length||ui.time===180)clockBase=atMinute(current(),ui.time===180?0:-ui.time);scenario=-1;add('fail',ui.sel);camera('focus',nodes[ui.sel]);break
 case 'restore':add('restore',ui.sel);break
 case 'settings':return modal('Simulation settings',`<button data-ten="Preferences">Accessibility · Language · Why CascadeIQ?</button><label>Impact demonstration ${durationSelect(ui.duration)}</label><p>Predict the Cascade. Protect the City.</p>${ui.gfx?graphics(ui):'3D unavailable'}<p>Drag to orbit, right-drag to pan, scroll to zoom. Select a site to trace its suppliers. Double-click to focus.</p><p>DIS04 · Fictional educational planning simulation. Each minute, services check their suppliers and consume reserves during outages. Resilience weights service states by criticality. People served are synthetic, distinct cohorts. Capacity is expressed in service units.</p><a href="classic.html">Open original 2D simulator</a>${B('Export report',Download,'export','Export incident report','wide')}`)
 case 'export':{let a=document.createElement('a');a.download='Nayapur-'+ui.time+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({simulation:'Nayapur · fictional planning exercise',portfolio:ui.portfolio,resources:ui.config,minute:ui.time,actions,statuses,...ui.sim},null,2)]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}break
 }
 render()
}
function beep(){if(muted)return;let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.04,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.25);o.start();o.stop(audio.currentTime+.26)}
let held=null
document.addEventListener('pointerdown',e=>{held=e.target.closest('button');held?.classList.add('pressed')},true)
for(const k of ['pointercancel','pointerup','blur'])window.addEventListener(k,()=>{held?.classList.remove('pressed');held=null},true)
document.addEventListener('keydown',e=>{if(e.target.matches?.('[data-log]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}})
document.onclick=e=>{let row=e.target.closest('[data-log]');if(row)return ui.openReplay?.(ui.sel??+row.dataset.log,+row.dataset.time);let b=e.target.closest('button');if(!b)return;if(b.dataset.cmd)command(b.dataset.cmd);if(b.dataset.id){let id=+b.dataset.id;pick(id);camera('focus',nodes[id])}}
document.oninput=e=>{let a=e.target;if(a.closest('#decision,#tourBar,#previewBar'))return;if(a.dataset.tune!=null){ui.tuning[a.dataset.tune]=+a.value;a.previousElementSibling.value=a.value+a.dataset.unit;return}
 if(a.id==='hour'){ui.hour=+a.value/60;ui.refreshWater=true;return}
 if(a===document.querySelector('#track input')){if(demo){exitMovie();hidden=small}playing=false;ui.time=+a.value;ui.quakeSeed=ui.time*.75+.35;ui.quakeSnap=true;if(actions.length)ui.setMoment(clockBase,ui.time,true);render()}if(a.type==='search'){query=a.value;listing()}}
document.onchange=e=>{let a=e.target;if(a.closest('#decision'))return;if(a.classList.contains('duration'))ui.duration=+a.value;if(['region','season','weather','localDate'].includes(a.id)){
 if(a.id==='localDate'){if(a.value)ui.date=Math.floor(a.valueAsNumber/86400000)}
 else ui[a.id]=+a.value
 ui.tuning={};$('#climateControls').innerHTML=climateControls(ui)
 }if(a.id==='envRate')envRate=+a.value;if(a.id==='filter'){filter=a.value;listing()}if(a.dataset.graphic)adjust(ui,a);if(a.id==='strategy'){strategy=a.selectedIndex;render()}if(a.id==='case')$('#radius').selectedIndex=[1,2,3].includes(+a.value)?1:0}
const extras=intelligence(ui,{camera,render,read:()=>({actions,t:ui.time,scenario,playing,tab}),pause:()=>{playing=false},open:i=>{hidden=false;playing=false;tab=i;ui.compare=false;render()},restore:(p)=>{playing=p.playing;tab=p.tab;render()},apply:tasks=>{actions=[...actions,...tasks];tab=2;ui.sel=null;hidden=small;playing=true;render()},select:i=>{ui.sel=i;hidden=false;render();camera('focus',nodes[i])},icon:I})
$('#ticks').innerHTML=Array.from({length:7},(_,i)=>'<span>'+clock(i*30)+'</span>').join('')
render()

function movieLabel(s){
 const d=s.data[2],p=s.data[15],peak=Math.max(...s.history.map(h=>h.pop))
 return elapsed<10?'Nayapur  /  Sunset flyover':elapsed<20?'Dusk  /  Streetlights switching on':elapsed<30?'Nayapur Power Station  /  '+statuses[p.state]:elapsed<40?'Grid outage  /  '+fmt(s.pop)+' affected':elapsed<55?'City Hospital  /  '+statuses[d.state]:elapsed<70?'Hospital generator  /  '+d.left+' min reserve':elapsed<85?'Repair crew dispatched  /  '+s.up+' services online':fmt(peak-s.pop)+' reconnected  /  '+s.score+' resilience  /  '+s.up+' online'
}
const env=document.createElement('button');env.id='environment';env.dataset.cmd='env';env.title='Time & weather';$('section').append(env)
const cycloneInset=document.createElement('div');cycloneInset.id='cycloneInset';cycloneInset.hidden=true
cycloneInset.innerHTML='<div class="cycloneHead"><b>CYCLONE RADAR</b><small>VORTEX</small></div><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="44" class="ring"/><circle r="29" class="ring"/><circle r="14" class="ring"/><path d="M-46 0H46M0-46V46" class="cross"/><g class="spiral"><path d="M4,0 C14,-4 26,6 30,22 C18,12 10,6 3,3 Z" fill="#5fe9ff88"/><path d="M-4,0 C-14,4 -26,-6 -30,-22 C-18,-12 -10,-6 -3,-3 Z" fill="#5fe9ff88"/><path d="M0,4 C4,14 -6,26 -22,30 C-12,18 -6,10 -3,3 Z" fill="#38b6ff70"/><path d="M0,-4 C-4,-14 6,-26 22,-30 C12,-18 6,-10 3,-3 Z" fill="#38b6ff70"/><circle r="30" fill="none" stroke="#7cf2ff55" stroke-width="5" stroke-dasharray="16 11"/><circle r="18" fill="none" stroke="#aef8ff88" stroke-width="4" stroke-dasharray="11 8"/><circle r="5.5" fill="#071321" stroke="#9cf6ff" stroke-width="2"/></g></svg><div class="cycloneMeta">122 km/h · 968 hPa</div>'
$('section').append(cycloneInset)
let clockBase,priorClock
const current=()=>({date:ui.date,hour:ui.hour})
ui.captureClock=()=>{priorClock=current();return clockBase||current()}
ui.setMoment=(base,t,snap)=>{if(!base)return;Object.assign(ui,atMinute(base,t));if(snap)ui.sync=true}
ui.releaseClock=example=>{if(example&&priorClock)Object.assign(ui,priorClock)}

ui.localTime=()=>displayTime()+' · '+seasons[season(ui)]+' · '+weather[conditions(ui)]
function displayTime(){
 let d=new Date(ui.date*86400000)
 return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'})+' · '+clock(Math.floor(ui.hour*60))+' IST'
}
setInterval(()=>{
 let now=performance.now(),dt=(now-previous)/1000;previous=now
 if(demo){
 if(playing){
 elapsed=Math.min(90,elapsed+dt*rate);ui.movie=elapsed
 ui.hour=solarDay(ui.date).set-.55+Math.min(elapsed,10)*.047+Math.max(0,Math.min(10,elapsed-10))*.218
 let minute=Math.floor(elapsed<40?elapsed:elapsed<70?40+(elapsed-40)*28/30:68+(elapsed-70)*4)
 if(elapsed>=90)playing=false
 if(minute!==ui.time||!playing){ui.time=minute;render()}
 }
 }else if(!ui.work&&!ui.replay&&(!actions.length||!playing)){ui.hour+=dt*envRate/3600;if(ui.hour>=24){ui.hour%=24;ui.date++}}
 let time=displayTime(),wNow=conditions(ui),state=weather[wNow]
 let signature=time+state+(ui.night>.5);if(env.dataset.key!==signature){env.dataset.key=signature;env.innerHTML=I(ui.night>.5?Moon:Sun,16)+'<span>'+time+'</span> '+state+I(ChevronDown,13)}
 cycloneInset.hidden=wNow!==15||demo
 if(!cycloneInset.hidden){const gust=Math.round((ui.wind||8)*13);cycloneInset.lastElementChild.textContent=gust+' km/h · '+(988-Math.min(34,Math.round(gust*.18)))+' hPa'}
 if($('#readTime')){const d=solarDay(ui.date);$('#readTime').textContent=time+' · ↑ '+hhmm(d.rise)+' ↓ '+hhmm(d.set)}
 if($('#film[open] .local'))$('#film .local').textContent=ui.localTime()
},100)
setInterval(()=>{if(!playing||demo)return;let old=ui.sim.count[2];ui.time=Math.min(180,ui.time+rate);if(ui.time===180)playing=false;if(actions.length)ui.setMoment(clockBase,ui.time,false);render();if(ui.sim.count[2]>old)beep()},750)
import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,FogExp2,BoxGeometry,CylinderGeometry,IcosahedronGeometry,MeshBasicMaterial,MeshLambertMaterial,Mesh,CanvasTexture,Color} from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
ui.clockOrigin=()=>clockBase||current()
ui.activeIncident=activeIncident
window.closeupAPI={replayKit,scenarios,isPlaying:()=>playing,durationSelect,storyboard,camera,views,T:{WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,FogExp2,BoxGeometry,CylinderGeometry,IcosahedronGeometry,MeshBasicMaterial,MeshLambertMaterial,Mesh,CanvasTexture,Color,OrbitControls},ui,simulate,disaster,nodes,get:()=>actions,pause:()=>{playing=false;ui.simPlaying=false},move:t=>{ui.time=t;ui.quakeSeed=t*.75+.35;ui.quakeSnap=true;render()},play:()=>{playing=true;ui.simPlaying=true}}

import {ten} from './ten.js'
ten(ui,{camera,render,command,load:(a,t=0,env,config,list)=>{
 extras.handle('select');reset();actions=structuredClone(a);ui.time=t;scenario=a.find(x=>x.kind==='fail')?.k??-1
 if(env){Object.assign(ui,structuredClone(env));envRate=0}
 if(config)Object.assign(ui.config,structuredClone(config))
 if(list)ui.setPortfolio(structuredClone(list))
 clockBase=current();ui.setMoment(clockBase,t,true);ui.sel=null;tab=0;render()
},trace:(i,t)=>{extras.handle('select');playing=false;ui.time=t;ui.setMoment(clockBase,t,true);ui.sel=i;render();command('xray');camera('focus',nodes[i])}})
install(ui,{camera,read:()=>playing,pause:()=>playing=false,resume:v=>playing=v,event:a=>{
 if(!actions.length)clockBase=atMinute(current(),-ui.time)
 actions=[...actions,{...a,t:ui.time}];playing=false;render()
}})
