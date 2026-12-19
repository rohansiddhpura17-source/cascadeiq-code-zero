const $=id=>document.getElementById(id)
const paths={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 network:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
 assets:'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z',
 recovery:'M3 12h5l3-8 4 16 3-8h4',
 flask:'M9 3h6M10 3v6l-6 10q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.4 2.7Q12 12 12 14M12 17v.2',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 focus:'M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 plus:'M5 12h14M12 5v14', minus:'M5 12h14',reset:'M3 4v6h6M3 10a9 9 0 1 1 .9 6',
 play:'M7 4L20 12 7 20Z',pause:'M7 5h3v14H7zM14 5h3v14h-3z',
 down:'M6 9l6 6 6-6',close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',
 power:'M13.5 2 4 14h7l-1 8L20 10h-7.5Z',
 water:'M12 2C10 6 5 10 5 14a7 7 0 1 0 14 0C19 10 14 6 12 2ZM9 15q0 2 2 2',
 radio:'M12 10a1.8 1.8 0 1 1-.01 0M12 13l-4 8M12 13l4 8M10 18h4M8 6a6 6 0 0 0-1 8M16 6a6 6 0 0 1 1 8M5 3a10 10 0 0 0-1 13M19 3a10 10 0 0 1 1 13',
 hospital:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 train:'M5 6Q5 3 9 3h6q4 0 4 3v10q0 2-2 2H7q-2 0-2-2zM5 11h14M12 4v7M8 15h.2M16 15h.2M9 18l-3 3m9-3 3 3',
 bus:'M4 16V6q0-3 4-3h8q4 0 4 3v10q0 2-2 2H6q-2 0-2-2ZM4 7h16M4 12h16M8 15h.2M16 15h.2M7 18v3M17 18v3',
 building:'M3 21h18M5 21V4h10v17M15 10h5v11M8 8h.2M12 8h.2M8 12h.2M12 12h.2M8 16h.2M12 16h.2',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 restore:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6ZM8 12l3 3 5-6'
}
function icon(k,n=18){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause','hospital','power'].includes(k)?'currentColor':'none')+'" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon,19))
const nodes=[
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
const networkPos=[[140,256],[420,132],[420,285],[420,209],[420,365],[745,132],[745,209],[745,285],[140,505],[420,446],[745,446],[420,524],[420,603],[745,603],[745,365]]
const presets=[['Power grid failure',[0]],['East bank flood',[8,12]],['Telecom outage',[4,9]],['Transport disruption',[3,11]],['Citywide blackout',[0,8]]]
const states=['Operational','At risk','Offline'],colors=['green','yellow','red'],inks=['#108674','#e49413','#e83e32']
let critical=false;
let scenario=0,outages=[0],time=30,playing=null,speed=1,tab=0,selected=null,view=0,zoom=1,dx=0,dy=0
let layers={Dependencies:true,'Service labels':true,'District names':true},plan=[],query='',statusFilter=-1
const num=n=>n.toLocaleString('en-US'),pad=n=>String(n).padStart(2,'0'),clock=t=>pad(Math.floor(t/60))+':'+pad(t%60),title=()=>presets[scenario]?.[0]||'Custom outage'
function model(t,restored=[],source=outages){
 const result=[]
 function run(i){
 if(result[i])return result[i]
 let n=nodes[i],direct=source.includes(i),protectedNode=restored.includes(i)
 let lost=protectedNode||direct?Infinity:Math.min(...n.parents.map(j=>run(j).fail))
 let fail=protectedNode?Infinity:direct?0:lost+n.buffer
 return result[i]={...n,fail,lost,direct,state:t>=fail?2:t>=lost?1:0}
 }
 nodes.forEach(n=>run(n.id))
 return result
}
function summary(data){return {pop:data.reduce((s,n)=>s+(n.state===2?n.pop:0),0),counts:states.map((_,i)=>data.filter(n=>n.state===i).length)}}
function rank(t){
 let a=model(t),base=summary(a)
 return a.filter(n=>n.state!==0).map(n=>{
 let s=summary(model(t,[n.id]))
 return {...n,saved:base.pop-s.pop,back:base.counts[2]-s.counts[2],protected:base.counts[1]+base.counts[2]-s.counts[2]-s.counts[1]}
 }).sort((a,b)=>b.saved-a.saved||b.protected-a.protected||a.repair-b.repair)
}
const districts=[['West End',117,102],['North Park',399,65],['Hillview',123,305],['Civil Lines',665,263],['Old Town',309,385],['Riverside',587,483],['East Bank',889,357],['South Park',420,599],['Lakeside',854,628],['Nira River',653,368]]
$('labels').innerHTML=districts.map(([label,x,y],i)=>'<div class="'+(i===9?'river':'')+'" style="left:'+x/10+'%;top:'+y/7+'%">'+label+'</div>').join('')
function pos(n){return view?networkPos[n.id]:[n.x,n.y]}
function drawMap(){
 const data=model(time,tab===2?plan:[]),map=$('map')
 map.classList.toggle('network',!!view)
 $('labels').style.visibility=layers['District names']?'visible':'hidden'
 $('views').innerHTML=['Map','Network'].map((s,i)=>'<button class="'+(view===i?'on':'')+'" onclick="view='+i+';fit()">'+icon(i?'network':'map',16)+s+'</button>').join('')
 let W=map.clientWidth,H=map.clientHeight,c=$('links'),g=c.getContext('2d')
 let d=Math.min(4,2*zoom);c.width=W*d;c.height=H*d;g.scale(d,d)
 const near=i=>selected===null||i===selected||data[selected].parents.includes(i)||data[i].parents.includes(selected)
 for(let n of data)for(let p of n.parents){
 if(!layers.Dependencies)continue
 let [x,y]=pos(data[p]),[a,b]=pos(n);x*=W/1000;y*=H/700;a*=W/1000;b*=H/700
 const line=new Path2D();line.moveTo(x,y)
 let offset=view?0:((n.id%2)?1:-1)*.105
 const mx=(x+a)/2-(b-y)*offset,my=(y+b)/2+(a-x)*offset
 if(view)line.bezierCurveTo((x+a)*.5,y,(x+a)*.5,b,a,b)
 else line.quadraticCurveTo(mx,my,a,b)
 let state=data[p].state===2?n.state:0
 g.globalAlpha=selected!==null&&selected!==p&&selected!==n.id?.15:state?.95:.73
 g.lineCap='round';g.lineWidth=3.6/zoom;g.strokeStyle='#ffffffbc';g.stroke(line)
 g.strokeStyle=inks[state];g.lineWidth=(state?2.5:1.9)/zoom;g.setLineDash([6/zoom,5/zoom]);g.stroke(line);g.setLineDash([])
 let angle=Math.atan2(b-y,(a-x)*(view?.5:1))
 g.save();g.translate((x+a+2*mx)/4,(y+b+2*my)/4);g.rotate(angle);g.scale(1/zoom,1/zoom)
 g.fillStyle=inks[state];g.fill(new Path2D("M-4 -4.5L5 0 -4 4.5Z"));g.restore()
 }
 $('nodes').innerHTML=data.map(n=>{
 const [x,y]=pos(n),named=layers['Service labels']&&(view||zoom>1.2||[0,1,2,3,4,8,12].includes(n.id)||n.direct||selected===n.id)
 return '<button class="marker '+colors[n.state]+(tab===2&&plan.includes(n.id)?' fixed':'')+(n.direct&&n.state===2?' origin':'')+(named?' named':'')+(selected===n.id?' selected':'')+(near(n.id)?'':' dim')+'" style="left:'+x/10+'%;top:'+y/7+'%" aria-label="'+n.name+', '+states[n.state]+'" onclick="inspectNode('+n.id+')">'+icon(n.type,n.direct&&n.state===2?25:19)+'<span>'+n.name+'</span></button>'
 }).join('')
}
function transform(){const w=$('map').clientWidth,h=$('map').clientHeight
 dx=Math.min(w*.35*zoom,Math.max(w*(1-zoom*1.35),dx));dy=Math.min(h*.35*zoom,Math.max(h*(1-zoom*1.35),dy))
 $('world').style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';$('world').style.setProperty('--inv',1/zoom)}
function fit(){zoom=1;dx=dy=0;transform();drawMap()}
function zoomBy(f,x=$('map').clientWidth/2,y=$('map').clientHeight/2){let z=Math.min(3,Math.max(.8,zoom*f));dx=x-(x-dx)*z/zoom;dy=y-(y-dy)*z/zoom;zoom=z;transform();drawMap()}
$('map').addEventListener('wheel',e=>{e.preventDefault();let r=$('map').getBoundingClientRect();zoomBy(e.deltaY>0?.88:1.13,e.clientX-r.x,e.clientY-r.y)},{passive:false})
let drag
$('map').onpointerdown=e=>{if(e.target.closest('button,.float'))return;$('layerMenu').hidden=true;drag=[e.clientX-dx,e.clientY-dy];$('map').setPointerCapture(e.pointerId)}
$('map').onpointermove=e=>{if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];transform()}}
$('map').onpointerup=$('map').onpointercancel=()=>drag=null
function layerMenu(){let m=$('layerMenu');m.hidden=!m.hidden;m.innerHTML=Object.keys(layers).map(k=>'<label><input type="checkbox" '+(layers[k]?'checked':'')+' onchange="layers[this.value]=this.checked;drawMap()" value="'+k+'">'+k+'</label>').join('')}
document.addEventListener('click',e=>{if(!e.target.closest('#layers,#layerMenu'))$('layerMenu').hidden=true})
const badge=n=>'<span class="status '+colors[n.state]+'"><b></b>'+states[n.state]+'</span>'
const tile=n=>'<i class="tile '+colors[n.state]+'">'+icon(n.type,18)+'</i>'
const btn=(txt,action,k,css='primary')=>'<button class="'+css+'" onclick="'+action+'">'+(k?icon(k):'')+txt+'</button>'
function spark(){
 let pts=[],peak=summary(model(180)).pop||1
 for(let t=0;t<=time;t++){let y=42-37*summary(model(t)).pop/peak,x=3+t*115/Math.max(time,1);pts.push([x,y])}
 let [x,y]=pts.at(-1)
 return '<svg viewBox="0 0 124 48" width="112" height="47" aria-label="Population affected since outage"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f24e40" stop-opacity=".24"/><stop offset="1" stop-color="#f24e40" stop-opacity=".015"/></linearGradient></defs><path d="M3 46L'+pts.join(' ')+'L'+x+' 46Z" fill="url(#fade)"/><path d="M'+pts.join(' ')+'" stroke="#eb473b" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="3.4" fill="#eb473b"/></svg>'
}
function impact(data){
 const s=summary(data)
 return '<section class="section impact"><h2>Impact overview</h2><div class="split metric"><div><strong>'+num(s.pop)+'</strong><div class="muted">People affected</div></div>'+spark()+'</div><div class="bars">'+[2,1,0].map(i=>'<div class="'+colors[i]+'" style="flex:'+s.counts[i]+'"></div>').join('')+'</div><div class="split counts">'+[2,1,0].map(i=>'<div><strong>'+s.counts[i]+'</strong><div class="countlabel '+colors[i]+'"><b></b>'+states[i]+'</div></div>').join('')+'</div></section>'
}
function eventList(data){
 let events=[]
 for(let n of data){
 if(n.fail<=time)events.push({...n,t:n.fail,desc:n.direct?'Outage registered':'Service offline',state:2})
 if(n.lost<=time&&n.buffer>0)events.push({...n,t:n.lost,desc:'Running on backup',state:1})
 }
 return events.sort((a,b)=>b.t-a.t||b.state-a.state)
}
function log(data){
 const events=eventList(data)
 return '<section class="section feed"><div class="split"><h2>Cascade log</h2><span class="small">'+events.length+' events</span></div><div class="scroll" id="events">'+events.map(n=>'<button class="event row" onclick="inspectNode('+n.id+')">'+tile(n)+'<div class="grow"><strong>'+n.name+'</strong><div class="small">'+n.desc+'</div></div><time>+'+clock(n.t)+'</time></button>').join('')+'</div></section>'
}
function overview(data){
 return '<section class="section scenario"><div class="split"><span class="eyebrow">SCENARIO</span>'+btn('Add outage','custom()','plus','textbtn')+'</div><button class="scenarioBtn" onclick="choose()"><i class="tile red">'+icon(data[outages[0]].type,24)+'</i><div class="grow"><strong>'+title()+'</strong><div class="muted">'+icon('pin',14)+'Nayapur City</div></div>'+icon('down')+'</button></section>'+impact(data)+log(data)+'<footer>'+btn('Plan recovery','go(2)','recovery')+'</footer>'
}
function listRow(n,extra=''){
 return '<button class="row listrow" onclick="inspectNode('+n.id+')">'+tile(n)+'<div class="grow"><strong>'+n.name+'</strong><div class="small">'+(extra||num(n.pop)+' residents')+'</div></div>'+badge(n)+'</button>'
}
const criticality=nodes.map(n=>summary(model(180,[],[n.id])).pop)
function assets(data){
 return '<section class="section"><h2>Infrastructure</h2><p class="muted">Nayapur City · '+data.length+' services</p><div class="switch">'+btn('All services','critical=false;render()',null,critical?'':'chosen')+btn('Criticality','critical=true;render()',null,critical?'chosen':'')+'</div>'+(critical?'<p class="small">Ranked by people affected after 3 hours if each service failed on its own.</p>':'')+'<label class="search">'+icon('search')+'<input id="search" placeholder="Search services" aria-label="Search services"></label><select aria-label="Filter status" onchange="statusFilter=+this.value;filterAssets()">'+['All statuses',...states].map((s,i)=>'<option value="'+(i-1)+'" '+(statusFilter===i-1?'selected':'')+'>'+s+'</option>').join('')+'</select></section><div id="assetRows" class="scroll list"></div><footer>'+btn('Register outage','custom()','plus')+'</footer>'
}
function filterAssets(){
 let a=model(time).filter(n=>(statusFilter===-1||n.state===statusFilter)&&n.name.toLowerCase().includes(query.toLowerCase()))
 if(critical)a.sort((a,b)=>criticality[b.id]-criticality[a.id]);$('assetRows').innerHTML=a.map(n=>listRow(n,critical?num(criticality[n.id])+' affected at 3h':'')).join('')||'<p>No matching services.</p>'
}
function detail(data){
 let n=data[selected],par=n.parents.map(j=>data[j]),child=data.filter(m=>m.parents.includes(n.id)),i=n.id
 let cause=par.filter(x=>x.state===2).map(x=>x.name).join(' and ')
 let txt=n.direct?'This service is a starting point of the simulated outage.':n.state===1?cause+' lost service. Backup capacity lasts another '+(n.fail-time)+' minutes.':n.state===2?'Backup capacity ran out '+n.buffer+' minutes after losing service from '+cause+'.':par.length?'All required services are available.':'This service has an independent supply.'
 const list=(s,array)=>'<div class="sub"><h3>'+s+'</h3>'+ (array.length?array.map(item=>listRow(item)).join(''):'<p class="muted">None in this model</p>')+'</div>'
 return '<section class="section"><div class="split"><span class="eyebrow">SERVICE DETAILS</span>'+'<button class="ic" aria-label="Close details" onclick="closeDetail()">'+icon('close')+'</button>'+'</div><div class="row detail">'+tile(n)+'<div><h2>'+n.name+'</h2>'+badge(n)+'</div></div><p>'+txt+'</p><div class="split muted"><span>Population served</span><strong>'+num(n.pop)+'</strong></div><div class="split muted" style="margin-top:9px"><span>3h impact if lost alone</span><strong>'+num(criticality[i])+'</strong></div></section><section class="list scroll">'+list('Depends on',par)+list('Supplies',child)+'</section><footer>'+(n.direct?(outages.length>1?btn('Remove outage','removeOutage('+i+')','reset'):btn('Change scenario','choose()','layers')):btn('Register outage here','custom('+i+')','plus'))+'</footer>'
}
function recovery(data){
 const before=summary(data),after=summary(model(time,plan)),choices=rank(time)
 return '<section class="section"><div class="split"><h2>Recovery planner</h2>'+btn('','go(0)','close','ic')+'</div><p class="muted">Test restored services at +'+clock(time)+'. The map previews your selection.</p><div class="compare"><div><span>Current impact</span><strong>'+num(before.pop)+'</strong></div><div><span>With plan</span><strong>'+num(after.pop)+'</strong></div></div><p class="gain">'+num(before.pop-after.pop)+' fewer people affected</p></section><section class="scroll list"><h3>Restoration options</h3><p class="small">Ranked by residents reconnected by each option alone. A temporary supply bypasses failed dependencies.</p>'+choices.map(n=>'<button class="row listrow choice" aria-pressed="'+plan.includes(n.id)+'" onclick="togglePlan('+n.id+')"><i class="box">'+(plan.includes(n.id)?icon('check',15):'')+'</i><div class="grow"><strong>'+n.name+'</strong><div class="small">'+n.repair+' min repair · '+n.back+' back online</div></div><strong>'+num(n.saved)+'</strong></button>').join('')+'</section><footer class="row">'+btn('Clear','plan=[];render()',null,'secondary')+btn('Export plan','report()','download')+'</footer>'
}
function togglePlan(id){if(!model(time)[id].state&&!plan.includes(id)){let note=$('toast');note.innerText='This service is already operational.';note.hidden=false;setTimeout(()=>note.hidden=true,2300);return}plan=plan.includes(id)?plan.filter(i=>i!==id):plan.concat(id);render(true)}
function inspectNode(id){pause();if(tab===2){togglePlan(id);return}selected=id;render();if(innerWidth<=780)$('sidebar').scrollIntoView({behavior:'smooth',block:'start'})}
function closeDetail(){selected=null;render()}
function go(t){pause();selected=null;tab=t;if(tab===2)plan=[rank(time)[0].id];render();if(innerWidth<=780)(t===0?document.querySelector('header'):$('sidebar')).scrollIntoView({behavior:'smooth',block:'start'})}
function render(preserve=false){
 if(tab===2)plan=plan.filter(i=>model(time)[i].state)

 drawMap()
 const data=model(time),p=$('sidebar'),old=p.querySelector('.scroll')?.scrollTop||0
 $('tabs').innerHTML=['Simulator','Infrastructure','Recovery'].map((name,i)=>btn(name,'go('+i+')',['map','assets','recovery'][i],tab===i?'on':'')).join('')
 p.innerHTML=selected!==null?detail(data):[overview,assets,recovery][tab](data)
 if(selected===null&&tab===1){$('search').onfocus=pause;$('search').value=query;$('search').oninput=e=>{query=e.target.value;filterAssets()};filterAssets()}
 if(preserve)p.querySelector('.scroll').scrollTop=old
 $('elapsed').textContent=clock(time)+':00'
 $('scrub').value=time;$('scrub').style.background='linear-gradient(to right,var(--red) '+time/1.8+'%,#dfe3e6 '+time/1.8+'%)'
 updatePlay()
}
function updatePlay(){$('play').innerHTML=icon(playing?'pause':'play',20);$('play').setAttribute('aria-label',playing?'Pause simulation':'Play simulation')}
function pause(){clearInterval(playing);playing=null;updatePlay()}
function seek(t){pause();time=t;render()}
function togglePlay(){if(playing){pause();return}if(time===180){time=0;render()}playing=setInterval(()=>{time=Math.min(time+speed,180);if(time===180)pause();render(tab!==0||selected!==null)},500);updatePlay()}
function cycleSpeed(){speed=speed===1?2:speed===2?5:1;$('speed').innerText=speed+'×'}
document.querySelector('.scale').innerHTML=['0m','30m','1h','1h 30m','2h','2h 30m','3h'].map((s,i)=>btn(s,'seek('+i*30+')',null,'')).join('')
function modal(title,html){pause();$('modal').innerHTML='<div class="split"><h2>'+title+'</h2><button class="ic" aria-label="Close" onclick="document.querySelector(\'dialog\').close()">'+icon('close')+'</button></div>'+html;$('modal').showModal()}
function choose(){modal('Select scenario','<p>Each scenario opens 30 minutes into the simulation.</p>'+presets.map(([s,ids],i)=>'<button class="row listrow" onclick="setScenario('+i+')">'+tile({...nodes[ids[0]],state:2})+'<div class="grow"><strong>'+s+'</strong><div class="small">'+ids.map(id=>nodes[id].name).join(', ')+'</div></div>'+(i===scenario?icon('check'):'')+'</button>').join('')+btn('Custom outage','custom()','plus','secondary'))}
function setScenario(i,a){scenario=i;outages=a||[...presets[i][1]];if(!a)time=30;plan=[];tab=0;selected=null;$('modal').close();fit();render();if(innerWidth<=780)document.querySelector('header').scrollIntoView()}
function custom(id){
 modal('Register an outage','<p>Choose one or more services to take offline at the start of the scenario. The simulator will recalculate the entire timeline.</p><form id="custom"><div class="checks">'+nodes.map(n=>'<label><input type="checkbox" name="service" value="'+n.id+'" '+(outages.includes(n.id)||id===n.id?'checked':'')+'>'+icon(n.type,16)+n.name+'</label>').join('')+'</div><button class="primary" type="submit">Apply outages</button></form>')
 let form=$('custom');form.onchange=()=>form.querySelector('button').disabled=!form.querySelector('input:checked')
 form.onsubmit=e=>{e.preventDefault();let a=new FormData(form).getAll('service').map(Number);if(a.length)setScenario(-1,a)}
}
function removeOutage(i){setScenario(-1,outages.filter(j=>j!==i))}
function guide(){modal('Simulator guide','<p>Nayapur is a fictional city. All locations, outage times, service rules and population estimates are synthetic. This is a planning exercise only.</p><h3>Trace a cascade</h3><p>Select a marker to see its dependencies. Each service needs all upstream suppliers. When one fails, the service runs on backup until its reserve expires.</p><h3>Replay events</h3><p>Drag the timeline or press play. At 1×, one second represents two simulated minutes. Change the scenario or edit its initial outages at any time.</p><h3>Compare recovery options</h3><p>Recovery shows the effect of completed repairs at the selected time. Repair durations are estimates and do not advance the clock. Each service represents a separate group of residents, counted once when offline.</p>')}
function report(){
 pause()
 const data=model(time),recovered=model(time,tab===2?plan:[]),s=summary(data)
 const rows=[['CascadeIQ','Nayapur City','SIMULATION ONLY'],['Scenario',title()],['Elapsed minutes',time],['Population affected',s.pop],['Initial outages',...outages.map(i=>nodes[i].name)],['Restored in preview',...(tab===2?plan.map(i=>nodes[i].name):[])],['Affected after plan',summary(recovered).pop],[],['Service','Depends on','Status','Minutes to failure from start','Population served','With plan','Repair minutes'],...data.map(n=>[n.name,n.parents.map(i=>nodes[i].name).join(' / '),states[n.state],isFinite(n.fail)?n.fail:'',n.pop,states[recovered[n.id].state],n.repair]),[],['Elapsed minutes','Service','Event'],...eventList(data).reverse().map(n=>[n.t,n.name,n.desc])]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='CascadeIQ-Nayapur-'+time+'min.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').open){$('layerMenu').hidden=true;closeDetail()}})
$('modal').onclick=e=>{if(e.target===$('modal')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}}
paintCity();transform();render()
new ResizeObserver(()=>{transform();drawMap()}).observe($('map'))
