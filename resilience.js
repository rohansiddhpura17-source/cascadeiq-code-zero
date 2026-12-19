import {nodes,availability,simulate,disaster,essential} from './engine.js'
import {metrics,feasible,criticalCount} from './analysis.js'
export function categories(s){
 const groups={Electricity:['power'],Healthcare:['hospital'],'Water supply':['water'],Transportation:['bus','train'],Communication:['radio'],'Residential services':['home'],'Emergency response':['fire','building'],'Public infrastructure':[]}
 const bins=Object.keys(groups).map(name=>({name,w:0,v:0,n:[0,0,0,0]}))
 for(let d of s.data){
 let row=bins.at(Object.values(groups).findIndex(a=>a.includes(d.type)))
 row.w+=d.weight;row.v+=d.weight*availability[d.state];row.n[d.state]++
 }
 return bins.map(r=>({...r,score:r.w?Math.round(100*r.v/r.w):null}))
}
export function schedule(rows){
 return rows.map(({k,t,center,radius,severity,duration,weather,factor},i)=>({...disaster(k,center<0?null:center,radius,severity,duration),iid:'I'+i,t,severity,weather,factor})).sort((a,b)=>a.t-b.t)
}
export function investigate(s){
 const direct=new Set(),indirect=new Set(),uses=new Map(),events=s.log.filter(e=>e.eventId&&e.state>0&&e.state<3)
 for(let e of events){
 if(e.incidentIds.length)direct.add(e.id)
 else indirect.add(e.id)
 for(let key of e.triggeringEventIds)if(key.startsWith('E')){
 let i=+key.split('-')[1];if(!uses.has(i))uses.set(i,new Set());uses.get(i).add(e.id)
 }
 }
 for(let id of direct)indirect.delete(id)
 return {direct:[...direct],indirect:[...indirect],events,link:[...uses].filter(([i])=>!direct.has(i)).sort((a,b)=>b[1].size-a[1].size)[0]}
}
export function options(actions,t,cfg,objective){
 const s=simulate(actions,t),base=simulate(actions,180),x=metrics(base,t),list=[]
 for(let d of s.data.filter(d=>d.until>t)){
 const a={kind:'crew',t,ids:[d.id]}
 if(!feasible(actions,a,cfg.cap,cfg.funds))continue
 const m=simulate([...actions,a],180),y=metrics(m,t)
 let h=m.history.map((v,i)=>({i,up:v.up-base.history[i].up,pop:base.history[i].pop-v.pop,critical:v.critical-base.history[i].critical,score:v.score-base.history[i].score})).slice(t)
 let peak=h.reduce((a,b)=>a.pop>=b.pop?a:b)
 let gain=x.hours-y.hours,delta=x.eta-y.eta,rank=[gain,y.critical-x.critical,delta,h.reduce((s,v)=>s+v.up,0),gain/1000+(y.critical-x.critical)+delta][objective]
 list.push({id:d.id,peak,gain,delta,rank,length:d.repair})
 }
 return list.sort((a,b)=>b.rank-a.rank||b.gain-a.gain)
}
