import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
export function water(ui){
 const shader=Reflector.ReflectorShader
 const river=new Reflector(new T.PlaneGeometry(10,210),{textureWidth:512,textureHeight:512,multisample:0,clipBias:.001,shader:{
 ...shader,uniforms:{...shader.uniforms,mist:{value:new T.Color()},hazeK:{value:.01},rain:{value:0},t:{value:0},day:{value:0},sunset:{value:0}},
 vertexShader:'varying float distToEye;varying vec2 world;\n'+shader.vertexShader.replace('vUv =','distToEye=length((modelViewMatrix*vec4(position,1.)).xyz);world=position.xy;vUv ='),
 fragmentShader:'uniform vec3 mist;uniform float hazeK,rain,t,day,sunset;varying float distToEye;varying vec2 world;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 p=world;
 float distanceToWater=length(cameraPosition-vec3(p.x,0.,-p.y));
 float mistAmount=max(1.-exp(-pow(distanceToWater*hazeK,2.)),smoothstep(78.,104.,abs(p.y)));

 float r=sin(p.y*28.+sin(p.x*5.+p.y*6.+t)*2.+t*2.)*.42+sin(p.x*3.3+p.y*11.+cos(p.x+t*2.)*3.+t)*.37+sin(p.y*47.+p.x*7.+t*4.)*.21;
 vec2 grid=p*3.7;
 float age=fract(t*2.1+sin(dot(floor(grid),vec2(53.,77.)))*11.);
 float ring=length(fract(grid)-.5)-age*.44;
 r+=rain*exp(-ring*ring*580.)*(1.-age);
 r*=1.-.78*smoothstep(.04,.69,length(fwidth(p)));
 vec2 uv=vUv.xy/vUv.w+vec2(r*.002,r*.012);
 float fresnel=pow(1.-clamp(abs(cameraPosition.y)/max(.001,distanceToWater),0.,1.),5.);
 vec3 reflection=texture2D(tDiffuse,uv).rgb;
 vec3 base=mix(vec3(.008,.032,.055),vec3(.045,.16,.21),day)+vec3(.01,.045,.042)*sin(p.x+sin(p.y*.4+t*.2))+sunset*vec3(.13,.048,.012);
 `).replace('blendOverlay( base.rgb, color )','mix(mix(base,reflection,clamp(.39+.48*fresnel+r*.14,0.,1.)) + .012*r + pow(max(0.,r),8.)*.09,mist,mistAmount)')
 }})
 const reflect=river.onBeforeRender
 let last=-1000,reflectedView=new T.Matrix4()
 river.onBeforeRender=function(...args){
 let now=performance.now()
 const view=args[2].matrixWorldInverse
 const stable=view.equals(reflectedView)
 const interval=ui.gfx.reflect===3&&stable?85:[450,160,85,30][ui.gfx.reflect]
 if(!ui.refreshWater&&now-last<interval&&!ui.compare&&!ui.preview)return
 reflectedView.copy(view);ui.refreshWater=false;last=now;reflect.apply(this,args)
 }
 return river
}
