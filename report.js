import {B,select,fmt} from './ten.js'
import {download} from './science.js'
import {simulate,nodes,scenarios,statuses} from './engine.js'
import {invested,spent,metrics,catalogue,price,names} from './analysis.js'
import {categories,investigate} from './resilience.js'
const kinds=['Executive Summary','Detailed Technical Report','Before-and-After Investment Comparison']
function pdf(images){
 let chunks=[],size=0,offset=[0]
 const put=x=>{if(typeof x==='string')x=new TextEncoder().encode(x);chunks.push(x);size+=x.length}
 const obj=(id,x)=>{offset[id]=size;put(id+' 0 obj\n'+x+'\nendobj\n')}
 put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
 images.forEach((image,i)=>{
 let id=3+3*i,code='q 595 0 0 842 0 0 cm /City Do Q\n'
 obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /City '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>')
 obj(id+1,'<< /Length '+code.length+' >>\nstream\n'+code+'endstream')
 offset[id+2]=size;put((id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream\n');put(image);put('\nendstream\nendobj\n')
 })
 let start=size;put('xref\n0 '+offset.length+'\n0000000000 65535 f \n'+offset.slice(1).map(n=>('0000000000'+n).slice(-10)+' 00000 n \n').join('')+'trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 return new Blob(chunks,{type:'application/pdf'})
}
export function reports({tabs,commands,changes,u,message,run,$,box}){
 let type=0
 tabs.Reports=()=>'<h2>CascadeIQ Intelligence Report</h2><p>A4 · Local export · Active simulation at T+'+u.time+' with scheduled outcomes through minute 180. Includes a synchronized city view. Use Model Transparency first for sensitivity results.</p>'+select('report',kinds,type)+B('pdf','Download PDF')
 changes.report=v=>type=v
 let busy=false
 commands.pdf=async()=>{
 if(busy)return
 if(!document.querySelector('#map canvas'))return message('Report capture requires a WebGL city.')
 busy=true
 const prev={preview:u.preview,layout:u.layout,compare:u.compare}
 let s=u.sim,a=u.actions,b=simulate(a,u.time,false,{graph:invested(u.portfolio)}),shots=[]
 try{
 const active=$('[data-ten=pdf]')
 active.disabled=true
 message('Capturing city…')
 for(let m of [s,b]){
 Object.assign(u,{preview:{left:m,right:m},layout:3,compare:false})
 shots.push(await new Promise((resolve,reject)=>{
 let timer=setTimeout(()=>reject(Error('Keep the simulator visible for capture')),8000)
 u.frameReady=c=>{clearTimeout(timer);u.frameReady=null;let copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height;copy.getContext('2d').drawImage(c,0,0);resolve(copy)}
 }))
 }
 }finally{Object.assign(u,prev,{frameReady:null});busy=false;const button=$('[data-ten=pdf]');if(button)button.disabled=false}
 if(!box.open||!$('[data-ten=pdf]'))return
 $('[data-ten=pdf]').disabled=true
 run('options',[a,u.time,u.config,4],r=>{
 const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684
 const g=canvas.getContext('2d'),images=[]
 let y=0
 function text(str,x,y,size=23,color='#213550',bold=false){g.fillStyle=color;g.font=(bold?'bold ':'')+size+'px Arial, sans-serif';g.fillText(u.tr(str),x,y,1110-x)}
 function page(){
 if(y){text('NAYAPUR    /    FICTIONAL SIMULATION     •     CascadeIQ V10.1',76,1610,18);text('0'+(images.length+1),1040,1610,19);images.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),c=>c.charCodeAt(0)))}
 g.fillStyle='white';g.fillRect(0,0,1190,1684);g.fillStyle='#10263d';g.fillRect(0,0,1190,115);text('CascadeIQ    /    INTELLIGENCE REPORT',76,73,31,'#6ce9d6',true);y=160
 }
 const space=n=>{if(y+n>1540)page()}
 function line(s){s=u.tr(s);let a='';g.font='23px Arial,sans-serif';for(let w of String(s).split(' ')){if(g.measureText(a+w).width>1010){space(34);text(a,76,y);y+=34;a=''}a+=w+' '}space(34);text(a,76,y);y+=34}
 const title=t=>{space(110);y+=28;text(u.tr?.(t)||t,76,y,32,'#096882',true);y+=48}
 const row=arr=>{space(42);let x=76;arr.forEach((v,j)=>{const w=j===0?395:210;g.font='22px Arial,sans-serif';g.fillStyle='#213550';g.fillText(u.tr(String(v)),x,y,w-10);x+=w});y+=39}
 const x=metrics(simulate(a,180)),z=metrics(simulate(a,180,false,{graph:invested(u.portfolio)})),cost=spent(u.portfolio),gain=x.hours-z.hours
 const info=u.snapshot?.()||{},desc=a.filter(v=>v.kind==='fail').map(v=>scenarios[v.k]||v.service||'Local outage').join(' + ')||'Operational city'
 page();title(kinds[type]);line((info.scenarioName||desc)+'  /  '+(info.scenarioId||'Local V10'));line(new Date().toISOString()+'   •   T+'+u.time+' minutes   •   Simulation only')
 const h=Math.min(580,1038*shots[0].height/shots[0].width),w=h*shots[0].width/shots[0].height
 g.drawImage(shots[0],76,y,Math.min(1038,w),h);y+=h+28
 title(type===0?'Key findings':'Executive Summary');line(desc);line('Current score '+s.score+'/100   •   '+fmt(s.pop)+' residents affected   •   '+s.up+'/73 online');line('Peak '+fmt(x.peak)+' residents   •   essential uptime '+fmt(x.critical)+'%   •   '+(x.unresolved?'Recovery exceeds window':'Last disruption cleared by T+'+x.eta))
 line(r[0]?.rank>0?'Test a repair crew at '+nodes[r[0].id].name+' to save '+fmt(r[0].gain)+' resident-hours.':'No beneficial feasible crew intervention identified at this minute.')
 if(u.about10)line(u.about10)
 page();title('Scenario configuration');line(u.localTime()+' · Initially all services operational. One-minute dependency lag.')
 a.forEach((v,i)=>line((v.iid||(v.kind==='fail'?'I':'A')+i)+'   T+'+v.t+'   '+(scenarios[v.k]||v.kind)+' · '+v.ids.map(i=>nodes[i].name).join(', ')+' · '+(v.duration||v.length||'default')+' min · radius '+(v.radius??'—')+' × '+(v.factor||1)))
 title('Infrastructure impact')
 let obs=investigate(s);line(obs.direct.length+' directly changed · '+obs.indirect.length+' indirectly changed. Observed supplier paths')
 for(let e of obs.events.slice(0,type===1?Infinity:2))line(e.eventId+'   '+(e.triggeringEventIds.join(' + ')||'Input change')+' → '+nodes[e.id].name+' → '+statuses[e.state]+' · '+e.cause)
 title('Resilience assessment');line('Criticality-weighted state factors 1 / 0.6 / 0 / 0.25 × 100. History from 0 to '+u.time+' min.')
 space(184);g.strokeStyle='#09718c';g.lineWidth=5;g.beginPath();s.history.forEach((v,i)=>g.lineTo(76+i*1038/Math.max(1,u.time),y+140-v.score*1.4));g.stroke();y+=181
 space(360);row(['Sector','Score','At risk','Failed']);categories(s).forEach(v=>row([v.name,v.score,v.n[1],v.n[2]]))
 space(550);title('Investment comparison')
 for(let i=0;i<2;i++){text(i?'After':'Before',76+i*525,y);g.drawImage(shots[i],76+i*525,y+18,510,Math.min(360,510*h/w))}
 y+=Math.min(360,510*h/w)+60;line('₹'+fmt(cost)+' Cr · '+(u.portfolio.map(v=>nodes[v.id].name+' / '+catalogue[v.j][0]).join(', ')||'No investments'))
 row(['Metric','Before','After','Change %'])
 for(let [label,l,h] of [['Score',s.score,b.score],['Peak residents',x.peak,z.peak],['Resident-hours',x.hours,z.hours],['Hospital uptime %',x.hospital,z.hospital]])row([label,fmt(l),fmt(h),l?fmt(100*(h-l)/l):'—'])
 line(fmt(gain)+' resident-hours avoided · '+(cost?fmt(gain/cost):'—')+' per crore')
 title('Recovery analysis');line('Scheduled actions · '+a.reduce((v,i)=>v+price(i),0)+' of '+u.config.funds+' funding committed. Alternative crew tests at maximum net reconnection')
 r.slice(0,type===1?Infinity:3).forEach(v=>line(nodes[v.id].name+'   '+v.length+' min   •   '+fmt(v.gain)+' hours saved   •   '+fmt(v.peak.pop)+' reconnected'))
 title('Assumptions and uncertainty');line('Outage time ×'+(a[0]?.pace||1)+' · reserve burn ×'+(a[0]?.burn||1)+' · synthetic inputs without real-world calibration.')
 let q=u.range10;line(q&&u.rangeKey===JSON.stringify(a)?q.n+' independent uniform ±20% runs · peak residents median '+fmt(q.median)+' • P05–P95 '+fmt(q.p05)+'–'+fmt(q.p95):'Uncertainty not evaluated.')
 title('Reproducibility');line('Nayapur 73 · V10.1 · sensitivity seed '+u.seed10+' · 180 min · deterministic baseline. Use the matching scenario JSON for full inputs. Educational model only.')
 page();download('CascadeIQ-'+['Executive','Technical','Investment'][type]+'-T'+u.time+'.pdf',pdf(images));message('PDF ready · '+images.length+' pages')
 })
 }
}
