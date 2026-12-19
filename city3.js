import {status} from './stability.js'
import {overlay} from './heat.js'
import {canopy} from './signage'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {architecture} from './architecture'
import {pipeline} from './graphics'
import {asphalt} from './material'
import {water} from './water'
import {environment} from './environment'
import {rig} from './camera'
import {district} from './district'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {nodes,types} from './engine'
const V=T.Vector3,pi=Math.PI
export const palette={Electricity:'#ffcb53',Water:'#48acff',Telecom:'#c788ff',Transport:'#35e2ed',Healthcare:'#28e3b5',Response:'#ff952e',Emergency:'#ff952e',Backup:'#7bf3a0','Fire service':'#ff8959'}
export function city(el,ui,pick,icon){
 const canvas=document.createElement('canvas');el.prepend(canvas)
 let ctx
 try{ctx=canvas.getContext('webgl2',{antialias:true})}catch{ctx=null}
 if(!ctx){ui.fallback=true;canvas.remove();el.classList.add('fallback');el.insertAdjacentHTML('afterbegin','<p>WebGL unavailable · Select a service</p>'+nodes.map(n=>'<button data-id="'+n.id+'">'+n.name+'</button>').join(''));return ()=>{}}
 const renderer=new T.WebGLRenderer({canvas,context:ctx}),scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.055,380)
 let contextLost=false
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;window.closeupAPI?.pause();ui.abortCapture?.('Graphics interrupted. Retry after recovery.');status('Graphics paused. Waiting for WebGL recovery.')})
 canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;ui.sync=true;ui.refreshWater=true;ui.quakeSnap=true;status('Graphics restored. Resume when ready.')})
 const controls=new OrbitControls(camera,canvas)
 controls.enableDamping=true;controls.maxPolarAngle=1.43;controls.minDistance=12;controls.maxDistance=150;controls.screenSpacePanning=false
 const home=new V(24,23,57),origin=new V(0,3,-4)
 camera.position.copy(home);controls.target.copy(origin);controls.update()
 ui.facilityBoxes=nodes.map(()=>new T.Box3())
 const rigging=rig(ui,camera,controls,home,origin,nodes)
 let sky=new T.HemisphereLight(0xaacaff,0x596488,1.25),sun=new T.DirectionalLight(0xbadfff,1.35)
 sun.position.set(-35,60,24);scene.add(sky,sun)
 const lamps=Array.from({length:4},()=>{const l=new T.PointLight(0xffd494,0,3.4,2);scene.add(l);return l})
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:160});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00045
 sun.shadow.normalBias=.027;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 scene.fog=new T.FogExp2(0x162c51,.006)
 let seed=34
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const box=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,20),tree=new T.IcosahedronGeometry(1,1),disk=new T.PlaneGeometry()
 const flat=new T.MeshBasicMaterial(),lit=new T.MeshStandardMaterial({roughness:.78}),windows=new T.MeshStandardMaterial({roughness:.45,metalness:.13}),foliage=new T.MeshLambertMaterial()
 const response={value:new V()},epicenter={value:new T.Vector2()},heat={value:0},quake={value:0},night={value:1},wind={value:0},phase={value:0}
 foliage.onBeforeCompile=s=>{Object.assign(s.uniforms,{wind,phase});s.vertexShader='uniform float wind,phase;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x+=(.025+wind*.04)*(position.y+1.)*sin(phase*3.+instanceMatrix[3].z);')}
 const road=asphalt()
 const baseRoad=road.map,atlas={value:new T.DataTexture(new Uint8Array([255]),1,1,T.RedFormat)}
 atlas.value.needsUpdate=true
 let textureWorker
 const unavailable=()=>{textureWorker?.terminate();textureWorker=null;status('HD road textures unavailable. Using the city material.')}
 try{textureWorker=new Worker('material-worker.js');textureWorker.onerror=unavailable}catch{unavailable()}
 let streamed=0,hdTile,requested=0
 if(textureWorker)textureWorker.onmessage=({data:{kind,n,height,bytes}})=>{
 const map=new T.DataTexture(bytes,n,height||n,height?T.RedFormat:T.RGBAFormat)
 map.wrapS=T.RepeatWrapping;map.wrapT=height?T.ClampToEdgeWrapping:T.RepeatWrapping
 map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 map.anisotropy=renderer.capabilities.getMaxAnisotropy()
 if(kind==='road'){hdTile?.dispose();hdTile=map;streamed=n}
 else{atlas.value.dispose();atlas.value=map}
 }
 function stream(){
 const g=ui.gfx
 const n=g.texture<2?512:ui.quality>=5&&renderer.capabilities.maxTextureSize>=8192&&navigator.hardwareConcurrency>=8?4096:2048
 if(n>512&&requested<n){requested=n;textureWorker?.postMessage(n)}
 road.map=n>512&&hdTile?hdTile:baseRoad
 }
 

 windows.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{heat,quake,phase,epicenter,response});s.vertexShader='uniform vec3 response;uniform vec2 epicenter;uniform float heat,quake,phase;attribute float supply;varying vec3 coord; varying vec3 norm; varying float on;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 coord=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+instanceMatrix[3].xyz;
 norm=normal;on=supply;
 transformed.z+=.0004*heat*sin(phase*4.+coord.x*8.+coord.y*8.);`)
 s.uniforms.night=night;s.uniforms.atlas=atlas;s.fragmentShader='uniform sampler2D atlas;uniform float night;varying vec3 coord; varying vec3 norm; varying float on;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(abs(norm.y)<.5){
 vec2 grid=vec2(abs(norm.x)>.5?coord.z:coord.x,coord.y)*vec2(3.6,2.65);
 vec2 f=fract(grid);
 float r=fract(sin(dot(floor(grid),vec2(12.98,78.23))+floor(coord.x+coord.z)*.12)*43758.54);
 float ao=smoothstep(.0,1.2,coord.y);outgoingLight*=.65+.35*ao;
 outgoingLight*=.965+.035*fract(sin(dot(floor(coord.xz*115.+coord.y*94.),vec2(26.17,47.28)))*23154.);
 vec2 pixel=fwidth(grid);
 float fade=smoothstep(.23,1.55,max(pixel.x,pixel.y));
 float joint=step(.016,fract(grid.x*.5))*step(.022,fract(coord.y*1.34));
 float streak=1.-.045*smoothstep(.4,1.,sin(coord.x*9.3+coord.z*7.1))*exp(-coord.y*.45);
 vec3 concrete=outgoingLight*(.87+.13*joint)*streak;
 if(f.y<.10)outgoingLight*=.53;
 if(f.x>.18&&f.y>.29&&f.y<.94){
 vec3 refl=reflect(normalize(coord-cameraPosition),norm);
 outgoingLight=mix(vec3(.014,.036,.068),vec3(.36,.54,.67),smoothstep(-.4,.45,refl.y))*(1.-night*.94);
 float fresnel=.045+.955*pow(1.-clamp(abs(dot(normalize(coord-cameraPosition),norm)),0.,1.),5.);
 float reflected=texture2D(atlas,vec2(.5+atan(refl.x,refl.z)/6.283185,.13+refl.y*1.7)).r;
 outgoingLight*=mix(.77,1.42,fresnel)*mix(.42,1.,reflected);
 vec2 edge=max(pixel*.6,vec2(.002));
 vec2 bars=1.-smoothstep(vec2(.025,.018)-edge,vec2(.025,.018)+edge,abs(f-vec2(.56,.74)));
 outgoingLight*=1.-.7*max(bars.x,bars.y)*(1.-fade);
 outgoingLight*=.83+.17*sin(floor(grid.x)*.065+coord.y*.35);
 if(f.x<.23||f.y>.88)outgoingLight*=.52;
 float parallax=fract(f.x+refl.x*.26);
 float curtain=step(.68,r)*step(parallax,.44+.11*sin(f.x*34.));
 outgoingLight=mix(outgoingLight,vec3(.48,.38,.32)*(.65+.23*cos(parallax*73.))*(1.-night*.88),curtain);
 if(f.y<.48&&parallax>.39&&parallax<.78)outgoingLight*=.61;
 if(r>.49&&r>1.-on)outgoingLight+=mix(vec3(.29,.63,1.),vec3(1.,.57,.18),step(.68,r))*(r*r)*night*1.93;
 }
 outgoingLight=mix(outgoingLight,concrete*.71+vec3(.21,.14,.073)*night*on,fade*.79);
 }
 #include <opaque_fragment>`)
 }
 let cv=document.createElement('canvas');cv.width=cv.height=64
 let c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);['#ffffff','#ffffff55','#ffffff17','#ffffff00'].forEach((s,i)=>g.addColorStop([0,.12,.4,1][i],s));c.fillStyle=g;c.fillRect(0,0,64,64)
 const glow=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide})
 let batches={},obj=new T.Object3D(),id=-1
 function put(geo,mat,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,powered=false){
 let sector=(mat===windows||mat===lit||mat===foliage||mat===road||mat.userData.trim)&&w<15?Math.floor(x/45)+','+Math.floor(z/45):'all';let key=geo.id+'-'+mat.id+'-'+sector
 let b=batches[key]??={geo,mat,items:[]}
 if(mat===windows||mat===lit&&geo!==tree&&!(id===16&&w===11&&h===.4)){
 if(geo===box&&!rx&&!ry&&!rz)rigging.land.add(x,y,z,w,h,d)
 if(geo===round)rigging.land.add(x,y,z,2*w,h,2*d)
 if(geo.type==='LatheGeometry')rigging.land.add(x,2.7,z,3.13,5.3,3.13)
 }
 obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix()
 const facility=nodes[id]
 if(facility&&(mat===windows||mat===lit)&&y>.1&&Math.abs(x-facility.x)<4&&Math.abs(z-facility.z)<4&&w<=11&&d<=9){
 if(!geo.boundingBox)geo.computeBoundingBox()
 ui.facilityBoxes[id].union(geo.boundingBox.clone().applyMatrix4(obj.matrix))
 }
 b.items.push({matrix:obj.matrix.clone(),color:new T.Color(color),id,powered})
 }
 const B=(x,y,z,w,h,d,col,m=lit,p=false)=>put(box,m,x,y,z,w,h,d,col,0,0,0,p)
 const C=(x,y,z,r,h,col,m=lit)=>put(round,m,x,y,z,r,h,r,col)
 const lamp=(x,y,z,col,size=1)=>{B(x,y,z,.095,.09,.095,col,flat,true);put(disk,glow,x,y,z,size,size,1,col,-pi/2,0,0,true)}
 const beam=(x,y,z,X,Y,Z,w,col)=>{let a=new V(x,y,z),b=new V(X,Y,Z),v=b.clone().sub(a);obj.quaternion.setFromUnitVectors(new V(0,1,0),v.clone().normalize());let {x:i,y:j,z:k}=obj.rotation;put(box,lit,(x+X)/2,(y+Y)/2,(z+Z)/2,w,v.length(),w,col,i,j,k)}
 B(0,-.6,0,380,.6,380,0x182636)
 const heights={}
 const spires=[],loaded=[]
 const arch=architecture(B,C,put,beam,box,flat)
 arch.trim.userData.trim=arch.glass.userData.trim=true
 const turf=new T.MeshStandardMaterial({roughness:.98})
 const shrub=new T.DodecahedronGeometry(1,0)
 const leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=512
 const brush=leafCanvas.getContext('2d');brush.fillStyle='#91988b';brush.fillRect(0,0,512,512)
 for(let i=0;i<9400;i++){
 brush.fillStyle=['#aab394','#728368','#e5ebcd','#6d7859','#e0edc9'][i%5]
 brush.beginPath();brush.ellipse(256+Math.sin(i*244)*256,256+Math.cos(i*199)*256,3+i%5,2,i,0,pi*2);brush.fill()
 }
 const maxAniso=renderer.capabilities.getMaxAnisotropy()
 foliage.map=new T.CanvasTexture(leafCanvas);foliage.map.anisotropy=Math.min(8,maxAniso);turf.map=foliage.map
 const clouds={value:0}
 for(const mat of [road,lit,windows,turf]){
 const compile=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>String(mat.id)
 mat.onBeforeCompile=shader=>{
 compile.call(mat,shader)
 Object.assign(shader.uniforms,{clouds,skyTime:phase,wetness:wetU})
 shader.vertexShader='varying vec3 streetPoint;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n streetPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='varying vec3 streetPoint;uniform float clouds,skyTime,wetness;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 plane=streetPoint.xz;
 float shade=sin(plane.x*.173+skyTime*.11+sin(plane.y*.27))+cos(plane.y*.18+skyTime*.14);
 outgoingLight*=1.-clouds*.29*smoothstep(-.26,1.4,shade);
 ${mat===road?`
 float pools=smoothstep(.65,1.68,sin(plane.x*3.+cos(plane.y*2.))+sin(plane.y*4.+plane.x)) *wetness;
 outgoingLight=mix(outgoingLight,vec3(.09,.16,.24)+outgoingLight*.45,pools*.68);
 `:''}
 #include <opaque_fragment>`)
 }
 }
 const wetU={value:0}

 function building(x,z,w,h,d,color){
 B(x,h/2+.1,z,w,h,d,color,windows)
 B(x,h+.13,z,w+.05,.12,d+.05,0x738399)
 B(x,h+.31,z,w*.46,.3,d*.55,0x46566e)
 if(id>=0){
 if(h>1&&w<4&&id!==2&&id!==10&&id!==13)arch.roof(x,z,w,h,d,id)
 for(let a of [-1,1]){
 B(x+a*w*.46,h+.26,z,.055,.22,d,0xb9b3a7)
 B(x,h+.26,z+a*d*.46,w,.22,.052,0xb9b3a7)
 }
 B(x,.31,z+d*.5,.34,.48,.07,0x243b4b)
 for(let u=0;u<3;u++)B(x,.12+.039*u,z+d*.5+.14-u*.055,.5,.052,.075,0xaca89f)
 if(w<3){
 C(x-w*.48,h*.5,z+d*.51,.022,h,0x645d57,arch.trim)
 for(let side of [-1,1])B(x+side*.205,.35,z+d*.5+.04,.038,.55,.084,0xaca69a,arch.trim)
 B(x,.63,z+d*.5+.079,.52,.045,.19,0x515d68,arch.trim)
 for(let stripe=0;stripe<3;stripe++)B(x+w*.26,h+.34+stripe*.12,z-d*.3,.371,.016,.057,0x778084,arch.trim)
 
 if(x>0&&z<0)for(let sign of [-1,1])B(x+sign*w*.485,h*.5,z+d*.5,.072,h,.08,0x99aebf)
 if(x<0&&z>0)B(x-w*.43,h*.5,z+d*.51,.12,h,.11,0x954e39)
 C(x+w*.26,h+.42,z-d*.3,.175,.5,0x2f3943)
 for(let j=.68;j<h-.36;j+=.85){
 B(x,j,z+d*.51,w*.87,.055,.28,0xc3b49f)
 B(x,j+.12,z+d*.51+.12,w*.87,.14,.035,0x96a4ab)
 }
 }
 }
 if(h>6){B(x,h+.63,z,.05,.7,.05,0xabc4ce);lamp(x,h+1,z,0xff462f,.7)}
 }
 const tower=new T.LatheGeometry([[1.52,0],[1.55,.35],[1.15,1.6],[.95,3],[.98,4],[1.1,5],[1.16,5.12],[1.05,5.12],[.9,4]].map(p=>new T.Vector2(...p)),32)
 for(let x=-100;x<=100;x+=10)for(let z=-100;z<=100;z+=10){
 if(!x)continue
 let n=nodes.find(n=>n.x===x&&n.z===z);id=n?.id??-1
 let near=id>=0,H=2
 B(x,-.17,z,10,.34,10,0x34373c,road)
 B(x,.036,z,8.48,.08,8.48,rnd()>.5?0x958b7d:0x78807c)
 if(near){
 arch.block(n,x,z)
 B(x+4.12,.45,z+4.12,.043,.89,.043,0x38444f)
 B(x+4.12,.95,z+4.12,.12,.29,.12,0x162030)


 for(let i=-3;i<=3;i++){
 B(x+3.89,.036,z+5,.17,.015,.093,0xddd7c6,flat)
 B(x+5+i*.19,.035,z+3.89,.094,.014,.42,0xddd7c6)
 B(x+3.89,.035,z+5+i*.19,.42,.014,.094,0xddd7c6)
 }
 for(let i of n.type==="hospital"?[-3,-1.65,3]:[-3,0,3]){
 if(id===15&&i<0)continue
 B(x+i,.49,z+4.14,.033,.96,.033,0x495360)
 B(x+i,.98,z+4.33,.038,.035,.42,0x73808b)
 lamp(x+i,.96,z+4.53,0xffce78,2.4)
 }
 for(let s=-4;s<=4;s+=1){
 B(x+s,.03,z+5,.5,.015,.036,0xb5a87a);B(x+5,.03,z+s,.036,.015,.5,0xb5a87a)
 if(!(s%4)){lamp(x+s,.16,z+4.28,0xffac4c,2.1);lamp(x+4.28,.16,z+s,0xffad46,2.1)}
 }
 for(let i=0;i<20;i++){
 let a=x+rnd()*7.8-3.9,b=z+(i%2?1:-1)*3.78
 if((n?.type==='hospital'||id===15)&&b>z)continue
 B(a,.34,b,.08,.56,.082,0x564533)
 let h=.42+rnd()*.4
 if(i%4===0){
 for(let sign of [-1,1])put(box,arch.trim,a+sign*.073,h*.76,b,.034,.31,.04,0x644934,0,0,-sign*.5)
 put(shrub,foliage,a,.19,b+.23,.19,.135,.15,0x719045)
 if(i%8===0)put(shrub,foliage,a+.04,.29,b+.25,.07,.062,.066,0xed6180)
 }
 for(let q=0;q<4;q++)put(tree,foliage,a+Math.sin(q*2.1)*.16,h+.06-q*.055,b+Math.cos(q*2.1)*.16,.21+(i%3)*.04,i%3===1?.51:.32,.25,[0x57732b,0x44612a,0x254a26,0x365429][q])
 }
 }
 if(id===15){
 H=5.4
 for(let j=-3;j<=3;j++){
 B(x+j,.45,z-3.47,.57,.71,.65,0x627070)
 for(let l=0;l<6;l++)B(x+j-.24+l*.096,.48,z-3.11,.045,.62,.12,0x2b353e)
 C(x+j,.95,z-3.47,.08,.42,0x794839)
 }
 for(let a of [-1,1])for(let j=0;j<24;j++){
 let q=j*pi/12
 beam(x+a*1.85+1.5*Math.cos(q),.5,z+.9+1.5*Math.sin(q),x+a*1.85+1.27*Math.cos(q+.18),.1,z+.9+1.27*Math.sin(q+.18),.065,0x68696b)
 }
 for(let k of [-1.85,1.85]){
 put(tower,lit,x+k,.1,z+.9,1,1,1,0xb1b7ba)
 for(let j=0;j<16;j++){
 let angle=j*pi/8
 B(x+k+1.08*Math.cos(angle),5.39,z+.9+1.08*Math.sin(angle),.021,.25,.021,0x687074)
 }
 for(let [y,r] of [[.46,1.55],[1.7,1.16],[3.1,.96],[4.1,.99],[5.13,1.13],[5.48,1.1]]){
 let ring=new T.TorusGeometry(r,.018,4,48)
 put(ring,lit,x+k,y,z+.9,1,1,1,0x535f64,pi/2)
 }
 for(let j=0;j<8;j++)lamp(x+k+1.11*Math.cos(j*pi/4),5.25,z+.9+1.11*Math.sin(j*pi/4),0xff923c,.9)
 C(x+k,5.07,z+.9,1,.04,0x263044)
 }
 building(x,z-2,7,2,2,0x64778d)
 for(let k of [-3,-2]){C(x+k,3.4,z-2,.28,6.6,0xd9c6ad);for(let j=3;j<7;j++)C(x+k,j,z-2,.29,.47,0xcd4936);lamp(x+k,6.8,z-2,0xff4222)}
 }else if(n?.type==='radio'||[0,8].includes(id)){
 H=n.type==='radio'?9:4
 building(x-2,z-2,3,1.5,2,0x637489)
 for(let s of [-1,1])for(let q of [-1,1]){
 beam(x+s,.1,z+q,x,H,z,.12,0xb7c4db)
 for(let j=0;j<H;j++){let f=1-j/H;beam(x+s*f,j,z+q*f,x-s*(f-1/H),j+1,z+q*(f-1/H),.064,0xadbcd5)}
 }
 for(let j=1;j<=3;j++)B(x,H-j*.84,z,3,.15,.32,0xe1c9bb)
 lamp(x,H+.15,z,0xff432c,2)
 if(H===4)for(let j=-3;j<=3;j++)B(x+j,.75,z+2,.6,1.4,1,0x809497)
 }else if(id===5){
 H=4.5;C(x,1.8,z,.7,3.6,0x768ca7);C(x,3.8,z,2,1.7,0xa5c6dd);C(x,4,z,2.03,.35,0x2274b4)
  }else if([49,55,61].includes(id)){
 H=id===49?14:id===55?18:12
 building(x,z,6.6,2.1,5.6,0xcdbca1)
 building(x,z,4.65,H-2.5,4.4,0x64869d)
 building(x,z,3.6,H,3.5,0x7995a6)
 for(let a of [-1,1]){
 for(let u of [-1,1])B(x+a*2.31,(H-2.4)/2,z+u*2.19,.15,H-2.4,.16,0xe4cfab)
 for(let i=3;i<H-2.7;i+=1.75)B(x,i,z+a*2.24,4.77,.085,.19,0xb9c7c8)
 }
 spires.push([x,H+.4,z]);rigging.land.add(x,H+2,z,3,4,3)
 }else if(id===56){
 H=3.8
 building(x,z,6.7,3.3,5,0xd2c7ab)
 for(let i=-3;i<=3;i++){
 B(x+i,.82,z+2.55,.85,1.39,.08,0x264254)
 B(x+i,1.55,z+2.69,.96,.14,.56,i%2?0xf2b754:0xb44037)
 for(let j=0;j<4;j++)B(x+i-.4+j*.25,.11,z+3.48,.018,.014,.66,0xffe8bb)
 }
 B(x,2.98,z+2.52,6.77,.06,.18,0xf9bf72,flat,true)
 }else if([7,18,19,20].includes(id)){
 H=3;building(x,z-1,6,2.7,3,0x7994ad)
 building(x-2.5,z+1,1.6,2,3,0x6c889d)
 B(x,2.7,z+.56,6,.2,.1,id===7?0xff6349:0x48dcfe,flat,true)
 if(id===7){
 building(x+2.19,z+1.74,1.93,1.73,1.82,0xe3d6b4)
 for(let i=0;i<4;i++)B(x+1.55+i*.42,.58,z+2.74,.06,1.04,.065,0xe5d6bc)
 B(x+2.19,1.2,z+2.72,1.85,.16,.32,0x245990)
 }
 if(id===19)for(let j=0;j<3;j++)C(x+j,2.3,z+2,.4,4.5,0x988479)
 if(id===20)for(let j of [-1,1]){C(x+j*4,.8,z+4,.09,1.6,0x959dac);lamp(x+j*4,1.65,z+4,0x31ff70,1.6)}
 }else if(n?.type==='water'){
 for(let a of [-1.9,1.9])for(let b of [-1.8,1.8]){
 C(x+a,.75,z+b,1.62,1.4,0x9daec3);C(x+a,1.47,z+b,1.44,.05,0x344657,lit)
 B(x+a,1.59,z+b,3.1,.08,.1,0xbac8d9)}
 }else if(n?.type==='hospital'||id===17){
 H=4.6
 B(x,canopy.top-.055,z+canopy.center,2.15,.11,canopy.depth,0xb3c2cc)
 for(let a of [-.92,.92])B(x+a,.4,z+2.85,.062,.68,.062,0xb0bcc2)
 for(let a of [-3,-2.54,-2.08,-1.62,1.62,2.08,2.54,3])B(x+a,.09,z+2.96,.022,.01,1.1,0xf1eac9)
 B(x+3.4,.48,z+1.15,.73,.76,1.15,0x7c817b)
 for(let j=0;j<7;j++)B(x+3.4,.27+j*.068,z+1.74,.53,.024,.055,0x1b272b)
 for(let a of [-2.82,-2.46,-2.1,2.1,2.46,2.82])B(x+a,1.55,z+2.03,.055,3,.16,0xe6e3db)
 C(x,4.91,z-1,1.24,.072,0xcbcbac)
 building(x,z,6,3,4,0x94adba);building(x,z-1,3,4.5,3,0xabc1d4)
 for(let q of [-1,1])B(x,3.92,z+.56,q===1?1:.32,q===1?.32:1,.12,0xff343e,flat,true)
 B(x,3.22,z+2,6,.14,.1,0xff4248,flat,true)
 }else if(n?.type==='train'||id===6){
 building(x,z,6,2,3,0x7099ab)
 for(let i of [-3,3])B(x,1,z+i,7,.18,1,0x6cbacc)
 }else{
 let park=near&&rnd()<.1&&!n?.children.length&&id>20
 if(park){B(x,.1,z,8,.04,8,0x477f38,turf);for(let i=0;i<65;i++)put(tree,foliage,x+rnd()*7-3.5,.59,z+rnd()*7-3.5,.51,.95,.51,0x246843)}
 else{
 let m=near?3:2
 for(let i=0;i<m;i++)for(let j=0;j<m;j++){
 let h=.65+rnd()**2*(near?(z<0&&x>=-20&&x<=20?13:5):8)
 H=Math.max(H,h)
 building(x+(i-(m-1)/2)*8/m,z+(j-(m-1)/2)*8/m,8/m*(.46+rnd()*.42),h,8/m*(.48+rnd()*.36),[0xaf9073,0x817976,0xc4c1b6,0x627589][Math.floor(rnd()*4)])
 }}
 }
 if(near)heights[id]=H
 if(Math.abs(x)===10)for(let i=-4;i<=4;i++){
 const side=Math.sign(x)
 put(shrub,arch.trim,side*(5.09+.11*Math.sin(i+z)),.031,z+i,.34,.23,.57,0x716f66)
 }
 }
 id=16;heights[id]=5
 for(let z of [-35,-15,10,35]){
 B(0,.55,z,11,.4,2.3,0x546781)
 for(let s of [-1,1]){
 B(0,.82,z+s,11,.13,.13,0xc1ccd3)
 for(let i=-5;i<=5;i++)lamp(i,.95,z+s,0xffbd6d)
 for(let x of [-3,3]){
 B(x,1.7,z+s,.24,z===10?6:3,.24,0x97a5b7)
 if(z===10)for(let j=-2;j<=2;j++)beam(x,4.65,z+s,x+j,.87,z+s,.045,0xadd6e4)
 }}
 }
 id=3
 B(-24,1.7,17,38,.28,1.1,0x778da7)
 for(let x=-42;x<-4;x+=3)B(x,.8,17,.3,1.7,.58,0x677e98)
 for(let j of [-.39,.39])B(-24,1.9,17+j,38,.1,.07,0xdfe8ea)
 id=15
 for(let i of [-.4,.4])for(let j=0;j<10;j++)beam(-20+j,3.1-.65*Math.sin(j*pi/10),i,-19+j,3.1-.65*Math.sin((j+1)*pi/10),i,.028,0x141921)
 const concrete=new T.TextureLoader().load('concrete.png',map=>{lit.map=map;lit.needsUpdate=true},undefined,()=>status('Concrete texture unavailable. Using base material.'))
 concrete.wrapS=concrete.wrapT=T.RepeatWrapping;concrete.repeat.set(2,2);concrete.anisotropy=Math.min(16,maxAniso)
 requestAnimationFrame(()=>new GLTFLoader().load('crown.glb',model=>{
 for(const [x,y,z] of spires){
 const crown=model.scene.clone();crown.position.set(x,y,z);crown.userData.rest=[x,y,z]
 crown.traverse(m=>{if(m.isMesh)m.castShadow=true});scene.add(crown);loaded.push(crown)
 }
 renderer.shadowMap.needsUpdate=true
 },undefined,()=>status("Optional roof detail unavailable.")))
 let meshes=[]
 for(let b of Object.values(batches)){
 if(b.mat===windows){
 b.geo=b.geo.clone()
 b.supply=new T.InstancedBufferAttribute(new Float32Array(b.items.length),1)
 b.geo.setAttribute('supply',b.supply)
 }
 let mesh=new T.InstancedMesh(b.geo,b.mat,b.items.length)
 b.items.forEach((a,i)=>{mesh.setMatrixAt(i,a.matrix);mesh.setColorAt(i,a.color)})
 mesh.castShadow=b.mat===lit||b.mat===windows||b.mat===foliage;mesh.receiveShadow=mesh.castShadow||b.mat===road;mesh.computeBoundingSphere()
 mesh.userData.items=b.items;scene.add(mesh);if(mesh.castShadow)meshes.push(mesh);b.mesh=mesh
 }
 const river=water(ui)
 river.rotation.x=-pi/2;river.position.y=-.14;scene.add(river)
 const flood=new T.Mesh(new T.PlaneGeometry(120,120,120,120),new T.MeshPhongMaterial({color:0x397482,shininess:88,transparent:true,opacity:.72}))
 flood.material.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{timeNow:phase})
 shader.vertexShader='varying vec3 fpos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n fpos=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 fpos;uniform float timeNow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float ripple=sin(fpos.z*14.+timeNow*3.+cos(fpos.x*3.+timeNow))*.055+sin(fpos.x*4.+timeNow+sin(fpos.z*6.))*.046;
 float blend=1.-smoothstep(.035,.24,length(fwidth(fpos)));
 outgoingLight+=vec3(.39,.72,.91)*(.012+blend*(.18*ripple+.045*smoothstep(.079,.10,ripple)));
 #include <opaque_fragment>`)
 }
 flood.rotation.x=-pi/2;scene.add(flood)
 let links=[],pins=[],ray=new T.Raycaster()
 const shapes=[null,new T.ConeGeometry(.65,1.15,4),new T.BoxGeometry(.8,.8,.8),new T.OctahedronGeometry(.72)]
 const balls=[],overlays=[],arches=[],sphere=new T.SphereGeometry(.48,12,8)
 const marker=new T.ConeGeometry(.24,.68,8)
 for(let n of nodes){
 let m=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0xffffff}));m.position.set(n.x,heights[n.id]+.35,n.z);m.userData.id=n.id;balls.push(m);scene.add(m)
 let highlight=new T.Mesh(box,new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false}));highlight.position.set(n.x,heights[n.id]/2,n.z);highlight.scale.set(8,heights[n.id]+.5,8);overlays.push(highlight);scene.add(highlight)
 let ring=new T.Mesh(new T.TorusGeometry(1,.085,6,36),new T.MeshBasicMaterial({color:0x89ff9d}))
 ring.position.copy(m.position);ring.rotation.x=Math.PI/2;arches.push(ring);scene.add(ring)
 }
 let backups=[],altKey=''

 for(let n of [...nodes].sort((a,b)=>(b.id===15)-(a.id===15))){
 for(let i of n.parents){
 let a=nodes[i],layer=types[a.type],color=palette[layer]||'#64e9ea'
 let curve=new T.QuadraticBezierCurve3(new V(a.x,heights[i]+.35,a.z),new V((a.x+n.x)/2,Math.max(heights[i],heights[n.id])+Math.hypot(a.x-n.x,a.z-n.z)*.32,(a.z+n.z)/2),new V(n.x,heights[n.id]+.2,n.z))
 let group=new T.Group(),line=new T.Mesh(new T.TubeGeometry(curve,36,.051,5,false),new T.MeshBasicMaterial({color,transparent:true,opacity:.82}))
 group.add(line)
 let halo=new T.Mesh(new T.TubeGeometry(curve,36,.18,5,false),new T.MeshBasicMaterial({color,transparent:true,opacity:.12,depthWrite:false,blending:T.AdditiveBlending}));group.add(halo)
 let dots=Array.from({length:4},()=>{let d=new T.Mesh(new T.SphereGeometry(.125,6,5),new T.MeshBasicMaterial({color:0xffffff}));group.add(d);return d})
 let arrow=new T.Mesh(marker,new T.MeshBasicMaterial({color}));arrow.position.copy(curve.getPoint(.72));arrow.quaternion.setFromUnitVectors(new V(0,1,0),curve.getTangent(.72));group.add(arrow)
 scene.add(group);links.push({a,n,curve,group,line,halo,dots,layer,arrow})
 }
 if([15,1,2,3,4,8,12,16,9,14,10,5].includes(n.id)){
 let p=document.createElement('button');p.className='pin';p.style.setProperty('--pin',palette[types[n.type]]);p.innerHTML=icon(n.type);p.title=n.name;p.onclick=()=>pick(n.id);p.ondblclick=()=>focus(n);el.append(p);pins.push({n,p})
 }}
 let outline=new T.Box3Helper(new T.Box3(),0x53eaff);scene.add(outline)
 const climate=environment(scene,renderer,camera,sun,sky,ui,glow,river,flood,rigging.land)
 const preStreet=new Set(scene.children)
 const street=district(scene,ui,nodes,glow,renderer)
 const streetObjects=scene.children.filter(o=>!preStreet.has(o))
  let tip=document.createElement('div');tip.className='tip';el.append(tip)
 function hit(e){
 let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 ray.setFromCamera({x:((x/(r.width/((ui.compare||ui.preview)&&!ui.layout?2:1)))%1)*2-1,y:1-y/r.height*2},camera)
 if(ui.xray){let orb=ray.intersectObjects(balls,false)[0];if(orb)return nodes[orb.object.userData.id]}
 let h=ray.intersectObjects(meshes,false)[0]
 return h&&nodes[h.object.userData.items[h.instanceId].id]
 }
 let start,last=0
 canvas.onpointerdown=e=>start=[e.x,e.y]
 canvas.onclick=e=>{if(ui.movie!=null||!start||Math.hypot(start[0]-e.x,start[1]-e.y)>5)return;if(ui.replay){let n=hit(e);if(n)ui.onFacility(n.id);return}if(start&&Math.hypot(start[0]-e.x,start[1]-e.y)<5)pick(hit(e)?.id??null)}
 canvas.ondblclick=e=>{let n=hit(e);if(n)focus(n)}
 canvas.onpointermove=e=>{if(ui.movie!=null||ui.replay||e.buttons||performance.now()-last<125)return;last=performance.now();let n=hit(e);tip.textContent=n?n.name+' · '+ui.status[ui.sim.data[n.id].state]:'';tip.style.left=Math.min(e.offsetX+14,el.clientWidth-250)+'px';tip.style.top=e.offsetY+20+'px';canvas.style.cursor=n?'pointer':'grab'}
 canvas.onpointerleave=()=>tip.textContent=''
 function focus(n){rigging.view(n?6:0,n)}
 const pipeline3=pipeline(renderer,camera,scene,sun,ui,river,el);let prior='',size='',stamp=0
 const heatOverlay=overlay(scene,ui)
 function paint(sim,t){
 heatOverlay(sim,t)
 let sel=nodes[ui.inspect??ui.highlight??ui.sel],related=new Set(sel?[sel.id,...sel.parents,...sel.children]:[])
 let key=ui.inspect+'-'+ui.xray+'-'+ui.highlight+'-'+ui.seasonNow+'-'+ui.snow+'-'+Math.round(ui.night*30)+'-'+sim.data.map(d=>d.state+":"+d.lit).join('')+'-'+ui.sel+'-'+ui.day
 if(prior!==key){
 prior=key
 for(let b of Object.values(batches)){
 let color=new T.Color()
 b.items.forEach((a,i)=>{
 let off=sim.data[a.id]?.lit===0
 color.copy(a.color)
 if(b.mat===foliage){
 color.lerp(new T.Color(ui.snow?0xf2f7ff:[0,0x68b238,0xbb9e59,0x126836,i%3?0xbc5525:0xf8ab32,0x788446,0x839989][ui.seasonNow||1]),ui.snow?.89:.7)
 if(ui.seasonNow===1&&i%8===0)color.set(0xffbfd1)
 }
 if(ui.snow&&b.mat===lit&&a.matrix.elements[5]<.3)color.lerp(new T.Color(0xe3eafa),.75)

 if(off&&a.powered)color.set(0x050810)
 else if(off&&b.mat===windows)color.multiplyScalar(.016+.984*(1-ui.night))
 else if(sel&&!related.has(a.id)&&!a.powered&&b.mat!==windows)color.multiplyScalar(.86)
 if(a.powered)color.multiplyScalar((.035+ui.night)*(sim.data[a.id]?.lit??1))
 if(b.supply){
 let d=sim.data[a.id],backup=d?.generator
 b.supply.setX(i,off?0:backup?.14:d?.lit??1)
 }
 b.mesh.setColorAt(i,color)
 });b.mesh.instanceColor.needsUpdate=true;if(b.supply)b.supply.needsUpdate=true
 }
 }
 if(ui.replay&&!ui.summary)sel=nodes[ui.inspect]
 const view=ui.xray||0
 for(let o of loaded)o.visible=!view&&camera.position.distanceTo(o.position)<[42,80,100,150][ui.gfx.distance]
 for(let b of Object.values(batches)){
 const bounds=b.mesh.boundingSphere,dist=camera.position.distanceTo(bounds.center)-bounds.radius
 b.mesh.visible=view!==2&&dist<[70,110,165,240][ui.gfx.distance]
 if(b.mat===arch.trim||b.mat===arch.glass){
 const near=ui.focusId!=null||ui.inspect!=null||ui.sel!=null
 const limit=[9,18,34,54][ui.gfx.geometry]+(near?11:0)
 b.detailed=dist<limit+(b.detailed?4:0)
 b.mesh.visible=b.mesh.visible&&b.detailed
 }
 if(b.mat===foliage)b.mesh.count=Math.floor(b.items.length*[0,.4,.72,1][ui.gfx.trees])
 if(b.mat===lit||b.mat===windows||b.mat===foliage||b.mat===flat||b.mat===arch.trim||b.mat===arch.glass){
 const opacity=view===1?(b.mat===flat?.08:b.mat===windows?.22:.31):1
 if(b.mat.opacity!==opacity){b.mat.opacity=opacity;b.mat.transparent=opacity<1;b.mat.depthWrite=opacity===1;b.mat.needsUpdate=true}
 }
 }
 river.visible=view!==2
 for(let d of sim.data){
 let m=balls[d.id],h=overlays[d.id],r=arches[d.id],strong=sel?.id===d.id
 m.visible=!!view;m.scale.setScalar(strong?2.35:.92)
 m.geometry=ui.palette&&shapes[d.state]||sphere
 m.material.color.set(strong?'#ffffff':ui.palette?.[d.state]||['#45edc3','#ffc149','#ff4159','#53acff'][d.state])
 r.visible=!!view&&ui.layers.Backup!==false&&(d.state===1||d.extra>ui.minute||!!d.buffer&&strong)
 r.scale.setScalar(ui.reduced?1:1.1+.28*Math.sin(t*3))
 h.visible=!!(view===1&&strong||ui.preview&&sim!==ui.preview.left&&d.state!==ui.preview.left.data[d.id].state)
 h.material.color.set(strong?'#41dbff':ui.palette?.[d.state]||['#16fab4','#ffc04e','#ff3048','#4faaff'][d.state])
 }
 let alt=sim.data.filter(d=>d.alternate!=null),signature=alt.map(d=>d.id+'-'+d.alternate).join(',')
 if(signature!==altKey){
 for(let l of backups){scene.remove(l);l.geometry.dispose();l.material.dispose()}
 backups=alt.map(d=>{let curve=new T.QuadraticBezierCurve3(balls[d.alternate].position,new V(d.x,16,d.z),balls[d.id].position),line=new T.Mesh(new T.TubeGeometry(curve,24,.12,4,false),new T.MeshBasicMaterial({color:0x59ffb9}));scene.add(line);return line});altKey=signature
 }
 for(let l of backups)l.visible=ui.layers.Backup!==false
 outline.visible=!!sel&&!ui.summary&&!ui.before
 if(sel)outline.box.set(new V(sel.x-4,.12,sel.z-4),new V(sel.x+4,heights[sel.id]+.45,sel.z+4))
 for(let l of links){
 const dest=sim.data[l.n.id],key=({power:'power',radio:'radio',water:'water',train:'road',hospital:'health'})[l.a.type]
 let active=sim.data[l.a.id].output>0&&(key==='power'?dest.grid:key==='water'?dest.pressure:key==='radio'?dest.coverage:dest.services[key]??1)>0
 let trace=ui.replay&&!ui.before&&!ui.summary&&(l.n.id===ui.inspect||l.a.id===ui.inspect)
 let layer=l.n.type==='hospital'?'Healthcare':l.n.type==='fire'||l.n.type==='building'?'Emergency':l.layer
 let focused=!sel||l.a===sel||l.n===sel
 l.group.visible=view?ui.layers[l.layer]!==false&&ui.layers[layer]!==false:trace||!ui.replay&&ui.movie==null&&ui.layers[l.layer]!==false&&(sel?(sel===l.a||sel===l.n):l.n.id<18)
 if(!l.group.visible)continue
 let restoring=sim.data[l.a.id].state===3||sim.data[l.n.id].state===3
 l.line.material.color.set(ui.palette?ui.palette[restoring?3:active?0:2]:restoring?'#50ee95':active?palette[view?layer:l.layer]||'#64e9ea':'#ff3845')
 l.arrow.visible=(!!view||!!ui.palette)&&focused;l.arrow.material.color.copy(l.line.material.color)
 l.halo.material.color.copy(l.line.material.color)
 l.line.material.opacity=active?.87:trace?.55+.32*Math.sin(t*4):.16;l.halo.visible=active&&focused;if(view)l.line.material.opacity=!focused?.12:active?.96:.58+.34*Math.sin(t*4)
 l.dots.forEach((d,i)=>{d.visible=!ui.reduced&&active&&focused;if(active)l.curve.getPoint((t*.17+i/4)%1,d.position)})
 }
 street(sim,t,camera)
 if(view===2)for(let o of streetObjects){if(o.visible)o.userData.dimmed=true;o.visible=false}
 else for(let o of streetObjects)if(o.userData.dimmed){o.visible=true;delete o.userData.dimmed}
 const nearest=sim.data.filter(n=>n.lit>0).sort((a,b)=>(a.x-camera.position.x)**2+(a.z+4.4-camera.position.z)**2-(b.x-camera.position.x)**2-(b.z+4.4-camera.position.z)**2)
 lamps.forEach((lamp,i)=>{const n=nearest[i];lamp.intensity=n&&ui.gfx.light>0?ui.night*1.9*n.lit:0;if(n)lamp.position.set(n.x,.93,n.z+4.43)})
 // Keep dependency overlays legible through incident dust in X-Ray.
 const density=scene.fog.density
 if(view)scene.fog.density=Math.min(density,.006)
 pipeline3.draw()
 scene.fog.density=density
 }
 let lastQuakeKey=''
 function updateSeismic(quakeOn,cx,cz){
 const sig=quakeOn?[response.value.x.toFixed(6),response.value.y.toFixed(6),response.value.z.toFixed(6),cx,cz].join():''
 if(sig===lastQuakeKey)return
 lastQuakeKey=sig
 const swayFor=(px,py,pz,nid)=>{
 const above=Math.max(0,py-.105)
 if(!quakeOn||above<=0)return [0,0,0,0]
 const bx=nid>=0?nodes[nid].x:Math.round(px/10)*10,bz=nid>=0?nodes[nid].z:Math.round(pz/10)*10
 const atten=.18+.82*(1-T.MathUtils.smoothstep(Math.hypot(bx-cx,bz-cz),4,72))
 const H=heights[nid]||Math.max(2,above*1.6)
 const modal=H<3?response.value.x:H<7?response.value.y:response.value.z
 const ph=Math.sin(bx*.17+bz*.23)*.22
 const kx=(modal+response.value.x*ph)*atten*.055,kz=(modal*.64-response.value.y*ph)*atten*.038
 const cap=Math.min(1,18/Math.max(1,above))
 return [kx*above*cap,kz*above*cap,kx*cap,kz*cap]
 }
 for(const b of Object.values(batches)){
 if(b.mat!==windows&&b.mat!==lit&&b.mat!==arch.trim&&b.mat!==arch.glass&&b.mat!==flat)continue
 const arr=b.mesh.instanceMatrix.array
 let touched=false
 for(let i=0;i<b.items.length;i++){
 const a=b.items[i],e=a.matrix.elements,py=e[13]
 if(py<=.105&&!quakeOn)continue
 const base=i*16
 if(!quakeOn){for(let k=0;k<16;k++)arr[base+k]=e[k];touched=true;continue}
 if(py<=.105)continue
 const [dx,dz,kx,kz]=swayFor(e[12],py,e[14],a.id)
 for(let k=0;k<16;k++)arr[base+k]=e[k]
 arr[base+12]=e[12]+dx;arr[base+14]=e[14]+dz
 if(e[1]===0&&e[9]===0&&e[5]>.35&&py-e[5]*.5<.26){arr[base+4]=e[4]+kx*e[5];arr[base+6]=e[6]+kz*e[5]}
 touched=true
 }
 if(touched)b.mesh.instanceMatrix.needsUpdate=true
 }
 for(const c of loaded){
 const [rx,ry,rz]=c.userData.rest,[dx,dz]=swayFor(rx,ry,rz,-1)
 c.position.set(rx+dx,ry,rz+dz)
 }
 if(ui.signMeshes)for(const m of ui.signMeshes){
 const [rx,ry,rz]=m.userData.rest,[dx,dz]=swayFor(rx,ry,rz,-1)
 m.position.set(rx+dx,ry,rz+dz)
 }
 }
 function animate(ms){
 requestAnimationFrame(animate)
 if(document.hidden||contextLost)return
 let split=!!(ui.compare||ui.preview)&&!ui.layout,cut=ui.layout===1?wCut():0;function wCut(){return Math.floor(canvas.parentNode.clientWidth*ui.divide)}let host=canvas.parentNode,t=ms/1000,w=host.clientWidth/(split?2:1),h=host.clientHeight
 if(!w||!h)return
 if(!pipeline3.frame(ms,host,split))return
 stream();ui.focusDistance=camera.position.distanceTo(controls.target)
  rigging.frame(t)
 climate(t,ui.preview?.right||ui.tourModel||ui.replay||ui.sim);response.value.set(...ui.sway.map(s=>s.x*.22));night.value=ui.night;phase.value=t;heat.value=ui.heat;quake.value=ui.incident?.k===2?1:0;const center=nodes[ui.incident?.center??ui.incident?.ids?.[0]??15];epicenter.value.set(center.x,center.z);updateSeismic(ui.incident?.k===2,center.x,center.z);wind.value=ui.wind;clouds.value=ui.cover;wetU.value=ui.wet;road.roughness=.83-ui.wet*.75;sky.intensity*=[.78,.92,1,1.03][ui.gfx.light]
  renderer.setScissorTest(true)
 ui.noPlanPass=split
 if(split||cut){renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,cut||w,h);paint(ui.preview?.left||ui.base,t)}
 ui.noPlanPass=false
 renderer.setViewport(split?w:0,0,w,h);renderer.setScissor(split?w:cut,0,w-cut,h);paint((ui.layout===2&&ui.preview?.left)||ui.preview?.right||ui.tourModel||ui.replay||ui.sim,t)
 pipeline3.finish();ui.frameReady?.(canvas)
 let used=[]
 for(let {p,n} of pins){
 let q=new V(n.x,heights[n.id]+1,n.z).project(camera),x=(q.x+1)*w/2,y=(1-q.y)*h/2-36
 p.hidden=!!ui.preview||!!ui.xray||ui.movie!=null||controls.target.distanceTo(camera.position)<9||ui.compare||(w<500&&x<60&&n.id!==15)||q.z>1||x<25||x>w-25||y<24||y>h-32||used.some(([a,b])=>Math.hypot(a-x,b-y)<62)
 if(!p.hidden){used.push([x,y]);p.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';if(+p.dataset.state!==ui.sim.data[n.id].state)p.dataset.state=ui.sim.data[n.id].state;const label=n.name+" · "+ui.status[ui.sim.data[n.id].state];if(p.dataset.label!==label){p.dataset.label=label;p.title=ui.tr?.(label)||label;p.setAttribute('aria-label',p.title)}}
 }
 }
 renderer.compileAsync(scene,camera).catch(()=>{})

 flood.visible=false
 
 requestAnimationFrame(animate)
 return rigging.command
}
