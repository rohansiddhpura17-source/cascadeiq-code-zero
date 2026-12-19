import * as T from 'three'
export const canopy={center:2.52,depth:.95,top:.755}
export function signage(scene,renderer,ui){
 const cache=new Map()
 ui.signAudit=[];ui.signMeshes=[]
 return function sign(text,x,y,z,w,h,bg,fg,horizontal=false){
 const emergency=text==='EMERGENCY'
 const key=[text,w,h,bg,fg].join('|')
 let tex=cache.get(key)
 if(!tex){
 const c=document.createElement('canvas')
 c.width=Math.min(renderer.capabilities.maxTextureSize,emergency||w>=3.4?2048:w>1.6?1024:512)
 c.height=Math.round(c.width*h/w)
 const ctx=c.getContext('2d')
 const grad=ctx.createLinearGradient(0,0,0,c.height)
 grad.addColorStop(0,bg);grad.addColorStop(1,bg)
 ctx.fillStyle=grad;ctx.fillRect(0,0,c.width,c.height)
 const sheen=ctx.createLinearGradient(0,0,0,c.height)
 sheen.addColorStop(0,'rgba(255,255,255,0.11)');sheen.addColorStop(.48,'rgba(255,255,255,0.02)');sheen.addColorStop(1,'rgba(0,0,0,0.16)')
 ctx.fillStyle=sheen;ctx.fillRect(0,0,c.width,c.height)
 const bw=Math.max(3,Math.round(c.height*.045))
 ctx.strokeStyle=emergency?'rgba(255,235,235,0.38)':'rgba(255,255,255,0.22)';ctx.lineWidth=bw
 ctx.strokeRect(bw*1.1,bw*1.1,c.width-bw*2.2,c.height-bw*2.2)
 ctx.fillStyle=fg;ctx.textAlign='left';ctx.textBaseline='alphabetic'
 function measure(size){
 ctx.font='700 '+size+'px Inter, Arial, "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif'
 let m=ctx.measureText(text)
 return {width:m.actualBoundingBoxLeft+m.actualBoundingBoxRight,height:m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,left:m.actualBoundingBoxLeft,top:m.actualBoundingBoxAscent}
 }
 let m=measure(100)
 let size=Math.floor(100*Math.min(.84*c.width/m.width,.68*c.height/m.height))
 do{m=measure(size--)}while(size>1&&(m.width>c.width*.86||m.height>c.height*.72))
 ctx.save()
 ctx.shadowColor='rgba(0,0,0,0.28)';ctx.shadowBlur=Math.max(2,c.height*.03);ctx.shadowOffsetY=Math.max(1,c.height*.014)
 ctx.fillText(text,(c.width-m.width)/2+m.left,(c.height-m.height)/2+m.top)
 ctx.restore()
 tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy())
 tex.userData.fit={text,width:c.width,height:c.height,padX:(c.width-m.width)/2,padY:(c.height-m.height)/2}
 cache.set(key,tex)
 }
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 mesh.position.set(x,y,z);mesh.userData.rest=[x,y,z];if(horizontal)mesh.rotation.x=-Math.PI/2
 ui.signAudit.push({...tex.userData.fit,x,y,z,w,h});ui.signMeshes.push(mesh)
 scene.add(mesh);return mesh
 }
}
