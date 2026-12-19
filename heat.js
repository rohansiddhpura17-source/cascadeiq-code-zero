import * as T from 'three'
import {nodes,availability,essential} from './engine.js'
import {elevation} from './terrain.js'
export const layers=['Off','Infrastructure disruption','Population affected','Critical service availability','Cascading failure impact','Recovery progress','Backup reserve depletion','Power disruption','Water disruption','Communication disruption','Simulated flood depth','Investment benefit','Community resilience']
export const scale=k=>k===2?[Math.max(...nodes.map(n=>n.pop)),'residents']:k===10?[1.2,'m']:k===4?[73,'links']:k===11?[100,'points']:[100,'%']
export function values(s,u){
 let left=u.preview?.left
 return s.data.map(d=>{
 let v=availability[d.state],k=u.heatLayer
 return [0,100*(1-v),d.state>=2?d.pop:0,essential(d)?100*d.output:null,k===4?s.data.filter(n=>n.edges.some(e=>e.from===d.id&&n.id!==d.id&&e.available<1)).length:0,d.state===0?100:d.until>=s.history.length?100*d.progress:0,d.buffer?100*(1-d.charge/d.buffer):null,100*(1-d.services.power),100*(1-d.services.water),100*(1-d.services.radio),k===10?u.depth?.(d.x,d.z)??null:0,left?100*(v-availability[left.data[d.id].state]):null,100*v][k]
 })
}
export function overlay(scene,u){
 let mesh,weights=[],attr,last='',id=0
 const cache=new WeakMap()
 return (s,t)=>{
 if(!u.heatLayer){if(mesh)mesh.visible=false;return}
 if(!mesh){
 const geo=new T.PlaneGeometry(110,100,88,80).rotateX(-Math.PI/2),p=geo.attributes.position
 attr=new T.BufferAttribute(new Float32Array(p.count*3),3);geo.setAttribute('color',attr)
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),z=p.getZ(i);p.setY(i,elevation(x,z)+.1)
 weights.push(nodes.map(n=>[n.id,Math.exp(-((x-n.x)**2+(z-n.z)**2)/98)]).filter(a=>a[1]>.0001))
 }
 mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide}));mesh.renderOrder=101;scene.add(mesh)
 }
 let k=u.heatLayer;mesh.visible=!!(k!==11||u.preview?.left)
 if(!mesh.visible)return
 mesh.material.opacity=u.opacity10/100
 let key=[k,u.intensity10,u.palette,s.history.length,u.preview?.left===s,k===10?Math.floor(t*5):0].join()
 if(key===last&&s===id)return
 last=key;id=s
 const previous=cache.get(s)
 if(previous?.key===key&&previous.left===u.preview?.left){attr.array.set(previous.colors);attr.needsUpdate=true;return}
 let v=values(s,u),max=scale(k)[0],a=new T.Color(u.palette?'#1955cd':'#04a0c8'),b=new T.Color(u.palette?'#ffdb36':'#ff4126'),c=new T.Color()
 weights.forEach((w,i)=>{
 let sum=0,total=0
 for(let [j,r] of w)if(Number.isFinite(v[j])){sum+=v[j]*r;total+=r}
 let h=total?sum/total/max:0
 c.lerpColors(a,b,Math.min(1,Math.max(0,(k===11?.5+.5*h:h)*u.intensity10/100)))
 attr.setXYZ(i,c.r,c.g,c.b)
 })
 attr.needsUpdate=true
 if(u.preview?.left&&k!==10)cache.set(s,{key,colors:attr.array.slice(),left:u.preview.left})
 }
}
