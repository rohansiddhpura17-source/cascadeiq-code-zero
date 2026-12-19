import {simulate} from './engine.js'
export function uncertainty(actions,n,seed,progress=()=>{}){
 let rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rows=[],series=Array.from({length:181},()=>[])
 for(let j=0;j<n;j++){
 const pace=(actions[0]?.pace||1)*(.8+.4*rand()),burn=(actions[0]?.burn||1)*(.8+.4*rand())
 const {history}=simulate(actions,180,false,{pace,burn})
 history.forEach((v,i)=>series[i].push(v.pop))
 rows.push({pace,burn,peak:Math.max(...history.map(v=>v.pop))})
 if(j%5===0)progress(j+1)
 }
 const sort=a=>a.sort((x,y)=>x-y),q=(a,p)=>a[Math.round((n-1)*p)],x=sort(rows.map(a=>a.peak)),mean=x.reduce((a,b)=>a+b)/n,sd=Math.sqrt(x.reduce((a,b)=>a+(b-mean)**2,0)/n)
 const corr=k=>{let m=rows.reduce((s,v)=>s+v[k],0)/n;return rows.reduce((s,v)=>s+(v[k]-m)*(v.peak-mean),0)/(sd*Math.sqrt(n*rows.reduce((s,v)=>s+(v[k]-m)**2,0)))||null}
 series.forEach(sort)
 return {n,median:q(x,.5),mean,sd,p05:q(x,.05),p95:q(x,.95),min:x[0],max:x.at(-1),paceR:corr('pace'),burnR:corr('burn'),band:[.05,.95].map(p=>series.map(a=>q(a,p)))}
}
