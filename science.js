import {B,select,table,fmt,chart} from './ten.js'
import {layers,scale,values} from './heat.js'
import {simulate,nodes,statuses,scenarios} from './engine.js'
import {metrics,catalogue} from './analysis.js'
export function download(name,data,type='application/json'){
 let a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([JSON.stringify(data,null,2)],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
export function science({u,api,commands,changes,tabs,exit,run,draw,message,$}){
 Object.assign(u,{heatLayer:0,opacity10:67,intensity10:100,seed10:42})
 let legend=document.createElement('button');legend.id='key10';legend.dataset.ten='Heatmaps';legend.hidden=true;document.querySelector('section').append(legend)
 function key(){let k=u.heatLayer,[max,m]=scale(k);legend.hidden=!k;legend.textContent=layers[k]+' · '+(k===11?'-100':0)+' ▰ '+fmt(max)+' '+m+' · interpolated';legend.style.borderImage='linear-gradient(90deg,'+(u.palette?'#1955cd,#ffdb36':'#04a0c8,#ff4126')+') 1'}
 changes.layer=v=>{u.heatLayer=v;key();draw()}
 for(let k of ['opacity10','intensity10'])changes[k]=v=>{u[k]=v;draw()}
 tabs.Heatmaps=()=>{
 let k=u.heatLayer,s=u.preview?.right||u.sim,l=u.preview?.left,a=values(s,u),b=l&&values(l,u)
 return '<h2>3D Heatmaps</h2>'+select('layer',layers,k)+B('exit','View city')+'<div class="form10">'+['opacity10','intensity10'].map((f,i)=>'<label>'+['Opacity','Intensity'][i]+' · '+u[f]+'%<input data-opt="'+f+'" type="range" min="5" max="'+(i?200:100)+'" value="'+u[f]+'"></label>').join('')+'</div><p>Normalized Gaussian blend · σ 7 map units. Only the table shows facility outputs. Interpolated colors are illustrative. Missing samples are excluded. Intensity scales color saturation at the upper limit. Recovery uses local work progress. Cascade links count downstream facilities with unavailable inputs.</p>'+(k===11&&!l?'Start a 3D comparison in Resilience Lab to see benefit.':k?table('Facility|Before|Current / after · '+scale(k)[1],nodes.map(n=>[B('focus:'+n.id,n.name),fmt(b?.[n.id]),fmt(a[n.id])])):'')
 }
 commands.focus=i=>{exit();u.onInspect?.(i);api.camera('focus',nodes[i])}
 let samples=50
 const assumptions=()=>({pace:u.actions[0]?.pace||1,burn:u.actions[0]?.burn||1,seed:u.seed10,resources:u.config,facilities:nodes.map(({name,buffer,repair,sources,pop})=>({name,buffer,repair,sources,pop}))})
 const draft=()=>u.actions.map((a,i)=>i?a:{...a,pace:Math.max(.5,Math.min(2,+$('#pace').value||1)),burn:Math.max(.5,Math.min(2,+$('#burn').value||1))})
 tabs.Model=()=>{
 let a=assumptions(),x=simulate(u.actions,180),r=u.rangeKey===JSON.stringify(u.actions)?u.range10:null
 return '<h2>Model Transparency</h2><p>Fictional inputs · all facilities start operational. Supply links use the previous minute. Environmental effects are illustrative. Each offline facility adds its synthetic population once. Recovery uses shared crews and funding.</p><div class="form10">'+['pace','burn'].map((k,i)=>'<label>'+['Repair and outage time ×','Backup consumption ×'][i]+'<input type="number" step=".05" min=".5" max="2" id="'+k+'" value="'+a[k]+'"></label>').join('')+'</div><p>Larger values extend interruptions or consume reserves faster. Editable range 0.5–2. Requires an active incident.</p>'+B('test','Compare inputs')+B('apply','Recalculate')+B('defaults','Reset inputs')+B('assumptions','Export assumptions')+'<div id="test10"></div><h3>Projected peak affected · '+fmt(metrics(x).peak)+' residents</h3>'+select('samples',[50,100,250,500].map(x=>x+' samples'),[50,100,250,500].indexOf(samples))+B('sample','Run sensitivity')+'<p>Seed '+a.seed+' · independent uniform multipliers 0.8–1.2 around both active inputs. The shaded range covers the modelled 5th–95th percentiles at each minute. No calibration against observations. Correlations describe peak sensitivity.</p>'+chart(x.history.map(h=>h.pop),Math.max(1,metrics(x).peak,r?.max||0),r?.band)+(r?table('Runs|Median|Mean|SD|5%|95%|Min|Max|Time r|Burn r',[Object.values(r).slice(0,10).map(fmt)]):'Uncertainty not evaluated.')+'<details><summary>Fixed facility assumptions · '+u.config.cap[0]+' crews · '+u.config.funds+' funding</summary>'+table('Facility|Power supplier|Reserve min|Repair min|Population|Demand L/min',u.sim.data.map(d=>[d.name,nodes[d.sources.power].name,d.buffer,d.repair,fmt(d.pop),fmt(d.demand)]))+'</details><details><summary>Investment assumptions</summary>'+catalogue.map(a=>a[0]+' · '+a[2]).join('<br>')+'</details>'
 }
 changes.samples=v=>samples=[50,100,250,500][v]
 commands.sample=()=>{let key=JSON.stringify(u.actions);run('range',[u.actions,samples,u.seed10],r=>{u.range10=r;u.rangeKey=key;draw()})}
 commands.test=()=>$('#test10').innerHTML=table('Inputs|Resident-hours|Peak|Minimum score',[u.actions,draft()].map((a,i)=>{let m=metrics(simulate(a,180));return [i?'Edited':'Active',fmt(m.hours),fmt(m.peak),m.minimum]}))
 commands.apply=()=>{if(!u.actions.length)return message('Run an incident first');let a=draft();exit(false);api.load(a,u.time,{...u.clockOrigin()})}
 commands.defaults=()=>{$('#pace').value=$('#burn').value=1;commands.apply()}
 commands.assumptions=()=>download('assumptions.json',assumptions())
 u.cite=(s,id,t)=>{
 let e=s.log.find(v=>v.eventId&&v.id===id),d=s.data[id]
 return '<details><summary>Evidence and reasoning · T+'+t+'</summary>'+u.evidencePath(s,id)+B('trace:'+id+':'+t,d.name+' · '+statuses[d.state])+'<p>'+d.charge+' / '+d.buffer+' min backup. One-minute supplier lag. Offline cohorts sum to '+fmt(s.pop)+'.</p>'+[...new Set([e,...s.log.filter(v=>v.eventId).slice(0,8)])].filter(Boolean).map(v=>B('trace:'+v.id+':'+v.t,v.eventId+' · '+v.s+' · '+v.reserveRemaining+' min · '+v.triggeringEventIds.join(' + '))).join('')+'</details>'
 }
}
