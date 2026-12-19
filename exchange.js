import {nodes,simulate} from './engine.js'
import {faults} from './services.js'
import {resources,valid,feasible,metrics} from './analysis.js'
const check=x=>{if(!x)throw Error('Invalid or incompatible scenario')},num=(x,a,b)=>check(Number.isFinite(x)&&x>=a&&x<=b),int=(x,a,b)=>{check(Number.isInteger(x));num(x,a,b)},keys=(x,k)=>{check(x&&typeof x==='object'&&!Array.isArray(x));for(let a of Object.keys(x))check(k.split(' ').includes(a))},id=i=>int(i,0,72)
export const fields='kind t ids duration k center radius service length iid severity factor weather pace burn'
export function validate(text){
 check(typeof text==='string'&&text.length<=500000)
 let s=JSON.parse(text,(k,v)=>{check(!['__proto__','prototype','constructor'].includes(k));if(typeof v==='string')check(v.length<=140&&!/[<>\x00-\x1F]|javascript:|data:|vbscript:/i.test(v));return v})
 if(s.schemaVersion===1&&s.applicationVersion==='10'){s.schemaVersion=2;s.randomSeed??=42;s.modifiedAt??=s.createdAt}
 keys(s,'schemaVersion applicationVersion cityModelId scenarioName scenarioId createdAt modifiedAt environment incidents simulationParameters investmentPortfolio resourceAllocation recoveryStrategy assumptions randomSeed timelineConfiguration favorite optionalResults infrastructureSnapshot')
 check(s.schemaVersion===2&&s.applicationVersion==='10'&&s.cityModelId==='nayapur73'&&typeof s.scenarioName==='string'&&s.scenarioName.trim()&&typeof s.scenarioId==='string'&&/^[a-z0-9-]{1,64}$/i.test(s.scenarioId))
 for(let d of [s.createdAt,s.modifiedAt])check(typeof d==='string'&&Number.isFinite(Date.parse(d)))
 let e=s.environment,c=s.resourceAllocation
 keys(e,'hour date weather season region tuning');num(e.hour,0,24);int(e.date,-100000,100000);int(e.weather,0,18);int(e.season,0,6);int(e.region,0,2)
 keys(e.tuning,'0 1 2 3 4 5 6 7 8');for(let [j,v] of Object.entries(e.tuning))num(v,[-18,0,0,0,0,0,1,0,0][j],[50,150,360,100,100,100,35,100,120][j])
 keys(c,'cap funds weights');num(c.funds,0,1000000)
 for(let [a,n,max] of [[c.cap,5,30],[c.weights,8,100]]){check(Array.isArray(a)&&a.length===n);a.forEach(v=>int(v,0,max))}
 keys(s.timelineConfiguration,'minute');int(s.timelineConfiguration.minute,0,180);int(s.randomSeed,0,4294967295)
 keys(s.simulationParameters,'end');check(s.simulationParameters.end===180&&s.recoveryStrategy==='scheduled')
 check(Array.isArray(s.incidents)&&s.incidents.length<=256)
 const seen=new Set(),done=[]
 for(let a of s.incidents){
 keys(a,fields);int(a.t,0,180);check(['fail','restore',...resources].includes(a.kind));check(Array.isArray(a.ids)&&a.ids.length>0&&a.ids.length<=73&&new Set(a.ids).size===a.ids.length);a.ids.forEach(id)
 if(a.kind==='fail'||'duration'in a)int(a.duration,1,360)
 if('center'in a)id(a.center)
 if('service'in a)check(typeof a.service==='string'&&Object.hasOwn(faults,a.service))
 if('iid'in a){check(typeof a.iid==="string"&&/^I\d{1,3}$/.test(a.iid)&&!seen.has(a.iid)&&a.kind==='fail');seen.add(a.iid)}
 for(let [k,l,h] of [['k',0,8],['length',1,360],['radius',0,80],['severity',1,3],['weather',-1,18]])if(k in a)int(a[k],l,h)
 for(let k of ['pace','burn','factor'])if(k in a)num(a[k],.5,2)
 if(resources.includes(a.kind))check(a.ids.length===1&&feasible(done,a,c.cap,c.funds))
 done.push(a)
 }
 let p=s.investmentPortfolio;check(Array.isArray(p)&&p.length<=584)
 for(let x of p){keys(x,'id j price');id(x.id);int(x.j,0,7);num(x.price,.01,10000)}
 check(valid(p,10000))
 s.assumptions={pace:s.incidents[0]?.pace||1,burn:s.incidents[0]?.burn||1}
 s.favorite=s.favorite===true
 const m=simulate(s.incidents,s.timelineConfiguration.minute)
 s.infrastructureSnapshot=m.data.map(d=>[d.state,d.charge,d.until])
 s.optionalResults={score:m.score,pop:m.pop,peak:metrics(m).peak}
 return s
}
export function snapshot(u,meta){
 let {season,region,tuning,weather}=u
 return validate(JSON.stringify({...meta,schemaVersion:2,applicationVersion:'10',cityModelId:'nayapur73',modifiedAt:new Date().toISOString(),environment:{...u.clockOrigin(),season,region,tuning,weather},incidents:u.actions.map(a=>Object.fromEntries(fields.split(' ').map(k=>[k,a[k]]))),investmentPortfolio:u.portfolio.map(({id,j,price})=>({id,j,price})),recoveryStrategy:'scheduled',resourceAllocation:u.config,simulationParameters:{end:180},timelineConfiguration:{minute:u.time},randomSeed:u.seed10}))
}
