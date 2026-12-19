import {nodes,simulate,disaster,scenarios} from './engine.js'
import {provides,labels,faults} from './services.js'
export const modes=['Normal operation','Failure','Cascading impact','Recovery','Complete lifecycle']
export const durations=[30,60,90,120,180,0]
export const purpose={
power:'Transformers step voltage down for local circuits. Consumers switch to local reserves when the feeder drops.',
water:'Intake pumps move treated water into storage. Pressure drives distribution and consumers draw down tanks during shortages.',
radio:'Antennas relay traffic across the coverage area. Data connections share the carrier. Emergency radios can use a second tower.',
hospital:'Emergency teams triage arrivals. Power runs equipment, clean water supports care and ambulances need open roads.',
train:'Passenger routes depend on signals and open crossings. Closures divert traffic and increase response times.',
bus:'Dispatch schedules vehicles along open lanes. Signals coordinate traffic and priority vehicles.',
building:'Dispatch links emergency calls to available care and coordinates overflow waste transfers.',
fire:'Crews rely on radio dispatch, access and water for firefighting.',
school:'Classrooms need safe access, drinking water and powered equipment for lessons.',
factory:'Production lines use water and electric motors. A separate sorting line processes municipal waste.',
office:'Workplaces use powered equipment and data links. Occupants depend on access and water.',
home:'Households draw power and water, connect to local networks and leave refuse for collection.'}
export const pct=v=>Math.round(v*100)+'%'
export const provided=n=>n.id===19?'Materials · Waste management':n.type==='home'?'Housing':n.type==='office'?'Business services':n.type==='school'?'Education':n.id===16?'Bridge crossing':labels[provides(n)]
export const read=(n,k)=>k==='water'?n.pressure:k==='radio'?n.coverage:k==='power'?n.grid:n.services[k]??n.output
export function affected(data,id,k){
 let hit=new Set([id])
 for(let pass=0;pass<data.length;pass++){
 let size=hit.size
 for(const n of data)if(!hit.has(n.id)&&n.edges.some(e=>hit.has(e.from)&&(e.from!==id||!labels[k]||e.service===k||data[id].output<1&&e.service===provides(data[id])||k==='radio'&&e.service==='internet')&&read(n,e.service)<1))hit.add(n.id)
 if(hit.size===size)break
 }
 return data.filter(n=>hit.has(n.id)&&n.id!==id)
}
export function plan(id,mode=4,key=provides(nodes[id]||{}),scenario=0){
 const city=id<0,dis=city?{...disaster(scenario,null,[1,2,3].includes(scenario)?15:0,2,120),t:10}:{kind:'fail',ids:[id],center:id,t:10,duration:145,service:key}
 const root=nodes[dis.center],repair=city||mode>=3,actions=mode||city?[dis]:[]
 if(repair)for(const i of dis.ids.slice(0,3))actions.push({kind:'crew',ids:[i],t:40,length:nodes[i].repair})
 const impact=simulate(actions,39),down=affected(impact.data,root.id,key)
 const victim=down.find(n=>n.type==='hospital')||down[0]||root
 const homes=nodes.filter(n=>n.type==='home')
 const waste=id===19&&key==='waste'&&mode===4
 let steps=city?[
 [0,0,'Sunrise over Nayapur',null,'Follow the supply routes that keep this fictional city running.'],
 [20,1,'Residential streets',homes[0].id],[30,2,'Workplaces and traffic',21],
 [40,3,'Power generation',15],[47,4,'Water treatment',12],[54,5,'Waste processing',19],
 [60,6,'Emergency care',2],[67,7,'Communication networks',4],[74,8,'Transportation',16],
 [80,9,'X-Ray · dependency paths',root.id,'Follow the colored links from suppliers to consumers. An interrupted route can leave a facility running on reserves.'],
 [100,10,scenarios[scenario],root.id],[120,20,'Cascading consequences',victim.id],[134,35,'Community impact',down.at(-1)?.id??root.id],
 [145,40,'Recovery dispatch',root.id],[157,95,'Service restart',root.id],[165,165,'Before and after',null]]:
 waste?[[0,0,'Household collection points',homes[0].id,'Residents generate waste at a modeled rate per person.'],[10,4,'Collection routes',homes[1].id,'Trucks transfer collected material to the sorting line.'],[20,8,'Sorting and processing',19],[30,10,'Sorting line stopped',19],[40,35,'Collection delays',homes[0].id,'Overflow goes to Emergency Dispatch when spare capacity is available.'],[50,40,'Repair crew dispatched',19],[56,150,'Collection restored',19]]:
 [[0,0,'Normal operation',id],[10,4,'Supply connections',root.sources[key]??root.parents[0]??id],[20,10,faults[key],id],[30,16,'Dependency impact',victim.id],[40,35,'Community impact',down.at(-1)?.id??id],[50,40,'Emergency response',id],[60,40+root.repair-1,'Repair work',id],[70,140,'Restoration',id],[80,170,'Before and after',id]].filter((_,i)=>[[0,1],[0,2,3],[0,2,3,4],[2,5,6,7],[0,1,2,3,4,5,6,7,8]][mode].includes(i))
 if(!city&&!waste&&(mode===0||mode===4)){
 const users=nodes.filter(n=>n.sources[key]===id&&n.id!==id)
 const home=users.find(n=>n.type==='home')||users[0]
 const grid=nodes[root.sources.power]
 const extra=[]
 if(root.type==='water'){
 extra.push([0,2,'Intake and treatment',id,'Pumps feed the treatment line. Rotating paddles indicate pressure. The tanks buffer demand.'])
 if(home)extra.push([0,5,'Distribution',home.id,root.name+' supplies '+home.name+'. Compare incoming pressure with the water held in local storage.'])
 }else if(root.type==='power'){
 const district=id===15?0:id
 extra.push([0,2,'Transformer bank',district,'The substation routes generation from Nayapur Power Station to its local feeder.'])
 for(const type of ['home','hospital','factory']){
 const n=nodes.find(n=>n.type===type&&(n.sources.power===district||id===15))
 if(n)extra.push([0,extra.length+3,'Electrical demand',n.id,n.name+' receives electricity from '+nodes[n.sources.power].name+'. '+(type==='hospital'?'On grid loss, a generator prioritizes essential loads.':type==='factory'?'Electric motors drive production and sorting.':'Occupancy and daylight determine window lighting.')])
 }
 }else if(root.type==='radio'&&home)extra.push([0,4,'Carrier coverage',home.id,'The link from '+root.name+' carries voice and data to '+home.name+'. A weak carrier also limits internet connectivity.'])
 else if(root.type==='hospital')extra.push([0,4,'Ambulance access',root.sources.road,root.name+' relies on this corridor for emergency arrivals. Grid, radio and water reserves operate independently.'])
 else if(root.type==='train'||root.type==='bus')extra.push([0,4,'Route access',home?.id??id,root.name+' serves '+users.length+' linked sites. A closure diverts road users to a longer route.'])
 else extra.push([0,4,'Power connection',grid.id,grid.name+' feeds '+root.name+'. The local reserve covers '+root.buffer+' minutes at nominal load.'])
 steps.splice(1,1,...extra)
 }
 for(const s of steps){
 if(s[2]==='Emergency response')s[4]='A crew is assigned to '+root.name+'. Its modeled repair takes '+root.repair+' minutes.'
 if(s[2]==='Repair work')s[4]='The crew tests the affected service before reopening. Other unresolved outages can still limit operations.'
 if(s[2]==='Community impact'&&!down.length)s[4]='This interruption is local. No downstream service loss has propagated by this checkpoint.'
 }
 if(!city&&!waste)steps.forEach((s,i)=>s[0]=i*100/steps.length)
 return {actions,steps,root,city,key,span:city?180:waste?60:100,down,impact}
}
export function frame(p,f){
 const pos=p.span*f,i=Math.max(0,p.steps.findLastIndex(a=>a[0]<=pos+1e-7)),step=p.steps[i],next=p.steps[i+1]||[p.span,p.actions.length&&p.actions.length>1?180:step[1]+6]
 return {i,step,t:Math.floor(1e-7+step[1]+(next[1]-step[1])*(pos-step[0])/(next[0]-step[0]))}
}
