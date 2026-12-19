import {labels,faults,network,initialize,clone,apply,step} from './services.js'
const original=[
 ['West Substation','power',365,310,12500,[],0,80],
 ['North Pump Station','water',316,136,16800,[0],10,35],
 ['City Hospital','hospital',593,199,3400,[0],60,25],
 ['West Metro','train',151,385,9100,[0],20,45],
 ['Central Telecom','radio',471,467,12100,[0],45,30],
 ['Hill Reservoir','water',113,194,6700,[1],65,30],
 ['Bus Terminal','bus',260,555,4900,[3],40,20],
 ['Emergency Dispatch','building',639,570,2100,[4,2],25,15],
 ['East Substation','power',809,288,10800,[],0,65],
 ['North Relay','radio',696,99,9300,[8],40,30],
 ['East Hospital','hospital',889,143,2400,[9],45,20],
 ['East Junction','train',889,425,5600,[8],15,35],
 ['South Waterworks','water',805,537,8600,[8],20,40],
 ['River Clinic','hospital',551,356,1800,[12],50,25],
 ['Old City Exchange','radio',328,441,7800,[4],20,15]
].map(([name,type,x,y,pop,parents,buffer,repair],id)=>({name,type,x,y,pop,parents,buffer,repair,id}))
const spots=[[-20,0],[-20,-20],[20,0],[-10,20],[10,-10],[-30,-10],[-20,30],[30,10],[20,20],[30,-20],[40,-10],[30,0],[20,10],[10,30],[-30,10]]
export const nodes=original.map((n,i)=>({...n,x:spots[i][0],z:spots[i][1]}))
function add(name,type,x,z,pop,parents,buffer,repair){
 nodes.push({name,type,x,z,pop,parents,buffer,repair,id:nodes.length})
}
add('Nayapur Power Station','power',-10,0,0,[],0,32)
nodes[0].parents=[15];nodes[8].parents=[15];nodes[0].buffer=3;nodes[8].buffer=6
add('River Bridge','train',0,10,3200,[8],5,15)
add('Civil Lines Fire Station','fire',10,0,1400,[1,4],20,16)
add('Nagar Public School','school',-20,10,1200,[0,1],9,12)
add('Eastern Works','factory',30,20,3800,[8,12],10,32)
add('Signal Control','bus',-10,10,2200,[0],2,8)
for(let x=-40;x<=40;x+=10)if(x)for(let z=-40;z<=40;z+=10){
 if(!nodes.some(n=>n.x===x&&n.z===z)){
 let i=nodes.length
 add((x<0?'West':'East')+(z<0?' Business Park ':' Apartments ')+i,z<0?'office':'home',x,z,850+i*17,[x<0?0:8],Math.abs(z)/5+Math.abs(x)/5,10)
 }}
