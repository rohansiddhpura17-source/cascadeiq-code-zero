// Deterministic fictional street plan. Coordinates are schematic, not geographic.
function paintCity(){
const c=document.querySelector('#city'),g=c.getContext('2d')
c.width=3600;c.height=2520;g.scale(2,2);g.translate(400,280)
let seed=94;function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function fill(p,col){g.fillStyle=col;g.fill(new Path2D(p))}
function line(p,w,col,d=[]){g.lineWidth=w;g.strokeStyle=col;g.setLineDash(d);g.stroke(new Path2D(p))}
const park='#d6e4ce',park2='#ccdfc5',base='#ebece8',blue='#acd3e5'
g.fillStyle=base;g.fillRect(-420,-290,1840,1300)
function tract(path,x,y,angle,size){
g.save();g.clip(new Path2D(path));g.translate(x,y);g.rotate(angle)
g.fillStyle=base;g.fillRect(-820,-760,1640,1520)
let a=-750
while(a<770){
 let w=(32+r()*36)*size,b=-730+r()*50
 while(b<770){
 let h=(18+r()*22)*size
 let p=r()
 g.fillStyle=p<.06?park:p<.15?'#e4e6e1':p<.55?'#eeefec':'#e9e9e6'
 g.fillRect(a,b,w,h)
 if(p<.06){for(let k=0;k<18;k++){g.fillStyle='#c9ddc3';g.beginPath();g.arc(a+4+r()*(w-8),b+3+r()*(h-6),1+2*r(),0,7);g.fill()}}
 else{
 for(let j=0;j<2;j++){
 let l=2;while(l<w-5){let bw=Math.min(3+r()*10,w-l-1.8),bh=(.14+.3*r())*h;g.fillStyle=r()<.57?'#dfe1dd':'#e3e4e0';g.fillRect(a+l,b+(j===0?2:h-2-bh),bw,bh);l+=bw+1+r()*2}}
 if(p>.76){g.fillStyle='#f8f8f6';g.fillRect(a+w*.5,b,1.6,h)}
 }
 g.fillStyle='#fff';g.fillRect(a-1,b-2,w+4,2.2);b+=h+2
 }
 g.fillStyle='#fff';g.fillRect(a-3,-760,3,1530);a+=w+3
}
g.restore()
}
tract('M-420 -300H1420V1010H-420Z',500,340,-.28,1.18)
tract('M-410 -300H340L385 112 228 302 -410 560Z',50,130,.35,.95)
tract('M-410 560L229 302 461 455 436 698 -410 980Z',220,510,-.41,.84)
tract('M385 112L535 116 649 392 461 455 229 302Z',380,314,.58,.75)
tract('M636 -290L806 294 655 402 540 130Z',675,95,-.39,.83)
tract('M806 294L1420 -72 1420 572 1040 567 862 445Z',930,360,.18,.96)
tract('M462 455L682 378 866 433 718 690 436 698Z',620,540,-.04,.92)
const parks=['M-23 244 L45 225 106 252 92 322 26 337 -25 305Z','M718 76L783 36 824 102 785 156 738 132Z','M913 431L1026 457 1012 545 946 540 894 502Z','M271 624L355 602 365 656 308 717 292 682Z','M370 178L411 143 464 177 448 219 393 236Z','M570 492L649 489 666 541 608 560 557 545Z','M65 476L135 441 155 486 103 532Z','M562 20L612 10 641 67 576 76Z','M115 89L78 20 132 -8 210 42 181 100Z']
for(let p of parks){
fill(p,park);g.save();g.clip(new Path2D(p));for(let i=0;i<4400;i++){g.beginPath();g.fillStyle=park2;g.arc(r()*1050,r()*730,r()*8,0,7);g.fill()}
g.restore();line(p,3,'#fff')}
fill('M1 263 Q17 249 41 264T76 294Q78 308 39 312T1 263M951 466q55 19 18 42t-18 -42',blue)
const roads=[
'M-410 563L226 302 385 112 335 -304','M-400 78L226 302 461 455 437 699 350 1000','M-300 937L437 699 717 690 865 434 1050 568 1470 575','M-290 195L314 99 Q373 98 540 120 L641 366 Q650 389 682 382 L863 434 805 294 634 -300','M-203 727L190 528Q241 504 280 510L453 526 654 523 830 493','M-50 150L259 257 325 297 490 394 633 384 803 293 1450 -82','M202 -100L355 169 414 282 457 452 683 379 747 499 796 555 1004 710','M540 120 L637 111 904 36 1179 -20','M14 -30L91 132 139 247 199 405 251 516 329 731','M359 973L287 561 317 445 408 321 609 213 734 176 1100 252','M750 1000L880 740 1110 460','M905 -120L941 108 889 351 1046 379','M632 969L602 586 596 526 541 436 489 328 426 277 170 181 -57 106']
for(let p of roads){line(p,6.5,'#dedfda');line(p,5.1,'white')}
const ring='M-210 346L72 360C121 362 175 379 182 417C209 558 324 605 467 610L654 596C826 576 976 427 926 248C881 83 617 4 419 50C213 98 192 178 161 296Q152 349 72 360'
line(ring,11,'#d2d3ce');line(ring,9,'#fff');line(ring,1.25,'#e3e0d5')
const rail='M-73 655 Q160 578 234 472T415 286Q493 261 641 252T1082 144'
line(rail,4,'#c7c9c7');line(rail,2,'#fff',[5,4])
const river='M486 -330C480 -125 586 -48 511 89C466 174 473 250 548 305C660 386 738 356 735 489C731 597 692 632 791 731Q867 803 850 1044'
line(river,87,'#dde9d7');line(river,74,'#f8f9f4');line(river,66,'#98c6d9');line(river,64,blue)
line(river,60,'#b3d9e8')
fill('M510 21Q495 62 477 80Q482 52 510 21M753 470 Q766 496 742 544Q746 505 753 470',park2)
for(let p of ['M433 104L579 132','M433 268L557 223','M540 404L625 305','M661 471L826 469','M641 625L791 573','M466 -86L627 -100']){
 line(p,10,'#c6c9c4');line(p,7.5,'#fff');line(p,1,'#d6d7cc')}
for(let [x,y,angle,t] of [[183,321,-.4,'West Ring Road'],[344,381,.58,'Market Road'],[839,277,-.53,'Station Road'],[302,522,.09,'Lake Avenue'],[806,117,.49,'North Ring Road'],[592,610,-.07,'South Ring Road'],[172,117,-.15,'Garden Road'],[899,396,.62,'East Park Road'],[79,197,.34,'Hill Road']]){
g.save();g.translate(x,y);g.rotate(angle);g.font="11px Arial";g.fillStyle='#9ba09f';g.lineWidth=2.7;g.strokeStyle='#ffffffcb';g.strokeText(t,0,0);g.fillText(t,0,0);g.restore()}
}
