import assert from 'node:assert/strict'
import {simulate,activeIncident} from './release/app/engine.js'
const a=[{kind:'fail',k:0,iid:'I0',t:0,ids:[15],duration:70},{kind:'fail',k:3,iid:'I1',t:15,ids:[15],duration:20,factor:1.25}]
for(let [t,i] of [[0,0],[14,0],[15,1],[36,1],[39,1],[40,0],[70,-1]]){
 const s=simulate(a,t);assert.equal(activeIncident(a,t,s.data),a[i])
}
console.log('PASS overlapping priority, extended duration and recovery')
