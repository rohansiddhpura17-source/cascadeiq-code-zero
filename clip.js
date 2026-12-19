import {activeIncident} from './engine.js'
import {storage as localStorage} from './stability.js'
import {nodes,simulate,scenarios,statuses} from './engine.js'
import {B,select,fmt} from './ten.js'
import {download} from './science.js'
import {atMinute} from './seasons.js'
export function human(s){
 let d=s.data.find(d=>d.type==='hospital'&&d.generator&&d.output)
 if(d)return d.name+' is operating on backup power.'
 d=s.data.find(n=>n.type==='home'&&!n.services.power)
 if(d)return d.name+' has lost power.'
 d=s.data.find(n=>n.type==='home'&&n.pressure<1)
 if(d)return 'Water pressure has fallen at '+d.name+'.'
 d=s.data.find(n=>['bus','train'].includes(n.type)&&!n.output)
 return d?d.name+' is unavailable to commuters.':fmt(s.pop)+' simulated residents without service'
}
export function clip({tabs,commands,changes,u,api,box,$,message,draw,exit}){
 let duration=30,height=720,captions=true,url,blob,cancel,phase=''
 const mime=globalThis.MediaRecorder&&['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
 tabs.Replay=()=>'<h2>Quick Impact Intro</h2><p>10 seconds · active incident or example station failure</p>'+B('intro','Start intro')+B('fullDemo','Continue to Intelligence Demo')+B('exit','Return to simulator')+'<h2>Export Replay Clip</h2><div class="form10"><label>Seconds'+select('duration',[10,30,60,90],[10,30,60,90].indexOf(duration))+'</label><label>Quality'+select('quality',['720p','1080p','1440p'],[720,1080,1440].indexOf(height))+'</label><label>Captions'+select('caption',['Off','On'],+captions)+'</label><label>Presentation'+select('story',['Technical','Community impact'],+!!u.community)+'</label></div><p>Records only the rendered simulation. Keep this tab visible. '+(mime?'WebM · real-time capture':'WebM unavailable on this device')+'</p>'+B('record',url?'Retry':'Export Replay Clip')+(url?B('video','Download WebM')+'<video style="width:100%" controls src="'+url+'"></video>':'')+'<p>'+phase+'</p>'
 changes.duration=v=>duration=[10,30,60,90][v];changes.quality=v=>height=[720,1080,1440][v];changes.caption=v=>captions=!!v;changes.story=v=>{u.community=!!v;localStorage.setItem('iq.story',v)}
 commands.fullDemo=()=>{exit(false);api.command('intelligence')}
 commands.video=()=>download('CascadeIQ.webm',blob)
 commands.intro=()=>start(true);commands.record=()=>start(false)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)u.abortCapture?.('Capture stopped while the tab was hidden. Retry with this tab visible.')})
 commands.skip=()=>cancel?.(true);commands.expand=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 box.addEventListener('cancel',e=>{if(cancel){e.preventDefault();e.stopImmediatePropagation();cancel(true)}},true)
 function start(intro){
 if(!intro&&!mime)return message('WebM encoding unavailable')
 if(!document.querySelector('#map canvas'))return message('Requires a WebGL city')
 if(cancel)return
 let existingFull=document.fullscreenElement,secs=intro?10:duration,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),rec,stream,chunks=[]
 canvas.height=intro?720:height;canvas.width=canvas.height*16/9
 if(!intro){try{stream=canvas.captureStream(30);rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:height*7500})}catch{stream?.getTracks().forEach(t=>t.stop());return message('Recording unavailable. Try 720p or a different browser.')}rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}}
 const save=Object.fromEntries('date hour minute incident replay replayPlaying replayActions compare preview layout xray highlight sel inspect quakeSeed quakeSnap quakeClock heatLayer frameReady'.split(' ').map(k=>[k,u[k]])),view=u.captureView(),origin=u.clockOrigin()
 const actions=structuredClone(u.actions.some(a=>a.kind==='fail')?u.actions:[closeupAPI.disaster(0,null,0,2,120)])
 const root=actions.filter(a=>a.kind==='fail').sort((a,b)=>a.t-b.t)[0],label=(u.actions.length?'':'Example · ')+(scenarios[root.k]||nodes[root.ids[0]].name),full=simulate(actions,180),peak=full.history.findIndex(x=>x.pop===Math.max(...full.history.map(h=>h.pop))),mid=Math.min(180,Math.max(root.t+5,peak))
 let last=-2,chapter=-1,startTime,stopped=false,frames=0
 box.innerHTML='<div id="output10"></div><progress max="'+secs+'"></progress>'+B('skip',intro?'Skip':'Cancel recording')+B('expand','Fullscreen')+'<output></output>';$('#output10').append(canvas);box.scrollTop=0
 Object.assign(u,{compare:false,preview:null,layout:0,replay:simulate([],0),replayPlaying:true,replayActions:[],xray:0,heatLayer:0,incident:null,minute:0,inspect:null,sel:null,highlight:null})
 if(intro)u.hour=22
 api.camera('view',u.reduced?0:3)
 function finish(abort=false,error=''){
 if(stopped)return
 if(!existingFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 stopped=true;cancel=null;clearTimeout(timer);Object.assign(u,save);u.abortCapture=null;u.restoreView(view)
 let complete=()=>{
 stream?.getTracks().forEach(t=>t.stop())
 if(!intro&&!abort&&chunks.length){if(url)URL.revokeObjectURL(url);blob=new Blob(chunks,{type:'video/webm'});url=URL.createObjectURL(blob)}
 phase=error||(abort?'Stopped':intro?'Intro complete':chunks.length?'Recorded '+frames+' frames · '+secs+' s':'No output. Retry at 720p.')
 draw()
 }
 if(rec&&rec.state!=='inactive'){rec.onstop=complete;rec.stop()}else complete()
 }
 let timer=setTimeout(()=>finish(true,'Capture timed out. Keep this tab visible.'),(secs+12)*1000)
 cancel=finish;u.abortCapture=msg=>finish(true,msg)
 if(rec)rec.onerror=()=>finish(true,'Encoder failed. Retry at 720p.')
 u.frameReady=source=>{
 try{
 const now=performance.now();if(!startTime){startTime=now;rec?.start(1000)}
 let t=(now-startTime)/1000,ratio=t/secs,step=intro?Math.min(4,Math.floor(t/2)):[5,10,17,23,28].filter(v=>ratio*30>=v).length
 let a=intro?[0,2,4,6,8,10]:[0,5,10,17,23,28,30],f=Math.min(1,(ratio*a.at(-1)-a[step])/(a[step+1]-a[step]))
 let m=step===0?-1:step===1?root.t:step===2?Math.round(root.t+(mid-root.t)*f):intro||step===3?mid:step===4?Math.round(mid+(180-mid)*f):180
 let s=u.replay
 ctx.fillStyle='#041020';ctx.fillRect(0,0,canvas.width,canvas.height)
 let scale=Math.min(canvas.width/source.width,canvas.height/source.height),w=source.width*scale,h=source.height*scale
 ctx.drawImage(source,(canvas.width-w)/2,(canvas.height-h)/2,w,h)
 ctx.save();ctx.scale(canvas.height/720,canvas.height/720);ctx.fillStyle='#071421dc';ctx.fillRect(0,0,1280,61);ctx.fillRect(0,610,1280,110)
 ctx.fillStyle='#6cf3e4';ctx.font='bold 23px Arial';ctx.fillText(u.tr('CascadeIQ    /    FICTIONAL SIMULATION     •     '+label),36,40,1190)
 ctx.fillStyle='white';ctx.font='bold 31px Arial'
 let line=step===0?'Nayapur · All services operational':step===1?nodes[root.ids[0]].name+' · '+statuses[s.data[root.ids[0]].state]:step===2?s.count[1]+' facilities at risk · '+s.count[2]+' failed':step===3&&u.community?human(s):step===3?s.critical+' essential facilities online':step===4&&!intro?'Scheduled outcome · '+s.up+' services online':'Resilience 100 → '+s.score+'   /   '+fmt(s.pop)+' affected'
 if(captions||intro)ctx.fillText(u.tr?.(line)||line,36,655,1200)
 ctx.font='22px Arial';ctx.fillText(u.tr((last<0?'Before incident':'T+'+last+' min')+'     /     '+s.score+' resilience     /     '+fmt(s.pop)+' residents affected     /     '+s.up+' online'),36,694)
 ctx.restore();frames++;$('progress').value=t;$('output').textContent=Math.min(secs,Math.floor(t))+' / '+secs+' s'
 if(t>=secs)return finish()
 if(m!==last){
 if(m>=0){u.replay=simulate(actions,m,false,last>=0&&m>last?{seed:s}:{});u.replayActions=actions;u.minute=m;u.incident=activeIncident(actions,m,u.replay.data);if(!intro)Object.assign(u,atMinute(origin,m))}
 last=m
 }
 if(step!==chapter){chapter=step;let target=u.replay.data.find(n=>n.state&&['hospital','home','water'].includes(n.type))
 if(step===1)api.camera('focus',nodes[root.ids[0]])
 if(step===2){u.xray=1;api.camera('view',0)}
 if(step===3){u.xray=0;api.camera('focus',target||nodes[root.ids[0]])}
 if(step===4&&!u.reduced)api.camera('view',8)
 }
 }catch(e){finish(true,e.message)}
 }
 }
}
