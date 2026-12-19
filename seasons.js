export const seasons=['Automatic','Spring','Summer','Monsoon','Autumn','Pre-winter','Winter']
export const regions=['Indian plains','Mountain valley','Snowy highlands']
export const weather=['Clear sky','Partly cloudy','Heavy rain','Thunderstorm','Dense fog','Strong wind','Flood','Sunny','Overcast','Light rain','Fog','Haze','Dust storm','Heatwave','Cold wave','Cyclonic storm','Snowfall','Automatic','Drizzle']
const parameters=[['Temperature','°C',-18,50],['Wind speed','km/h',0,150],['Wind direction','°',0,360],['Rain intensity','%',0,100],['Humidity','%',0,100],['Cloud density','%',0,100],['Visibility','km',1,35],['Fog density','%',0,100],['Water level','cm',0,120]]
export function season(ui){return ui.season||[6,1,1,2,2,3,3,3,3,4,5,6][new Date(ui.date*86400000).getUTCMonth()]||6}
export function conditions(ui){
 if(ui.incident?.weather>=0)return ui.incident.weather
 let k=ui.incident?.k
 if(k===1)return 6
 if(k===3)return 15
 if(ui.weather!==17)return ui.weather
 let cycles=[[],[0,1,7,0],[11,7,13,7],[8,2,3,9],[0,7,1,0],[10,1,0,11],[4,1,0,10]]
 if(ui.region===2)return [16,8,16,14][Math.floor(ui.hour/6)]
 return cycles[season(ui)][Math.floor(ui.hour/6)]
}
export function profile(ui){
 let w=conditions(ui),s=season(ui)
 let rain=({2:78,3:94,6:91,9:24,15:100,18:14})[w]||0
 let temp=({13:46,14:4,16:-6})[w]??[24,25,38,27,28,21,15][s]-ui.region*9
 let fog=({4:98,10:59,11:36,12:70,14:35,15:47,18:22})[w]??(s>=5&&ui.hour<10?26:0)
 let base=[temp,({5:62,12:84,15:122,3:52,18:11})[w]||[8,10,12,24,14,8,6][s],235,rain,rain?91:s===2?28:58,[0,40,91,100,76,54,97,0,95,79,58,27,47,4,60,100,93,0,68][w],rain?10:23,fog,w===6?75:0]
 let p=base.map((v,i)=>ui.tuning[i]??v)
 if(ui.incident?.k===1){p[3]=Math.max(60,p[3]);p[8]=Math.max(65,p[8])}
 if(ui.incident?.k===3){p[1]=Math.max(p[1],105);p[3]=Math.max(85,p[3])}
 return p
}
export function controls(ui){
 const select=(id,list,val)=>'<select id="'+id+'">'+list.map((n,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+n+'</option>').join('')+'</select>'
 return `<div class="pair"><label>Simulation date<input type="date" id="localDate" value="${new Date(ui.date*86400000).toISOString().slice(0,10)}"></label><label>Region${select('region',regions,ui.region)}</label><label>Season${select('season',seasons,ui.season)}</label><label>Weather${select('weather',weather,ui.weather)}</label></div><details class="tuning"><summary>Adjust conditions</summary>${profile(ui).map((v,i)=>{let [label,unit,min,max]=parameters[i];return '<label>'+label+' <output>'+v+unit+'</output><input type="range" data-tune="'+i+'" data-unit="'+unit+'" min="'+min+'" max="'+max+'" value="'+v+'"></label>'}).join('')}<button data-cmd="defaults" class="wide">Reset adjustments</button></details>`
}
export function atMinute(base,t){let hours=base.hour+t/60;return {date:base.date+Math.floor(hours/24),hour:(hours%24+24)%24}}
export function daylightHours(date){
 const year=new Date(date*86400000).getUTCFullYear()
 return 12+1.47*Math.sin((date-Date.UTC(year,0,1)/86400000-80)*Math.PI/182.625)
}
