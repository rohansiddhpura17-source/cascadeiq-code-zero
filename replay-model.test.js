import assert from 'node:assert/strict'
import {nodes,simulate,disaster,scenarios} from './engine.js'
import {title,origin,resolve,category,planReplay,hypothetical,modes,snapshot} from './replay.js'
import {reach} from './analysis.js'
const expected=['Substation','Water Plant','Hospital','Metro','Telecom','Water Plant','Bus Terminal','Emergency Dispatch','Substation','Telecom','Hospital','Railway','Water Plant','Hospital','Telecom','Power Station','Bridge','Fire Station','School','Industrial','Signal Control']
const ui={actions:[disaster(0,null,0,2,120)],time:20,incident:disaster(5,null,0,2,120),sel:2}
assert.equal(resolve(ui,0),0)
assert.equal(resolve(ui),2)
ui.sel=null
assert.equal(resolve(ui,null,{id:10}),10)
assert.equal(resolve(ui),4)
ui.incident=null
assert.equal(resolve(ui),15)
ui.actions=[]
assert.equal(resolve(ui),undefined)
assert.equal(title(), 'Replay Center')
assert.equal(category({name:'Museum',type:'museum'}),'Museum')
for(const n of nodes){
 const id=n.id,actions=hypothetical(id)
 const original=JSON.stringify(actions)
 const expectedName=expected[id]??(n.z<0?'Commercial':'Residential')
 assert.equal(title(id),expectedName+' Replay')
 const full=simulate(actions,180)
 const single=planReplay(actions,60,'facility',id)
 assert(single.shots.every(s=>s.id===id))
 assert.equal(single.events.length,full.log.filter(e=>e.id===id).length)
 assert.equal(single.events[0].state,2)
 assert.equal(single.events.at(-1).state,0)
 assert.equal(origin(single.source),id)
 const downstream=[id]
 for(const e of full.log.slice().reverse())if(e.upstream?.some(i=>downstream.includes(i))&&!downstream.includes(e.id))downstream.push(e.id)
 const cascade=planReplay(actions,60,'cascade',id)
 assert(cascade.events.every(e=>downstream.includes(e.id)))
 assert(cascade.shots.every(s=>downstream.includes(s.id)))
 for(const child of n.children)assert(cascade.events.some(e=>e.id===child))
 assert.deepEqual(snapshot(actions,0,'facility').result.data[id].state,2)
 assert.equal(JSON.stringify(actions),original)
}
for(let k=0;k<scenarios.length;k++){
 const first=disaster(k,null,15,2,120),actions=[first,{kind:'crew',ids:[first.ids[0]],t:30}]
 for(const seconds of [30,60,90,180])for(const mode of Object.keys(modes)){
 const {events,shots}=planReplay(actions,seconds,mode,origin(first),first)
 assert(shots.every((s,i)=>!i||s.t>=shots[i-1].t))
 assert(Math.abs(shots.at(-1).at+shots.at(-1).length-seconds)<.001)
 if(mode==='recovery')assert(events.every(e=>e.action||[0,3].includes(e.state)))
 if(mode==='compare'){
 const {result,baseline}=snapshot(actions,90,mode)
 assert.deepEqual(result,simulate(actions,90))
 assert.deepEqual(baseline,simulate([first],90))
 }
 }
}
console.log('PASS 73 labels, direct failures, service restoration, downstream membership and input isolation. PASS 9 × 4 × 5 replay plans.')

