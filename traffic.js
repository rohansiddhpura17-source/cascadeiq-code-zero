import {fixed,braking,G,drag,M} from './dynamics.js'
const half=4.69,r=.74,straight=2*(half-r),arc=Math.PI*r/2,L=straight+arc,lap=L*4
const materials=[0xcd4238,0x6789ae,0xeeeeeb,0x234983,0xe8a91b,0x0f9c94,0x3965ad,0xffffff,0xe63029,0xeef4f5]
const sizes=[.5,.61,.63,.31,.42,1.28,1.01,.77,1.08,.64]
function locate(c,d){
 const q=Math.floor(d/L)%4,s=d%L,a=Math.max(0,(s-straight)/r)
 let x=-half+r*(1-Math.cos(a)),z=-half+r+Math.min(straight,s)+r*Math.sin(a)
 for(let j=0;j<q;j++)[x,z]=[z,-x]
 // Merge into the open lane around the work zone and return after the taper.
 const offset=c.merge&&q===2?.6*Math.min(1,s/2,Math.max(0,(straight-s)/2)):0
 return {x:c.x+x+offset,z:c.z+z,angle:q*Math.PI/2+a,s,q}
}
export function routes(){
 const cars=[],integrate=fixed()
 for(const sign of [-1,1])for(let row=-4;row<4;row++)for(let column=0;column<3;column++){
 const x=sign*10*(column+1),z=10*row
 for(let i=0;i<3;i++){
 const seed=cars.length,kind=seed%10,d=1.4+i*lap/3
 cars.push({x,z,seed,d,kind,prev:d,v:0,size:sizes[kind],mass:[1100,1450,1800,240,480,9500,5600,3000,8400,1600][kind]})
 }}
 const bucket=(x,z)=>Math.floor(x/4)*100+Math.floor(z/4)
 return (draw,time,dt,blocked,density,ui)=>{
 const active=cars.filter(c=>c.kind<[0,3,7,10][density]),mu=.81-.42*ui.wet
 for(const c of active)c.merge=blocked.some(n=>n.x===c.x&&n.z===c.z)
 const alpha=integrate(dt,[30,60,90][ui.gfx.physics],h=>{
 const map=new Map()
 for(const c of active){
 const pos=locate(c,c.d);c.pos=pos;c.prev=c.d
 const k=bucket(pos.x,pos.z)
 if(!map.has(k))map.set(k,[])
 map.get(k).push(c)
 }
 for(const c of active){
 let {x,z,s,q,angle}=c.pos,green=(time%12<6)===(q%2===0)
 const sx=Math.sin(angle),sz=Math.cos(angle)
 let gap=100,speed=0,priorityBehind=false
 const stop=straight-s-.27-c.size*.5
 if(!green&&stop>=0&&stop<3)gap=stop*M
 const future=locate(c,c.d+Math.min(3,.7+braking(c.v,mu)/M))
 if(ui.depth(future.x,future.z)>.32)gap=0
 const key=bucket(x,z)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of map.get(key+i*100+j)||[]){
 if(c===b)continue
 const dx=b.pos.x-x,dz=b.pos.z-z,along=dx*sx+dz*sz,lateral=Math.abs(dx*sz-dz*sx)
 if(c.kind<7&&b.kind>=7&&along<0&&along>-2.6&&lateral<.33)priorityBehind=true
 if(along<=0||lateral>.33)continue
 const free=(along-(c.size+b.size)*.5)*M
 if(free<gap){gap=Math.max(0,free);speed=b.v}
 }
 const kCurve=straight-s
 const corner=Math.sqrt(mu*G*r*M*.64)
 let desired=Math.min(c.merge?4:Infinity,(c.kind>=7?12:9)*(1-ui.wet*.36),Math.sqrt(corner*corner+2*2.3*Math.max(0,kCurve*M-4)))
 // Keep a clear lane for responders when there is room ahead.
 if(priorityBehind&&gap>braking(c.v,mu)+5&&kCurve>2)desired=Math.max(desired,10*(1-ui.wet*.36))
 if(gap<1.4+braking(c.v,mu)-speed*speed/(2*mu*G))desired=Math.min(desired,speed)
 const force=Math.min(c.mass*2.4,(desired-c.v)*c.mass*1.6)-drag(c.v,2.1,.34)
 const a=Math.max(-mu*G,force/c.mass)
 const travel=Math.min(Math.max(0,gap-.56),Math.max(0,c.v*h+.5*a*h*h))
 c.brake=a<-.35||gap<.65;c.v=travel===0?0:Math.max(0,c.v+a*h)
 c.d+=travel/M
 }
 })
 for(let c of active){
 const d=c.prev+alpha*(c.d-c.prev),p=locate(c,d)
 draw(p.x,p.z,c.kind===5,c.kind===7,p.angle,materials[c.kind],c.kind,c.brake,p.s>straight-1,d,p.s>straight?Math.atan(.62*c.size/r):0)
 }
 }
}
