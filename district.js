import {canopy,signage} from './signage'
import {routes} from './traffic'
import * as T from 'three'
export function district(scene,ui,nodes,glow,renderer){
 const box=new T.BoxGeometry(),wheel=new T.CylinderGeometry(.055,.055,.04,10),head=new T.SphereGeometry(.036,6,5)
 const common=new T.MeshStandardMaterial({roughness:.64}),light=new T.MeshBasicMaterial(),o=new T.Object3D()
 const move=routes()
 const paintwork=new T.MeshStandardMaterial({roughness:.26,metalness:.32})
 const glass=new T.MeshStandardMaterial({roughness:.09,metalness:.23,color:0x95c6eb})
 let pools=[box,box,wheel,head,new T.CylinderGeometry(1,1,1,32),box,box,new T.PlaneGeometry()].map((geo,i)=>{let m=new T.InstancedMesh(geo,i===1?light:i===5?paintwork:i===6?glass:i===7?glow:common,[5200,3600,3600,1200,100,1600,600,660][i]);m.castShadow=i===5||i===6;m.frustumCulled=false;scene.add(m);return m})
 function part(x,y,z,w,h,d,color,g=0,r=0,roll=0){
 let m=pools[g],j=m.count++
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(g===7?-Math.PI/2:0,r,g===2?Math.PI/2:0,"YXZ");if(g===2)o.rotateY(roll);o.updateMatrix()
 m.setMatrixAt(j,o.matrix);m.setColorAt(j,new T.Color(color))
 }
 const sign=signage(scene,renderer,ui)
 const front=canopy.center+canopy.depth/2
 let signs=[],facilities=nodes.filter(n=>n.type==='hospital')
 for(let {x,z,id,name} of facilities){
 signs.push([id,sign('+  '+name.toUpperCase(),x,2.82,z+2.068,3.8,.41,'#05435b','#edfffe')])
 signs.push([id,sign('EMERGENCY',x,canopy.top+.135,z+front+.068,1.46,.24,'#b80a24','#ffffff')])
 sign('OPD   •   IMAGING',x-1.24,1.76,z+2.065,1.46,.24,'#0a5466','#fff')
 sign('ICU   /   WARDS',x+1.24,1.76,z+2.065,1.46,.24,'#0a5466','#fff')
 sign('H',x,4.955,z-1,1.6,1.6,'#21604d','#fff')
 .rotation.x=-Math.PI/2
 sign('108',x-1.46,.52,z+3.28,.49,.14,'#ffffff','#c92424')
 }
 signs.push([15,sign('NAYAPUR   /   ENERGY',-10,1.65,-.98,3.2,.36,'#1b3a54','#ffffff')])
 signs.push([3,sign('METRO   •   WEST',-10,1.67,21.52,4,.44,'#12699b','#ffffff')])
 signs.push([11,sign('नयापुर    NAYAPUR',30,1.65,1.53,4,.5,'#ffce43','#151515')])
 signs.push([7,sign('नगरपालिका    CIVIC CENTRE',30,2.22,10.54,4.84,.37,'#263951','#ffde95')])
 signs.push([18,sign('NAYAPUR PUBLIC SCHOOL',-20,2.55,10.932,3.3,.27,'#883334','#ffffff')])
 signs.push([17,sign('FIRE   •   101',10,2.82,2.068,3.9,.4,'#b82018','#ffffff')])
 sign('बस   BUS STOP',-11.55,.94,4.105,1.71,.175,'#053b47','#ffffff')
 signs.push([7,sign('पुलिस    POLICE',32.19,1.52,12.67,1.78,.24,'#16376b','#ffffff')])
 signs.push([56,sign('RIVER WALK    ॰    MALL',20,2.38,-17.46,4.44,.55,'#653a36','#fff7e6')])
 signs.push([1,sign('NORTH WATERWORKS',-20,.92,-16.18,2.7,.28,'#0d4d6e','#eaffff')])
 signs.push([12,sign('SOUTH WATERWORKS',20,.92,13.82,2.7,.28,'#0d4d6e','#eaffff')])
 signs.push([4,sign('CENTRAL TELECOM',8,1.52,-10.98,2.5,.26,'#34245c','#f3ebff')])
 signs.push([0,sign('WEST SUBSTATION',-22,1.52,-0.98,2.5,.26,'#3f3518','#fff3c4')])
 signs.push([8,sign('EAST SUBSTATION',18,1.52,19.02,2.5,.26,'#3f3518','#fff3c4')])
 const rings=[]
 for(let n of nodes.filter(n=>n.type==='radio')){
 let a=new T.Mesh(new T.RingGeometry(.97,1,72),new T.MeshBasicMaterial({transparent:true,color:0xc191ff,side:T.DoubleSide,depthWrite:false}))
 a.rotation.x=-Math.PI/2;a.position.set(n.x,8.94,n.z);scene.add(a);rings.push([n.id,a])
 }
 let aid=sign('COMMUNITY AID',0,1,0,1.8,.28,'#036163','#ffffff')
 let traffic=0,prev=0
 return (sim,t,cam)=>{
 let quake=ui.incident?.k===2
 let blocked=sim.data.filter(n=>(['train','bus'].includes(n.type)&&!n.output)||n.construction||n.limits.road>ui.minute)
 let flood=ui.floodLevel||0,emergency=sim.data.find(n=>n.type==='water'&&n.extra>ui.minute)||sim.data.find(n=>n.state>=2&&n.type==='home')||sim.data.find(n=>n.state>=2&&n.pop>0)
 const dt=Math.min(.1,t-prev)*(quake?.05:flood>.4?.16:1);traffic+=dt;prev=t
 pools.forEach(m=>m.count=0)
 for(let [i,m] of signs){
 const state=sim.data[i].lit?(sim.data[i].generator?1:0):2
 m.material.color.setScalar(state>=2?.66-.54*ui.night:1+ui.night*(state===1?.14:.32))
 }
 for(let [i,m] of rings){let d=sim.data[i],f=traffic%3/3;m.scale.setScalar(.4+f*4);m.material.opacity=(1-f)*(d.coverage)*.66}
 function vehicle(x,z,bus,ambulance,angle=0,paint=0xb4c6da,kind=bus?5:ambulance?7:0,brake=false,indicator=false,travel=0,steer=0){
 const near=(cam.position.x-x)**2+cam.position.y**2+(cam.position.z-z)**2<360
 const size=[.5,.61,.63,.31,.42,1.28,1.01,.77,1.08,.64][kind],h=[.145,.14,.19,.13,.21,.34,.32,.25,.31,.17][kind],w=kind===3?.071:kind===4?.205:kind>=5?.291:.25
 const cs=Math.cos(angle),sn=Math.sin(angle)
 function item(dx,y,dz,width,b,l,col,g=0,spin=0){part(x+dx*cs+dz*sn,y,z+dz*cs-dx*sn,width,b,l,col,g,angle+(g===2&&dz>0?steer:0),spin)}
 item(0,.145,0,w,.144,size,paint,5)
 if(kind===3){
 item(0,.245,-.033,.112,.17,.105,0x294669)
 item(0,.379,-.012,1.46,1.39,1.42,0xe19645,3)
 item(0,.29,.09,.18,.023,.03,0x171e26)
 }else{
 const cabin=kind===6||kind===8,roof=kind===1?.54:kind<3||kind===9?.68:.89
 item(0,.212+h*.4,cabin?size*.35:-.026,w*.94,h*.82,cabin?.24:size*roof,0x426077,6)
 item(0,.22+h*.82,cabin?size*.35:-.026,w,.024,cabin?.25:size*roof,kind===4?0x151818:paint,5)
 if(cabin)item(0,.34,-.144,w*.99,.29,size-.31,kind===6?0xe8dbc4:paint,5)
 if(near){
 for(let i=0;i<(bus?8:2);i++)item(0,.21+h*.37,-size*.25+i*(bus?.108:size*.34),w*.97,h*.78,.018,paint,5)
 item(0,.12,size*.51,w*.57,.043,.02,0x191e25)
 item(0,.114,-size*.51,.093,.035,.018,0xffc041)
 if(kind===8)for(let i=0;i<8;i++)item(0,.51,-.425+i*.076,.2,.022,.025,0xcedce1)
 }}
 for(let side of [-1,1]){
 item(w*.33*side,.169,size*.51,.053,.04,.021,ui.night>.25?0xffefc2:0xb2b8b0,1)
 item(w*.33*side,.16,-size*.51,.045,.04,.021,brake?0xff3124:0x911818,1)
 if(near){
 if(kind!==3){
 item(side*w*.56,.226,.13,.048,.028,.041,paint,5)
 item(side*w*.52,.173,.04,.013,.019,.064,0xc8c6b9)
 item(side*w*.48,.24,-.033,.017,.096,.018,0x181c24)
 }
 if(indicator&&side===1&&Math.sin(t*9)>0)item(w*.48,.19,size*.51,.039,.034,.028,0xff9d18,1)
 for(let j of [-1,1]){
 const axle=j*size*.31
 item(side*w*.49,.073,axle,1,1,1,0x111621,2,travel/.055)
 item(side*(w*.49+.019),.073,axle,.58,.33,.58,0xa9b1b5,2,travel/.055)
 item(side*(w*.49+.027),.073,axle,.5,.15,.13,0x424953,2,travel/.055)
 }}
 }
 if(ui.night>.25)item(0,.049,size*.5+.36,.61,1.22,1,0xc1b793,7)
 if(kind>=7){
 item(0,.246+h*.82,.089,.205,.045,.073,Math.sin(t*12)>0?0xff2530:0x207bff,1)
 item(0,.197,0,w+.01,.046,size*.99,kind===9?0x254990:0xe43426)
 }
 }
 const works=sim.data[19]
 for(const n of sim.data){
 const {x,z}=n
 if(n.construction||n.maintenance){
 vehicle(x+2.4,z+3.8,false,false,Math.PI/2,0xe69415,6)
 for(let j=0;j<5;j++){
 part(x-1.6+j*.8,1.7,z+3,.045,3.4,.045,0xe18c25)
 part(x,.34+j*.75,z+3,3.3,.055,.21,0xffaf38)
 part(x-1+j*.38,.28,z+3.5,.14,.36,.12,0xff7725)
 part(x-1+j*.38,.51,z+3.5,.085,.065,.085,0xfed017,4)
 }
 }
 if(n.type==='home'){
 part(x-2,.25,z+3.72,.32,.42,.32,0x536537)
 for(let j=0;j<Math.min(12,Math.ceil(n.wasteKg/6));j++)part(x-1.64+j%4*.29,.17+Math.floor(j/4)*.24,z+3.72,.24,.23,.23,0x775233)
 }
 if(n.relief.water>ui.minute){vehicle(x,z+4.65,false,false,1.57,0x338ad5,6);part(x,.7,z+4.65,.68,.32,.4,0x56ccff)}
 }
 const depot=works.redirect?sim.data[7]:works
 if(works.processing)vehicle(depot.x+4.68,depot.z+traffic*1.5%8-4,false,false,0,0x75894a,6)
 if(sim.data[16].output)vehicle(traffic*2%10-5,10.26,false,false,1.57)
 else vehicle(5.32,traffic%8+6,false,false)
 const root=sim.data[ui.demoRoot??ui.inspect??ui.highlight??ui.sel],k=ui.demoKey||Object.keys(root?.limits||{}).find(k=>root.limits[k]>ui.minute)
 const tone=({water:0x35acff,power:0xffd138,radio:0xc490ff,road:0x36e1ed,waste:0xb39445,health:0x21ffc7,internet:0x976aff,emergency:0xff9051,sewage:0x7eb783,supply:0x98ccab})[k]
 if(root&&tone){
 const targets=sim.data.filter(d=>d.sources[k]===root.id&&d!==root).slice(0,7)
 if(root.sources[k]!==root.id)targets.push(root)
 for(const dest of targets){
 const from=sim.data[dest.sources[k]],flow=dest.edges.find(e=>e.service===k).available
 for(let j=0;j<28;j+=flow?1:2){
 const f=(j+(traffic*4*flow)%1)/28
 part(from.x+(dest.x-from.x)*f,4+Math.sin(f*Math.PI)*6,from.z+(dest.z-from.z)*f,.16,.16,.16,flow?tone:0x7b6060,1)
 }
 }
 }
 move(vehicle,traffic,dt,blocked,ui.gfx.cars,ui)
 for(const n of sim.data){
 if(!n.lit)continue
 for(let i=0;i<2;i++)part(n.x+4.12+.073*i,.99-.11*i,n.z+4.19-.07*i,.059,.066,.059,(traffic%12<6)===(i===0)?0x25ed87:0xff3720,1)
 }
  for(let d of blocked){
 let lane=d.x?d.x+4.75:5.3
 for(let j=1;j<5;j++){
 part(lane,.17,d.z-j*.44,.09,.22,.09,0xff8423,4)
 part(lane,.22,d.z-j*.44,.093,.04,.093,0xffebc4,4)
 }
 part(lane-.4,.58,d.z,.06,1,.06,0xe7e7e7)
 part(lane-.4,1,d.z,.47,.4,.06,0xffa52b,1)
 if(d.type==='train')for(let j=0;j<8;j++){
 part(d.x-1+j*.25,.27,d.z+2.69,.1,.32,.1,0x4d6986)
 part(d.x-1+j*.25,.46,d.z+2.69,1,1,1,0xd59872,3)
 }
 for(let j=0;j<6;j++)part(lane-.44+j*.15,.26,d.z,.15,.21,.11,j%2?0xdd3826:0xeee6c4)
 }
 aid.visible=!!emergency
 if(emergency){
 let {x,z}=emergency
 if(!x)x=10
 let base=Math.max(.1,flood*.72)
 aid.position.set(x,base+.74,z+4.18)
 for(let i of [-1,1])for(let j of [-1,1])part(x+i*.8,base+.32,z+3.78+j*.37,.025,.64,.025,0xedf5f4)
 part(x,base+.61,z+3.78,1.77,.075,.86,0x26b9b7)
 vehicle(x+2,z+4.8,false,true,Math.PI/2)
 if(emergency.type==='water')for(let j=0;j<5;j++)part(x-.65+j*.27,base+.2,z+3.98,.12,.35,.12,0x298dd0,4)
 }
 for(let d of sim.data){
 if(d.type==='office'&&d.state>=2)part(d.x,.44,d.z+3.95,.94,.075,.05,0xff9a27,1)
 if(quake&&d.until>ui.minute){
 for(let j=0;j<6;j++)part(d.x+1+j*.2,.24,d.z+3.6,.39,.14+j*.06,.36,0x634d39,0,j*.78)
 for(let j=0;j<5;j++)part(d.x-2+j*.55,.28,d.z+4.15,.075,.48,.075,0xfa7621)
 }
 }
 for(let n of facilities){
 let d=sim.data[n.id],{x,z}=n
 part(x,canopy.top+.135,z+front+.024,1.49,.265,.082,0x6d1123)
 part(x,2.82,z+2.032,3.84,.44,.055,0x082a3a)
 part(x-1.24,1.76,z+2.032,1.5,.27,.05,0x083543)
 part(x+1.24,1.76,z+2.032,1.5,.27,.05,0x083543)
 part(x-1.46,.31,z+3.25,.05,.46,.05,0x384553)
 part(x-1.46,.52,z+3.25,.52,.16,.045,0x384553)
 for(let side of [-1,1])part(x+side*.56,canopy.top+.048,z+front-.058,.055,.13,.13,0x384553)
 vehicle(x-2.2,z+2.85,false,true)
 vehicle(x+2.2,z+2.85,false,false,0,0x828790)
 part(x,.45,z+2.089,1.45,.68,.04,d.generator?0xff9b42:!d.lit?0x0a1920:0xffe6b5,1)
 if(ui.inspect===n.id||ui.sel===n.id||ui.movie!=null||Math.hypot(cam.position.x-x,cam.position.z-z)<6){
 for(let i=-5;i<=5;i++){
 part(x+i*.124,.44,z+2.115,.012,.64,.015,0x47565a)
 part(x+i*.137,.84,z+2.29,.06,.035,.12,!d.lit?0x172230:0xfde5ab,1)
 }
 for(let i=0;i<10;i++)part(x+3.46,.3+i*.04,z+1.8,.48,.014,.09,0x535459)
 }
 if(d.generator){
 for(let k=0;k<6;k++)part(x+3.48+Math.sin(t*18)*.015,.83+k*.092,z+1.44,.034,.049,.51,0x232a33)
 part(x,1.46,z+2.1,.07,.046,.105,0xffae32,1)
 part(x+3.38,.92,z+1.4,.15,.14,.15,Math.sin(t*7)>0?0xff5010:0xd28720,1);part(x,1.25,z+2.025,5.85,.06,.06,0xff941d,1)}
 }
 for(const [wx,wz] of [[-20,-20],[20,10]]){
 part(wx,.92,wz+3.78,2.76,.32,.06,0x1d3548)
 for(const s of [-1.15,1.15])part(wx+s,.48,wz+3.78,.06,.88,.06,0x364756)
 }
 part(10,2.82,2.032,3.94,.44,.055,0x5a1410)
 const minute=sim.history.length-1
 for(const a of (ui.noPlanPass&&(ui.replay||ui.compare)?[]:ui.replayActions??ui.actions??[])){
 if(!['crew','vehicle'].includes(a.kind))continue
 const d=sim.data[a.ids[0]],f=(minute-a.t)/(a.length||d.repair)
 if(f<0||f>=1)continue
 const x=d.x+(d.x>0?-4.6:4.6),z=d.z+14*(1-Math.min(1,f*3))
 vehicle(x,z,false,true,Math.PI,0xffaf36)
 part(x,.92,z,.24,.08,.14,Math.sin(t*9)>0?0x28cfff:0xff6238,1)
 part(d.x,9.55,d.z,5,.25,.27,0x15273a)
 part(d.x-2.5+2.5*f,9.55,d.z,5*f+.01,.29,.31,0x53ffb6,1)
 }
 for(const n of sim.data){
 if(n.type==='train'&&n.id!==16){
 const phase=traffic*.66
 const x=n.x+(n.state<2?Math.sin(phase)*1.75:0)
 part(x,.37,n.z+2,3.4,.46,.48,0xdde6ef,5)
 part(x,.42,n.z+2.25,3.38,.15,.015,n.state<2?0x17536c:0x172531,6)
 for(let j=-4;j<5;j++)part(x+j*.37,.42,n.z+2.262,.024,.17,.014,0xabc6ca)
 part(x,.26,n.z+2.25,3.39,.062,.02,n.state<2?0x169fa7:0x98392c)
 }
 if(n.type==='factory'||n.type==='power'){
 const working=n.output>0&&!(n.id===19&&n.redirect)
 part(n.x,1.24,n.z+2.83,.08,.08,.08,working?0x26e994:0xf23524,1)
 for(let j=0;j<2;j++)part(n.x+1.4,1.2,n.z+2.88,.69,.04,.073,0x778591,0,j*1.57+(working?traffic*3:0))
 }}
 vehicle(-10,3.63,false,false,Math.PI/2,0xf2aa35)
 if(sim.data[15].state)for(let x of [-11.85,-8.15])part(x,5.32,2,.13,.13,.13,Math.sin(t*8)>0?0xff1515:0x671919,1)
 for(let n of sim.data.filter(n=>n.type==='water'&&n.id!==5))for(let a of [-1.9,1.9])for(let b of [-1.8,1.8]){
 let level=n.storage/n.cap
 part(n.x+a,1.48+.05*level,n.z+b,1.413,.023,1.413,level?0x287c9e:0x344451,4)
 part(n.x+a,1.59,n.z+b,2.6,.033,.042,0xadbabb,0,t*.58*n.pressure)
 part(n.x+a,1.64,n.z+b,2.1*n.pressure+.01,.04,.1,0x66eeff,1)
 }
 for(let i=0;i<[0,35,72,135][ui.gfx.people];i++){
 let x=(i%8-4)*10+(i%2?4.12:-4.12),z=(i*13.13+t*.24)%65-32
 if(i<18){x=20+((i*.47+t*.24)%7-3.5);z=3.42+(i%3)*.13}
 if(emergency&&i>=18&&i<32){x=aid.position.x+(i-25)*.192;z=aid.position.z+.2+.2*Math.sin(t*2+i)}
 if(Math.abs(x)<5&&Math.abs(z-10)>.8)continue
 part(x,.33,z,1,1,1,0x9c684a,3)
 part(x,.245,z,.071,.117,.062,i%3?0xe5dad0:0x3688bc)
 for(let q of [-1,1])part(x+q*.024,.14,z+.029*q*Math.sin(t*7+i),.027,.117,.035,0x1b2537)
 }
 for(let m of pools){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
