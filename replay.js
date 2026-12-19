import {simulate,nodes,types,scenarios,disaster} from './engine.js'
import {reach} from './analysis.js'
import {storyboard} from './director.js'
export const modes={facility:'Individual facility',cascade:'Cascading impact',disaster:'Complete disaster',recovery:'Recovery',compare:'Before and after'}
export function category(n){
 const {type,name}=n
 if(type==='power')return /substation/i.test(name)?'Substation':'Power Station'
 if(type==='train')return /bridge/i.test(name)?'Bridge':/metro/i.test(name)?'Metro':'Railway'
 if(type==='bus')return /signal/i.test(name)?'Signal Control':'Bus Terminal'
 return ({hospital:'Hospital',water:'Water Plant',fire:'Fire Station',factory:'Industrial',school:'School',building:'Emergency Dispatch'})[type]||types[type]||name
}
export const title=id=>nodes[id]?category(nodes[id])+' Replay':'Replay Center'
export const origin=a=>a?.center??a?.ids[0]
export const latest=(actions,t=180)=>actions.filter(a=>a.kind==='fail'&&a.t<=t).sort((a,b)=>a.t-b.t).at(-1)
export function resolve(ui,explicit,event){
 return [explicit,ui.sel,event?.id,origin(ui.incident),origin(latest(ui.actions,ui.time))].find(i=>nodes[i])
}
export function planReplay(actions,duration,mode,target,source=latest(actions)){
 const board=storyboard(actions,duration,source)
 const root=origin(source)??target
 if(mode==='disaster'&&source){
 for(let shot of board.shots)if(['before','source','summary'].includes(shot.kind))shot.id=root
 return board
 }
 const branch=new Set(source?.ids||[target])
 for(const e of board.events)if(e.t>=(source?.t??0)&&e.upstream?.some(i=>branch.has(i)))branch.add(e.id)
 const events=board.events.filter(e=>{
 if(mode==='facility'||mode==='compare')return e.id===target
 if(mode==='recovery')return e.action||e.state===3||e.state===0
 return branch.has(e.id)&&e.t>=(source?.t??0)
 })
 const start=mode==='cascade'?root:mode==='recovery'?events[0]?.id??target:target
 const shots=[{id:start,t:0,kind:'start'}]
 for(const e of events){
 const prev=shots.at(-1)
 if(prev.id===e.id&&prev.t===e.t)continue
 shots.push({id:e.id,t:e.t,kind:e.action?'repair':e.state===0?'restored':'effect'})
 }
 shots.push({id:shots.at(-1).id,t:180,kind:'end'})
 // The event list stays complete. Limit camera cuts in short tours.
 const limit=Math.max(3,Math.floor((duration||60)/3))
 const reel=shots.length<=limit?shots:Array.from({length:limit},(_,i)=>shots[Math.round(i*(shots.length-1)/(limit-1))])
 const length=(duration||60)/reel.length
 reel.forEach((s,i)=>Object.assign(s,{at:i*length,length}))
 return {...board,events,shots:reel}
}
export function snapshot(actions,t,mode){
 const result=simulate(actions,t)
 return {result,baseline:mode==='compare'?simulate(actions,t,true):null}
}
export const hypothetical=id=>[{kind:'fail',ids:[id],center:id,duration:120,t:0}]
export const examples=scenarios.map((name,k)=>({name,actions:[disaster(k,null,[1,2,3].includes(k)?15:0,2,120)]}))

