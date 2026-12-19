// SI internally. Render scale is 10 metres per scene unit.
export const G=9.81,M=10
export const braking=(v,mu,reaction=.76)=>v*reaction+v*v/(2*Math.max(.05,mu)*G)
export const drag=(v,area,cd=.8)=>.5*1.225*area*cd*v*Math.abs(v)
export function fixed(){
 let lag=0,time=0
 return (dt,hz,advance)=>{
 const h=1/hz;lag+=Math.max(0,Math.min(.15,dt))
 while(lag>=h){time+=h;advance(h,time);lag-=h}
 return lag/h
 }
}
export function oscillator(s,h,force,m,k,ratio){
 s.v+=(force-k*s.x-2*ratio*Math.sqrt(k*m)*s.v)*h/m
 s.x+=s.v*h
}
// Diffusive wave grid. Each interior flux is debited and credited once.
export function catchment(n=121){
 const size=n*n,z=new Float32Array(size),depth=new Float64Array(size),delta=depth.slice(),solid=new Uint8Array(size)
 const pos=i=>i-(n-1)/2,inside=(x,y)=>Math.abs(x)<=n/2&&Math.abs(y)<=n/2
 const index=(x,y)=>Math.round(x)+(n-1)/2+n*(Math.round(y)+(n-1)/2)
 const at=(x,y)=>inside(x,y)?depth[index(x,y)]||0:0
 for(let i=0;i<size;i++){
 const x=pos(i%n),y=pos(Math.floor(i/n)),edge=Math.max(Math.abs(x%10),Math.abs(y%10))
 const a=Math.abs(x-Math.round(x/10)*10),b=Math.abs(y-Math.round(y/10)*10)
 solid[i]=Math.abs(x)>5&&a<3&&b<3
 z[i]=Math.abs(x)<5?-.9:((a<4.4&&b<4.4)?.84:.22)+.015*Math.abs(x)+.065*Math.sin(y*.43+x*.28)
 }
 function flux(i,j,dt){
 if(solid[i]||solid[j])return
 const diff=z[i]+depth[i]-z[j]-depth[j]
 const a=diff>0?i:j,b=a===i?j:i
 const h=depth[a]
 if(h<=0)return
 const transfer=Math.min(.23*h,dt*Math.sqrt(G*h)*Math.abs(diff)/M)
 delta[a]-=transfer;delta[b]+=transfer
 }
 function advance(dt,source,drain=.002){
 delta.fill(0)
 for(let i=0;i<size;i++){
 if(i%n)flux(i,i-1,dt)
 if(i>=n)flux(i,i-n,dt)
 }
 let added=0,removed=0
 for(let i=0;i<size;i++){
 if(solid[i])continue
 const x=pos(i%n),y=pos(Math.floor(i/n))
 let input=source?source(x,y)*dt:0
 let out=Math.min(depth[i]+delta[i]+input,drain*dt*(Math.abs(x)<5?8:1))
 depth[i]+=delta[i]+input-out;added+=input;removed+=out
 }
 return {added:added*M*M,removed:removed*M*M}
 }
 return {depth,z,solid,at,index,advance,n,pressure:(x,y)=>1000*G*at(x,y),volume:()=>depth.reduce((a,b)=>a+b,0)*M*M}
}
export function fragments(count){
 const bodies=Array.from({length:count},(_,i)=>({m:2+i%11,r:.13+.02*(i%5),x:0,y:0,z:0,vx:0,vy:0,vz:0,age:100}))
 function step(h,center,water,windX,windZ,ground,quake){
 for(let i=0;i<count;i++){
 const b=bodies[i],angle=i*2.4
 if(b.age>6+i%8){
 b.x=center.x*M+Math.cos(angle)*(33+i%20);b.z=center.z*M+Math.sin(angle)*(33+i%20)
 b.y=ground(b.x/M,b.z/M)*M+b.r+(quake?i%15:water(b.x/M,b.z/M)+.1)
 b.vx=Math.sin(angle);b.vy=0;b.vz=Math.cos(angle);b.age=0
 }
 b.age+=h
 const floor=ground(b.x/M,b.z/M)*M
 const fraction=Math.max(0,Math.min(1,(floor+water(b.x/M,b.z/M)-b.y+b.r)/(2*b.r)))
 const area=b.r*b.r*3.14,volume=b.m/650
 b.vy+=(1000*G*volume*fraction-b.m*G-drag(b.vy,area))*h/b.m
 b.vy*=Math.exp(-4*fraction*h)
 const oldX=b.x,oldZ=b.z
 b.vx+=(drag(windX-b.vx,area)-b.vx*fraction*b.m)*h/b.m
 b.vz+=(drag(windZ-b.vz,area)-b.vz*fraction*b.m)*h/b.m
 b.x+=b.vx*h;b.z+=b.vz*h;b.y+=b.vy*h
 // Sweep the segment against the spatial height field in sub-radius steps.
 const steps=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vz)*h/b.r))
 for(let j=1;j<=steps;j++){
 const top=ground((oldX+(b.x-oldX)*j/steps)/M,(oldZ+(b.z-oldZ)*j/steps)/M)*M
 if(top>floor+.36&&b.y-b.r<top){b.x=oldX;b.z=oldZ;b.vx*=-.31;b.vz*=-.31;break}
 }
 const contact=ground(b.x/M,b.z/M)*M+b.r
 if(b.y<=contact){b.y=contact;b.vy=Math.abs(b.vy)*.24;b.vx*=Math.exp(-5*h);b.vz*=Math.exp(-5*h)}
 }}
 return {bodies,step}
}
