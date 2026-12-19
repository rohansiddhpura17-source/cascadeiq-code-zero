import * as T from 'three'
const presets=['Performance','Balanced','High · Full HD','Ultra · 2K','Cinematic','Maximum Quality','Automatic · Hardware']
const levels=['Off','Medium','High','Ultra'],toggle=['Off','On']
const fields={
 res:['Rendering resolution',['Adaptive','Native','Full HD · 1080p','QHD · 1440p','4K · 2160p']],
 texture:['Texture quality',['Bilinear','Trilinear','8× anisotropic','16× anisotropic']],
 shadow:['Soft shadows',['Off','1024','2048','4096']],
 reflect:['Reflections',['Water · 256','Water · 512','Water + screen space','High detail + screen space']],
 aa:['Anti-aliasing',['Off','FXAA','2× MSAA / FXAA fallback','4× MSAA / FXAA fallback']],
 rain:['Weather particles',levels],cloud:['Cloud detail',levels],trees:['Vegetation',levels],cars:['Traffic',levels],
 light:['Lighting',['Economy','Standard','HDR','HDR + light shafts']],
 bloom:['Bloom',toggle],ao:['Ambient occlusion',toggle],blur:['Motion blur',toggle],dof:['Depth of field',toggle],
 distance:['Draw distance',['Near · 70','Medium · 110','Far · 165','City · 240']],
 fps:['FPS limit',['24','30','45','60','Unlimited']],meter:['Performance monitor',toggle],
 scale:['Resolution scale',['65%','80%','100%','120%','150%']],geometry:['Geometry detail',['Simple','Balanced','Detailed','Maximum']],
 physics:['Physics quality',['30 Hz','60 Hz','90 Hz']],people:['Pedestrian density',levels],speedWalk:['Walking speed',['1.5 m/s','3.2 m/s','7 m/s','14 m/s','25 m/s']],mouse:['Mouse sensitivity',['0.4×','0.7×','1×','1.6×','2.4×']],orbit:['Camera sensitivity',['0.42×','0.72×','1×','1.35×','1.8×']],priority:['Prioritize',['Visual quality','Responsiveness']]}
const values=[
 [0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,0],
 [0,1,1,1,1,2,2,2,2,1,0,1,0,0,1,1,0],
 [2,2,2,1,1,3,2,3,2,2,1,1,0,0,2,3,0],
 [3,3,2,2,2,3,3,3,3,3,1,1,0,0,3,3,0],
 [4,3,3,3,3,3,3,3,3,3,1,1,0,0,3,3,0]]
