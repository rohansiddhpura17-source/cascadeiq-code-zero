// Synthetic supply districts. All links read the last committed minute.
export const labels={power:'Electricity',water:'Water',radio:'Telecom',internet:'Internet',road:'Road access',waste:'Waste collection',sewage:'Sewage',health:'Healthcare',emergency:'Emergency response',supply:'Goods supply'}
export const faults={equipment:'Equipment outage',...labels,structure:'Structural damage',overload:'Overload',maintenance:'Maintenance',construction:'Construction',isolate:'Electrical isolation'}
export const provides=n=>({power:'power',water:'water',radio:'radio',hospital:'health',bus:'road',train:'road',factory:'supply',fire:'emergency',building:'emergency'})[n.type]||'equipment'
export function network(nodes){
 for(const n of nodes){
 const west=n.x<0,grid=west?0:8
 const src={power:n.id===15?15:n.type==='power'?15:n.parents.find(i=>nodes[i].type==='power')??grid,water:n.id===5?1:n.type==='water'?n.id:west?(n.z<0?5:1):12,
 radio:n.id===14?4:n.type==='radio'?n.id:n.id===10?9:west?(n.z>0?14:4):9,
 road:['train','bus'].includes(n.type)?n.parents.find(i=>nodes[i].type==='train')??n.id:west?(n.z<0?3:20):n.z>=0?16:11,
 waste:19,sewage:12,health:n.type==='hospital'?n.id:n.id===7?2:west?13:n.z<0?10:2,emergency:n.type==='fire'?17:n.type==='building'?7:17,supply:19}
 if(n.id===17||n.id===18)src.water=1
 if(n.id===17||n.id===7)src.radio=4
 src.internet=src.radio
 n.sources=src
 n.edges=Object.keys(labels).map(service=>({service,from:src[service],to:n.id,delay:src[service]===n.id?0:1,required:1,importance:n.weight,alternative:service==='water'?(src.water===12?1:12):service==='power'&&n.type!=='power'?(src.power===0?8:0):service==='waste'?7:service==='radio'&&n.weight===5?(src.radio===4?9:4):null,recovery:'Input restored and local repairs complete'}))
 }
}
const clamp=x=>Math.max(0,Math.min(1,x))
export function initialize(n){
 const demand=Math.max(2,n.pop*.06),cap=demand*(n.type==='hospital'?45:n.type==='water'?n.buffer:12)
 return {...n,state:0,left:n.buffer,until:0,extra:0,back:0,limits:{},relief:{},services:Object.fromEntries(Object.keys(labels).map(k=>[k,1])),grid:1,power:1,output:1,charge:n.buffer,signal: n.weight===5?20:5,lit:1,storage:cap,cap,demand,wasteKg:0,processed:0,stock:0,generated:0,collected:0,workStart:0}
}
export function clone(n){return {...n,...(n.disruptions?{disruptions:{...n.disruptions}}:{}),limits:{...n.limits},relief:{...n.relief},services:{...n.services}}}
export function apply(n,a,t,pace){
 const key=a.service||'equipment'
 if(a.kind==='fail'){
 n.workStart=t
 n.limits[key]=Math.max(n.limits[key]||0,t+Math.max(1,Math.ceil(a.duration*pace*(n.harden||1)*(a.k===1&&n.levee?.42:1))))
 }else if(a.kind==='restore'){
 if(a.service)n.limits[key]=t
 else n.limits={}
 }else if(['crew','vehicle'].includes(a.kind)){
 for(let k in n.limits)if(!a.service||k===key)n.limits[k]=Math.min(n.limits[k],t+Math.ceil((a.length||n.repair)*pace))
 }else{
 const service=({generator:'power',mobile:'radio',water:'water'})[a.kind]
 if(service)n.relief[service]=t+(a.length||45)
 n.extra=Math.max(n.extra,t+(a.length||45))
 }
 n.until=Math.max(0,...Object.values(n.limits))
}
export function step(data,t,pace,burn){
 let delivered=0
 for(const n of data){
 n.prior=n.output;n.prevGrid=n.grid;n.prevSewage=n.services.sewage;n.prevInternet=n.services.internet;n.wasMaintenance=n.maintenance
 }
 for(const n of data){
 const l=n.limits,s=n.services,a=n.sources,h=n.type==='hospital',direct=l.equipment>t,broken=l.structure>t
 n.maintenance=l.maintenance>t;n.construction=l.construction>t
 n.integrity=broken?.25:1
 n.progress=n.until>t?clamp((t-n.workStart)/(n.until-n.workStart)):1
 const local=broken||direct||n.maintenance?0:n.construction?.25+.5*n.progress:l.overload>t?.5:1
 let grid=n.type==='power'?(n.id===15?1:data[15].prior):data[a.power].prior
 n.transfer=null
 if(!grid&&n.alternate!=null&&data[n.alternate].prior&&data[n.alternate].capacity>=n.pop){grid=1;n.transfer=n.alternate}
 if(!grid&&n.type!=='power'&&data[a.power].wasMaintenance&&data[a.power===0?8:0].prior){grid=.65;n.transfer=a.power===0?8:0}
 if(n.type==='power')grid*=local
 if(l.power>t||l.isolate>t)grid=0
 n.grid=grid
 n.generator=false
 if(!grid&&!(l.isolate>t))n.generator=!!(n.charge>0||n.relief.power>t)
 if(grid)n.charge=n.buffer
 else if(n.generator&&!(n.relief.power>t))n.charge=Math.max(0,n.charge-burn)
 s.power=grid||(n.generator?(h?.42:.65):0)
 n.lit=s.power*(broken?.45:1)
 let flow=a.water===n.id?1:data[a.water].prior
 n.waterRoute=null
 if(!flow&&data[a.water].wasMaintenance&&data[a.water===12?1:12].prior){flow=.6;n.waterRoute=a.water===12?1:12}
 if(n.type==='water')flow*=local*(s.power?1:0)
 if(l.water>t)flow=0
 if(n.relief.water>t)flow=1
 n.pressure=flow
 const demand=n.demand*burn
 n.leak=flow<1?.01*demand:0
 n.inflow=flow*demand*(flow===1?1.5:1)
 n.consumption=Math.min(demand,n.storage+n.inflow)
 n.storage=Math.max(0,Math.min(n.cap,n.storage+n.inflow-n.consumption-n.leak))
 s.water=n.type==='water'?flow:clamp(n.consumption/demand)
 if(h&&flow<1)s.water=Math.min(s.water,.85)
 let radio=a.radio===n.id?1:data[a.radio].prior
 if(n.type==='radio')radio*=local*(s.power?1:0)
 if(l.radio>t)radio=0
 if(n.relief.radio>t)radio=1
 n.signalRoute=null
 if(!radio&&n.weight===5&&!(l.radio>t)&&data[a.radio===4?9:4].prior){radio=.65;n.signalRoute=a.radio===4?9:4}
 n.coverage=radio
 if(radio)n.signal=n.weight===5?20:5
 else if(n.signal>0&&n.type!=='radio'){n.signal=Math.max(0,n.signal-burn);radio=.45}
 s.radio=radio;s.internet=l.internet>t?0:Math.min(radio,a.internet===n.id?1:data[n.signalRoute??a.internet].prevInternet)
 const transit=n.type==='train'||n.type==='bus'
 s.road=l.road>t||n.construction?0:a.road===n.id?1:data[a.road].prior
 if(transit)s.road*=local
 n.detour=(1-s.road)*(a.road===16?6:3)
 n.delay=Math.ceil(n.detour/20*60+(1-s.radio)*4)
 s.health=l.health>t?0:h?1:data[a.health].prior
 s.emergency=l.emergency>t?0:a.emergency===n.id?1:data[a.emergency].prior
 s.supply=l.supply>t?0:n.id===19?1:data[19].prior
 s.sewage=l.sewage>t?0:n.id===12?Number(!!s.power):data[12].prevSewage
 let capacity=local
 if(!s.power)capacity=0
 if(n.type==='water')capacity=Math.min(capacity,flow)
 if(n.type==='radio')capacity=Math.min(capacity,radio)
 if(transit)capacity=Math.min(capacity,s.road)
 if(h)capacity=Math.min(capacity,s.health,s.road?1:.45,s.water||.3,s.radio||.55)
 if(n.id===17||n.id===7)capacity=Math.min(capacity,s.emergency)
 if(n.id===7)capacity=Math.min(capacity,s.health,s.radio)
 if(n.id===17||n.id===18||n.id===19)capacity=Math.min(capacity,s.water,s.radio||.5)
 if(n.id===19)capacity=Math.min(capacity,s.supply)
 if(n.type==='power')capacity=Math.min(capacity,grid||Number(n.generator&&!direct&&!(l.power>t)))
 if(n.prior===0&&n.raw===0&&capacity>0)n.back=t+Math.ceil(n.repair*pace/10)
 n.raw=capacity
 n.output=t<n.back?0:capacity
 n.capacityFraction=n.output
 if(h)s.health=n.output
 if(n.id===17||n.id===7)s.emergency=n.output
 n.left=n.charge
 }
 const plant=data[19],alt=data[7]
 const rate=plant.limits.waste>t?0:plant.output
 const fallback=rate?0:alt.output*.22
 for(const n of data){
 const generation=t&&n.type==='home'?n.pop*.00048:0
 const availability=n.limits.waste>t&&n!==plant?0:rate+fallback
 n.services.waste=generation||n===plant||n.limits.waste>t?availability:1
 const removed=Math.min(n.wasteKg+generation,generation*1.6*availability)
 n.collectionDelay=availability<1?(n.collectionDelay||0)+1:0
 n.generated+=generation;n.collected+=removed;n.wasteKg+=generation-removed
 delivered+=removed
 const s=n.services
 const impaired=n.generator||n.until>t||n.output<1||n.pressure<1||s.radio<1||s.road<1||s.internet<1||s.waste<1||s.sewage<1||s.power<1||s.health<1||s.emergency<1||s.supply<1
 n.state=n.back>t&&n.until<=t?3:!n.output?2:impaired?1:0
 }
 plant.processing=80*rate+80*fallback
 plant.stock+=delivered
 const processed=Math.min(plant.stock,plant.processing)
 plant.processed+=processed;plant.stock-=processed
 plant.redirect=fallback>0
}

