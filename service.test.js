import assert from 'node:assert/strict'
import {nodes,simulate} from './engine.js'
import {plan,frame,durations,modes} from './demoPlan.js'
import {provides} from './services.js'
const fail=(id,service,t=0)=>({kind:'fail',ids:[id],service,duration:120,t})
const at=(i,k,t=25)=>simulate([fail(i,k)],t).data
const lit=data=>assert(data.every(n=>n.lit===1&&n.grid===1&&n.services.power===1))
for(const [id,k] of [[1,'water'],[4,'radio'],[19,'waste'],[3,'construction'],[2,'water'],[2,'road'],[1,'maintenance'],[16,'road'],[2,'equipment']]){
 const data=at(id,k)
 lit(data)
 if(k==='radio'||k==='waste')assert(data.every(n=>n.services.water===1))
 if(k==='water'||k==='waste')assert(data.every(n=>n.services.radio===1))
 if(k==='water')assert.equal(data[id].pressure,0)
 if(k==='radio')assert.equal(data[id].coverage,0)
 if(k==='construction'||k==='road')assert(data[id].delay>0&&data[id].detour>0)
 if(k==='maintenance')assert(data.some(n=>n.waterRoute!=null))
 console.log('PASS lighting and service isolation',nodes[id].name,k)
}
const a=at(2,'water',12)[2],b=at(2,'water',13)[2],c=at(2,'water',50)[2]
assert(a.storage>b.storage&&b.storage>0&&c.storage===0&&c.services.water===0)
assert(Math.abs(a.storage+b.inflow-b.consumption-b.leak-b.storage)<1e-7)
const waste=at(19,'waste',60)
assert(waste[19].redirect&&waste.some(n=>n.wasteKg>0))
assert(Math.abs(waste.reduce((s,n)=>s+n.generated-n.wasteKg,0)-waste[19].processed-waste[19].stock)<1e-6)
const power=at(0,'power',12)
assert(power[2].generator&&power[2].lit>0&&power[10].grid===1&&power.some(n=>!n.lit))
assert(!at(0,'power',80)[2].lit)
const rerouted=at(0,'maintenance',10)
assert(rerouted.filter(n=>n.sources.power===0).every(n=>n.transfer===8&&n.lit>0))
assert.deepEqual(rerouted.filter(n=>!n.lit).map(n=>n.id),[0])
const multiple=[fail(2,'water'),fail(2,'radio'),{kind:'restore',service:'water',ids:[2],t:30}]
const v=simulate(multiple,28),w=simulate(multiple,31)
assert(!v.data[2].pressure&&!v.data[2].services.radio&&w.data[2].pressure&&!w.data[2].services.radio&&w.data[2].state)
assert.deepEqual(simulate(multiple,31,false,{seed:v}),w)
assert.equal(w.pop,w.data.filter(n=>n.state>=2).reduce((s,n)=>s+n.pop,0))
assert(w.data.every(n=>n.edges.length===10&&n.edges.every(e=>e.available>=0&&e.available<=1)))
console.log('PASS water and waste conservation, power transfer / depletion, concurrent incidents, isolated restoration, deterministic continuation, unique population and 730 edges')
for(const n of nodes){
 for(let m=0;m<modes.length;m++){
 const p=plan(n.id,m,n.id===19?'waste':provides(n))
 const end=simulate(p.actions,180)
 assert.equal(end.score,100)
 assert.equal(p.root.id,n.id)
 if(m)assert(p.impact.data[n.id].state)
 else assert(!p.impact.data.some(n=>n.state))
 for(const d of durations){
 let prev=-1
 for(let s=0;s<=(d||100);s++){
 const {t}=frame(p,s/(d||100))
 assert(t>=prev&&t<=180);prev=t
 }
 }
 }
 console.log(n.id,n.name,'PASS 5 modes × 6 timing options')
}
for(let k=0;k<9;k++){
 const p=plan(-1,4,'equipment',k)
 assert(p.impact.inc>0&&simulate(p.actions,180).score===100)
}
console.log('PASS all 9 city scenarios')

for(const [id,k,target] of [[0,'power',2],[1,'water',5],[4,'radio',17],[4,'internet',17],[3,'road',6],[19,'waste',25],[12,'sewage',2],[2,'health',7],[17,'emergency',2],[19,'supply',2]]){
 const d=at(id,k,28)[target]
 assert.equal(d.sources[k],id)
 assert(d.edges.find(e=>e.service===k).available<1,k)
 console.log('PASS',k,nodes[id].name,'→',d.name)
}
