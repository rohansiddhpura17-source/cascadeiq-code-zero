import {Vector3,Ray,Box3,MathUtils} from 'three'
const V=Vector3,limit=MathUtils.clamp
export const eye=.17,bridges=[-35,-15,10,35]
export function elevation(x,z){
 const bank=Math.abs(x)
 if(bank<6.6&&bridges.some(b=>Math.abs(z-b)<1.22))return .75*limit((6.6-bank)/1.1,0,1)
 return bank>5&&Math.abs(x-Math.round(x/10)*10)<4.26&&Math.abs(z-Math.round(z/10)*10)<4.26?.084:.025
}
export function terrain(){
 const cells=new Map(),idx=(x,z)=>Math.floor(x/5)*100+Math.floor(z/5)
 const ray=new Ray(),p=new V(),q=new V(),delta=new V()
 function add(x,y,z,w,h,d){
 if(Math.abs(x)>65||Math.abs(z)>65||y+h/2<.16)return
 const box=new Box3(new V(x-w/2-.13,Math.max(0,y-h/2-.1),z-d/2-.13),new V(x+w/2+.13,y+h/2+.15,z+d/2+.13))
 for(let i=Math.floor(box.min.x/5);i<=Math.floor(box.max.x/5);i++)for(let j=Math.floor(box.min.z/5);j<=Math.floor(box.max.z/5);j++){
 const key=i*100+j;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(box)
 }
 }
 function top(x,z){
 let h=elevation(x,z)+eye
 for(let b of cells.get(idx(x,z))||[])if(x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z)h=Math.max(h,b.max.y+.05)
 return h
 }
 function bound(v){v.x=limit(v.x,-60,60);v.z=limit(v.z,-60,60);v.y=limit(v.y,elevation(v.x,v.z)+eye,132);return v}
 function move(prev,next,walking=false){
 bound(next)
 let steps=Math.max(1,Math.ceil(prev.distanceTo(next)/.09))
 q.copy(prev)
 for(let i=1;i<=steps;i++){
 p.lerpVectors(prev,next,i/steps)
 if(walking&&Math.abs(p.x)<5.15&&!bridges.some(z=>Math.abs(p.z-z)<.84))break
 let floor=elevation(p.x,p.z)+eye
 p.y=walking?floor:Math.max(floor,p.y)
 delta.subVectors(p,q);let len=delta.length()
 if(len<1e-7)continue
 ray.set(q,delta.normalize())
 let hit=false
 for(let b of cells.get(idx(p.x,p.z))||[]){
 const point=ray.intersectBox(b,new V())
 if(b.containsPoint(p)||point&&point.distanceTo(q)<=len+.00001){hit=true;break}
 }
 if(hit)break
 q.copy(p)
 }
 return next.copy(q)
 }
 return {add,top,move,bound}
}
