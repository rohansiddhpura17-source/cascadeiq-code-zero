import {best,plan,optimize} from './analysis.js'
import {options} from './resilience.js'
import {uncertainty} from './uncertainty.js'
self.onmessage=({data:{kind,args}})=>{
 try{
 if(kind==='tour'){
 const [actions,cfg,budget,prices]=args
 const plans=[0,1,2,3,4].map(i=>plan(actions,15,cfg,i))
 const schedule=[...actions,...best(plans,0).tasks]
 const result=[0,1].map(i=>optimize(schedule,budget,prices,i))
 postMessage({schedule,result})
 return
 }
 postMessage({result:kind==='range'?uncertainty(...args,n=>postMessage({progress:n+' / '+args[1]})):kind==='options'?options(...args):kind==='forecast'?[0,1,2].map(i=>({tasks:plan(...args,4,i).tasks})):kind==='lab'?[0,1].map(i=>optimize(...args,i)):[0,1,2,3,4].map(i=>plan(...args,i))})}
 catch(e){postMessage({error:e.message})}
}
