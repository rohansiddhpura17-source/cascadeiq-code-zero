import {fixed,fragments,catchment,oscillator,M} from './dynamics'
import {solar} from './solar'
import {skyShader,lunar,weatherFX} from './atmosphere'
import {nodes} from './engine'
import * as T from 'three'
const V=T.Vector3,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>new T.Color(a).lerp(new T.Color(b),x)
import {weather,conditions,season,profile,daylightHours} from './seasons'
export {weather,conditions}
export function environment(scene,renderer,camera,sun,sky,ui,glow,river,flood,land){
 const system=fixed(),chunks=fragments(110),basin=catchment(),waves=[{x:0,v:0},{x:0,v:0},{x:0,v:0}]
 let boundary='',lastMinute=0,waterLag=0,flashStart=-100,previousFlash=0
 ui.depth=basin.at
 const ground=(x,z)=>Math.max(.04,land.top(x,z)-.17)
 const rainTime={value:0}
 
 const updateWeather=weatherFX(scene,ui,nodes)
 const uniforms={drift:{value:new T.Vector2()},sunAlpha:{value:0},moonAlpha:{value:0},luna:{value:lunar()},quality:{value:2},lunarAngle:{value:0},flash:{value:0},vortex:{value:0},heatSky:{value:0},moon:{value:new V()},clock:{value:0},light:{value:0},warm:{value:0},cloud:{value:0},direction:{value:new V()},horizon:{value:new T.Color()}}
 const dome=new T.Mesh(new T.SphereGeometry(285,48,24),new T.ShaderMaterial({depthWrite:false,side:T.BackSide,uniforms,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:skyShader}))
 dome.renderOrder=900;scene.add(dome)
 const rainGeo=new T.BufferGeometry(),rainVerts=[]
 for(let j=0;j<6800;j++){let x=Math.sin(j*758.2)*38,y=j%127*.24,z=Math.sin(j*12.79)*38;rainVerts.push(x,y,z,x,y+.54,z)}
 rainGeo.setAttribute('position',new T.Float32BufferAttribute(rainVerts,3))
 let rain=new T.LineSegments(rainGeo,new T.ShaderMaterial({uniforms:{t:rainTime,wind:{value:0},alpha:{value:.28}},transparent:true,depthWrite:false,vertexShader:`uniform float t,wind;void main(){vec3 p=position;float tail=mod(float(gl_VertexID),2.)*.54;float age=mod((31.-p.y+tail)/.86+t,36.75);float fall=7.54*log(cosh(1.14*age))*.1;p.y=31.-fall+tail*.28;p.x=mod(p.x+t*wind,76.)-38.-tail*wind*.17;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:'uniform float alpha;void main(){gl_FragColor=vec4(.75,.87,1.,alpha);}' }))
 rain.frustumCulled=false;scene.add(rain)
 const debris=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x775844}),110)
 const smoke=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:glow.map,transparent:true,depthWrite:false,opacity:.32}),125)
 const o=new T.Object3D()
 debris.frustumCulled=smoke.frustumCulled=false;scene.add(debris,smoke)
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const ridge=new T.Group();scene.add(ridge)
 for(let i=0;i<38;i++){
 let angle=i*6.283/38,h=21+16*Math.sin(i*12.4)**2
 for(let cap of [false,true]){
 let m=new T.Mesh(new T.ConeGeometry(cap?7:25,cap?h*.29:h,9),new T.MeshStandardMaterial({color:cap?0xe1f2ff:0x43515f,flatShading:true}))
 m.position.set(Math.cos(angle)*103,cap?h*.865:h/2,Math.sin(angle)*103);ridge.add(m)
 }}
 let flakes=new T.BufferGeometry(),verts=[]
 for(let i=0;i<2100;i++)verts.push(Math.sin(i*253.1)*38,(i%151)*.21,Math.cos(i*139.3)*38)
 flakes.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 let seasonal=new T.Points(flakes,new T.PointsMaterial({size:.084,transparent:true,opacity:.87}))
 scene.add(seasonal)
 let current,prevSeason
 let last=-1,spin=0,steam=1,wet=0,cloudTime=0,prev=0
 return (t,sim)=>{
 let dt=Math.min(.15,t-prev);prev=t
 let w=conditions(ui),s=season(ui),incident=ui.incident,k=incident?.k,quake=k===2,storm=w===3||w===15||s===3&&w===2
 let goal=profile(ui)
 if(!current||ui.sync)current=goal.slice()
 current=current.map((v,i)=>v+(goal[i]-v)*Math.min(1,dt*2.15))
 let [temp,speed,heading,rainfall,humidity,cloudiness,visibility,fog,water]=current
 let wetSky=rainfall>1,wind=speed/13*(1+.11*Math.sin(t*1.73)+.055*Math.cos(t*3.1)),cloud=cloudiness/100
 ui.cover=cloud;ui.seasonNow=s;ui.heat=Math.max(0,temp-34);ui.snow=(ui.region===2||w===16)&&(w===16||temp<0)
 const heatAmt=w===13?1:clamp((temp-39)/9)
 uniforms.heatSky.value=heatAmt
 const skyNow=solar(ui.date,ui.hour)
 const {day,up:elev,sun:solarPower,moon:moonPower}=skyNow
 const warm=clamp(1-Math.abs(skyNow.altitude-2)/11)
 ui.celestial=skyNow
 uniforms.sunAlpha.value=solarPower;uniforms.moonAlpha.value=moonPower
 uniforms.direction.value.set(skyNow.east,elev,-skyNow.north).normalize()
 // Stylized lunar arc, presented on the opposite half of the sky.
 uniforms.moon.value.set(-skyNow.east,Math.max(.05,-elev),skyNow.north).normalize()
 uniforms.vortex.value=w===15?1:0
 uniforms.lunarAngle.value=(ui.date+ui.hour/24-10962.76)*Math.PI*2/29.53059
 uniforms.quality.value=ui.gfx.cloud
 wet=rainfall/100;ui.raining=wet;ui.wet=(ui.wet||0)+(wet-(ui.wet||0))*(1-Math.exp(-dt*(wet>.01?.95:.13)));ui.wind=wind;ui.night=1-clamp((skyNow.altitude+5)/6)
 ridge.visible=ui.region!==0
 seasonal.visible=w===16||s===4||s===1||w===12
 const rainBudget=[.25,.48,.76,1][ui.gfx.rain]
 if(seasonal.visible){
 seasonal.material.color.set(w===16?0xffffff:w===12?0xb49363:s===4?0xef9f38:0xffbfd3)
 seasonal.position.set(camera.position.x+Math.sin(t)*1.8,camera.position.y-17,camera.position.z)
 seasonal.geometry.setDrawRange(0,Math.floor((w===16?2100:550)*rainBudget))
 let attr=flakes.attributes.position
 for(let i=0;i<seasonal.geometry.drawRange.count;i++)attr.setY(i,(i*.297+32-(t*(w===16?1.35:.77))%32)%32)
 attr.needsUpdate=true
 }
  let flash=storm&&t%8.2<.24?Math.abs(Math.sin(t*47))*3:0;if(flash&&!previousFlash)flashStart=t+camera.position.distanceTo(new V(-6+Math.sin(Math.floor(t/8.2)*33)*19,5,-24))*M/343
 previousFlash=flash
 ui.thunder=t>=flashStart?Math.exp(-(t-flashStart)*3):0
 ui.flash=flash;uniforms.flash.value=flash
 const haze=mix(0x243a61,0xc5def0,day).lerp(new T.Color(0xff9563),warm*.9).lerp(mix(0x27354a,0x95a4af,day),cloud*.82)
 if(w===12)haze.lerp(new T.Color(0xbe8f61),.65)
 if(heatAmt>0)haze.lerp(new T.Color(0xf0bc7a),heatAmt*.48*day)
 scene.fog.color.copy(haze);scene.fog.density=Math.max(quake?.025:0,.004+(.09/visibility)+fog*.00047+.005*Math.exp(-Math.pow((ui.hour-6.4)/1.4,2))+humidity*.00002)
 if(ui.region)scene.fog.density*=.74
 rain.rotation.y=heading*Math.PI/180;rain.material.uniforms.alpha.value=wetSky?.18+.22*wet:0
 rainGeo.setDrawRange(0,wetSky?Math.max(120,Math.floor(6800*wet*rainBudget))*2:0)

 scene.background=haze
 sky.intensity=.84+day*(1.45-cloud*.6+(temp-24)*.014)+flash
 sky.color.copy(mix(0x839edd,0xd9ebff,day));sky.groundColor.set(0x7e8496)
 const active=solarPower>0?uniforms.direction.value:uniforms.moon.value
 sun.position.copy(active).multiplyScalar(92)
 sun.intensity=(solarPower*(1.2+2.35*Math.max(0,elev))+.28*moonPower)*(1-cloud*.84)
 sun.color.copy(solarPower?mix(0xfff5dd,0xff9850,warm):mix(0x90baff,0x9cb7ec,.5))
 if(ui.lastBody!==skyNow.body){ui.lastBody=skyNow.body;ui.refreshWater=true;renderer.shadowMap.needsUpdate=true}
 if(prevSeason!==s||last<0||Math.abs(last-ui.hour)>.045){renderer.shadowMap.needsUpdate=true;last=ui.hour;prevSeason=s}
 const radHeading=heading*Math.PI/180;dome.position.copy(camera.position);cloudTime+=dt*(1+wind*1.6);uniforms.drift.value.x+=dt*wind*.008*Math.cos(radHeading);uniforms.drift.value.y+=dt*wind*.008*Math.sin(radHeading)
 uniforms.clock.value=cloudTime;uniforms.light.value=day;uniforms.cloud.value=cloud;uniforms.warm.value=warm;uniforms.horizon.value.copy(haze)
 ui.skyVector=moonPower>0?uniforms.moon.value:uniforms.direction.value
 rainTime.value=t;rain.visible=wetSky;rain.position.copy(camera.position);rain.position.y-=13;rain.material.uniforms.wind.value=speed/36
 river.material.uniforms.sunset.value=warm*solarPower;river.material.uniforms.t.value=t;river.material.uniforms.day.value=day
 const activeList=ui.replayActions??ui.actions??[]
 const floodAct=activeList.filter(a=>a.kind==='fail'&&a.k===1&&a.t<=ui.minute).at(-1)
 const floodEnd=floodAct?Math.max(floodAct.t+12,...floodAct.ids.map(id=>sim.data[id]?.disruptions?.[floodAct.iid]??Math.min(floodAct.t+floodAct.duration,sim.data[id]?.until||(floodAct.t+floodAct.duration)))):0
 const drainTail=floodAct?ui.minute<=floodEnd?1:Math.pow(clamp(1-(ui.minute-floodEnd)/36),1.45):0
 const scenarioFlood=floodAct?.75*clamp((ui.minute-floodAct.t+1)/12)*drainTail:0
 const manualFlood=!floodAct&&w===6?water/100:0
 let center=sim.data[(floodAct||incident)?.center??(floodAct||incident)?.ids?.[0]??15],level=Math.max(manualFlood,scenarioFlood);ui.floodLevel=level
 river.position.y=-.14+level*.44;ui.riverY=river.position.y
 river.material.uniforms.mist.value.copy(haze);river.material.uniforms.hazeK.value=scene.fog.density;river.material.uniforms.rain.value=wet
 updateWeather(t,camera,center,quake)
 const key=floodAct&&drainTail>0?['flood',center.id,floodAct.t,floodAct.radius].join():manualFlood>.01?'manual':''
 const jumped=ui.minute<lastMinute||Math.abs(ui.minute-lastMinute)>4
 if(key!==boundary||jumped){
 basin.depth.fill(0);boundary=key;waterLag=0
 if(key&&level>.005)for(let i=0;i<basin.depth.length;i++){
 const r=Math.hypot(i%121-60-center.x,Math.floor(i/121)-60-center.z)
 if(!basin.solid[i])basin.depth[i]=Math.max(0,level*2.55-r*.085*(!floodAct||ui.minute<=floodEnd?1:.78+.22*drainTail)-basin.z[i]+.48*Math.min(1,level*2.2))
 }
 }
 lastMinute=ui.minute
 if(key){
 waterLag+=dt
 const radius=((floodAct||incident)?.radius||10)+5
 const draining=floodAct&&ui.minute>floodEnd
 if(waterLag>=.08||jumped){
 waterLag=Math.max(0,waterLag-.08)
 basin.advance(.32,(x,z)=>draining?level*.04*Math.max(0,1-Math.hypot(x-center.x,z-center.z)/radius):.0004*wet+level*.19*Math.max(0,1-Math.hypot(x-center.x,z-center.z)/radius),draining?.026-.014*drainTail:.012)
 const attr=flood.geometry.attributes.position
 let anyWet=false
 for(let i=0;i<attr.count;i++){const d=basin.depth[i];if(d>.018){anyWet=true;attr.setZ(i,(basin.z[i]+d)/M)}else attr.setZ(i,-.08)}
 attr.needsUpdate=true;flood.geometry.computeVertexNormals()
 flood.material.opacity=.28+.44*clamp(level*1.45)
 flood.visible=anyWet&&level>.004
 ui.floodMetrics={volume:basin.volume(),pressure:basin.pressure(center.x+5,center.z)}
 }
 }else{flood.visible=false;ui.floodMetrics={volume:0,pressure:0}}
 debris.visible=quake||w===6||wind>4
 const rad=heading*Math.PI/180
 const advancing=ui.replay?!!ui.replayPlaying:!!ui.simPlaying
 if(!quake){waves.forEach(s=>{s.x=0;s.v=0});ui.quakeClock=0}
 else{
 if(ui.quakeSnap){ui.quakeClock=ui.quakeSeed??(ui.minute*.75+.35);ui.quakeSnap=false}
 else if(advancing)ui.quakeClock=(ui.quakeClock||.35)+dt*(ui.quakeRate||1)
 else if(!ui.quakeClock)ui.quakeClock=ui.minute*.75+.35
 const qt=ui.quakeClock
 waves.forEach((s,i)=>{
 const omega=[8.7,6.1,3.9][i],amp=[.34,.52,.78][i]
 s.x=amp*(Math.sin(qt*omega+i*.9)+.54*Math.cos(qt*omega*.71+i*1.7)+.28*Math.sin(qt*omega*1.37))
 s.v=0
 })
 }
 system(advancing||!quake?dt:0,[30,60,90][ui.gfx.physics],(h)=>{
 if(debris.visible)chunks.step(h,center,basin.at,wind*3.6*Math.cos(rad),-wind*3.6*Math.sin(rad),ground,quake)
 })
 ui.sway=waves
 if(debris.visible){
 chunks.bodies.forEach((b,i)=>{
 o.position.set(b.x/M,b.y/M,b.z/M)
 o.rotation.set(b.age*.8,i+b.age,.1*b.vy);o.scale.setScalar(b.r*.22)
 o.updateMatrix();debris.setMatrixAt(i,o.matrix)
 });debris.instanceMatrix.needsUpdate=true
 }
  if(ui.sync){steam=!sim.data[15].output?0:1;ui.sync=false}
 steam+=((!sim.data[15].output?0:1)-steam)*dt*.88
 smoke.material.color.set(quake?0xb59975:0xd8e2ef)
 for(let j=0;j<125;j++){
 let r=(t*.18+j/47)%1,rad=quake?6:1+r*2.7
 o.position.set(quake?center.x+Math.sin(j)*5:-10+(j%2?1.85:-1.85)+r*r*(2+wind)+Math.sin(j)*.44,quake?r*5:5.2+r*7,quake?center.z+Math.cos(j)*5:.9+Math.cos(j)*.48)
 o.quaternion.copy(camera.quaternion);o.scale.setScalar(rad*(1-r)*(quake?1:steam)*2);o.updateMatrix();smoke.setMatrixAt(j,o.matrix)
 }smoke.instanceMatrix.needsUpdate=true
 }
}
export function ambience(ctx,ui){
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),v=noise.getChannelData(0)
 for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
 function source(hz,pan){
 const osc=hz?ctx.createOscillator():ctx.createBufferSource(),gain=ctx.createGain(),p=ctx.createStereoPanner(),filter=ctx.createBiquadFilter()
 if(hz)osc.frequency.value=hz;else{osc.buffer=noise;osc.loop=true}
 filter.frequency.value=hz?1800:500;gain.gain.value=0;p.pan.value=pan;osc.connect(filter).connect(gain).connect(p).connect(ctx.destination);osc.start()
 return (volume,f)=>{let t=ctx.currentTime;gain.gain.setTargetAtTime(volume,t,.12);if(f)(hz?osc:filter).frequency.setTargetAtTime(f,t,.11)}
 }
 let city=source(0,-.25),rain=source(0,.2),motor=source(62,.55),siren=source(440,-.55),thunder=source(0,0),hum=source(100,-.32)
 return setInterval(()=>{let t=ctx.currentTime,s=ui.replay||ui.sim
 city(.055+(ui.wind||0)*.015,300+120*Math.sin(t));rain((ui.wet||0)*.09,3700)
 motor(s.data.some(d=>d.generator)?.03:.003,62+Math.sin(t*3));hum(!s.data[15].output?0:.006)
 siren(s.inc?.009:0,630+190*Math.sin(t*3));thunder(.001+.8*ui.thunder,125)
 },120)
}

