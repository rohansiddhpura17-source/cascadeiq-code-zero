import {nodes,simulate,scenarios,statuses,essential} from './engine.js'
import {projection,reach,metrics,best,names,spent,busy} from './analysis.js'
export const prompts=[
 ['Explain current incident','Predict next 30 minutes','Analyze hospital status','Compare recovery strategies','Recommend preventive investments','Generate incident summary','Essential services at risk','Complete cascade'],
 ['वर्तमान घटना समझाएँ','अगले 30 मिनट','अस्पताल की स्थिति','बहाली की तुलना','निवेश सुझाव','घटना सारांश','जोखिम में सेवाएँ','पूरी शृंखला'],
 ['હાલની ઘટના સમજાવો','આગામી 30 મિનિટ','હોસ્પિટલની સ્થિતિ','પુનઃસ્થાપન સરખાવો','રોકાણ સૂચવો','ઘટનાનો સારાંશ','જોખમમાં સેવાઓ','સંપૂર્ણ સાંકળ']]
export const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const ref=i=>'<button class="ref" data-act="focus:'+i+'">'+nodes[i].name+'</button>'
export function intent(question){
 let q=question.toLowerCase(),exact=prompts.map(p=>p.indexOf(question)).find(i=>i>=0)
 if(exact!=null)return exact
 return /budget|invest|crore|₹|बजट|निवेश|करोड़|કરોડ|રોકાણ|બજેટ/.test(q)?4:/strateg|best|रणनीति|વ્યૂહ|સરખાવ/.test(q)?3:/next|future|predict|forecast|अगले|भविष्य|આગામી|ભવિષ્ય/.test(q)?1:/hospital|अस्पताल|હોસ્પિટલ/.test(q)?2:/risk|essential|जोखिम|જોખમ/.test(q)?6:/chain|cascade|dependency|शृंखला|સાંકળ/.test(q)?7:/summary|before|after|compare|सारांश|સારાંશ/.test(q)?5:/why|what|affected|residents|incident|impact|power|water|status|explain|weather|resources|कितने|क्यों|समझ|प्रभाव|કેટલા|શા માટે|અસર|ઘટના/.test(q)?0:-1
}
export function answerTarget(question,{actions,t,sel}){
 const root=actions.filter(a=>a.kind==='fail'&&a.t<=t).at(-1)
 return nodes.find(n=>question.toLowerCase().includes(n.name.toLowerCase()))?.id??(intent(question)===2?(nodes[sel]?.type==='hospital'?sel:2):sel??root?.ids[0])
}
export function answer(question,c){
 let {lang,actions,t,s,sel,plans,objective,portfolio,cfg,weather,invest}=c,k=intent(question)
 let say=(en,hi,gu)=>[en,hi,gu][lang],fmt=n=>Math.round(n).toLocaleString('en-IN')
 let namesLocal=[statuses,['चालू','जोखिम में','बंद','बहाली जारी'],['કાર્યરત','જોખમમાં','બંધ','પુનઃસ્થાપન ચાલુ']][lang]
 let root=actions.filter(a=>a.kind==='fail'&&a.t<=t).at(-1),target=answerTarget(question,c)
 let status=i=>ref(i)+' · '+namesLocal[s.data[i].state]
 let summary=say(`${fmt(s.pop)} residents affected. ${s.up}/73 services available, ${s.count[2]} failed and ${s.count[1]} at risk.`,`${fmt(s.pop)} निवासी प्रभावित। ${s.up}/73 सेवाएँ उपलब्ध, ${s.count[2]} बंद और ${s.count[1]} जोखिम में।`,`${fmt(s.pop)} રહેવાસીઓ અસરગ્રસ્ત. ${s.up}/73 સેવાઓ ઉપલબ્ધ, ${s.count[2]} બંધ અને ${s.count[1]} જોખમમાં.`)
 let evidence=want=>want.map(status).join(' › ')
 let text=summary
 if(k===-1)text=say('I can check the questions below against this simulation.','नीचे दिए गए सवाल चुनें।','નીચે આપેલા પ્રશ્નો પસંદ કરો.')
 else if(k===1){
 let h=Math.min(180,Math.max(1,Number(question.match(/\d+/)?.[0]||30))),{m,upcoming}=projection(actions,t,h,1,s)
 text=say(`In ${h} minutes, ${fmt(m.pop)} residents may be affected and ${m.up}/73 services available.`,`${h} मिनट बाद ${fmt(m.pop)} निवासी प्रभावित और ${m.up}/73 सेवाएँ उपलब्ध हो सकती हैं।`,`${h} મિનિટ પછી ${fmt(m.pop)} રહેવાસીઓ અસરગ્રસ્ત અને ${m.up}/73 સેવાઓ ઉપલબ્ધ હોઈ શકે.`)+upcoming.slice(0,5).map(e=>'<br>+'+(e.t-t)+' min · '+ref(e.id)+' '+namesLocal[e.state]).join('')
 }else if(k===6){
 let ids=s.data.filter(n=>essential(n)&&n.state===1).map(n=>n.id)
 text=ids.length?evidence(ids):say('No essential services currently at risk.','अभी कोई आवश्यक सेवा जोखिम में नहीं है।','હાલ કોઈ આવશ્યક સેવા જોખમમાં નથી.')
 }else if(k===7){
 let chain=s.log.filter(e=>!e.action&&e.state>0).reverse()
 text=summary+'<details open><summary>'+prompts[lang][7]+'</summary>'+chain.map(e=>'T+'+e.t+' '+(e.upstream||s.data[e.id].parents).filter(i=>!root?.ids.includes(e.id)).map(ref).join(' + ')+' › '+ref(e.id)+' · '+namesLocal[e.state]).join('<br>')+'</details>'
 }else if(k===3&&plans){
 let winner=best(plans,objective)
 text=say('Best of five for the selected objective','चुने हुए लक्ष्य के लिए पाँच में सबसे अच्छा','પસંદ કરેલા હેતુ માટે પાંચમાંથી શ્રેષ્ઠ')+' · '+names[winner.strategy]+'<br>'+plans.map(p=>names[p.strategy]+' · '+fmt(p.stats.hours)+' '+say('resident-hours lost','निवासी-घंटे बाधित','રહેવાસી-કલાક અવરોધિત')).join('<br>')+'<br>'+winner.tasks.slice(0,3).map(a=>ref(a.ids[0])+' · '+a.kind+' T+'+a.t).join('<br>')
 }else if(k===4&&invest){
 text=say('Greedy estimate','अनुमानित निवेश','અંદાજિત રોકાણ')+' · ₹'+spent(invest.list)+' Cr · '+fmt(invest.base.hours-invest.stats.hours)+' '+say('resident-hours avoided','निवासी-घंटे बचाए','રહેવાસી-કલાક બચાવ્યા')+'<br>'+invest.list.map(a=>ref(a.id)+' · '+c.catalogue[a.j][0]).join('<br>')
 }else if(k===5){
 let m=simulate(actions,t+300),stats=metrics(m)
 text=summary+'<br>'+say('Initial / peak / projected end affected','प्रारंभ / अधिकतम / अनुमानित अंत','પ્રારંભ / મહત્તમ / અનુમાનિત અંત')+' · '+[m.history[0].pop,stats.peak,m.pop].map(fmt).join(' / ')+'<br>'+say('Resilience','लचीलापन','સ્થિતિસ્થાપકતા')+' · '+s.score+' → '+m.score
 }else if(target!=null){
 let d=s.data[target]
 text=summary+'<br>'+evidence(reach(target,'parents').reverse())+'<br>'+(d.until>t?say('Direct outage.','सीधी खराबी।','સીધી ખામી.'):d.state===3?say('Restart in progress.','बहाली जारी।','પુનઃસ્થાપન ચાલુ.'):d.state?say('Upstream supply interrupted.','आपूर्ति बाधित।','પુરવઠો અવરોધિત.'):say('Service available.','सेवा उपलब्ध।','સેવા ઉપલબ્ધ.'))+' '+say('Reserve','रिज़र्व','અનામત')+' · '+d.left+' min'
 if(lang===0){
 const why=s.log.find(e=>e.id===target&&!e.action)
 text+='<br>'+[why?.cause,d.generator?'Generator active':'Grid '+Math.round(d.grid*100)+'%', 'Water pressure '+Math.round(d.pressure*100)+'%',Math.round(d.storage)+' L in storage','Coverage '+Math.round(d.coverage*100)+'%',d.delay+' min delay'].filter(Boolean).join(' · ')
 }
 if(d.type==='hospital'&&!d.grid)text+='<br>'+say('Test a 90-minute generator extension in Resilience Lab. It covers upstream outages only.','लैब में 90 मिनट का अतिरिक्त जनरेटर जाँचें। यह केवल आपूर्ति रुकने पर काम करता है।','લેબમાં 90 મિનિટનો વધારાનો જનરેટર ચકાસો. તે ફક્ત પુરવઠો અટકે ત્યારે કામ કરે છે.')
 }
 let crew=cfg.cap[0]-busy(actions,t,0)
 return '<small>T+'+t+' min · '+(root?scenarios[root.k]||'Custom outage':'Baseline')+' · '+escape(weather)+'</small><p>'+text+'</p><small>'+say('Free crews','उपलब्ध दल','ઉપલબ્ધ ટુકડીઓ')+' '+crew+' · '+say('Portfolio','निवेश','રોકાણ')+' ₹'+spent(portfolio)+' Cr</small>'
}
