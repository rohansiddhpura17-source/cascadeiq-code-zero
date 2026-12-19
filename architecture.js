import * as T from 'three'
export function architecture(B,C,put,beam,box,flat){
 const trim=new T.MeshStandardMaterial({metalness:.36,roughness:.5})
 trim.userData.trim=true
 const glass=new T.MeshStandardMaterial({metalness:.23,roughness:.16})
 glass.userData.trim=true
 const detail=(x,y,z,w,h,d,c,m=trim)=>B(x,y,z,w,h,d,c,m)
 const dish=new T.SphereGeometry(.14,16,8,0,Math.PI*2,0,1.14)
 const slab=0xd0c7b4,steel=0x364555,blue=0x174476
 function roof(x,z,w,h,d,id){
 const y=h+.51
 if(w>1.1){
 detail(x-.26,y,z,.47,.08,.43,0xddd9cb)
 for(let j=0;j<5;j++)detail(x-.42+j*.082,y+.049,z,.03,.014,.39,steel)
 if(id%2===0){
 put(box,glass,x+w*.25,y+.12,z+.22,.52,.038,.54,blue,.32)
 for(let j=-2;j<=2;j++)put(box,trim,x+w*.25+j*.123,y+.144,z+.22,.009,.012,.54,0xc2cfcc,.32)
 }else{
 C(x+w*.25,y+.11,z,.014,.37,steel,trim)
 put(dish,trim,x+w*.25,y+.31,z,1,1,1,0xdfddd0,2.3,.37)
 }
 }
 if(w<3&&h>1){
 const front=z+d*.5
 for(let q=.68;q<h-.36;q+=.85){
 detail(x,q+.23,front+.13,w*.89,.025,.033,steel)
 for(let k=-2;k<=2;k++)detail(x+k*w*.21,q+.135,front+.13,.016,.22,.018,steel)
 detail(x+w*.39,q+.37,front+.042,.21,.15,.11,slab)
 detail(x+w*.39,q+.37,front+.101,.13,.083,.009,steel)
 }
 }
 }
 function block(n,x,z){
 // Pavement joints, storm drains and alternating kerb paint.
 for(const s of [-1,1]){
 for(let i=-4;i<=4;i++){
 let c=(i+4)%2?0xd8cab2:0x555456
 detail(x+i*.92,.082,z+s*4.19,.915,.09,.092,c)
 detail(x+s*4.19,.082,z+i*.92,.092,.09,.91,c)
 }
 for(let k=0;k<7;k++)detail(x+3.05+k*.057,.013,z+s*4.34,.03,.012,.23,0x181f25)
 }
 if(n.type==='office'||n.type==='home'){
 for(let i=-3;i<=3;i+=3){
 detail(x+i,.32,z-3.84,.031,.49,.029,steel)
 detail(x+i,.53,z-3.84,.84,.035,.042,steel)
 for(let j=-2;j<=2;j++)detail(x+i+j*.18,.34,z-3.84,.018,.42,.018,steel)
 }
 }
 if(n.id===15||n.type==='office'&&n.id%3===0){
 const X=x-1.55,Z=z+3.77
 for(let a of [-.8,.8])B(X+a,.48,Z,.052,.91,.052,steel)
 B(X,.94,Z,1.94,.08,.65,0x197389)
 detail(X,.54,Z-.23,1.64,.72,.043,0x325372,glass)
 detail(X,.33,Z,1.52,.08,.19,slab)
 for(let i=0;i<7;i++)detail(X-.81+i*.27,.995,Z,.21,.014,.49,blue)
 }
 if(n.id===15){
 for(let side of [-1,1]){
 let X=x+side*1.85
 for(let j=0;j<22;j++){
 let a=j*Math.PI/11
 for(let [y,r,h] of [[.91,1.47,.91],[1.95,1.14,1.29],[3.26,.97,1.34],[4.51,1.063,.91]]){
 put(box,trim,X+r*Math.cos(a),y,z+.9+r*Math.sin(a),.027,h,.031,0x95928a,0,-a)
 }}
 for(let j=0;j<7;j++){
 const X2=X-1.47
 detail(X2,.14+j*.078,z+2.55-j*.068,.47,.08,.13,slab)
 }
 }
 for(let i=-4;i<=4;i++){
 if(i===0)continue
 B(x+i*.87,.33,z+3.36,.036,.54,.036,steel)
 if(i!==-1&&i!==4)for(let j=0;j<4;j++)detail(x+i*.87+.435,.24+j*.11,z+3.36,.87,.013,.013,steel)
 }
 }
 if(n.type==='hospital'||n.type==='fire'){
 for(let i=-2;i<=2;i++)detail(x+.29*i,.36,z+2.068,.265,.54,.032,n.id===17?0x9f241e:0x145273,glass)
 for(let i=0;i<4;i++)detail(x,.095+i*.04,z+2.39-i*.064,1.56,.044,.088,slab)
 if(n.id===17)for(let i=-1;i<=1;i++)for(let j=0;j<7;j++)detail(x+i*1.74,.19+j*.154,z+2.05,1.44,.13,.1,j===4?steel:0xc92d25)
 }
 if(n.id===18){
 for(let j=0;j<4;j++)detail(x+.82,.09,z+1.98,.058,.016,2.54,slab)
 for(let j=-2;j<=2;j++)B(x+j*.7,1.31,z+.69,.15,2.5,.16,0xf3dcb5)
 B(x,2.55,z+.69,3.61,.22,.44,0xab6942)
 }
 if(n.type==='train'&&n.id!==16){
 for(let i=-3;i<=3;i++)for(let s of [-1,1])B(x+i,.54,z+s*3,.065,.91,.064,steel)
 for(let s of [-1,1])detail(x,.105,z+2+s*.19,7.52,.055,.04,steel)
 }
 if(n.type==='water'&&n.id!==5){
 for(let a of [-1.9,1.9])for(let b of [-1.8,1.8]){
 detail(x+a,1.85,z+b,3.21,.03,.034,0xebaf39)
 for(let j=-3;j<=3;j++)detail(x+a+j*.5,1.73,z+b,.021,.29,.026,0xebaf39)
 }
 for(let s of [-1.8,1.8])C(x,.52,z+s,.085,2.4,0x5f768a,trim)
 C(x,.52,z,.095,2.6,0x4c6478,trim)
 detail(x,.38,z+3.1,1.6,.56,.82,0x586d7e)
 }
 if(n.id===0||n.id===8){
 for(let j=-3;j<=3;j+=2){
 C(x+j,1.62,z+2,.065,.38,0x6e4b3a,trim)
 detail(x+j,1.84,z+2,.18,.04,.78,0xb8c5ce)
 }
 detail(x,1.86,z+2,6.4,.035,.035,0xd2a84e)
 }
 }
 return {roof,block,trim,glass}
}
