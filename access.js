import {storage as localStorage} from './stability.js'
import {B,esc,select} from './ten.js'
const colors=[null,['#56b4e9','#f0e442','#e69f00','#cc79a7'],['#4ac6ff','#ffde55','#ff9911','#ded3ff'],['#54baff','#ffd735','#ff8f30','#c9a8ff'],['#4deac8','#ffbded','#ff5065','#fafafa'],['#00ffff','#ffff00','#ff8099','#ffffff']]
const fields=['Team name','Institution','Personal motivation','Project inspiration','Local relevance','Supporting references']
const why='We built CascadeIQ to understand how disruptions in one essential service can affect an entire community, and how preventive investments can improve simulated recovery.'
export function access({u,changes,commands,tabs,draw,message,$}){
 const get=k=>localStorage.getItem('iq.'+k)
 let about={}
 try{let data=JSON.parse(get('about')||'{}');for(const k of ['purpose',...fields])if(typeof data?.[k]==='string')about[k]=data[k].slice(0,k==='purpose'?380:160)}catch{}
 u.community=get('story')==='1'
 const apply=()=>{
 u.about10=[about.purpose||why,...fields.map(k=>about[k]).filter(Boolean)].join(' · ')
 let p=+get('vision')||0
 u.palette=colors[p];u.reduced=get('motion')==null?matchMedia('(prefers-reduced-motion: reduce)').matches:get('motion')==='1'
 let d=document.documentElement;d.classList.toggle('reduced',u.reduced);d.classList.toggle('accessible',!!p);d.classList.toggle('contrast',p===5)
 u.palette?.forEach((c,i)=>d.style.setProperty('--status'+i,c))
 }
 apply()
 tabs.Preferences=()=>'<h2>Accessibility</h2><div class="form10"><label>Language'+select('language',['English','हिन्दी','ગુજરાતી'],u.lang10||0)+'</label><label>Palette'+select('vision',['Default','Colorblind-safe','Protanopia-friendly','Deuteranopia-friendly','Tritanopia-friendly','High contrast'],+get('vision'))+'</label><label>Reduced motion'+select('motion',['Off','On'],+u.reduced)+'</label><label>Presentation'+select('story',['Technical','Community impact'],+u.community)+'</label></div><p>● Operational　▲ At risk　■ Failed　◆ Recovering</p><h2>Why CascadeIQ?</h2><label>Purpose<textarea id="purpose10" rows="3" maxlength="380">'+esc(about.purpose||why)+'</textarea></label><div class="form10">'+fields.map((k,i)=>'<label>'+k+'<input maxlength="160" id="about'+i+'" value="'+esc(about[k]||'')+'"></label>').join('')+'</div><p>Included in reports and the Intelligence Demo. Saved locally.</p>'+B('purpose','Save')
 changes.vision=v=>{localStorage.setItem('iq.vision',v);apply();draw()}
 changes.motion=v=>{localStorage.setItem('iq.motion',v);apply();draw()}
 commands.purpose=()=>{about.purpose=$('#purpose10').value.trim();fields.forEach((k,i)=>about[k]=$('#about'+i).value.trim());let saved=localStorage.setItem('iq.about',JSON.stringify(about));apply();message(saved?'Saved':'Session only · storage unavailable')}
}
