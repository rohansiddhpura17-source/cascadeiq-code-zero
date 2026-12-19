import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const mod=f=>import(pathToFileURL(process.cwd()+'/'+f+'.js'))
const {nodes,disaster,simulate,essential}=await mod('engine'),{categories,schedule}=await mod('resilience'),{metrics,invested,plan,defaults,limits,feasible,valid}=await mod('analysis'),{validate}=await mod('exchange')
const v10=await import('./before/app/engine.js'),{profile,atMinute}=await mod('seasons')
const total=nodes.reduce((a,d)=>a+d.pop,0)
let checked=0,runs=0
function check(a){
 let s=simulate(a,180),o=v10.simulate(a,180)
 assert.deepEqual(s.history,o.history)
 assert.deepEqual(simulate(a,180,false,{seed:simulate(a,52)}).history,s.history)
 for(const [t,h] of s.history.entries()){
 assert(h.score>=0&&h.score<=100&&h.pop>=0&&h.pop<=total&&h.count.reduce((v,n)=>v+n)===73)
 assert(Object.values(h).flat().every(Number.isFinite));checked++
 }
 assert.equal(new Set(s.log.map(e=>e.eventId).filter(Boolean)).size,s.log.filter(e=>e.eventId).length)
 for(let t of [0,1,15,52,110,180]){
 let m=simulate(a,t),c=categories(m)
 assert(m.data.every(n=>n.charge>=0&&n.charge<=n.buffer&&n.storage>=0&&n.storage<=n.cap+.001))
 assert.equal(m.pop,m.data.reduce((v,n)=>v+(n.state>=2?n.pop:0),0))
 assert.equal(m.score,Math.round(100*c.reduce((v,n)=>v+n.v,0)/c.reduce((v,n)=>v+n.w,0)))
 }
 runs++
}
for(let n of nodes){
 assert.deepEqual(n,v10.nodes[n.id])
 assert(n.name&&n.type&&n.edges.every(e=>nodes[e.from]&&e.to===n.id))
 const a=[{kind:'fail',t:0,ids:[n.id],duration:30},{kind:'restore',ids:[n.id],t:20}]
 let s=simulate(a,180)
 assert(s.data[n.id].state===0&&s.log.some(e=>e.id===n.id&&e.state===2))
 check(a)
}
for(let k=0;k<9;k++){
 for(let severity of [1,3])for(let radius of [0,15,80])for(let duration of [1,144])for(let t of [0,61])check([{...disaster(k,null,radius,severity,duration),t}])
 for(let j=k+1;j<9;j++)for(let t of [0,45]){
 const a=schedule([k,j].map((k,i)=>({k,t:i?t:0,center:-1,severity:2,duration:120,weather:-1,radius:15,factor:1})))
 check(a)
 }
}
for(let n of [3,5,9])check(schedule(Array.from({length:n},(_,k)=>({k,t:k*8,center:-1,radius:30,severity:3,duration:144,weather:-1,factor:1}))))
for(let season=1;season<=6;season++)for(let weather=0;weather<19;weather++)for(let hour of [0,6,9,12,18,21])assert(profile({season,weather,hour,tuning:{},region:0}).every(Number.isFinite))
assert.deepEqual(atMinute({hour:23,date:10},60),{hour:0,date:11})
const old=validate(fs.readFileSync('../../../QA/Scenario.json','utf8'))
assert.deepEqual(simulate(old.incidents,old.timelineConfiguration.minute).history,v10.simulate(old.incidents,old.timelineConfiguration.minute).history)
console.log({runs,checked,facilities:nodes.length,total})

