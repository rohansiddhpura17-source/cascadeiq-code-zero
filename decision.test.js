import assert from 'node:assert/strict'
import {simulate,nodes,disaster} from './engine.js'
import {projection,defaults,metrics,plan,names,valid,invested,evaluate,optimize,catalogue,feasible,reach} from './analysis.js'
import {answer,prompts} from './copilot.js'
const cfg={cap:[1,1,1,1,1],funds:40,weights:defaults}
for(const n of nodes)for(const i of n.parents){
 assert(nodes[i].children.includes(n.id));assert(reach(i).includes(n.id));assert(!reach(n.id).includes(i))
}
for(let k=0;k<9;k++){
 const actions=[disaster(k,null,0,2,120)],t=15,s=simulate(actions,t),copy=structuredClone(s)
 for(const h of [5,15,30,60,120,180,47])assert.deepEqual(projection(actions,t,h,1,s).m,simulate(actions,t+h))
 for(let v of [0,2])projection(actions,t,180,v,s)
 assert.deepEqual(s,copy)
 assert.deepEqual(evaluate(actions,[]),simulate(actions,180))
 for(let lang of [0,1,2]){
 let a=answer(prompts[lang][0],{actions,t,s,sel:2,lang,cfg,portfolio:[],weather:'Clear'})
 const predicted=answer(prompts[lang][1],{actions,t,s,sel:2,lang,cfg,portfolio:[],weather:'Clear'})
 assert(predicted.includes(simulate(actions,t+30).pop.toLocaleString('en-IN')))
 assert(a.includes(s.pop.toLocaleString('en-IN')));assert(a.includes(s.up+'/73'))
 }
 for(let i=0;i<names.length;i++){
 const p=plan(actions,t,cfg,i),all=actions.slice()
 for(let a of p.tasks){
 assert(feasible(all,a,cfg.cap,cfg.funds));all.push(a)
 if(i===4)assert(Math.abs(a.score-a.values.reduce((sum,v,j)=>sum+defaults[j]*v,0)/100)<1e-10)
 }
 const m=metrics(simulate(all,t+300),t)
 assert.equal(m.hours,p.stats.hours);assert.equal(m.score,p.stats.score);assert(p.stats.expense<=cfg.funds)
 }
}
const outage=[disaster(0,null,0,2,120)],prices=catalogue.map(a=>a[1])
for(let [j,id] of [2,2,1,4,12,15,0,15].entries()){
 const item={id,j,price:prices[j]}
 assert(!valid([item],item.price-.01));assert(!valid([item,item],100));assert(valid([item],item.price))
 assert.notDeepEqual(invested([item])[id],nodes[id])
 const event=[disaster(j===4?1:0,j===1?0:null,0,2,120)]
 assert.notDeepEqual(evaluate(event,[item]).history,evaluate(event,[]).history)
}
for(let style of [0,1]){
 let r=optimize(outage,5,prices,style)
 assert(valid(r.list,5));assert(r.stats.hours<r.base.hours)
}
assert(!feasible([{kind:'crew',ids:[1],t:20}],{kind:'crew',ids:[0],t:1},cfg.cap,40))
console.log('PASS • nine scenarios, three languages, forecast isolation, graph, 45 plans, weights, constraints, eight investments, both optimizers')