export const types={power:'Electricity',radio:'Telecom',train:'Transport',bus:'Transport',water:'Water',hospital:'Healthcare',fire:'Fire service',building:'Response',school:'Education',factory:'Industry',office:'Commercial',home:'Residential'}
for(let n of nodes){
 n.children=nodes.filter(m=>m.parents.includes(n.id)).map(m=>m.id)
 n.weight=['hospital','fire','building'].includes(n.type)?5:n.children.length?3:1
 n.capacity=n.pop+n.children.reduce((s,i)=>s+nodes[i].pop,0)
}
network(nodes)
export const statuses=['Operational','At risk','Failed','Recovering']
export const scenarios=['Power station failure','Flood','Earthquake','Cyclone','Water supply disruption','Telecom failure','Multiple failures','Transport disruption','Citywide blackout']
export function disaster(k,center,radius,severity,duration){
 let ids=[[15],[12],[2],[4],[1],[4],[15,12,9],[3,11],[0,8]][k]
 let a=nodes[center??ids[0]]
 let near=nodes.filter(n=>Math.hypot(n.x-a.x,n.z-a.z)<=radius&&([1,2,3,6].includes(k)||types[n.type]===types[nodes[ids[0]].type])).sort((b,c)=>Math.hypot(b.x-a.x,b.z-a.z)-Math.hypot(c.x-a.x,c.z-a.z))
 return {t:0,kind:'fail',ids:[...new Set([...(center==null?ids:[]),...near.slice(0,Math.max(1,Math.ceil(near.length*severity/3))).map(n=>n.id)])],duration:Math.ceil(duration*(.5+severity*.25)),k,center:a.id,radius}
}
export const essential=n=>n.weight===5||n.type==='water'
export const availability=[1,.6,0,.25]
export function simulate(actions,end,baseline=false,opt={}){
 const {seed,graph=nodes,pace=actions[0]?.pace??1,burn=actions[0]?.burn??1}=opt
 const compound=actions.some(a=>a.iid)
 let start=seed?seed.history.length:0

 let data=seed?seed.data.map(clone):graph.map(initialize),log=seed?seed.log.slice():[],history=seed?seed.history.slice():[]
 if(seed&&pace!==1&&opt.pace!=null)for(let n of data){
 for(let k of ['until','back'])if(n[k]>=start)n[k]=start-1+Math.ceil((n[k]-start+1)*pace)
 for(let k in n.disruptions)if(n.disruptions[k]>=start)n.disruptions[k]=start-1+Math.ceil((n.disruptions[k]-start+1)*pace)
 for(let k in n.limits)if(n.limits[k]>=start)n.limits[k]=start-1+Math.ceil((n.limits[k]-start+1)*pace)
 }
 for(let t=start;t<=end;t++){
 for(let a of actions)if(a.t===t&&(!baseline||a.kind==='fail'))for(let i of a.ids){
 let d=data[i]
 if(compound&&(!a.service||a.service==='equipment')){
 const records=d.disruptions??={}
 if(a.kind==='fail'){
 apply(d,a,t,pace*(a.factor||1))
 records[a.iid||'I'+actions.indexOf(a)]=t+Math.max(1,Math.ceil(a.duration*(pace*(a.factor||1))*(d.harden||1)*(a.k===1&&d.levee?.42:1)))
 }else{
 const key=Object.keys(records).find(k=>records[k]>t&&(!a.iid||a.iid===k))
 apply(d,a,t,pace)
 if(key&&['restore','crew','vehicle'].includes(a.kind))records[key]=Math.min(records[key],a.kind==='restore'?t:t+Math.ceil((a.length||d.repair)*pace))
 }
 d.limits.equipment=Math.max(0,...Object.values(records));d.until=Math.max(0,...Object.values(d.limits))
 }else apply(d,a,t,pace)
 if(a.kind!=='fail')log.unshift({t,id:i,action:a.kind,s:d.name+' · '+a.kind+' deployed',state:3})
 }
 let prev=data.map(d=>d.state)
 step(data,t,pace,burn)
 for(let d of data){
 const state=prev[d.id]
 if(state!==d.state){
 const direct=Object.keys(d.limits).filter(k=>d.limits[k]>t)
 const lost=d.edges.filter(e=>e.from!==d.id&&(({power:d.grid,water:d.pressure,radio:d.coverage})[e.service]??d.services[e.service])<1&&!direct.includes(e.service))
 const cause=[...direct.map(k=>faults[k]),...lost.map(e=>labels[e.service]+' via '+nodes[e.from].name)].join(', ')
 const incidentIds=[...(compound?Object.keys(d.disruptions||{}).filter(k=>d.disruptions[k]>t):[]),...(direct.length?actions.flatMap((a,j)=>a.kind==='fail'&&(!compound||a.service&&a.service!=='equipment')&&a.t<=t&&a.ids.includes(d.id)&&direct.includes(a.service||'equipment')&&a.t+Math.ceil(a.duration*pace)>t?['I'+j]:[]):[])]
 log.unshift({eventId:'E'+t+'-'+d.id,previousState:state,reserveRemaining:d.charge,incidentIds,t,id:d.id,upstream:[...new Set(lost.map(e=>e.from))],cause,s:d.name+' · '+statuses[d.state]+(cause?' · '+cause:''),state:d.state})
 }
 }
 let count=statuses.map((_,i)=>data.filter(d=>d.state===i).length)
 let pop=data.reduce((s,d)=>s+(d.state>=2?d.pop:0),0)
 let score=Math.round(100*data.reduce((s,d)=>s+d.weight*availability[d.state],0)/data.reduce((s,d)=>s+d.weight,0))
 let critical=0,hospital=0
 for(let n of data)if(n.state<2){if(essential(n))critical++;if(n.type==='hospital')hospital++}
 history.push({critical,hospital,count,pop,score,up:count[0]+count[1],inc:data.filter(d=>d.until>t).length})
 }
 for(const n of data)n.edges=n.edges.map(e=>({...e,available:({power:n.grid,water:n.pressure,radio:n.coverage})[e.service]??n.services[e.service],backupMinutes:({power:n.charge,water:n.storage/n.demand,radio:n.signal})[e.service]||0}))
 const last=new Map(),pending=[]
 let minute=-1
 for(let j=log.length-1;j>=0;j--){
 let e=log[j];if(e.action)continue
 if(e.t!==minute){for(const old of pending)last.set(old.id,old);pending.length=0;minute=e.t}
 if(!e.triggeringEventIds)e.triggeringEventIds=[...e.incidentIds,...e.upstream.map(i=>last.get(i)).filter(x=>x&&x.t<e.t&&x.state).map(x=>x.eventId)]
 pending.push(e)
 }
 return {data,log,history,...history[end]}
}

// Keep the scene, preview, replay and recording on the same active disruption.
export function activeIncident(actions,t,data){
 const ordered=actions.some(a=>a.iid)?actions.slice().reverse():actions
 return ordered.find(a=>a.kind==='fail'&&a.t<=t&&a.ids.some(i=>{
 const end=data[i]?.disruptions?.[a.iid]
 return end!=null?end>t:a.t+Math.ceil(a.duration*(actions[0]?.pace||1))>t&&data[i]?.until>t
 }))
}
