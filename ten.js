import {focusAfter} from './stability.js'
import {simulate,nodes,statuses,scenarios,availability} from './engine.js'
import {categories,investigate,schedule} from './resilience.js'
import {names,metrics,invested,spent} from './analysis.js'
import {weather} from './seasons.js'
export const fmt=v=>Number.isFinite(v)?v.toLocaleString('en-IN',{maximumFractionDigits:2}):'—',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
export const B=(key,label=key)=>'<button data-ten="'+key+'">'+esc(label)+'</button>',select=(key,list,v)=>'<select aria-label="'+key+'" data-opt="'+key+'">'+list.map((s,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>',table=(head,rows)=>'<div class="gridScroll"><table><thead><tr>'+head.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export const chart=(a,max=100,band)=>'<svg viewBox="0 0 600 108" style="width:100%;background:#091623"><g transform="translate(0 103) scale(1 -1)">'+(band?'<polygon fill="#52caff55" points="'+band[0].map((x,i)=>i*600/(a.length-1)+','+x*100/max).concat(band[1].map((x,i)=>i*600/(a.length-1)+','+x*100/max).reverse()).join(' ')+'"/>':'')+'<polyline stroke="#4de3cb" stroke-width="2" fill="none" points="'+a.map((x,i)=>i*600/Math.max(1,a.length-1)+','+x*100/max).join(' ')+'"/></g></svg>'
export function ten(u,api){
 const box=document.createElement('dialog');box.setAttribute("aria-label","CascadeIQ tools");box.id='ten';document.body.append(box)
 const $=s=>box.querySelector(s),tabs={},commands={},changes={}
 let page,worker,objective=4,rows=[],resume=false
 const draft=k=>({k,t:0,center:-1,radius:0,severity:2,duration:120,factor:1,weather:-1})
 const draw=()=>{
 let restore=focusAfter(box),scroll=box.scrollTop
 box.innerHTML='<div class="top10"><strong>CascadeIQ <small>V10.1 · FICTIONAL MODEL</small></strong>'+B('exit','Close ×')+'</div><div class="tabs10">'+Object.keys(tabs).map(x=>B(x)).join('')+'</div><article>'+tabs[page]()+'</article><output role="status"></output>'
 $('[data-ten="'+page+'"]').classList.add('current');restore();box.scrollTop=scroll
 }
 const stop=()=>{worker?.terminate();worker=null;const pdf=$('[data-ten=pdf]');if(pdf)pdf.disabled=false}
 const show=k=>{if(!box.open){u.stopLab?.();document.querySelector('dialog[open]')?.close();resume=closeupAPI.isPlaying();closeupAPI.pause();box.showModal()}stop();page=k;draw();box.scrollTop=0;$(".current")?.focus({preventScroll:true})}
 const exit=(play=true)=>{stop();box.close();if(play&&resume)closeupAPI.play();resume=false}
 box.oncancel=e=>{e.preventDefault();exit()}
 function run(kind,args,done){
 stop()
 const active=worker=new Worker('worker.js')
 active.onmessage=({data})=>{
 if(worker!==active)return
 if(data.progress){message(data.progress);return}
 stop()
 try{if(data.error)message(data.error);else done(data.result)}catch(err){message('Calculation failed · '+err.message)}
 }
 active.onerror=()=>{if(active===worker){stop();message('Worker unavailable. Try again.')}}
 active.postMessage({kind,args});message('Calculating…')
 }
 function message(s){const out=$('output');if(out){out.textContent=s;if(worker)out.insertAdjacentHTML('beforeend',B('stopJob','Cancel'))}}
 commands.stopJob=()=>{stop();message('Cancelled')}
 box.oninput=e=>e.stopPropagation()
 box.onchange=e=>{e.stopPropagation();let [k,i]=e.target.dataset.opt?.split(':')||[];changes[k]?.(+e.target.value,+i,e.target)}
 document.addEventListener('keydown',e=>{if(e.target.matches('.gauge')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}})
 document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-ten]');if(!b)return
 e.stopPropagation();let [k,i,j]=b.dataset.ten.split(':')
 try{if(Object.hasOwn(tabs,k))show(k);else if(k==='exit')exit();else await commands[k]?.(+i,+j,b)}catch(err){if(box.open)message(err.message);else console.error(err)}
 },true)
 u.evidencePath=(s,id)=>{
 const map=new Map(s.log.filter(v=>v.eventId).map(v=>[v.eventId,v])),seen=new Set()
 function path(e){
 if(!e||seen.has(e.eventId)||seen.size>=12)return
 seen.add(e.eventId)
 for(let k of e.triggeringEventIds)path(map.get(k))
 }
 path(s.log.find(v=>v.eventId&&v.id===id&&v.state))
 return seen.size?'<h3>Observed inputs · latest disruption</h3>'+[...seen].map(k=>map.get(k)).sort((a,b)=>a.t-b.t).map(e=>B('trace:'+e.id+':'+e.t,e.eventId+' · '+nodes[e.id].name+' · '+statuses[e.state]+' · '+e.reserveRemaining+' min')).join(' → '):''
 }
 const ctx={u,api,tabs,commands,changes,draw,show,exit,run,message,$,box}
 u.badge=s=>{let a=u.actions?.filter(x=>x.kind==='fail'&&x.t<=u.time)||[];return a.length?B('Investigator',(a.length===1&&a[0].ids.length===1?'Primary cascade source · '+nodes[a[0].ids[0]].name:a.length+' incident(s)')+' · '+investigate(s).indirect.length+' indirectly affected'):''}
 commands.trace=(id,t)=>{exit(false);api.trace(id,t)}
 tabs.Investigator=()=>{
 let s=u.sim,{direct,indirect,events,link}=investigate(s)
 const list=a=>a.map(i=>B('trace:'+i+':'+u.time,nodes[i].name)).join(' ')||'None'
 return '<h2>Cascade Investigator</h2><p>T+'+u.time+' · Select a facility to inspect the observed state in X-Ray.</p><h3>Original incidents</h3>'+u.actions.map((a,j)=>a.kind==='fail'&&a.t<=u.time?'<p>'+(a.iid||'I'+j)+' · T+'+a.t+' '+(scenarios[a.k]||a.service||'Outage')+' · '+list(a.ids)+'</p>':'').join('')+'<h3>Direct changes · '+direct.length+'</h3>'+list(direct)+'<details><summary>Indirect changes · '+indirect.length+'</summary>'+list(indirect)+'</details><p>Most cited intermediate supplier · '+(link?nodes[link[0]].name+' → '+link[1].size+' facilities':'No observed intermediate link')+'. Links show concurrent input losses and may include contributing conditions.</p><details><summary>Reserves in use</summary>'+s.data.filter(n=>n.charge<n.buffer).map(n=>n.name+' · '+n.charge+'/'+n.buffer+' min').join(' • ')+'</details><h3>Compare restoration options</h3>'+select('objective',names,objective)+B('rank','Test one repair crew')+'<div id="ranking"></div><h3>Why did this happen?</h3>'+table('Event|T+|Facility|Transition|Inputs · reserve|Evidence',s.log.filter(e=>e.eventId).reverse().map(e=>[e.eventId,e.t,B('trace:'+e.id+':'+e.t,nodes[e.id].name),statuses[e.previousState]+' → '+statuses[e.state],(e.cause||'State update')+' · '+e.reserveRemaining+' min',e.triggeringEventIds.map(k=>{let v=s.log.find(q=>q.eventId===k);return v?B('trace:'+v.id+':'+v.t,k):k}).join(' + ')]))
 }
 changes.objective=v=>{objective=v;stop();draw()}
 commands.rank=()=>run('options',[u.actions,u.time,u.config,objective],r=>{message('');$('#ranking').innerHTML='<p>One crew · 6 funding units. Net gains at largest population difference through T+180. Ranked by objective. Duration uses the observed window.</p>'+(r.length?table('Candidate|Work min|T+|Online Δ|Residents Δ|Critical Δ|Score Δ|Hours saved|Minutes saved',r.map(({id,peak:p,gain,delta,length},j)=>[(j===0&&r[0].rank>0?'★ ':'')+B('trace:'+id+':'+u.time,nodes[id].name),length,p.i,p.up,fmt(p.pop),p.critical,p.score,fmt(gain),delta])):'No feasible local repairs at this minute.')})
 tabs.Score=()=>{
 let s=u.sim,b=simulate(u.actions,u.time,false,{graph:invested(u.portfolio)}),c=categories(b)
 return '<h2>'+s.score+' / 100 · '+['Severe disruption','Major disruption','Reduced resilience','Moderate resilience','High simulated resilience'][[25,50,70,85].filter(x=>s.score>=x).length]+'</h2><p>Simulation bands begin at 0, 25, 50, 70 and 85. Each facility contributes its criticality weight × state coefficient (operational 1, at risk 0.6, failed 0, recovering 0.25). Divide by total weight and multiply by 100 before rounding.</p>'+chart(s.history.map(x=>x.score))+'<small>0 – '+u.time+' min · improved score '+b.score+' · ₹'+spent(u.portfolio)+' Cr</small>'+table('Sector|Weight|Current baseline|Invested|Δ|Up / risk / failed / recovering',categories(s).map((a,i)=>[a.name,a.w,'<progress max="100" value="'+a.score+'"></progress> '+a.score,c[i].score,c[i].score-a.score,a.n.join(' / ')]))
 }
 rows=[draft(0),draft(1)]
 const field=(k,i,min,max)=>'<input type="number" aria-label="'+k+'" data-opt="'+k+':'+i+'" min="'+min+'" max="'+max+'" value="'+rows[i][k]+'">'
 for(let k of Object.keys(rows[0]))changes[k]=(v,i,e)=>{rows[i][k]=k==='factor'?[.75,1,1.25][v]:e.type==='number'?Math.round(Math.max(+e.min,Math.min(+e.max,v))):v-Number(['center','weather'].includes(k))+Number(k==='severity')
 if(e.type!=='number')return draw()
 e.value=rows[i][k]
 const r=rows[i],bar=e.closest('.incident10').querySelector('.bar10 i')
 bar.style.marginLeft=r.t/1.8+'%';bar.style.width=Math.ceil(r.duration*(.5+.25*r.severity)*r.factor)/1.8+'%'
 $('#overlap').replaceChildren()}
 commands.add=()=>{if(rows.length>=12)return message('Maximum 12 incidents');rows.push(draft(rows.length%9));draw()}
 commands.remove=i=>{if(rows.length>1)rows.splice(i,1);draw()}
 commands.up=i=>{if(i)rows.splice(i-1,0,rows.splice(i,1)[0]);draw()}
 commands.start=()=>{if(u.actions.length&&!confirm('Replace the active exercise?'))return;exit(false);api.load(schedule(rows));closeupAPI.play()}
 tabs.Builder=()=>'<h2>Compound Scenario Builder</h2><p>0 – 180 minutes · independent equipment restrictions. Later starts take weather priority, ties use row order. Severity multiplies base duration by 0.75 / 1 / 1.25. Repairs address one active incident at a time.</p>'+rows.map((a,i)=>'<div class="incident10"><div class="bar10"><i style="margin-left:'+a.t/1.8+'%;width:'+Math.ceil(a.duration*(.5+.25*a.severity)*a.factor)/1.8+'%"></i></div><div class="form10">'+['Incident','Start','Base min','Severity','Center','Radius','Weather','Repair time'].map((label,j)=>'<label>'+label+[select('k:'+i,scenarios,a.k),field('t',i,0,179),field('duration',i,1,144),select('severity:'+i,['Low','Moderate','Severe'],a.severity-1),select('center:'+i,['Default',...nodes.map(n=>n.name)],a.center+1),field('radius',i,0,80),select('weather:'+i,['Inherit',...weather],a.weather+1),select('factor:'+i,['×0.75','×1','×1.25'],[.75,1,1.25].indexOf(a.factor))][j]+'</label>').join('')+'</div>'+B('up:'+i,'↑ Earlier row')+B('remove:'+i,'Remove')+'</div>').join('')+B('add','+ Add incident')+B('overlap','Compare A / B / A+B')+B('start','Run schedule')+'<div id="overlap"></div>'
 commands.overlap=()=>{if(rows.length<2)return message('Add another incident');let pair=schedule(rows.slice(0,2)),r=[...pair.map(a=>[a]),pair].map(x=>metrics(simulate(x,180)));$('#overlap').innerHTML=table('First two|Peak residents|Resident-hours|Min score',r.map((x,i)=>[i===2?'A+B':pair[i].iid==='I0'?'A':'B',fmt(x.peak),fmt(x.hours),x.minimum]))+'Additional hours vs worse single · '+fmt(r[2].hours-Math.max(r[0].hours,r[1].hours))}
 
 science(ctx)
 reports(ctx)
 library(ctx)
 clip(ctx)
 tabs.Preferences=()=>'<h2>Preferences</h2>'+select('language',['English','हिन्दी','ગુજરાતી'],u.lang10||0)
 changes.language=v=>{u.language(v);draw()}
 access(ctx)
 localize(u)
 api.render()
}
import {science} from './science.js'
import {access} from './access.js'
import {clip} from './clip.js'
import {library} from './library.js'
import {localize} from './localize.js'
import {reports} from './report.js'
