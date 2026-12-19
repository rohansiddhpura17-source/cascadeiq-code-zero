// Original lightweight glTF crown with tapered ribs for Nayapur's office district.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {writeFileSync} from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'
const pieces=[]
for(let i=0;i<32;i++){
 let angle=i*Math.PI/16
 const g=new T.BoxGeometry(.06,2.2,.08)
 g.rotateZ(.34).translate(1.04,1.02,0).rotateY(angle)
 pieces.push(g)
}
for(const y of [0,.68,1.36,2.02]){
 const ring=new T.TorusGeometry(1.42-y*.35,.048,5,32)
 ring.rotateX(Math.PI/2).translate(0,y,0);pieces.push(ring)
}
pieces.push(new T.CylinderGeometry(.04,.21,3.7,12).translate(0,1.85,0))
const mesh=mergeGeometries(pieces)
mesh.computeBoundingBox()
const bounds=mesh.boundingBox,arrays=[mesh.attributes.position.array,mesh.attributes.normal.array,mesh.index.array]
let data=[],offset=0
const four=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
const views=arrays.map(a=>{
 const start=offset,buf=Buffer.from(a.buffer)
 const padding=Buffer.alloc((4-buf.length%4)%4)
 data.push(buf,padding);offset+=buf.length+padding.length
 return {buffer:0,byteOffset:start,byteLength:buf.length}
})
const model={asset:{version:'2.0',generator:'CascadeIQ'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:0}]}],materials:[{pbrMetallicRoughness:{baseColorFactor:[.83,.72,.54,1],roughnessFactor:.42,metallicFactor:.53}}],buffers:[{byteLength:offset}],bufferViews:views,accessors:arrays.map((a,i)=>({bufferView:i,componentType:i===2?5123:5126,count:a.length/(i===2?1:3),type:i===2?'SCALAR':'VEC3',...(!i?{min:bounds.min.toArray(),max:bounds.max.toArray()}:{})}))}
const text=Buffer.from(JSON.stringify(model)),json=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)])
writeFileSync('dist/crown.glb',Buffer.concat([Buffer.from('glTF'),four(2),four(28+json.length+offset),four(json.length),Buffer.from('JSON'),json,four(offset),four(0x004e4942),...data]))
// Compressed grayscale, repeatable concrete grain and shuttering seams.
const be=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,bytes){const data=Buffer.concat([Buffer.from(type),bytes]);return Buffer.concat([be(bytes.length),data,be(crc32(data))])}
const n=1024,raw=Buffer.alloc(n*(n+1))
let seed=77
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 seed=seed*16807%2147483647
 const seam=x%256<3||y%128<3,bolt=Math.hypot(x%128-12,y%128-12)<4
 raw[y*(n+1)+x+1]=Math.round(229+Math.sin(x*.049)*4+(seed%7)*3-(seam?37:0)-(bolt?55:0))
}
writeFileSync('dist/concrete.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([be(n),be(n),Buffer.from([8,0,0,0,0])])),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
