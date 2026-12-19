import {B,esc,select,table,fmt} from './ten.js'
import {validate,snapshot} from './exchange.js'
import {scenarios,simulate} from './engine.js'
import {download} from './science.js'
import {metrics} from './analysis.js'
const key='cascade.library.v2',fresh=name=>({scenarioId:crypto.randomUUID(),scenarioName:name,createdAt:new Date().toISOString()})
const description=s=>s.incidents.filter(a=>a.kind==='fail').map(a=>scenarios[a.k]||a.service||'Outage').join(' + ')||'Operational'
export function library({u,tabs,commands,changes,exit,draw,show,message,api,$}){
 let active=fresh('Nayapur exercise'),pending,order=0,filter=0,search='',chosen=[]
 let items=[]
 let readable=true,last
 try{
 last=localStorage.getItem(key)
 const list=JSON.parse(last||'[]')
 if(!Array.isArray(list))throw Error()
 items=list.map(s=>validate(JSON.stringify(s)))
 }catch{readable=false}
 u.snapshot=()=>snapshot(u,active)
 const persist=(list,commit)=>{if(!readable)throw Error('Library unavailable. Export JSON to keep your work.')
 const data=JSON.stringify(list)
 try{
 if(localStorage.getItem(key)!==last)throw Error('conflict')
 localStorage.setItem(key,data)
 }catch(e){throw Error(e.message==='conflict'?'Library changed in another tab. Export the current scenario before refreshing.':'Storage full or unavailable. Download JSON to keep your work.')}
 last=data;items=list;commit?.();draw()
 }
 const card=(s,i)=>'<div class="incident10" data-name="'+esc((s.scenarioName+' '+description(s)).toLowerCase())+'"><strong>'+esc(s.scenarioName)+'</strong> · '+new Date(s.modifiedAt).toLocaleString('en-IN')+'<p>'+esc(description(s))+' · T+'+s.timelineConfiguration.minute+' · '+s.optionalResults.score+'/100 · peak so far '+fmt(s.optionalResults.peak)+'</p>'+(i<0?B('accept','Import as copy')+B('dismiss','Discard'):B('fav:'+i,s.favorite?'★':'☆')+B('load:'+i,'Open')+B('replay:'+i,'Replay')+B('compare:'+i,chosen.includes(i)?'✓ Compare':'Compare')+B('rename:'+i,'Rename')+B('copy:'+i,'Duplicate')+B('json:'+i,'JSON')+B('delete:'+i,'Delete'))+'</div>'
 tabs.Library=()=>'<h2>Scenario Library</h2><p>'+(readable?'Saved on this device · fictional exercises':'Library unavailable. Existing records are protected. Use JSON export.')+'</p><label>Exercise name<input id="name10" maxlength="100" value="'+esc(active.scenarioName)+'"></label>'+B('save','Save')+B('saveAs','Save as new')+B('json','Download JSON package')+B('clipboard','Copy configuration')+B('share','Copy link')+B('import','Import JSON')+'<input hidden id="file10" type="file" accept=".json" data-opt="file">'+(pending?'<h3>Import preview</h3>'+card(pending,-1):'')+'<div class="form10"><label>Search<input id="search10" type="search" value="'+esc(search)+'"></label>'+select('filter',['All exercises','Favorites','Compound'],filter)+select('sort',['Recently modified','By name','Highest impact'],order)+'</div><div id="compare10"></div>'+items.map((s,i)=>({s,i})).filter(({s})=>!filter||(filter===1?s.favorite:s.incidents.filter(a=>a.kind==='fail').length>1)).sort(({s:a},{s:b})=>[b.modifiedAt.localeCompare(a.modifiedAt),a.scenarioName.localeCompare(b.scenarioName),b.optionalResults.peak-a.optionalResults.peak][order]).map(({s,i})=>card(s,i)).join('')
 document.addEventListener('input',e=>{if(e.target.id==='search10'){search=e.target.value.toLowerCase();document.querySelectorAll('#ten [data-name]').forEach(d=>d.hidden=!d.dataset.name.includes(search))}},true)
 changes.filter=v=>{filter=v;search='';draw()};changes.sort=v=>{order=v;search='';draw()}
 const current=()=>snapshot(u,{...active,scenarioName:$('#name10').value.trim()})
 commands.save=()=>{let s=current(),i=items.findIndex(a=>a.scenarioId===s.scenarioId);if(i>=0&&!confirm('Replace saved copy?'))return;persist(i<0?[...items,s]:items.with(i,s),()=>active=s)}
 commands.saveAs=()=>{let a=snapshot(u,fresh($('#name10').value.trim()));persist([...items,a],()=>active=a)}
 commands.fav=i=>persist(items.with(i,{...items[i],favorite:!items[i].favorite}))
 commands.delete=i=>{if(confirm('Delete this saved exercise?')){chosen=[];persist(items.filter((_,j)=>i!==j))}}
 commands.copy=i=>persist([...items,{...items[i],...fresh(items[i].scenarioName.slice(0,100)+' copy'),modifiedAt:new Date().toISOString()}])
 commands.rename=i=>{let n=prompt('Exercise name',items[i].scenarioName)?.trim();if(n){let a=validate(JSON.stringify({...items[i],scenarioName:n,modifiedAt:new Date().toISOString()}));persist(items.with(i,a),()=>{if(active.scenarioId===a.scenarioId)active=a})}}
 commands.compare=i=>{chosen=chosen.includes(i)?chosen.filter(v=>v!==i):[...chosen.slice(-1),i];draw();$('#compare10').innerHTML=chosen.length===2?table('180 min|Peak|Min score|Resident-hours',chosen.map(j=>{let x=items[j],m=metrics(simulate(x.incidents,180));return [esc(x.scenarioName),fmt(m.peak),m.minimum,fmt(m.hours)]})):'Select two exercises'}
 function open(i,play){
 let s=validate(JSON.stringify(items[i]))
 if(!confirm('Replace current timeline with '+s.scenarioName+'?'))return
 active=s;u.seed10=s.randomSeed;exit(false);api.load(s.incidents,play?0:s.timelineConfiguration.minute,s.environment,s.resourceAllocation,s.investmentPortfolio);if(play)closeupAPI.play()
 }
 commands.load=i=>open(i,false);commands.replay=i=>open(i,true)
 commands.json=i=>download('CascadeIQ.json',items[i]||current())
 commands.clipboard=async()=>{await navigator.clipboard.writeText(JSON.stringify(current()));message('Copied')}
 commands.import=()=>$('#file10').click()
 changes.file=async(v,i,e)=>{try{let f=e.files[0];e.value='';if(!f)return;pending=null;if(f.size>500000)throw Error('Maximum file size 500 KB');pending=validate(await f.text());draw()}catch(err){draw();message('Import rejected · '+err.message)}}
 commands.accept=()=>{let a={...pending,...fresh(pending.scenarioName)};persist([...items,a],()=>pending=null)}
 commands.dismiss=()=>{pending=null;draw()}
 commands.share=async()=>{
 let s=current();delete s.infrastructureSnapshot;delete s.optionalResults
 let bytes=new Uint8Array(await new Response(new Blob([JSON.stringify(s)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())
 let link=location.href.split('#')[0]+'#exercise='+encodeURIComponent(btoa(String.fromCharCode(...bytes)))
 if(link.length>6000)return message('Use JSON for this larger exercise')
 await navigator.clipboard.writeText(link);message('Link copied · contains exercise inputs')
 }
 if(location.hash.startsWith('#exercise='))queueMicrotask(async()=>{
 try{
 if(location.hash.length>6100)throw Error()
 let bytes=Uint8Array.from(atob(decodeURIComponent(location.hash.slice(10))),c=>c.charCodeAt(0)),reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(),parts=[],size=0
 while(true){let {value,done}=await reader.read();if(done)break;size+=value.length;if(size>500000){reader.cancel();throw Error()}parts.push(value)}
 pending=validate(await new Blob(parts).text());show('Library')
 }catch{show('Library');message('Invalid exercise link')}
 })
}
