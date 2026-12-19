import assert from 'node:assert/strict'
import fs from 'node:fs'
import {nodes,simulate,disaster} from './engine.js'
const reference=JSON.parse(fs.readFileSync('reference.json'))
assert.equal(nodes.length,73)
for(let k=0;k<9;k++)assert.deepEqual(simulate([disaster(k,null,15,2,120)],180).history,reference[k])
console.log('9 V9 histories match')

import {schedule,categories,investigate,options} from './resilience.js'
import {evaluate,limits} from './analysis.js'
let row=(k,t=0)=>({k,t,center:-1,radius:0,duration:100,severity:2,factor:1,weather:-1})
for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){
 let a=schedule([row(i),row(j)]),s=simulate(a,90),c=categories(s)
 assert.equal(Math.round(100*c.reduce((v,x)=>v+x.v,0)/c.reduce((v,x)=>v+x.w,0)),s.score)
 assert.equal(s.pop,s.data.reduce((v,x)=>v+(x.state>=2?x.pop:0),0))
 assert(s.data.every(x=>x.charge>=0))
}
let a=schedule([row(0),row(0),row(2,30)])
a.push({kind:'restore',ids:[15],t:2})
let s=simulate(a,60)
assert(s.data[15].until===100)
assert(s.log.find(e=>e.id===15&&e.t===0).incidentIds.length===2)
assert(investigate(s).indirect.length)
assert.deepEqual(evaluate(a,[]).history,simulate(a,180).history)
assert(options(a,60,{cap:limits,funds:60},4).length)
console.log('36 pairs, delayed triple, overlap, score, zero portfolio, restoration PASS')
import {uncertainty} from './uncertainty.js'
assert.deepEqual(uncertainty(a,5,42),uncertainty(a,5,42))
import {values} from './heat.js'
for(let i=1;i<=12;i++)assert.equal(values(s,{heatLayer:i,preview:{left:s},depth:()=>0}).length,73)
import {snapshot,validate} from './exchange.js'
let demo=snapshot({actions:a,time:60,clockOrigin:()=>({hour:5,date:20000}),weather:1,region:0,season:1,tuning:{},portfolio:[],config:{cap:limits,weights:[1,1,1,1,1,1,1,1],funds:60},seed10:42},{scenarioName:'A',scenarioId:'abc',createdAt:new Date().toISOString()})
assert.deepEqual(simulate(validate(JSON.stringify(demo)).incidents,60),s)
for(let t of ['{}','bad','{"__proto__":{}}',JSON.stringify({...demo,scenarioName:'<script>'}),JSON.stringify({...demo,incidents:[{...a[0],ids:[73]}]}),JSON.stringify({...demo,randomSeed:-1})])assert.throws(()=>validate(t))
console.log('Exchange round trip and rejection PASS')
