import assert from 'node:assert/strict'
import {solar,solarDay} from './solar.js'
import {catchment,oscillator,braking,fragments,fixed} from './dynamics.js'
import {routes} from './traffic.js'
for(let day=20454;day<20820;day++){
 const {rise,set}=solarDay(day)
 assert(rise>4&&rise<8&&set>16&&set<21)
 for(let t=0;t<1440;t++){
 const a=solar(day,t/60)
 assert(a.sun*a.moon===0&&Math.abs(Math.hypot(a.east,a.up,a.north)-1)<1e-8)
 if(t/60>rise&&t/60<set)assert.equal(a.moon,0)
 else assert.equal(a.sun,0)
 }
}
const f=catchment(31)
f.depth[f.index(5,0)]=3
let initial=f.volume()
for(let i=0;i<220;i++)f.advance(.25,null,0)
assert(Math.abs(f.volume()-initial)<1e-6)
assert(f.depth.every((v,i)=>v>=0&&(!f.solid[i]||v===0)))
assert(f.at(4,0)>0)
const flow=f.advance(.1,()=>.005)
assert(Math.abs(initial+flow.added-flow.removed-f.volume())<1e-6)
assert(braking(12,.4)>braking(12,.8))
for(let rate of [30,60,90]){
 const motion={x:1,v:0},clock=fixed(),bits=fragments(24)
 let time=0
 for(let j=0;j<600;j++)clock(1/60,(rate),(dt,t)=>{
 time=t
 oscillator(motion,dt,0,100,6200,.16)
 bits.step(dt,{x:0,z:0},()=>0,5,1,()=>0,true)
 for(const b of bits.bodies)assert(b.y>=b.r&&Number.isFinite(b.vy))
 })
 assert(Math.abs(time-10)<.04&&Math.abs(motion.x)<.001)
}
let step=routes(),travelled=0,min=Infinity
for(let frame=1;frame<=1200;frame++){
 const coords=[]
 step((x,z,...args)=>{
 const d=args[8]
 if(Number.isFinite(d))travelled+=d
 assert(Number.isFinite(x+z))
 for(let v of coords)min=Math.min(min,Math.hypot(x-v[0],z-v[1]))
 coords.push([x,z])
 },frame/30,1/30,[],3,{wet:frame>500?.87:0,gfx:{physics:1},depth:()=>0})
 assert.equal(coords.length,144)
}
assert(travelled>0)
console.log('PASS solar 527,040 minutes, water volume, friction, oscillator, ground, fixed steps, traffic. Nearest centre distance (m)',10*min)
