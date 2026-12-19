import {nodes,simulate,types} from './engine.js'
export const durations=[['Quick',30],['Standard',60],['Detailed',90],['Extended',180],['Manual exploration',0]]
export function durationSelect(value=60){
 return '<select aria-label="Impact demonstration" class="duration">'+durations.map(([k,v])=>'<option value="'+v+'" '+(+value===v?'selected':'')+'>'+k+(v?' · '+v+' sec':'')+'</option>').join('')+'</select>'
}
const importance=n=>n.weight*10000+n.pop+n.children.reduce((a,i)=>a+nodes[i].pop*.4,0)
export function storyboard(actions,duration,source=actions.find(a=>a.kind==='fail')){
 const model=simulate(actions,180),root=source?.ids[0]??15,start=source?.t??0
 const events=model.log.slice().reverse().map(e=>{
 const d=nodes[e.id]
 return {...e,d,group:d.type==='home'||d.type==='office'?'Community':types[d.type],score:importance(d),direct:actions.some(a=>a.kind==='fail'&&a.t===e.t&&a.ids.includes(e.id))}
 })
 const after=events.filter(e=>e.t>=start)
 const shots=[{t:Math.max(0,start-1),id:root,kind:'before',weight:1},{t:start,id:root,kind:'source',weight:1.3}]
 let selected=new Map()
 for(let e of after){
 if(e.id===root||e.action||e.state===0||e.state===3)continue
 let key=e.group+(duration>=180?':'+(e.d.x<0?'W':'E'):'')
 let value=e.score+(e.state===2&&e.group==='Community'?200000:0)+(e.state===1&&e.group==='Healthcare'?100000:0)
 if(!selected.has(key)||value>selected.get(key).value)selected.set(key,{...e,value})
 }
 let candidates=[...selected.values()].sort((a,b)=>b.value-a.value)
 let top=candidates.slice(0,duration===30?4:duration===60?7:duration===90?11:20)
 let community=top.find(e=>e.group==='Community')
 for(let e of top){
 let time=e.t
 if(community&&e.group==='Healthcare'&&e.state===1&&community.t>=e.t){
 let later=community.t+2
 if(later<180&&simulate(actions,later).data[e.id].state===1)time=later
 }
 shots.push({id:e.id,t:time,kind:e.group==='Electricity'&&!e.direct?'path':'effect',weight:e.d.weight===5?1.4:1})
 }
 let action=after.find(e=>e.action)
 if(action)shots.push({id:action.id,t:action.t,kind:'repair',weight:1})
 const recover=after.filter(e=>!e.action&&e.state===3)
 if(recover.length)shots.push({id:recover[0].id,t:recover[0].t,kind:'return',weight:.9})
 let restored=after.filter(e=>!e.action&&e.state===0).sort((a,b)=>b.score-a.score)[0]
 if(restored)shots.push({id:restored.id,t:restored.t,kind:'restored',weight:1})
 shots.sort((a,b)=>a.t-b.t)
 shots.push({id:root,t:Math.max(start,after.at(-1)?.t??start),kind:'summary',weight:1.35})
 let total=shots.reduce((s,x)=>s+x.weight,0),cursor=0
 for(let shot of shots){shot.at=cursor;shot.length=shot.weight*(duration||60)/total;cursor+=shot.length}
 return {shots,events,model,source}
}
