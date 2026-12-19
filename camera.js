import {terrain,elevation,eye} from './terrain'
import * as T from 'three'
const V=T.Vector3
export const views=['City overview','Satellite','Isometric','Drone flyover','Street level','Walkthrough','Inspect facility','Auto tracking','Cinematic orbit','Skyline · Sun and moon']
export function rig(ui,camera,controls,home,origin,nodes){
 let grounded=false,velocity=0,zoom=1,goal,aim,start,from,look,mode=0,n=nodes[15],keys={},yaw=0,pitch=0,prior=0,auto=true,lastTrack
 const land=terrain(),safe=camera.position.clone()
 let peak=0,manualUntil=0,walkPointer
 controls.minDistance=.6;controls.minPolarAngle=.018;controls.maxPolarAngle=Math.PI*.495
 controls.domElement.addEventListener('pointerdown',e=>{if(mode===5){stop();walkPointer=e.pointerId;controls.domElement.setPointerCapture?.(walkPointer)}})
 controls.domElement.addEventListener('pointerup',()=>walkPointer=null)

 const stop=()=>{goal=null;ui.focusId=null;auto=false;manualUntil=performance.now()+5200;ui.override?.();if(mode!==5)mode=-1}
 controls.addEventListener('start',stop)
 window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,select,textarea,[contenteditable]')||document.querySelector('dialog[open]:not(#film):not(#demoHub)'))return
 const key=e.key.toLowerCase()
 if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key))return
 e.preventDefault()
 if(!e.repeat){
 if(mode!==5||goal){
 const dir=camera.getWorldDirection(new V())
 yaw=Math.atan2(dir.x,-dir.z);pitch=Math.asin(T.MathUtils.clamp(dir.y,-.95,.95))
 grounded=camera.position.y<=elevation(camera.position.x,camera.position.z)+eye+.05;stop();mode=5;controls.enabled=false
 }
 keys[key]=true;ui.walkInput=true
 }
 })
 window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;ui.walkInput=Object.values(keys).some(Boolean)})
 const release=()=>{keys={};ui.walkInput=false;velocity=0;walkPointer=null}
 window.addEventListener('blur',release)
 document.addEventListener('visibilitychange',release)
 controls.domElement.addEventListener('pointercancel',release)
 controls.domElement.addEventListener('pointermove',e=>{if(mode===5&&(e.buttons||walkPointer===e.pointerId)){yaw-=e.movementX*[.002,.0035,.005,.008,.012][ui.gfx.mouse];pitch=T.MathUtils.clamp(pitch-e.movementY*[.002,.0035,.005,.008,.012][ui.gfx.mouse],-1,1)}})
 function pose(pos,target,duration=1.65){
 camera.zoom=1;camera.updateProjectionMatrix();zoom=1;from=camera.position.clone();look=controls.target.clone();goal=land.bound(pos.clone());aim=land.bound(target.clone())
 goal.y=Math.max(goal.y,land.top(goal.x,goal.z)+.04)
 peak=Math.max(goal.y,from.y)
 let sample=new V()
 for(let i=0;i<=120;i++){sample.lerpVectors(from,goal,i/120);peak=Math.max(peak,land.top(sample.x,sample.z)+1.4)}
 start=ui.movie??performance.now()/1000;ui.flightSeconds=duration
 }
 function view(which,node){
 release();grounded=which===5;mode=which;auto=true;n=node||nodes[ui.inspect??ui.sel??ui.incident?.ids[0]??15];controls.enabled=mode!==5
 let v=new V(n.x,2,n.z),off=new V(3.4,4.3,8.5)
 if(n.id===15)off.set(5.85,4.8,7.1);if(camera.aspect<1)off.multiplyScalar(1.23)
 ui.focusId=mode===6||mode===4?n.id:null
 if(mode===6){
 const box=ui.facilityBoxes[n.id]
 const center=box&&!box.isEmpty()?box.getCenter(new V()):v
 const size=box&&!box.isEmpty()?box.getSize(new V()):new V(6,4,6)
 center.y=Math.max(.8,center.y)
 const host=controls.domElement.parentElement
 const aspect=host.clientWidth/Math.max(1,host.clientHeight)/(ui.preview||ui.compare?2:1)
 const fov=Math.tan(camera.fov*Math.PI/360)
 const elevationAngle=n.id===16?.31:n.id===15?.44:(n.id===0||n.id===8)?.41:n.type==='water'?(n.id===5?.36:.66):n.type==='radio'?.22:n.type==='hospital'?.185:(n.type==='train'||n.type==='bus')?.32:(['fire','school','building','factory'].includes(n.type))?.27:n.type==='home'?.30:.38
 const az=n.id===16?.48:n.id===15?.44:n.type==='hospital'?.21:(n.type==='train'||n.type==='bus')?.29:(['fire','school','building'].includes(n.type))?.25:.38
 if(n.type==='hospital')center.y=Math.max(1.18,center.y*.82)
 const width=size.x*Math.cos(az)+size.z*Math.sin(az)
 const depth=size.z*Math.cos(az)+size.x*Math.sin(az)
 const height=size.y*Math.cos(elevationAngle)+depth*Math.sin(elevationAngle)
 const pad=n.id===16?1.18:n.type==='radio'?1.13:1.08
 const range=Math.max(width/aspect,height)/(2*fov)*pad+depth*.36
 let best,score=Infinity
 for(const a of [az,-az,0,.76,-.76]){
 const pos=center.clone().addScaledVector(new V(Math.sin(a)*Math.cos(elevationAngle),Math.sin(elevationAngle),Math.cos(a)*Math.cos(elevationAngle)),range)
 land.bound(pos)
 const original=pos.y
 for(let j=1;j<=16;j++){
 const u=j/16,x=center.x+(pos.x-center.x)*u,z=center.z+(pos.z-center.z)*u
 if(Math.abs(x-n.x)<4.35&&Math.abs(z-n.z)<4.35)continue
 pos.y=Math.max(pos.y,center.y+(land.top(x,z)+.32-center.y)/u)
 }
 if(pos.y-original<score){score=pos.y-original;best=pos}
 }
 pose(best,center,ui.shotLength?Math.min(2,ui.shotLength*.55):1.65)
 }
 else if(mode===4&&n.type==='hospital')pose(new V(n.x+.15,.46,n.z+5.45),new V(n.x,.94,n.z+2.91))
 else if(mode===9)pose(new V(0,20,25),new V(0,19,0))
 else if(mode===0)pose(home,origin)
 else if(mode===1)pose(new V(0,123,.2),new V())
 else if(mode===2)pose(new V(48,52,48),new V())
 else if(mode===3)pose(new V(0,27,50),new V(0,3,0))
 else if(mode===4&&n.id===15)pose(new V(-13.4,.34,4.59),new V(-6.5,1.04,3.53))
 else if(mode===4||mode===5){yaw=-.28;pitch=.17;pose(new V(n.id===16?0:n.x+1.38,.2,n.id===16?10:n.z+4.92),new V(n.x,1.1,n.z+.6))}
 else {
 if(n.type==='home'||n.type==='office')off.set(6,8,9)
 pose(v.clone().add(off),v,ui.shotLength?Math.min(2.75,ui.shotLength*.6):1.65)
 }
 }
 ui.captureView=()=>({position:(goal||camera.position).clone(),target:(goal&&aim?aim:controls.target).clone(),mode,n,grounded,yaw,pitch,auto,scale:camera.zoom,enabled:controls.enabled,focus:ui.focusId})
 ui.restoreView=s=>{
 if(!s)return
 release();goal=null;zoom=1;auto=s.auto;mode=s.mode;n=s.n;grounded=s.grounded;yaw=s.yaw;pitch=s.pitch
 controls.enabled=s.enabled;ui.focusId=s.focus
 camera.zoom=s.scale;camera.updateProjectionMatrix()
 safe.copy(s.position);camera.position.copy(s.position);controls.target.copy(s.target);camera.lookAt(s.target);camera.updateMatrixWorld()
 }
 let shot=-1
 function frame(t){
 let dt=Math.min(.08,t-prior);prior=t;controls.rotateSpeed=[.42,.72,1,1.35,1.8][ui.gfx.orbit];controls.dampingFactor=1-Math.exp(-7*dt)
 let s=ui.movie
 if(!auto&&mode!==5&&s!=null&&performance.now()>manualUntil){auto=true;shot=-1}
 if(s!=null&&auto){
 let j=s<20?0:s<40?1:s<55?2:s<70?3:s<83?4:5
 if(shot!==j){shot=j
 let [pos,target,duration]=[
 [[-5,19,51],[0,4,-7],19],
 [[-4.15,6.8,7.1],[-10,2.6,0],9],
 [[14,10,12],[20,2,0],14],
 [[21.5,2.2,5.75],[20,1.68,.55],6],
 [[25,9,15],[20,2,0],11],
 [[29,20,52],[0,4,-5],6]][j]
 pose(new V(...pos),new V(...target),duration)
 }
 }else if(s==null)shot=-1
 if(mode===7&&ui.movie==null){
 let event=(ui.replay||ui.sim).log.find(e=>e.state===2&&nodes.slice(0,21).some(d=>e.s.startsWith(d.name+' · ')))
 let candidate=nodes.find(d=>event?.s.startsWith(d.name+' · '))
 if(candidate&&lastTrack!==candidate){lastTrack=candidate;view(7,candidate)}
 }
 if(goal&&ui.tourPaused&&ui.shotLength){start+=dt}
 if(goal){
 let u=Math.min(1,Math.max(0,((ui.movie??t)-start)/ui.flightSeconds)),e=u*u*(3-2*u)
 const ease=x=>{let a=T.MathUtils.clamp(x,0,1);return a*a*(3-2*a)}
 camera.position.lerpVectors(from,goal,ease((u-.22)/.56));controls.target.lerpVectors(look,aim,e)
 camera.position.y=from.y+(peak-from.y)*ease(u/.24)+(goal.y-peak)*ease((u-.76)/.24)
 if(ui.flightSeconds>6)camera.position.y+=Math.sin(e*Math.PI)*4
 if(u>=1)goal=null
 }else if(mode===5){
 let dir=new V(Math.sin(yaw),0,-Math.cos(yaw)),side=new V(-dir.z,0,dir.x)
 const step=dir.multiplyScalar((keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)).addScaledVector(side,(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0))
 velocity=step.lengthSq()?velocity+(1-velocity)*(1-Math.exp(-dt*32)):0
 camera.position.addScaledVector(step.normalize(),dt*velocity*[.15,.32,.7,1.4,2.5][ui.gfx.speedWalk])
 const floor=elevation(camera.position.x,camera.position.z)+eye
 if(grounded)camera.position.y=floor
 controls.target.copy(camera.position).add(new V(0,0,-1).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(pitch,-yaw,0,'YXZ'))))
  }else if((mode===3||mode===8)&&ui.movie==null){
 camera.position.sub(controls.target).applyAxisAngle(new V(0,1,0),dt*.112).add(controls.target)
 }
 if(mode===9&&!goal&&ui.skyVector){
 const direction=ui.skyVector.clone();direction.y=Math.max(-.08,direction.y-.23)
 controls.target.lerp(camera.position.clone().addScaledVector(direction.normalize(),22),1-Math.exp(-dt*3.4))
 }
 if(!goal&&mode!==5&&mode!==9){
 if(Math.abs(zoom-1)>.001){let step=Math.pow(zoom,1-Math.exp(-dt*12));camera.position.sub(controls.target).multiplyScalar(step).add(controls.target);zoom/=step}
 controls.update()
 }
 const walking=mode===5&&!goal&&grounded
 const qBefore=camera.position.clone();land.move(safe,camera.position,walking)
 if(mode===5&&!goal)controls.target.add(camera.position.clone().sub(qBefore))
 else land.bound(controls.target)
 safe.copy(camera.position)
 camera.up.set(0,1,0);camera.lookAt(controls.target)
 camera.updateMatrixWorld()
 }
 return {land,view,frame,command(action,arg){
 if(['movie','path','region'].includes(action))ui.focusId=null
 if(action==='movie'){shot=-1;mode=0;auto=true;controls.enabled=true;goal=null}
 else if(action==='region'){mode=0;controls.enabled=true;pose(home,origin,2.2)}
 else if(action==='path'){mode=6;controls.enabled=true;let [a,b]=arg,v=new V((a.x+b.x)/2,2,(a.z+b.z)/2),dist=Math.hypot(a.x-b.x,a.z-b.z);pose(v.clone().add(new V(5,13+dist*.77,13+dist*.42)),v,1.75)}
 else if(action==='view')view(+arg)
 else if(action==='zoom'){
 if(mode===5){camera.zoom=T.MathUtils.clamp(camera.zoom/arg,.8,2.5);camera.updateProjectionMatrix();return}
 stop();zoom=T.MathUtils.clamp(zoom*arg,.4,2.5)}
 else view(arg?6:0,arg)
 }}
}
