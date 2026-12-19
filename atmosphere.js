import * as T from 'three'
// Seeded, local lunar albedo atlas. Bright rims surround darker crater floors.
export function lunar(){
 const c=document.createElement('canvas');c.width=c.height=1024
 const ctx=c.getContext('2d');let seed=8593
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 ctx.fillStyle='#bfc4ca';ctx.fillRect(0,0,1024,1024)
 for(let i=0;i<3800;i++){
 const x=random()*1024,y=random()*1024,r=i<40?random()*125+35:1+Math.pow(random(),6)*28
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#30384950');g.addColorStop(.65,'#52586836');g.addColorStop(.79,i<40?'#484c5a18':'#fbffff88');g.addColorStop(1,'#44444400')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 return new T.CanvasTexture(c)
}
export const skyShader=`
 varying vec3 p;
 uniform vec2 drift;uniform float sunAlpha,moonAlpha,clock,light,warm,cloud,vortex,quality,lunarAngle,flash,heatSky;
 uniform vec3 direction,horizon,moon;
 uniform sampler2D luna;
 float hash(vec2 v){vec3 p=fract(v.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float cloudMap(vec2 p){
 float f=0.,weight=.52;
 for(int j=0;j<6;j++){
 if(float(j)>max(1.,quality+2.))break;
 f+=noise(p)*weight;
 p=mat2(1.59,-1.31,1.31,1.59)*p+13.1;weight*=.49;
 }
 return f;
 }
 void main(){
 vec3 v=normalize(p);float y=max(0.,v.y),s=max(0.,dot(v,direction)),m=dot(v,moon);
 vec3 zenith=mix(vec3(.002,.005,.021),mix(vec3(.018,.145,.46),vec3(.24,.29,.35),heatSky*.72),light);
 vec3 col=mix(horizon,zenith,1.-exp(-y*(4.1-heatSky*1.4)));
 col+=heatSky*light*(vec3(.38,.19,.04)*exp(-y*2.8)+vec3(.45,.25,.07)*pow(s,4.)*sunAlpha);
 col+=sunAlpha*warm*vec3(1.26,.41,.115)*pow(s,8.)*exp(-y*1.9);
 col+=mix(vec3(1.,.93,.76),vec3(1.,.56,.2),warm)*sunAlpha*(4.7*smoothstep(.99955,.99978,s)+.78*pow(s,375.)+.19*pow(s,48.));
 vec2 sphere=vec2(atan(v.z,v.x),asin(v.y));
 for(int j=0;j<2;j++){
 vec2 chart=sphere*(j==0?128.:245.);
 float star=hash(floor(chart));
 col+=smoothstep(.982,1.,star)*moonAlpha*smoothstep(.01,.32,y)*(1.-smoothstep(.01,.21,length(fract(chart)-.5)))*(.76+.24*sin(clock*2.+star*2031.));
 }
 col+=vec3(.27,.42,.7)*pow(max(m,0.),124.)*moonAlpha*.35;
 if(m>.998&&moonAlpha>0.){
 vec3 axis=normalize(cross(moon,vec3(0,1,0)));
 vec2 uv=vec2(dot(v,axis),dot(v,cross(axis,moon)))/.042;
 float r=length(uv);
 vec3 n=vec3(uv,sqrt(max(0.,1.-r*r)));
 float phase=dot(n,vec3(sin(lunarAngle),0.,-cos(lunarAngle)));
 vec3 disc=texture2D(luna,uv*.5+.5).rgb*(.08+1.6*smoothstep(-.04,.42,phase));
 col=mix(col,disc,(1.-smoothstep(.95,1.,r))*moonAlpha);
 }
 float mu=dot(v,direction),air=1./max(.14,y+.1);
 vec3 rayleigh=vec3(.0058,.0135,.0331)*(1.+mu*mu)*.75;
 float mie=.00085*.36/pow(max(.04,1.64-1.6*mu),1.5);
 col+=(rayleigh+vec3(mie))*air*sunAlpha*exp(-air*.13)*(1.-cloud*.62);
 if(cloud>.015){
 vec2 q=v.xz/(y+.08)*1.22+drift+clock*.003;
 float a=vortex*(clock*.043+length(q)*.43);
 q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
 float density=cloudMap(q),high=cloudMap(q*.68+clock*.007+83.);
 float cover=smoothstep(.76-cloud*.61,.95-cloud*.56,density+.13*high)*smoothstep(.0,.09,y);
 float edge=clamp((density-cloudMap(q+direction.xz*.065))*3.+.48,0.,1.);
 vec3 cloudColor=mix(vec3(.027,.044,.081),mix(vec3(.29,.36,.49),vec3(1.13,1.1,1.04),edge)*(1.-.74*cloud*cloud),light);
 cloudColor+=warm*vec3(.45,.125,.04)*edge+pow(s,9.)*(1.-cover)*sunAlpha*vec3(1.4,.78,.42);
 col=mix(col,cloudColor+flash*.3,cover);
 col=mix(col,vec3(.75,.76,.82)*light,.19*smoothstep(.54,.85,high)*cloud);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
export function weatherFX(scene,ui,nodes){
 const strike=[],V=T.Vector3
 function fork(a,length,depth){
 for(let i=0;i<9;i++){
 const b=a.clone().add(new V(Math.sin(i*71+depth)*length*.09,-length/9,Math.cos(i*19)*length*.03))
 strike.push(a,b)
 if(depth&&i%3===1)fork(b,length*.38,depth-1)
 a=b
 }}
 fork(new V(-6,40,-24),35,2)
 const bolt=new T.LineSegments(new T.BufferGeometry().setFromPoints(strike),new T.LineBasicMaterial({color:new T.Color(4,5,9)}))
 const drops=new T.InstancedMesh(new T.RingGeometry(.76,1,10),new T.MeshBasicMaterial({color:0xa6dfff,transparent:true,opacity:.52,side:T.DoubleSide,depthWrite:false}),1100)
 const drip=new T.InstancedMesh(new T.BoxGeometry(.009,.085,.009),new T.MeshBasicMaterial({color:0x8bb6c9}),420)
 const cracks=[],o=new T.Object3D()
 for(let i=0;i<9;i++){
 let pt=new V(0,.101,0)
 for(let j=1;j<=16;j++){
 const next=new V(Math.sin(i*2.4)*j*.38+Math.sin(j*i)*.21,.101,Math.cos(i*2.4)*j*.38)
 cracks.push(pt,next);pt=next
 }}
 const fault=new T.LineSegments(new T.BufferGeometry().setFromPoints(cracks),new T.LineBasicMaterial({color:0x18120d}))
 drops.frustumCulled=drip.frustumCulled=false;scene.add(bolt,drops,drip,fault)
 return (t,cam,center,quake)=>{
 bolt.visible=ui.flash>.4;bolt.position.x=Math.sin(Math.floor(t/8.2)*33)*19
 fault.visible=quake;fault.position.set(center.x,0,center.z)
 const amount=(ui.raining||0)*ui.gfx.rain/3
 drops.count=Math.floor(amount*1100);drip.count=Math.floor(amount*420)
 for(let i=0;i<drops.count;i++){
 const r=(t*2.35+i*.617)%1,x=cam.position.x+Math.sin(i*153)*19,z=cam.position.z+Math.cos(i*47)*19
 o.position.set(x,Math.abs(x)<5?ui.riverY+.03:Math.abs(x-Math.round(x/10)*10)>4.25||Math.abs(z-Math.round(z/10)*10)>4.25?.019:.091,z)
 if(i%4===0){const d=nodes[[2,10,13,17,7][i%5]];o.position.set(d.x+Math.sin(i)*2.7,d.id===7?2.9:3.2,d.z+1.8)}
 o.rotation.x=-Math.PI/2;o.scale.setScalar(.01+r*.095);o.updateMatrix();drops.setMatrixAt(i,o.matrix)
 }
 for(let i=0;i<drip.count;i++){
 const d=nodes[[2,10,13,17,7,18,19][i%7]],y=(1-(t*1.84+i*.76)%1)*2.95
 o.rotation.x=0;o.scale.setScalar(1);o.position.set(d.x+Math.cos(i*7)*2.95,y,d.z+(i%7<4?2.12:.64));o.updateMatrix();drip.setMatrixAt(i,o.matrix)
 }
 drops.instanceMatrix.needsUpdate=drip.instanceMatrix.needsUpdate=true
 }
}