values.push([...values[4]])
values.forEach((v,i)=>v.push(2,Math.min(3,i),i===5?2:i?1:0,Math.min(3,i+1),0,2,2,i<2?1:0))
function preset(ui,id){
 const level=id===6?ui.autoLevel:id
 ui.quality=level;ui.preset=id
 ui.gfx=Object.fromEntries(Object.keys(fields).map((key,i)=>[key,values[level][i]]))
 if(id===6)ui.gfx.res=0
}
export function graphics(ui){
 const select=(name,list,index)=>'<select id="'+name+'" data-graphic="'+name+'">'+list.map((s,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+s+'</option>').join('')+'</select>'
 return '<div id="graphics"><label>Graphics preset'+select('preset',[...presets,'Custom'],ui.preset)+'</label><p>Actual output · '+(ui.output||'Starting renderer')+'</p><div class="pair">'+Object.entries(fields).map(([key,[label,opts]])=>'<label>'+label+select(key,opts,ui.gfx[key])+'</label>').join('')+'</div><small>Resolution fits the viewport within the chosen pixel budget. Hardware limits may reduce quality. Adaptive adjusts resolution while running.</small></div>'
}
export function adjust(ui,a){
 const key=a.dataset.graphic
 if(key==='preset'){
 if(+a.value<7)preset(ui,+a.value)
 else ui.preset=7
 document.querySelector('#graphics').outerHTML=graphics(ui)
 document.querySelector('#preset').focus()
 }else{
 ui.gfx[key]=+a.value;if(['meter','speedWalk','mouse','orbit'].includes(key))return;ui.preset=7;document.querySelector('#preset').value='7'
 }
}
export function pipeline(renderer,camera,scene,sun,ui,river,el){
 const gl=renderer.getContext(),hdr=!!gl.getExtension('EXT_color_buffer_float')
 const mobile=matchMedia('(pointer:coarse)').matches
 ui.autoLevel=mobile||navigator.hardwareConcurrency<5?1:hdr?2:1
 preset(ui,6)
 renderer.info.autoReset=false
 let submitted=0,origin=0,lastInput=0,inputLag=null,lastTexture=-1,lastPass='',exposure=1
 for(const event of ['pointerdown','input','keydown'])window.addEventListener(event,e=>{
 lastInput=performance.now()
 requestAnimationFrame(()=>{inputLag=Math.max(0,performance.now()-e.timeStamp);ui.inputLag=inputLag})
 },{capture:true,passive:true})
 const meter=document.createElement('output');meter.id='fpsDisplay';meter.hidden=true;el.parentElement.append(meter)
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const u=Object.fromEntries(Object.entries({sharp:0,exposure:{},image:null,zMap:null,px:new T.Vector2(),sunUV:new T.Vector3(),inv:new T.Matrix4(),viewProj:new T.Matrix4(),previous:new T.Matrix4(),eye:new T.Vector3(),planes:new T.Vector2(),focusDist:12,bloom:0,ao:0,blur:0,dof:0,aa:0,ssr:0,shafts:0,wet:0}).map(([k,value])=>[k,{value}]))
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:post})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 let still=0,sharp=0,sampled=0,oldView=new T.Matrix4()
 let target,key='',stamp=0,measure=0,frames=0,adaptive=1,lastShadow=0,prev=new T.Matrix4(),lastSize=''
 function frame(ms,host,split){
 const g=ui.gfx,limit=[24,30,45,60,1000][g.fps]
 if(ms-stamp<1000/limit-1.6)return false
 if(ms-lastInput<45&&ms-stamp<45&&!ui.walkInput)return false
 if(document.querySelector('dialog[open]:not(#film):not(#demoHub)')&&ms-stamp<85&&!document.querySelector('#readTime'))return false
 if(!origin)origin=ms
 submitted++
 const info=renderer.info.render
 ui.stats={calls:info.calls,triangles:info.triangles,...renderer.info.memory,programs:renderer.info.programs?.length}
 renderer.info.reset()
 stamp=ms-Math.max(0,Math.min(1000/limit-2,ms-stamp-1000/limit))
 if(!measure)measure=ms
 frames++
 if(ms-measure>=1100){
 const fps=1000*frames/(ms-measure);measure=ms;frames=0
 if((g.res===0||g.priority)&&!document.querySelector('dialog[open]')){
 const previous=adaptive
 adaptive=T.MathUtils.clamp(adaptive+(fps<Math.min(29,limit*.88)?-.12:fps>Math.min(46,limit*.94)?.05:0),.58,1)
 if(!document.querySelector("dialog[open]")&&ui.preset===6&&adaptive===.58&&previous===.58&&fps<19&&ui.quality>0){let show=g.meter;ui.autoLevel=ui.quality-1;preset(ui,6);ui.gfx.meter=show}
 }
 const avg=1000*(submitted-1)/Math.max(1,ms-origin)
 meter.textContent=(presets[ui.preset]||'Custom')+' · '+ui.output+'\n'+fps.toFixed(1)+' FPS · avg '+avg.toFixed(1)+' · '+(1000/fps).toFixed(1)+' ms/frame\n'+ui.stats.calls+' draws · '+ui.stats.triangles.toLocaleString()+' triangles\nInput → frame '+(inputLag==null?'—':inputLag.toFixed(1)+' ms')
 ui.stats.fps=fps
 }
 meter.hidden=!g.meter
 const W=host.clientWidth,H=host.clientHeight
 if(!W||!H)return false
 const cap=[1280*720,1920*1080,2560*1440,3840*2160,3840*2160,3840*2160][ui.quality]
 let ratio=g.res===0?Math.min(Math.max(ui.quality>=2?1.42:1,devicePixelRatio),Math.sqrt(cap/(W*H)))*adaptive:g.res===1?devicePixelRatio:Math.sqrt([0,0,2073600,3686400,8294400][g.res]/(W*H))
 const max=renderer.capabilities.maxTextureSize,mem=mobile?2800000:hdr&&g.aa>1&&navigator.hardwareConcurrency<8?4800000:8294400
 ratio*=[.65,.8,1,1.2,1.5][g.scale]*(g.priority&&g.res>1?adaptive:1)
 ratio=Math.min(ratio,Math.sqrt(mem/(W*H)),max/Math.max(W,H),4)
 const config=[W,H,split,ratio,g.light,g.aa,g.shadow,g.reflect,g.texture].join()
 if(config!==key){
 key=config
 if(lastPass!==[W,H,ratio].join()){renderer.setDrawingBufferSize(W,H,ratio);lastPass=[W,H,ratio].join()}
 const w=Math.ceil(renderer.domElement.width/(split?2:1)),h=renderer.domElement.height
 camera.aspect=W/(split?2:1)/H;camera.updateProjectionMatrix()
 const fp=hdr&&g.light>=2
 const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,fp?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)
 const msaa=g.aa<2?0:Math.min(samples[0]||0,w*h>5000000?0:[0,0,2,4][g.aa])
 sampled=msaa
 const size=[w,h,fp,msaa].join()
 if(lastSize!==size){
 target?.dispose();lastSize=size
 target=new T.WebGLRenderTarget(w,h,{type:fp?T.HalfFloatType:T.UnsignedByteType,samples:msaa,depthTexture:new T.DepthTexture(w,h)})
 u.image.value=target.texture;u.zMap.value=target.depthTexture;u.px.value.set(1/w,1/h)
 }
 ui.output=renderer.domElement.width+' × '+h+(fp?' HDR':' SDR')+(msaa?' · '+msaa+'× MSAA':ratio>2.4*devicePixelRatio&&g.aa>1?' · SSAA':g.aa?' · FXAA':'')
 const label=document.querySelector('#graphics p');if(label)label.textContent='Actual output · '+ui.output
 const shadow=Math.min(max,[0,1024,2048,4096][g.shadow])
 renderer.shadowMap.enabled=!!shadow
 if(shadow&&shadow!==sun.shadow.mapSize.x){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.setScalar(shadow)}
 renderer.shadowMap.needsUpdate=true
 const side=[256,512,768,1024][g.reflect];river.getRenderTarget().setSize(side,side)
 if(lastTexture!==g.texture){lastTexture=g.texture;scene.traverse(o=>{for(let k of ['map','normalMap','roughnessMap']){
 const m=o.material?.[k];if(!m||!m.image||m.isRenderTargetTexture)continue
 m.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),[1,2,8,16][g.texture])
 const filter=g.texture?T.LinearMipMapLinearFilter:T.LinearFilter;if(m.minFilter!==filter||m.userData.aniso!==m.anisotropy){m.minFilter=filter;m.userData.aniso=m.anisotropy;m.needsUpdate=true}
 }})}
 }
 if(g.shadow&&ms-lastShadow>[0,1250,590,360][g.shadow]){renderer.shadowMap.needsUpdate=true;lastShadow=ms}
 return true
 }
 function draw(){
 const g=ui.gfx
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
 u.viewProj.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 u.inv.value.copy(u.viewProj.value).invert();u.previous.value.copy(prev);u.eye.value.copy(camera.position)
 u.planes.value.set(camera.near,camera.far)
 u.focusDist.value=ui.focusDistance||12
 const light=u.sunUV.value.copy(sun.position).normalize().multiplyScalar(180).add(camera.position).project(camera)
 light.x=.5+.5*light.x;light.y=.5+.5*light.y
 for(let k of ['ao','bloom','blur','dof'])u[k].value=g[k]
 // Supersampled output already receives a downsample filter.
 const superSample=renderer.getPixelRatio()>2.4*devicePixelRatio&&g.aa>1
 u.aa.value=sampled||superSample?0:g.aa
 const inspecting=ui.focusId!=null||ui.inspect!=null
 if(!oldView.equals(camera.matrixWorldInverse)){still=performance.now();oldView.copy(camera.matrixWorldInverse)}
 const settled=T.MathUtils.smoothstep(performance.now()-still,80,580)
 sharp=g.aa&&ui.quality>=1&&!superSample?(inspecting?.21:ui.quality>=2?.092:.058)*(.42+.58*settled):0
 u.sharp.value=sharp
 if(inspecting){u.dof.value=0;u.blur.value=0}
 u.wet.value=ui.wet||0;u.ssr.value=g.reflect>=2?1:0
 u.shafts.value=g.light===3&&light.z<1&&Math.max(Math.abs(light.x-.5),Math.abs(light.y-.5))<.65?ui.celestial.sun:0
 exposure+=(1.04+ui.night*.13-(ui.flash||0)*.035-exposure)*.048
 u.exposure.value=exposure
 renderer.render(screen,ortho)
 }
 return {frame,draw,finish:()=>prev.copy(u.viewProj.value)}
}
const post=`
varying vec2 v;
uniform sampler2D image,zMap;
uniform mat4 inv,previous,viewProj;
uniform vec2 px,planes;
uniform vec3 eye,sunUV;
uniform float sharp,exposure,ao,bloom,blur,dof,aa,ssr,wet,shafts,focusDist;
float depth(vec2 uv){float d=texture2D(zMap,uv).r;return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 fetchAt(vec2 uv){return texture2D(image,uv).rgb;}
void main(){
 vec3 c=fetchAt(v);
 float z=depth(v);
 vec4 wp=inv*vec4(v*2.-1.,texture2D(zMap,v).r*2.-1.,1.);
 vec3 pos=wp.xyz/wp.w;
 if(aa>.5||sharp>0.){
 vec3 a=fetchAt(v+px*vec2(-1,-1)),b=fetchAt(v+px*vec2(1,-1)),d=fetchAt(v+px*vec2(-1,1)),e=fetchAt(v+px);
 vec2 dir=vec2(lum(d+e-a-b),lum(a+d-b-e));
 if(aa>.5&&length(dir)>.08){dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.065),-4.,4.)*px*.24;
 c=mix(c,(fetchAt(v-dir)+fetchAt(v+dir))*.5,.46);}
 vec3 lo=min(min(a,b),min(d,e)),hi=max(max(a,b),max(d,e));
 vec3 delta=c-(a+b+d+e)*.25;
 c=clamp(c+sharp*delta*(1.-smoothstep(.22,.95,lum(hi-lo))),min(c,lo),max(c,hi));
 }
 if(ao>.5&&z<125.){
 float occ=0.;
 int count=px.x<.00034?5:8;
 for(int i=0;i<count;i++){
 float a=float(i)*2.39996;
 float dz=z-depth(v+px*vec2(cos(a),sin(a))*(3.+mod(float(i),3.)*3.));
 occ+=smoothstep(.006,.055,dz)*(1.-smoothstep(.12,1.6,dz));
 } c*=1.-occ*(.448/float(count));
 }
 if(ssr>.5&&wet>.04&&pos.y<1.2&&pos.y>-.4&&z<120.){
 vec3 ray=reflect(normalize(pos-eye),vec3(0,1,0));
 for(int i=1;i<=18;i++){
 vec4 q=viewProj*vec4(pos+ray*(.09*float(i*i)),1.);
 vec2 uv=q.xy/q.w*.5+.5;
 if(q.w<0.||any(greaterThan(abs(uv-.5),vec2(.498))))break;
 float delta=q.w-depth(uv);
 if(delta>0.&&delta<.8){c=mix(c,fetchAt(uv),(.025+.31*wet)*(1.-float(i)/20.));break;}
 }}
 if(bloom>.5||dof>.5||blur>.5){
 vec4 old=previous*vec4(pos,1.);
 vec2 velocity=clamp(v-(old.xy/max(.001,old.w)*.5+.5),-.023,.023)*blur;
 float radius=dof*smoothstep(.33,1.5,abs(z-focusDist)/max(z,1.))*4.;
 vec3 sum=vec3(0.),glare=vec3(0.);
 // Use a smaller bilinear bloom kernel on supersampled targets.
 int taps=(px.x<.00034&&blur+dof<.5)?6:10;
 for(int i=0;i<taps;i++){
 float n=float(i),a=n*2.4;vec2 off=vec2(cos(a),sin(a))*px*sqrt(n+.1);
 if(bloom>.5)glare+=max(fetchAt(v+off*3.)-.72,vec3(0.));
 if(blur+dof>.5)sum+=fetchAt(v+off*radius*.37-velocity*n*.07);
 }
 if(blur+dof>.5)c=mix(c,sum*.1,.75);
 c+=glare*(.17/float(taps));
 }
 if(shafts>.01){
 vec2 stepUV=(sunUV.xy-v)*.039;float beam=0.;
 for(int i=1;i<=16;i++){vec2 uv=v+stepUV*float(i);beam+=smoothstep(1.,3.,lum(fetchAt(uv)));}
 c+=shafts*vec3(1.,.68,.32)*beam*.009;
 }
 c=max(exposure*c,vec3(0.));c=c*(1.+.15*c)/(1.+.55*c);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`

