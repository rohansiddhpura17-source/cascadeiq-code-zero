// Generate high-resolution packed material tiles away from the input thread.
onmessage=({data:n})=>{
 let seed=587
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const road=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
 const v=random(),x=i%n,y=i/n|0
 const shade=128+v*100+7*Math.sin(x*.09)*Math.cos(y*.19)+5*Math.cos((x+y)*.041)
 road[4*i]=shade;road[4*i+1]=shade;road[4*i+2]=shade+2;road[4*i+3]=255
 }
 postMessage({kind:'road',n,bytes:road},[road.buffer])
 // Long narrow panorama for distant glass reflections, generated from a synthetic street profile.
 const width=n*2,height=n/4,pixels=new Uint8Array(width*height)
 for(let x=0;x<width;){
 const w=Math.round(n*(.002+random()*.016)),cap=Math.floor(height*(.11+.75*random()))
 for(let u=x;u<Math.min(width,x+w);u++)for(let y=0;y<height;y++){
 pixels[u+y*width]=y>cap?254:((u-x)%7<5&&y%8<5?57+random()*41:127)
 }
 x+=w
 }
 postMessage({kind:'skyline',n:width,height,bytes:pixels},[pixels.buffer])
}
