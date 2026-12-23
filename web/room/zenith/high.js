import {sheet,cloud,balloon,tau} from '../pigment/paper.js';

// View from a recliner. The zenith is cooler than the sunward cloud rims.
export function highSky(T,dusk){
 const p=sheet(1840,1840,1000,5601),{r,c,oval,star,line,glow}=p;
 const sky=p.shade(100,943,dusk?['#1c2567','#583f99','#a865a4','#ff967b','#ffdf94']:['#1452a5','#298cd1','#69d8f3','#bbece9','#fffdd1']);
 c.fillStyle=sky;c.fillRect(0,0,1000,1000);
 if(dusk){
   c.save();c.translate(500,418);c.rotate(-.62);c.scale(2.54,.44);glow(0,0,276,'#ff85e53f');c.restore();
   for(let i=0;i<1800;i++){
    const x=r()*1000,y=r()*800;
    oval(x,y,.37+r(),.31+r()*1.12,i%3?'#fff6ce':'#a0edff',r()*.79);
    if(i%14===3)star(x,y,1+r()**3*5,'#ffe3bb');
   }
   star(531,587,13,'#fff9da');glow(531,587,34,'#fffab59c');
   line([[532,587],[620,556]],'#ffefa355',1.42);
 }else{
   glow(653,478,233,'#fffcecc4');glow(653,478,89,'#fff6c18d');
 }
 const cols=dusk?['#ffe6a3','#f98b72','#ab508b']:['#fffdee','#fff7e4','#add5e8'];
 for(const [x,y,w,h] of [[130,366,262,143],[780,224,213,96],[814,437,153,102],[225,573,197,115],[752,604,187,59],[372,739,208,68],[276,229,212,44],[39,821,255,86],[959,679,145,111],[576,862,342,64],[771,720,185,71],[213,687,111,36],[447,403,108,15]]){
   cloud(p,x,y,w,h,...cols);
 }
 if(!dusk){
   balloon(p,580,519,.61,'#ed5253','#ffeeae');
   balloon(p,738,482,.28,'#8477d4');
 }
 for(const [x,y,s] of [[398,519,9],[441,510,8],[461,547,7],[484,573,10],[420,573,8],[395,595,9]]){
   p.path('M'+(x-s)+' '+y+' q'+(.67*s)+' 0 '+s+' '+(.45*s)+' q'+(.48*s)+' '+(-.51*s)+' '+s+' '+(-.66*s),null,dusk?'#563160':'#284066',1.91);
 }
 p.texture(32000);
 const map=new T.CanvasTexture(p.image);map.colorSpace=T.SRGBColorSpace;return map;
}
