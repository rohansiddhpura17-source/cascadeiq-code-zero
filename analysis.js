import {simulate,essential,nodes,disaster} from './engine.js'
export const names=['Population first','Critical services first','Fastest recovery','Dependency based','Balanced']
export const factors=['Residents','Essential services','Dependents','Speed','Resource availability','Economy','Reserve urgency','Vulnerability']
export const defaults=[25,20,15,10,5,5,10,10]
export const resources=['crew','generator','water','mobile','vehicle']
export const labels=['Repair crews','Generators','Water tankers','Mobile comms','Emergency vehicles']
export const limits=[3,2,2,1,1],costs=[6,3,2,2,4],criticalCount=nodes.filter(essential).length
export const catalogue=[
 ['Hospital generators',2,'+90 min emergency reserve'],
 ['Alternate electricity',3,'Switch to another operational power node with sufficient capacity'],
 ['Water storage',1,'+75 min water reserve'],
 ['Backup communication',2,'+70 min telecom reserve'],
 ['Flood protection',2,'58% shorter flood damage window'],
 ['Mobile response unit',.5,'Dedicated local response accelerates repairs by 25%'],
 ['Solar backup',1.5,'+45 min local reserve'],
 ['Reinforcement',2.5,'40% shorter damage window']
]
export function alternative(n){
 const p=n.parents.find(i=>nodes[i].type==='power')
 if(p==null||n.id===8)return null
 return [8,0,15].find(i=>i!==p&&i!==n.id&&nodes[i].capacity>=n.pop&&!(n.id===15))??null
}
export const eligible=(n,j)=>[n.type==='hospital',alternative(n)!=null,n.type==='water',n.type==='radio',true,true,n.parents.length>0,true][j]
export function invested(list){
 const graph=structuredClone(nodes)
 for(let {id,j} of list){
 const n=graph[id]
 if(!n||!eligible(n,j))throw Error('Incompatible facility')
 if(j===1){n.primary=n.parents.find(i=>nodes[i].type==='power');n.alternate=alternative(n)}
 else if(j===4)n.levee=true
 else if(j===5){n.repair=Math.ceil(n.repair*.75);n.harden=(n.harden||1)*.75}
 else if(j===7)n.harden=(n.harden||1)*.6
 else n.buffer+=[90,0,75,70,0,0,45][j]
 }
 return graph
}
export function spent(list){return Math.round(list.reduce((s,x)=>s+x.price,0)*100)/100}
export function valid(list,budget){
 return Number.isFinite(budget)&&budget>=0&&spent(list)<=budget&&list.every((x,i)=>Number.isFinite(x.price)&&x.price>0&&eligible(nodes[x.id],x.j)&&list.findIndex(y=>y.id===x.id&&y.j===x.j)===i)
}
export function reach(id,dir='children',graph=nodes){
 let set=new Set([id])
 for(let i of set)for(let j of graph[i][dir])set.add(j)
 return [...set]
}
const paths=nodes.map(n=>reach(n.id))
export const length=a=>a.length||(a.kind==='crew'?nodes[a.ids[0]].repair:45)
export const price=a=>costs[resources.indexOf(a.kind)]||0
export function busy(actions,t,j){
 return actions.filter(a=>a.kind===resources[j]&&a.t<=t&&t<a.t+length(a)).length
}
export function feasible(actions,a,cap=limits,funding=60){
 let j=resources.indexOf(a.kind)
 if(j<0||actions.reduce((s,v)=>s+price(v),0)+price(a)>funding)return false
 for(let t=a.t;t<a.t+length(a);t++){
 if(busy(actions,t,j)>=cap[j]||actions.some(v=>price(v)&&v.ids[0]===a.ids[0]&&v.t<=t&&t<v.t+length(v)))return false
 }
 return true
}
export function metrics(model,start=0){
 const h=model.history.slice(start),last=h.at(-1),down=h.findLastIndex(v=>v.count[0]!==nodes.length)
 const lost=model.log.filter(e=>!e.action&&e.t>=start&&e.state===2)
 return {hours:h.slice(0,-1).reduce((s,v)=>s+v.pop,0)/60,eta:down<0?0:down+1,unresolved:down===h.length-1,
 peak:Math.max(...h.map(v=>v.pop)),minimum:Math.min(...h.map(v=>v.score)),score:last.score,
 critical:h.reduce((s,v)=>s+v.critical,0)*100/(h.length*criticalCount),hospital:h.reduce((s,v)=>s+v.hospital,0)*100/(h.length*3),
 lost:lost.length,restored:new Set(model.log.filter(e=>e.t>=start&&!e.action&&e.state===0&&essential(nodes[e.id])&&model.data[e.id].state===0).map(e=>e.id)).size,
 reconnected:Math.max(...h.map(v=>v.pop))-last.pop}
}
export const variants=[['Optimistic',.8,.8,1],['Expected',1,1,0],['Pessimistic',1.25,1.25,-1]]
export function projection(actions,t,h,variant=1,seed=simulate(actions,t)){
 const [,pace,burn]=variants[variant]
 const m=simulate(actions,t+h,false,{seed,...(variant===1?{}:{pace,burn:burn*(actions[0]?.burn||1)})})
 const upcoming=m.log.filter(e=>e.t>t&&!e.action).reverse()
 return {m,upcoming}
}
function options(sim,t,actions,cfg,strategy){
 let list=[]
 for(let d of sim.data){
 if(!d.state||d.state===3)continue
 let direct=d.until>t,kind=direct?'crew':!d.grid?'generator':d.pressure<1?'water':d.coverage<1?'mobile':null
 if(!kind)continue
 if(!direct&&d.extra>t)continue
 if(direct&&d.until-t<=d.repair&&!essential(d))continue
 let group=paths[d.id].map(i=>sim.data[i]),pop=group.reduce((s,n)=>s+n.pop,0),crit=group.filter(essential).length
 for(let k of direct&&essential(d)?['crew','vehicle']:[kind]){
 let j=resources.indexOf(k),duration=direct?Math.ceil(d.repair*(k==='vehicle'?.75:1)):45
 let a={kind:k,t,ids:[d.id],length:duration}
 if(direct&&t+duration>=d.until||!feasible(actions,a,cfg.cap,cfg.funds))continue
 if(!direct&&d.state===3)continue
 let vulnerable=group.reduce((s,n)=>s+n.pop*(essential(n)?.35:n.type==='school'?.6:.12),0)
 let values=[Math.min(1,pop/60000),Math.min(1,crit/3),Math.min(1,(group.length-1)/10),1-duration/100,(cfg.cap[j]-busy(actions,t,j))/cfg.cap[j],1-price(a)/7,1/(1+d.left),Math.min(1,vulnerable/12000)]
 let score=[pop,crit*100000+pop,1/duration,group.length+crit*.01,values.reduce((s,v,i)=>s+v*cfg.weights[i],0)/Math.max(1,cfg.weights.reduce((s,v)=>s+v,0))][strategy]
 list.push({...a,score,pop,crit,values,group:group.map(n=>n.id)})
 }}
 return list.sort((a,b)=>b.score-a.score||a.length-b.length)
}
export function plan(actions,t,cfg,strategy,variant=1){
 let all=[...actions],tasks=[],seed=simulate(actions,t),end=t+300
 const delta=variants[variant][3],cap=cfg.cap.map(v=>Math.max(0,v+delta))
 for(let at=t+1;at<=Math.min(t+120,179);at+=10){
 let s=projection(all,t,at-t,variant,seed).m
 if(!s.inc&&s.up===nodes.length&&!all.some(a=>a.t>at&&a.kind==='fail'))break
 let choices=options(s,at,all,{...cfg,cap},strategy)
 let taken=new Set()
 for(let a of choices){
 let j=resources.indexOf(a.kind)
 if(taken.has(a.ids[0])||!feasible(all,a,cap,cfg.funds))continue
 if(a.kind!=='crew'&&a.kind!=='vehicle'&&a.group.length===1&&s.data[a.ids[0]].left>25)continue
 if(!feasible(all,a,cap,cfg.funds))continue
 tasks.push(a);all.push(a);taken.add(a.ids[0])
 }
 }
 let model=projection(all,t,300,variant,seed).m
 let stats=metrics(model,t)
 let history=model.history.slice(t).map((v,i)=>({...v,usage:cap.reduce((s,_,j)=>s+busy(all,i+t,j),0)}))
 let use=history.reduce((s,v)=>s+v.usage,0)/Math.max(1,cap.reduce((s,v)=>s+v,0)*history.length)*100
 return {strategy,tasks,history,stats:{...stats,use,expense:all.reduce((s,a)=>s+price(a),0)}}
}
export function best(plans,objective){
 const metric=p=>[p.stats.hours,-p.stats.critical,p.stats.eta,p.stats.expense,-p.stats.score][objective]
 return [...plans].sort((a,b)=>metric(a)-metric(b)||a.stats.hours-b.stats.hours||a.stats.expense-b.stats.expense)[0]
}
export const trial=actions=>actions.some(a=>a.kind==='fail')?actions:[disaster(0,null,0,2,120)]
export function evaluate(actions,list,end=180){return simulate(trial(actions),end,false,{graph:invested(list)})}
export function optimize(actions,budget,prices,style=0){
 let original=evaluate(actions,[]),base=metrics(original),result=[],current=base
 let ids=[...new Set([...trial(actions).flatMap(a=>a.kind==='fail'?a.ids:[]),...nodes.filter(essential).map(d=>d.id),0,8,4,9,...original.log.filter(e=>e.state===2).map(e=>e.id).sort((a,b)=>nodes[b].pop-nodes[a].pop)])].slice(0,24)
 for(let step=0;step<8;step++){
 let winner=null
 for(let id of ids)for(let j=0;j<8;j++){
 let item={id,j,price:prices[j]},list=[...result,item]
 if(!valid(list,budget))continue
 if([4,5,7].includes(j)&&!trial(actions).some(a=>a.kind==='fail'&&a.ids.includes(id)&&(j!==4||a.k===1))&&j!==5)continue
 const m=metrics(evaluate(actions,list))
 const saved=current.hours-m.hours,critical=m.critical-current.critical
 let gain=(saved/1000+critical*(style?10:1)+(current.eta-m.eta)*.2+(m.minimum-current.minimum)*.3)/item.price
 if(gain>0&&(!winner||gain>winner.gain))winner={...item,gain,saved,critical,m}
 }
 if(!winner)break
 current=winner.m;delete winner.m;result.push(winner)
 }
 return {list:result,stats:current,base}
}
