// Fictional Nayapur, India. IST civil date is represented by a day number.
export const site={lat:23.18,lon:72.7,zone:'Asia/Kolkata',offset:330}
const rad=Math.PI/180,phi=site.lat*rad,sp=Math.sin(phi),cp=Math.cos(phi)
const smooth=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
let date,coeff
export function solarDay(d){
 if(date===d)return coeff
 const y=new Date(d*86400000).getUTCFullYear(),jan=Date.UTC(y,0,1)
 const a=2*Math.PI*(d*86400000-jan)/(Date.UTC(y+1,0,1)-jan)
 // NOAA fractional-year series evaluated at local noon.
 const eq=229.18*(.000075+.001868*Math.cos(a)-.032077*Math.sin(a)-.014615*Math.cos(2*a)-.040849*Math.sin(2*a))
 const tilt=23.4393*rad,lambda=a-1.39+.0334*Math.sin(a-.05)
 const decl=Math.asin(Math.sin(tilt)*Math.sin(lambda))
 const noon=(720-4*site.lon-eq+site.offset)/60
 const half=Math.acos((Math.sin(-.833*rad)-sp*Math.sin(decl))/(cp*Math.cos(decl)))/(rad*15)
 date=d
 return coeff={noon,decl,rise:noon-half,set:noon+half}
}
export function solar(d,h){
 const {rise,set,noon,decl}=solarDay(d)
 const ha=(h-noon)*15*rad,cd=Math.cos(decl),sd=Math.sin(decl)
 const east=-cd*Math.sin(ha),north=cp*sd-sp*cd*Math.cos(ha),up=sp*sd+cp*cd*Math.cos(ha)
 const altitude=Math.asin(up)/rad,azimuth=(Math.atan2(east,north)/rad+360)%360
 // A single state switch, with a dark twilight gap. Never crossfade the discs.
 const above=h>rise+1e-9&&h<set-1e-9
 const sun=above?smooth(-.833,1.2,altitude):0,moon=above?0:1-smooth(-6,-2,altitude)
 const day=smooth(-8,7,altitude)
 return {date:d,hour:h,rise,set,altitude,azimuth,day,sun,moon,body:sun?'Sun':moon?'Moon':'Twilight',east,up,north}
}
export function hhmm(h){let n=Math.round(h*60);return [Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':')}
