import * as T from 'three'
// Tileable asphalt aggregate with correlated normal and roughness maps.
export function asphalt(){
 let seed=587
 const noise=()=>((seed=seed*16807%2147483647)/2147483647)
 let n=512,rough=new Uint8Array(n*n*4),norm=rough.slice(),color=rough.slice()
 for(let j=0;j<n*n;j++){
 const x=j%n,y=Math.floor(j/n),lane=Math.exp(-Math.pow(((x%128)-64)/22,2))*.12
 let value=noise(),grain=noise(),brightness=122+value*104+11*Math.sin(x*.21)*Math.sin(y*.35)-lane*18
 color.set([brightness,brightness,brightness+2,255],j*4)
 norm.set([114+grain*28,114+noise()*28,255,255],j*4)
 const r=Math.max(95,Math.min(255,172+value*80-lane*38))
 rough.set([r,r,r,255],j*4)
 }
 function texture(data){
 let tex=new T.DataTexture(data,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,1)
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.needsUpdate=true
 return tex
 }
 return new T.MeshStandardMaterial({roughness:.8,metalness:.1,normalMap:texture(norm),roughnessMap:texture(rough),map:texture(color)})
}
