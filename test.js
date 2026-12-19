import assert from 'node:assert/strict'
import {simulate,disaster,nodes,scenarios} from './engine.js'
for(let k in scenarios){
 const a=[disaster(+k,null,15,2,120)]
 assert(simulate(a,1).inc>0)
 assert.equal(simulate(a,180).score,100)
}
const a=[{...disaster(0,null,0,2,120),t:2},{kind:'crew',ids:[15],t:32}]
assert.equal(simulate(a,0).score,100)
assert.equal(simulate(a,2).count[2],1)
assert(simulate(a,10).data.some(n=>n.generator)&&simulate(a,10).data.some(n=>!n.lit))
assert.equal(simulate(a,96).count[0],nodes.length)
assert.deepEqual(simulate(a,20),simulate(a,20,true))
assert(simulate(a,80).pop<simulate(a,80,true).pop)
console.log('Passed',scenarios.length,'scenarios. Minute 96 with crew vs baseline',simulate(a,96).count,simulate(a,96,true).count)
const film=[{...disaster(0,null,0,2,120),t:30},{t:68,kind:'crew',ids:[15]}]
assert.equal(simulate(film,29).score,100)
assert.equal(simulate(film,30).data[15].state,2)
assert.equal(simulate(film,54).data[2].state,1)
assert(simulate(film,54).data[2].left>simulate(film,68).data[2].left)
assert.equal(simulate(film,148).count[0],nodes.length)
assert(simulate(film,148,true).pop>0)
console.log('Cinematic demo passed')

import {Vector3 as V} from 'three'
import {storyboard} from './director.js'
import {terrain,elevation,eye} from './terrain.js'
import {season,profile,conditions,atMinute} from './seasons.js'
const land=terrain()
land.add(10,3,10,4,6,4)
let hit=land.move(new V(10,1,16),new V(10,-1,4),true)
assert(hit.z>12&&hit.z<12.3)
assert(hit.y>=elevation(hit.x,hit.z)+eye)
assert(land.move(new V(10,100,10),new V(10,-5,10)).y>6)
assert(Math.abs(land.move(new V(10,5,15),new V(10,-50,15)).y-elevation(10,15)-eye)<1e-8)
assert.equal(land.move(new V(10,55,10),new V(800,500,-800)).x,60)
assert(land.move(new V(-7,.2,10),new V(0,.2,10),true).y>=.75+eye)
assert(land.move(new V(-7,.2,3),new V(0,.2,3),true).x<-5)
for(let j=0;j<400;j++){
 let v=land.move(new V(12,24,20),new V(Math.sin(j)*150,-j,Math.cos(j)*100))
 assert(v.y>=elevation(v.x,v.z)+eye-1e-5&&Math.max(Math.abs(v.x),Math.abs(v.z))<=60.001)
 assert(!(v.x>8&&v.x<12&&v.z>8&&v.z<12&&v.y<6))
}
console.log('Terrain sweeps passed')
const anchor={date:20444,hour:23.6}
for(let k=0;k<scenarios.length;k++){
 let a=[disaster(k,null,[1,2,3].includes(k)?15:0,2,120)]
 a.push({kind:'crew',ids:[a[0].ids[0]],t:30})
 for(let sec of [30,60,90,180]){
 let {events,shots}=storyboard(a,sec)
 assert(Math.abs(shots.at(-1).at+shots.at(-1).length-sec)<.0001)
 let prev=0
 for(let shot of shots){
 assert(shot.t>=prev);prev=shot.t
 if(['effect','path'].includes(shot.kind))assert(simulate(a,shot.t).data[shot.id].state>0)
 if(shot.kind==='repair')assert(events.some(e=>e.id===shot.id&&e.t===shot.t&&e.action))
 }
 assert(shots.every(s=>events.some(e=>e.id===s.id)))
 let at=t=>{let ui={...atMinute(anchor,t),region:0,weather:17,season:0,tuning:{},incident:t<30?a[0]:null};return [ui,profile(ui),season(ui),conditions(ui),simulate(a,t).count]}
 let states=shots.map(s=>at(s.t));assert.deepEqual(states.reverse(),shots.reverse().map(s=>at(s.t)))
 }
}
console.log('All 36 timed tours passed chronological, impact and replay checks')
