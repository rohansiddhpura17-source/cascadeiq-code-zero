import {simulate,nodes} from './engine.js'
import {plan,frame,modes,provided} from './demoPlan.js'
import {provides} from './services.js'
import {writeFileSync} from 'node:fs'
const cases=[[1,'water',25],[4,'radio',25],[19,'waste',60],[3,'construction',12],[0,'power',12],[2,'water',12],[1,'maintenance',7],[0,'maintenance',8],[2,'power',61],[16,'road',9],[2,'equipment',9],[2,'structure',9],[2,'overload',9]]
const records=cases.map(([id,service,t])=>{
 const {data,score,pop}=simulate([{kind:'fail',ids:[id],center:id,t:0,duration:120,service}],t)
 const d=data[id]
 return {id,service,t,score,pop,facility:d.name,lit:data.filter(n=>n.lit>0).length,generators:data.filter(n=>n.generator).length,transfers:data.filter(n=>n.transfer!=null||n.waterRoute!=null).length,pressure:d.pressure,waterL:d.storage,delay:d.delay,wasteKg:data.reduce((s,n)=>s+n.wasteKg,0),available:d.services,output:d.output}
})
const lessons=nodes.map(n=>{
 const key=n.id===19?'waste':provides(n)
 return {id:n.id,name:n.name,x:n.x,z:n.z,provided:provided(n),key,inputs:n.sources,
 modes:modes.map((name,j)=>{
 const p=plan(n.id,j,key)
 return {name,sections:p.steps.map(s=>s[2]),chronology:p.steps.map(s=>s[1]),endMinute:frame(p,1).t,downstreamAt39:p.down.map(d=>d.id)}
 })}
})
writeFileSync('../Results/registry.json',JSON.stringify({records,lessons},null,2))
console.table(records.map(({facility,service,t,lit,generators,transfers,delay})=>({facility,service,t,lit,generators,transfers,delay})))
