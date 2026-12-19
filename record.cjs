const fs=require('fs')
module.exports=async p=>{
 const file='../QA/inventory.ndjson'
 p.on('requestfailed',r=>fs.appendFileSync('../QA/requests.txt',r.url()+' '+r.failure()?.errorText+'\n'))
 await p.exposeFunction('reportControls',a=>fs.appendFileSync(file,JSON.stringify([process.argv[2],...a])+'\n'))
 await p.addInitScript(()=>{
 const seen=new Set(),selector='button,select,input,textarea,summary,[role=button],[data-log]'
 function control(el,op){
 let v=el.dataset
 const key=el.tagName+' '+(v.cmd||v.act||v.fx||v.field||el.id||(v.tune!=null?'adjust '+v.tune:v.id!=null?'facility '+v.id:v.log!=null?'event log':v.minute!=null?'moment':v.event!=null?'replay event':v.node!=null?'path node':el.classList[0]||el.title||el.textContent.slice(0,32)))
 const code=key+' '+op
 if(seen.has(code))return
 seen.add(code);reportControls([key,op])
 }
 for(const e of ['change','click','input'])document.addEventListener(e,a=>{
 const el=a.target.closest?.(selector)
 if(el&&(e!=='click'||el.matches('button,summary,[role=button],[data-log]')))control(el,a.isTrusted?'operated':'scripted')
 },true)
 document.addEventListener('keydown',e=>reportControls(['Key '+e.key,'operated']),true)
 addEventListener('load',()=>setInterval(()=>{for(let el of document.querySelectorAll(selector))if(el.getClientRects().length)control(el,'shown')},450))
 })
}
