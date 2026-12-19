import {activeIncident} from './engine.js'
import {focusAfter} from './stability.js'
import {human} from './clip.js'
import {nodes,simulate,disaster,essential,statuses} from './engine.js'
import {plan,names,resources,labels,costs,defaults,factors,metrics,projection,variants,best,spent,valid,catalogue,eligible,evaluate,trial,reach,busy,length,feasible,price,criticalCount} from './analysis.js'
import {answerTarget,prompts,ref,escape,answer,intent} from './copilot.js'
const $=s=>document.querySelector(s),fmt=n=>Math.round(n).toLocaleString('en-IN'),dec=n=>+n.toFixed(2),B=(a,t,cl='')=>`<button class="${cl}" data-act="${a}">${t}</button>`,pick=(k,list,v)=>`<select aria-label="${k}" data-field="${k}">${list.map((s,i)=>`<option value="${i}" ${i===v?'selected':''}>${s}</option>`).join('')}</select>`,field=(k,v,min=0,max=100,step=1)=>`<input aria-label="${k}" data-field="${k}" type="number" min="${min}" max="${max}" step="${step}" value="${v}">`,line=(label,v)=>`<div class="measure">${label}<b>${v}</b></div>`,group=(a,b)=>'<div class="pair">'+a+b+'</div>',col=['#ffad63','#52e0d1','#82acff','#bb84eb','#ff7c98']
const slider=(key,max,val,min=0)=>`<input type="range" aria-label="${key}" data-field="${key}" min="${min}" max="${max}" value="${val}">`
function graph(title,series,names,max,start=0){
 let n=series[0].length-1,colors=series.map((_,i)=>col[i]),scale=Math.max(1,max)
 return `<figure><figcaption>${title}</figcaption><svg viewBox="0 0 340 112"><path d="M32 6V94H334 M32 50H334 M32 6H334" stroke="#344353" fill="none"/><g fill="#abbfce" font-size="11"><text x="0" y="12">${max>999?Math.ceil(max/1000)+'k':max}</text><text x="14" y="94">0</text><text x="32" y="110">+${start} min</text><text x="330" y="110" text-anchor="end">+${start+n} min</text></g>${series.map((a,j)=>'<polyline fill="none" stroke="'+colors[j]+'" stroke-width="2" points="'+a.map((v,i)=>(32+302*i/Math.max(1,n))+','+(94-88*v/scale)).join(' ')+'"/>').join('')}</svg><div class="legendIQ">${names.map((s,i)=>'<span style="color:'+colors[i]+'">'+s+'</span>').join('')}</div>${slider('Inspect graph',n,n)}<output data-series="${series.map(a=>a.join(',')).join('|')}" data-start="${start}">+${start+n} min · ${series.map(a=>fmt(a[n])).join(' / ')}</output></figure>`
}
const facility=nodes.map(n=>n.name),fields=['Population disruption','Critical uptime','Time to restore','Expenditure','Final resilience']
export function intelligence(ui,api){
 const section=$('section'),panel=document.createElement('div')
 panel.id='decision';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Decision support');$('main').append(panel)
 section.insertAdjacentHTML('beforeend','<div id="previewBar" hidden></div><div id="tourBar" hidden></div><button id="copilot" aria-label="Cascade AI"><svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M10 2Q10 12 1 12Q10 12 10 22Q10 12 19 12Q10 12 10 2ZM19 1V9M15 5H23"/></svg>Cascade AI</button>')
 const bar=$('#previewBar'),tourBar=$('#tourBar'),cfg=ui.config
 let outlooks,mode='',snapshot,context,focus=15,horizon=30,variant=1,offset=30,budget=10,prices=catalogue.map(a=>a[1]),portfolio=ui.portfolio=[],facilityId=2,results,plans,chosen=4,objective=0,chart=0,language=0,history=[],worker,notice='',generation=0,trace=[],stage=0,tracing,labMinute=45,job='',tour=null,traceStart=0
 ui.aiLanguage=v=>{language=v;if(mode==='ai')draw()}
 ui.setPortfolio=p=>{portfolio=ui.portfolio=p;budget=Math.max(budget,spent(p))}
 let autoplay
 ui.stopLab=()=>{if(autoplay){stopLab();draw()}}
 function stopLab(){clearInterval(autoplay);autoplay=null}
 let answerContext
 ui.clearAnswers=()=>{history=[]}
 let cache=new Map(),labCache=new Map()
 function paired(actions,list,end=180){
 let key=JSON.stringify([actions,list,end])
 if(!labCache.has(key)){
 if(labCache.size>=10)labCache.delete(labCache.keys().next().value)
 labCache.set(key,evaluate(actions,list,end))
 }
 return labCache.get(key)
 }
 const current=()=>tour?tour.state:api.read(),model=()=>{let {actions,t}=current();return simulate(actions,t)}
 let titles={ai:'Cascade AI',lab:'Resilience Lab',forecast:'Predictive Intelligence',recovery:'Recovery Intelligence',x:'Dependency X-Ray'}
 function cancel(){worker?.terminate();worker=null;job='';generation++}
 function compute(kind,args,done){
 cancel()
 let id=generation,key=JSON.stringify([kind,args])
 if(cache.has(key)){done(cache.get(key));return}
 job=kind;try{worker=new Worker('worker.js')}catch{cancel();notice='Worker unavailable. Try again.';return}
 worker.onerror=()=>{if(id!==generation)return;cancel();notice='Calculation interrupted. Try again.';draw()}
 worker.onmessage=({data})=>{if(id!==generation)return;cancel()
 if(data.error){notice=data.error;draw();return}
 if(cache.size>14)cache.delete(cache.keys().next().value)
 cache.set(key,data.result);done(data.result)}
 worker.postMessage({kind,args})
 }
 function compare(a,b,left,right){
 ui.preview={left:a,right:b};bar.hidden=false
 bar.innerHTML=[a,b].map((m,i)=>'<div><b>'+(i?right:left)+'</b><br>'+m.up+'/73 online · '+fmt(m.pop)+' affected</div>').join('')
 }
 function unpreview(){if(ui.labOrigin){Object.assign(ui,ui.labOrigin);ui.labOrigin=null}stopLab();ui.layout=0;document.querySelector("#divider")?.remove();ui.preview=null;bar.hidden=true}
 function clearTrace(){clearInterval(tracing);tracing=null}
 function close(){
 if(!mode)return
 cancel();clearTrace();unpreview();mode='';panel.hidden=true;ui.work=null;$('#track input').disabled=false;ui.xray=0;ui.highlight=null;ui.onInspect=null;notice=''
 document.body.classList.remove('deciding','wideDecision','touring')
 if(snapshot){ui.layers=snapshot.layers;ui.compare=snapshot.compare;ui.sel=snapshot.sel;ui.actions=snapshot.actions;api.restore(snapshot);snapshot=null}
 }
 function open(next){
 if(!mode){
 snapshot={...api.read(),layers:{...ui.layers},sel:ui.sel,compare:ui.compare}
 const key=JSON.stringify([snapshot.actions,snapshot.t,ui.time])
 if(answerContext!==key){ui.clearAnswers();answerContext=key}
 focus=ui.sel??snapshot.actions.find(a=>a.kind==='fail')?.ids[0]??15
 if(ui.sel!=null)facilityId=ui.sel
 api.pause();$('#track input').disabled=true;ui.compare=false;ui.sel=null
 }
 clearTrace();cancel();unpreview();mode=ui.work=next;notice='';ui.highlight=null;ui.xray=next==='x'?1:0
 document.body.classList.add('deciding');document.body.classList.toggle('wideDecision',mode==='recovery')
 panel.hidden=false;panel.scrollTop=0;ui.onInspect=i=>{if(i==null)return true;focus=facilityId=i;ui.highlight=i;clearTrace();trace=[];draw();return true}
 if(next==='x'){ui.highlight=focus;trace=[]}
 if(next==='lab'){ui.labOrigin={date:ui.date,hour:ui.hour};results=null;labMinute=current().t||45}
 if(next==='recovery'){plans=null;calculate()}
 if(next==='forecast'){offset=horizon;predict()}
 api.render();draw()
 }
 function calculate(){
 const {actions,t}=current();plans=null
 compute('plans',[actions,t,cfg],r=>{plans=r;chosen=best(r,objective).strategy;draw()})
 }
 function predict(){
 const {actions,t}=current()
 outlooks=null
 compute('forecast',[actions,t,cfg],v=>{outlooks=v;if(tour)ui.preview={};draw()})
 }
 function forecast(){
 if(!outlooks)return job?'<p>Projecting three repair and reserve scenarios…</p>':B('predict','Recalculate forecast')
 const {actions,t}=current(),seed=model(),all=variants.map((_,i)=>{
 let p=outlooks[i]
 return projection([...actions,...p.tasks],t,horizon,i,seed)
 }),{m,upcoming}=all[variant]
 let base=projection(actions.filter(a=>a.kind==='fail'||a.t<=t),t,horizon,variant,seed).m
 const withTasks=outlooks[variant].tasks
 const future=projection([...actions,...withTasks],t,offset,variant,seed).m
 if(ui.preview)compare(seed,future,'Present · T+'+t,'Forecast · +'+offset+' min')
 let values=all.map(v=>v.m.pop),depleted=m.data.reduce((s,n,i)=>s+Math.max(0,seed.data[i].left-n.left),0)
 return `<p>Model-based projections for the fictional city. Live time is held at T+${t} min.</p>
 <div class="pills">${[5,15,30,60,120,180].map(x=>B('h:'+x,x+'m',horizon===x?'lit':'')).join('')}</div>
 ${group('<label>Minutes'+field('Horizon',horizon,1,360)+'</label>','<label>Assumptions'+pick('Outlook',variants.map(v=>v[0]),variant)+'</label>')}
 ${B('preview',ui.preview?'Return to Present':'Preview Future','primary wide')}
 ${ui.preview?'<label>3D preview · +'+offset+' min'+slider('Future minute',horizon,offset)+'</label><small>Amber means backup, red means failure, green means restored.</small>':''}
 ${line('Resilience',seed.score+' → '+m.score)+line('Residents affected',fmt(seed.pop)+' → '+fmt(m.pop))+line('Range across assumptions',fmt(Math.min(...values))+' – '+fmt(Math.max(...values)))+line('New interruptions',upcoming.filter(e=>e.state===2).length)+line('Reserve minutes depleted',fmt(depleted))+line('Returns to service',upcoming.filter(e=>e.state===0).length)}
 ${graph('Services available · now '+seed.up+'/73',[base,m].map(v=>v.history.slice(t).map(h=>h.up)),['No new intervention','Balanced plan'],73)}
 <details><summary>How the projection works</summary><p>Both runs retain actions already started. The balanced run also honors scheduled tasks and fills free slots. Optimistic uses 20% faster repair times and 20% less reserve draw, with one extra unit of each resource. Pessimistic uses 25% longer repairs and 25% more reserve draw with one fewer unit. Expected uses current parameters. Ranges are scenario differences, not confidence intervals.</p></details>
 <h3>Upcoming service changes</h3>${upcoming.length?upcoming.map(e=>'<div class="change">+'+(e.t-t)+'m '+ref(e.id)+' '+statuses[e.state]+'</div>').join(''):'<p>No projected transitions in this window.</p>'}
 ${B('recovery','Review recovery strategies','wide')}`
 }
 function lab(){
 const {actions}=current(),a=paired(actions,[]),b=portfolio.length?paired(actions,portfolio):a,x=metrics(a),y=metrics(b),cost=spent(portfolio),delta=x.hours-y.hours
 if(ui.preview)compare(paired(actions,[],labMinute),paired(actions,portfolio,labMinute),'Original · T+'+labMinute,'Improved · T+'+labMinute)
 let l=ui.preview?.left?.data[facilityId],r=ui.preview?.right?.data[facilityId]
 if(l){ui.labOrigin??={date:ui.date,hour:ui.hour};ui.setMoment?.(actions.length?ui.clockOrigin?.():ui.labOrigin,labMinute,true);ui.minute=labMinute;ui.incident=activeIncident(trial(actions),labMinute,ui.preview.left.data)}
 return `<p>${actions.length?'Same incident and recovery schedule':'Sandbox · 120-minute station outage'} · 180 simulated minutes. All costs are fictional.</p>
 ${group('<label>Budget · ₹ crore'+field('Budget',budget,0,10000,.01)+'</label>','<div class="balance"><small>Remaining</small><b>₹'+dec(budget-cost)+' Cr</b></div>')}
 <progress max="${budget||1}" value="${cost}"></progress>
 ${line('Investment expenditure','₹'+cost+' Cr')}
 ${B('opt','Optimize My Budget','primary wide')}
 ${results?results.map((r,i)=>'<div class="offer"><b>'+(i?'Essential services':'Population efficiency')+'</b>'+line('Resident-hours avoided',fmt(x.hours-r.stats.hours))+line('Critical uptime',dec(r.stats.critical)+'%')+B('load:'+i,'Load ₹'+spent(r.list)+' Cr portfolio','wide')+'</div>').join('')+'<small>Greedy search tests up to 8 upgrades across 24 priority facilities. It reruns each marginal choice and weighs resident-hours, recovery time, minimum resilience and critical uptime per crore. Alternatives may coincide.</small>':''}
 <h3>Portfolio · ${portfolio.length}</h3>
 ${portfolio.map((a,i)=>'<article>'+ref(a.id)+' '+catalogue[a.j][0]+' · ₹'+a.price+' Cr '+B('remove:'+i,'Remove')+(a.saved!=null?'<small>At selection, avoided '+fmt(a.saved)+' resident-hours and gained '+dec(a.critical)+' critical uptime points.</small>':'')+'</article>').join('')}
 ${B('labPreview',ui.preview?'Return to Present':'Compare cities in 3D','wide')}
 ${ui.preview?'<label>Comparison · T+'+labMinute+' min'+slider('Comparison minute',180,labMinute)+'</label>':''}
 ${l?'<div class="pair">'+pick('Compare view',['Side by side','Drag divider','Before','After'],ui.layout||0)+B('labPlay',autoplay?'Pause':'Play')+'</div><button data-ten="Heatmaps">Heatmaps</button><div class="difference">'+line('Score',ui.preview.left.score+' → '+ui.preview.right.score)+line('Offline',73-ui.preview.left.up+' → '+(73-ui.preview.right.up))+line('Recovery minute',(x.unresolved?'>180':x.eta)+' → '+(y.unresolved?'>180':y.eta))+line(l.name,statuses[l.state]+' → '+statuses[r.state])+line('Power reserve (min)',l.charge+' → '+r.charge)+line('Local restriction until',l.until+' → '+r.until)+'<small>'+(l.state===r.state?'Same status at this minute':r.buffer>l.buffer&&r.charge>l.charge&&!l.grid?'Additional backup remains during grid loss':r.until<l.until?'Shorter direct interruption':r.transfer!=null?'Alternate grid connected':'Service inputs changed with the portfolio')+'</small></div>':''}
 ${graph('Residents without service',[a,b].map(v=>v.history.map(h=>h.pop)),['Original','Improved'],Math.max(1,x.peak,y.peak))}
 ${line('Minimum resilience',x.minimum+' → '+y.minimum)+line('Peak population reduction',fmt(x.peak-y.peak))+line('Interruptions avoided',x.lost-y.lost)+line('Hospital uptime',dec(x.hospital)+' → '+dec(y.hospital)+'%')+line('Critical uptime',dec(x.critical)+' → '+dec(y.critical)+'%')+line('Faster recovery',x.unresolved||y.unresolved?'Beyond window':(x.eta-y.eta)+' min')+line('Resident-hours saved',fmt(delta)+' · '+(x.hours?dec(delta*100/x.hours):0)+'%')+line('Hours saved per crore',cost?fmt(delta/cost):'—')}
 <h3>Investment catalogue</h3>${pick('Facility',facility,facilityId)}
 ${catalogue.map(([title,,description],j)=>{let item={id:facilityId,j,price:prices[j]},can=valid([...portfolio,item],budget);return '<article><b>'+title+'</b><p>'+description+'</p><div class="pills">₹ '+field('Price '+j,prices[j],.01,10000,.01)+' Cr '+(can?B('add:'+j,'Add','lit'):'<small>'+(!eligible(nodes[facilityId],j)?'Other facility':portfolio.some(a=>a.j===j&&a.id===facilityId)?'Added':'Over budget')+'</small>')+'</div></article>'}).join('')}
 <small>Price edits apply to new purchases. Existing allocations retain their price.</small>`
 }
 function recovery(){
 let {actions,t}=current(),budget=cfg.funds-actions.reduce((s,a)=>s+price(a),0)
 let settings=`<details><summary>Resource limits and scoring weights</summary><p>Available now / total. Recovery funding in ₹ lakh. Costs are illustrative.</p>
 ${labels.map((v,i)=>line(v+' · ₹'+costs[i]+' L',cfg.cap[i]-busy(actions,t,i)+' / '+field('Limit '+i,cfg.cap[i],0,30))).join('')}
 ${line('Funding · ₹'+budget+' L left',field('Funding',cfg.funds,0,5000))}
 <p>Balanced score = sum(weight × factor) / total weight. Factors are capped at 1. Reach uses downstream cohorts, normalized at 60,000 people, 3 essential services and 10 dependents. Vulnerability uses fictional shares of 60% at schools, 35% at essential services and 12% elsewhere, capped at 12,000 residents. Shorter tasks, available units, lower costs and near-empty reserves increase priority.</p>
 ${factors.map((f,i)=>line(f,field('Weight '+i,cfg.weights[i],0,100))).join('')}</details>`
 if(!plans)return settings+(job?'':B('calculate','Compare strategies','wide'))
 let winner=best(plans,objective),p=plans[chosen],m=p.stats
 let key=['score','pop','usage','critical'][chart]
 const currentTasks=actions.filter(price)
 return `<p>Five schedules from T+${t}. The planner checks available resources every 10 minutes for two hours, up to minute 179. Outcomes cover 300 minutes.</p>
 ${settings}
 <label>Minimize disruption, time or cost, or maximize continuity${pick('Objective',fields,objective)}</label>
 <div class="best">Best for this objective · ${names[winner.strategy]}</div>
 <div class="matrix"><table><thead><tr><th>Strategy</th><th>Min</th><th>Critical restored</th><th>People back¹</th><th>Hours lost</th><th>Use</th><th>₹ L</th><th>Score</th></tr></thead><tbody>
 ${plans.map((r,i)=>{let v=r.stats;return '<tr class="'+(i===chosen?'selected':'')+'"><td>'+B('plan:'+i,names[i])+'</td><td>'+(v.unresolved?'300+':v.eta)+'</td><td>'+v.restored+'</td><td>'+fmt(v.reconnected)+'</td><td>'+fmt(v.hours)+'</td><td>'+dec(v.use)+'%</td><td>'+v.expense+'</td><td>'+v.score+'</td></tr>'}).join('')}</tbody></table></div>
 <small>¹ Peak affected less final affected. Ties favor fewer resident-hours lost, then lower cost. Utilization counts unit-minutes across the projection.</small>
 ${pick('Strategy',names,chosen)}
 ${p.tasks.length?B('apply','Apply Strategy','primary wide'):'<p>No additional feasible repairs for this strategy. Existing bookings are retained.</p>'}
 ${pick('Chart',['Resilience','Affected population','Resources in use','Essential services online'],chart)}
 ${graph(['Recovery progress','Affected residents','Units assigned','Critical service continuity'][chart],plans.map(r=>r.history.map(h=>h[key])),names,Math.max(1,...plans.flatMap(r=>r.history.map(v=>v[key]))))}
 <h3>Resource schedule</h3>
 ${[...currentTasks,...p.tasks].map((a,i)=>{let n=nodes[a.ids[0]],end=a.t+length(a),done=t>=end,assigned=i<currentTasks.length
 return '<article>'+ref(n.id)+' · '+labels[resources.indexOf(a.kind)]+' · ₹'+price(a)+' L<div class="gantt"><div style="left:'+a.t/3+'%;width:'+length(a)/3+'%"></div></div><small>'+(assigned?(done?'Returned':a.t>t?'Scheduled':Math.floor((t-a.t)/length(a)*100)+'% complete'):'Proposed')+' · T+'+a.t+' to T+'+end+' min</small>'+(!assigned?'<details><summary>Why this recommendation?</summary><p>'+names[chosen]+' · priority '+dec(a.score)+'. '+fmt(a.pop)+' people in the dependency path, '+a.crit+' essential services. '+(a.kind==='crew'||a.kind==='vehicle'?'Repairs direct damage. Upstream supply must return for normal service.':'Provides 45 minutes of temporary service. This unit cannot serve another site until it returns.')+'</p><p>Benefits '+a.group.map(ref).join(' ')+'</p><p>Upstream '+(n.parents.map(ref).join(' ')||'Independent supply')+'</p>'+B('why:'+i,'Measure impact without this task','wide')+'<output></output></details>':'')+'</article>'}).join('')||'<p>Start a scenario to schedule interventions.</p>'}
 ${B('legacy','Manual planner and city comparison','wide')}`
 }
 function ai(){
 return `<div class="best">Offline Analysis · deterministic simulation analysis</div>${pick('Language',['English','हिन्दी','ગુજરાતી'],language)}
 <small>${['Fictional cohorts. Estimates assume scheduled actions and no unplanned shocks. Select a facility for context.','काल्पनिक आँकड़े। अनुमान तय कार्यों पर आधारित हैं।','કાલ્પનિક માહિતી. અંદાજ નિર્ધારિત કાર્યો પર આધારિત છે.'][language]}</small>
 <div class="pills">${prompts[language].map((s,i)=>B('ask:'+i,s)).join('')}</div>
 <form id="question"><input aria-label="Ask Cascade AI" autocomplete="off" placeholder="${['Ask about the simulation','प्रश्न पूछें','પ્રશ્ન પૂછો'][language]}" maxlength="240" required><button class="primary">Ask</button></form>
 ${history.map(h=>'<article><b translate="no">'+escape(h.q)+'</b><div>'+h.html+'</div>'+h.graph+'</article>').join('')}
 ${history.length?B('clearChat','Clear history','wide'):line('Selected facility',ref(focus))}`
 }
 function ask(q){
 let {actions,t}=current(),s=model(),k=intent(q),ctx={lang:language,actions,t,s,sel:focus,objective,portfolio,cfg,weather:ui.localTime(),catalogue}
 const complete=()=>{
 let m=projection(actions,t,30,1,s).m
 const id=answerTarget(q,ctx)??focus
 if(history.length>=50)history.pop()
 history.unshift({q,html:answer(q,ctx)+(ui.cite?.(s,id,t)||""),graph:graph('Service projection · scheduled actions',[m.history.slice(t).map(v=>v.up)],['Online'],73)})
 draw()
 }
 if(k===3)compute('plans',[actions,t,cfg],v=>{ctx.plans=v;complete()})
 else if(k===4){
 let amount=q.replace(/[०-९]/g,v=>v.charCodeAt(0)-2406).replace(/[૦-૯]/g,v=>v.charCodeAt(0)-2790).match(/[0-9]+(?:\.[0-9]+)?/)
 let max=amount?+amount[0]:budget
 compute('lab',[actions,max,prices],v=>{ctx.invest=v[0];complete()})
 }else complete()
 draw()
 }
 function xray(){
 let s=model(),d=s.data[focus]
 let reason=d.until>current().t?'Local restriction':d.state===3?'Supply restarting':d.state===0?'Service available':'Dependency interrupted'
 return `${pick('View',['Normal city','X-Ray dependencies','Abstract network'],ui.xray)}
 ${pick('Facility',facility,focus)}
 ${line(statuses[d.state],reason)+line('Power reserve',d.left+' min')+line('Residents without service',fmt(d.state>=2?d.pop:0))}
 <div class="pills">${B('all','All networks')+['Electricity','Water','Telecom','Transport','Healthcare','Emergency','Backup'].map(l=>B('layer:'+l,l,ui.layers[l]===false?'':'lit')).join('')}</div>
 <p>Red paths are interrupted. Green paths are restarting. Rings show local reserves or temporary supply.</p>
 ${ui.evidencePath?.(s,focus)||''}
 <h3>Upstream</h3>${[...new Set(Object.values(d.sources))].filter(i=>i!==d.id).map(ref).join(' ')||'Independent source'}
 ${B('trace','Trace Impact','wide primary')}
 ${trace.length?'<div class="pills">'+B('pauseTrace',tracing?'Pause':'Resume')+B('trace','Replay')+'</div>'+trace.map((i,j)=>B('step:'+j,nodes[i].name+' · '+statuses[s.data[i].state],j===stage?'lit wide':'wide')).join(''):''}
 <h3>Downstream</h3>${d.children.map(ref).join(' ')||'End of path'}`
 }
 function draw(){
 if(!mode)return
 let restore=focusAfter(panel),top=panel.scrollTop,expanded=panel.querySelector("details")?.open
 let html=({ai,x:xray,recovery,lab,forecast})[mode]()
 panel.innerHTML='<div class="head">'+titles[mode]+B('close','Close')+'</div><div class="inside"><small>EDUCATIONAL SIMULATION · T+'+current().t+' MIN</small>'+(notice?'<p class="warn" role="status">'+escape(notice)+'</p>':'')+(job?'<div class="pills">Calculating… '+B('cancel','Cancel')+'</div>':'')+html+'</div>'
 if(ui.serviceSummary){
 const state=model(),n=state.data[focus]
 const advance=mode==='forecast'&&outlooks?projection([...current().actions,...outlooks[variant].tasks],current().t,horizon,variant,state).m:null
 panel.querySelector('.inside').insertAdjacentHTML('afterbegin','<details class="fxCause"><summary>Why did this happen? · '+n.name+'</summary><p>'+ui.serviceSummary(n,current().t,state.data)+'</p>'+(advance?'<p>In '+horizon+' minutes · '+ui.serviceSummary(advance.data[focus],current().t+horizon,advance.data)+'</p>':'')+'</details>')
 }
 if(expanded&&panel.querySelector("details"))panel.querySelector("details").open=true
 restore();panel.scrollTop=top
 if($('#question'))$('#question').onsubmit=e=>{e.preventDefault();let q=e.target.querySelector('input').value.trim();if(q)ask(q)}
 }
 function view(i){focus=facilityId=i;ui.highlight=i;api.camera('focus',nodes[i])}
 function step(){view(trace[stage]);if(stage===trace.length-1)clearTrace();draw()}
 function tick(){clearTrace();tracing=setInterval(()=>{stage=(stage+1)%trace.length;step()},2800)}
 function event(a,b){
 let [cmd,v]=a.split(':'),i=+v;notice=''
 if(cmd==='close'){if(tour)endTour();else close();return}
 if(cmd==='focus'){clearTrace();view(i);draw();return}
 if(cmd==='cancel'){cancel();notice='Calculation cancelled.'}
 if(cmd==='h'){horizon=offset=i}
 if(cmd==='labPlay'){if(autoplay)stopLab();else autoplay=setInterval(()=>{labMinute=labMinute>=180?0:labMinute+1;draw()},750)}
 if(cmd==='preview'||cmd==='labPreview'){if(ui.preview)unpreview();else ui.preview={}}
 if(cmd==='opt'){let {actions}=current();compute('lab',[actions,budget,prices],r=>{results=r;draw()})}
 if(cmd==='load'&&valid(results[i].list,budget))ui.portfolio=portfolio=structuredClone(results[i].list)
 if(cmd==='add'){let item={id:facilityId,j:i,price:prices[i]};if(valid([...portfolio,item],budget))portfolio.push(item);else notice='Budget or eligibility limit reached.'}
 if(cmd==='remove')portfolio.splice(i,1)
 if(cmd==='calculate')calculate()
 if(cmd==='predict')predict()
 if(cmd==='legacy'){close();api.open(2);return}
 if(cmd==='plan')chosen=i
 if(cmd==='why'){
 let {actions,t}=current(),p=plans[chosen],j=i-actions.filter(price).length
 let other=metrics(simulate([...actions,...p.tasks.filter((_,k)=>k!==j)],t+300),t)
 b.nextElementSibling.textContent='Removing this task changes disruption by '+fmt(other.hours-p.stats.hours)+' resident-hours and saves ₹'+price(p.tasks[j])+' L. Compare alternative schedules above.';return
 }
 if(cmd==='apply'&&!tour){
 let tasks=plans[chosen].tasks,all=[...current().actions]
 for(let task of tasks){if(!feasible(all,task,cfg.cap,cfg.funds)){notice='Resource conflict. Recalculate.';draw();return}all.push(task)}
 close();api.apply(tasks);return
 }
 if(cmd==='recovery'){open('recovery');return}
 if(cmd==='ask'){ask(prompts[language][i]);return}
 if(cmd==='clearChat'){cancel();history=[]}
 if(cmd==='layer')ui.layers[v]=ui.layers[v]===false
 if(cmd==='all')ui.layers={}
 if(cmd==='trace'){
 if(!trace.length||!tracing&&trace[stage]!==focus){
 const s=model(),priority=(a,b)=>s.data[b].state-s.data[a].state||nodes[b].weight-nodes[a].weight
 trace=[focus]
 const inputs=i=>s.log.find(e=>e.id===i&&!e.action)?.upstream||[]
 while(true){
 const i=trace[0],next=(inputs(i).length?inputs(i):nodes[i].parents).filter(j=>!trace.includes(j)).sort(priority)[0]
 if(next==null)break
 trace.unshift(next)
 }
 while(true){
 const i=trace.at(-1),actual=s.data.filter(n=>inputs(n.id).includes(i)).map(n=>n.id)
 const next=(actual.length?actual:nodes[i].children).filter(j=>!trace.includes(j)).sort((a,b)=>Number(nodes[b].type==='hospital')-Number(nodes[a].type==='hospital')||priority(a,b))[0]
 if(next==null)break
 trace.push(next)
 }
 }
 stage=0;tick();step();return
 }
 if(cmd==='pauseTrace'){if(tracing)clearTrace();else tick()}
 if(cmd==='step'){stage=i;clearTrace();step();return}
 draw()
 }
 panel.onclick=e=>{let b=e.target.closest('[data-act]');if(b)event(b.dataset.act,b)}
 function change(a){
 let key=a.dataset.field,i=+key.split(' ').at(-1),v=+a.value
 notice=''
 if(!a.checkValidity()||!a.value){notice='Enter a value within the displayed limits.';draw();return}
 if(key==='Horizon')horizon=offset=v
 if(key==='Outlook')variant=v
 if(key==='Future minute')offset=v
 if(key==='Compare view'){ui.layout=v;$('#divider')?.remove();if(v===1){section.insertAdjacentHTML('beforeend','<input type="range" min="2" max="98" value="50" id="divider" aria-label="Comparison divider">');ui.divide=.5;section.style.setProperty("--split","50%");$('#divider').oninput=e=>{e.stopPropagation();ui.divide=+e.target.value/100;section.style.setProperty("--split",e.target.value+"%")}}}
 if(key==='Comparison minute')labMinute=v
 if(key==='Language'){language=v;ui.language?.(v)}
 if(key==='Facility'){trace=[];clearTrace();view(v)}
 if(key==='View')ui.xray=v
 if(key==='Budget'||key.startsWith('Price')){
 cancel();results=null
 if(key==='Budget'){if(v<spent(portfolio))notice='Remove investments before reducing this budget.';else budget=v}
 else prices[i]=v
 }
 if(key==='Objective'){objective=v;chosen=best(plans,v).strategy}
 if(key==='Strategy')chosen=v
 if(key==='Chart')chart=v
 if(/^(Weight|Limit|Funding)/.test(key)){
 let {actions}=current()
 if(key==='Funding'&&v>=actions.reduce((s,a)=>s+price(a),0))cfg.funds=v
 else if(key.startsWith('Weight')&&cfg.weights.some((n,k)=>k===i?v:n))cfg.weights[i]=v
 else if(key.startsWith('Limit')&&v>=Math.max(...actions.map(a=>busy(actions,a.t,i)),0))cfg.cap[i]=v
 else {notice='Existing commitments or weight limits prevent this change.';draw();return}
 let details=panel.querySelector('details');calculate();draw();panel.querySelector('details').open=true;return
 }
 draw()
 }
 panel.onchange=e=>{let a=e.target;if(a.dataset.field&&a.dataset.field!=='Inspect graph')change(a)}
 panel.oninput=e=>{
 let a=e.target;if(a.dataset.field==='Inspect graph'){
 let out=a.nextElementSibling;out.textContent='+'+(+a.value+ +out.dataset.start)+' min · '+out.dataset.series.split('|').map(row=>fmt(+row.split(',')[a.value])).join(' / ')
 }}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode&&!document.querySelector('dialog[open]'))event('close')})
 $('#copilot').onclick=()=>{if(mode==='ai')close();else open('ai')}
 const chapters=[0,15,30,45,60,80,95,110,120]
 function beginTour(){
 if(mode)close()
 let a=disaster(0,null,0,2,120)
 tour={time:0,index:-1,state:{actions:[a],t:0},saved:{portfolio,budget,history,language,horizon,variant,objective,prices,config:structuredClone(cfg)},running:true,last:performance.now()}
 history=[];language=objective=0;variant=1;horizon=30;prices=catalogue.map(a=>a[1]);budget=10;portfolio=ui.portfolio=[]
 Object.assign(cfg,{cap:[3,2,2,1,1],funds:60,weights:[...defaults]})
 // Prepare both investments while the opening chapters run. Only reuse an identical schedule.
 const session=tour
 try{
 const prep=session.prep=new Worker('worker.js')
 prep.onmessage=({data})=>{
 prep.terminate()
 if(tour!==session||!data.result)return
 const key=JSON.stringify(['lab',[data.schedule,10,catalogue.map(a=>a[1])]])
 if(cache.size>=15)cache.delete(cache.keys().next().value)
 cache.set(key,data.result)
 if(session.index>=6&&key===JSON.stringify(['lab',[session.state.actions,budget,prices]])&&!results){
 cancel();results=data.result;draw();tickTour()
 }
 }
 prep.onerror=()=>prep.terminate()
 prep.postMessage({kind:'tour',args:[[a],cfg,budget,prices]})
 }catch{session.prep?.terminate()} // Normal on-demand calculation remains available.
 open('x');ui.layers={};document.body.classList.add('touring');tourBar.hidden=false
 tickTour();tour.timer=setInterval(tickTour,250)
 }
 function endTour(){
 if(!tour)return
 tour.prep?.terminate();clearInterval(tour.timer)
 ;({portfolio,budget,history,language,horizon,variant,objective,prices}=tour.saved);ui.portfolio=portfolio;Object.assign(cfg,tour.saved.config)
 if(tour.full&&document.fullscreenElement)document.exitFullscreen()
 ui.tourModel=null;tour=null;tourBar.hidden=true;close();api.camera('home')
 }
 function tickTour(){
 let now=performance.now(),dt=(now-tour.last)/1000;tour.last=now
 if(tour.running)tour.time=Math.min(120,tour.time+dt)
 let time=tour.time,j=Math.min(7,chapters.findLastIndex(x=>time>=x)),s=tour.state
 if(j!==tour.index){
 tour.index=j
 if(j===0){panel.hidden=true;ui.highlight=null;ui.xray=0;api.camera('home')}
 if(j===1){s.t=12;open('x');focus=15;ui.highlight=15;event('trace')}
 if(j===2){s.t=15;open('forecast');tour.forecast=true;if(outlooks){ui.preview={};draw()};api.camera('home')}
 if(j===3){open('ai');focus=2;ask(prompts[0][2]);api.camera('focus',nodes[2])}
 if(j===4){open('recovery');api.camera('home')}
 if(j===5){let p=plans?.[chosen]||plan(s.actions,s.t,cfg,4);s.actions=[...s.actions,...p.tasks];panel.hidden=true;ui.xray=1;api.camera('focus',nodes[15])}
 if(j===6){s.t=45;open('lab');event('opt');api.camera('home')}
 if(j===7){if(results?.[0])portfolio=ui.portfolio=results[0].list;const original=evaluate(s.actions,[]);labMinute=original.history.findIndex(h=>h.pop===metrics(original).peak);ui.preview={};draw();panel.scrollTop=panel.querySelector('figure')?.offsetTop-80||0}
 }
 if(j===0){s.t=Math.max(0,Math.floor(time-6));let m=simulate(time<6?[]:s.actions,s.t);ui.preview=null;ui.tourModel=m}
 else if(j===5){s.t=15+Math.floor((time-80)*5);ui.tourModel=model()}
 else if(j>=6&&results&&!portfolio.length&&results[0].list.length){portfolio=ui.portfolio=results[0].list;draw()}
 else if(![0,5].includes(j))ui.tourModel=model()
 ui.actions=s.actions;ui.minute=s.t;ui.incident=time>=6&&ui.tourModel.inc?s.actions[0]:null;ui.flood=null
 if(time===120)tour.running=false
 const m=ui.tourModel
 let caption=[time<6?'Nayapur · 73 services':('Grid outage · '+fmt(m.pop)+' affected'),'Trace suppliers and dependent services','Preview the next 30 minutes','Explain hospital reserves offline','Compare resource-constrained repairs','Restoration · '+m.up+'/73 available','Test preventive investments','Original vs improved · '+(ui.preview?.left?.pop-ui.preview?.right?.pop)+' fewer affected at original peak · T+'+labMinute][j]
 if(j===7&&!results)caption=job?'Calculating investment comparison…':notice||'Comparison unavailable'
 if(ui.community&&time>=6&&j!==7)caption=human(m)
 if(time<6&&ui.about10)caption=ui.about10.slice(0,104)
 const markup='<b>'+Math.floor(time)+' / 120s · '+escape(caption)+'</b><div>'+B('pause',tour.running?'Pause':'Resume')+B('next','Next')+B('replay','Replay')+B('full','Fullscreen')+B('exit','Exit')+'</div>'
 if(!tourBar.children.length)tourBar.innerHTML=markup
 else {tourBar.firstChild.textContent=Math.floor(time)+' / 120s · '+caption;tourBar.querySelector('button').textContent=tour.running?'Pause':'Resume'}
 }
 tourBar.onclick=e=>{
 let cmd=e.target.closest('button')?.dataset.act;if(!tour)return
 if(cmd==='exit')return endTour()
 if(cmd==='pause'&&tour.time===120){endTour();beginTour();return}
 if(cmd==='pause'){tour.running=!tour.running;if(!tour.running)clearTrace();else if(tour.index===1)tick()}
 if(cmd==='next')tour.time=chapters[tour.index+1]??120
 if(cmd==='replay'){endTour();beginTour();return}
 if(cmd==='full'){if(document.fullscreenElement)document.exitFullscreen();else{tour.full=true;document.documentElement.requestFullscreen?.().catch(()=>{})}}
 tickTour()
 }
 return {handle(cmd){
 if(cmd==='intelligence'){beginTour();return true}
 const target={tab4:'forecast',tab5:'lab',strategyLab:'recovery',xray:'x'}[cmd]
 if(target){if(mode===target)close();else open(target);return true}
 if(mode&&!['home','in','out','full','tools'].includes(cmd)){if(tour)endTour();else close()}
 return false
 }}
}
