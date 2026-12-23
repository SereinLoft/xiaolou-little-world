import {rooms} from './plan.js';
const paths={
 house:'M2 11 12 3 22 11M5 9v12h14V9M12 10v8m-4-4h8M10 12l4 4m0-4-4 4M17 6V3h2v5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9h4m6 0h4M5 13h3m7 0h3',
 moon:'M18 14A9 9 0 0 1 9 3a9.4 9.4 0 1 0 12 11zM17 3v6m-3-3h6',
 day:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 dusk:'M2 15h20M5 18h14m-10 3h6M6 15a6 6 0 0 1 12 0M12 2v4m-9 0 3 2m15-2-3 2',
 sofa:'M5 10V7q0-3 3-3h8q3 0 3 3v3M7 14V12a2.5 2.5 0 0 0-5 0v6h20v-6a2.5 2.5 0 0 0-5 0v2H7M5 18v2m14-2v2',
 palette:'M21 9C19-1 0 1 2 14q1 7 10 7c6 0 0-6 4-7q6 0 5-5ZM6 12h1m1-4h1m3-2h1m3 2h1',
 sprout:'M12 21v-8C11 8 7 7 2 7q0 9 10 9M12 13Q12 3 22 3 22 13 12 13M6 21h12',
 flower:'M12 9c-6-10-12 2-4 3-10 6 2 12 4 4 5 9 13-2 4-4 9-4 1-13-4-3ZM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 mail:'M2 5h20v14H2zM2 6l10 8L22 6M3 18l6-6m12 6-6-6',
 star:'M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10ZM20 2v4m-2-2h4',
 steps:'M7 3C2 2 2 12 4 12h5q2-8-2-9ZM4 15h5v2q-2 4-5 0zM17 7q-4 1-2 9h5q2-9-3-9ZM15 19h5q0 5-5 2Z',
 map:'M2 5l6-2 8 2 6-2v16l-6 2-8-2-6 2zM8 3v16M16 5v16',
 help:'M22 12A10 10 0 1 0 2 12a10 10 0 1 0 20 0ZM9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.3',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',redo:'M3 10a9 9 0 1 1 2 8M3 4v6h6'
};
export function icon(k){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
export function chart(jump){
 for(const node of document.querySelectorAll('[data-icon]'))node.outerHTML=icon(node.dataset.icon);
 const map=document.querySelector('#houseplan');
 const centers=[[4,2.79],[9.7,1.91],[9.7,5.673],[13.63,3.95],[4,6.54],[5.57,10.54],[13,8.83],[13.4,12.416]];
 const art=[
 '<rect width="1580" height="1460" fill="#112e3a"/>',
 '<rect x="28" y="798" width="1526" height="635" rx="89" fill="#3a7771"/>',
 '<path d="M1160 810Q1235 1030 1050 1072L845 1165Q645 1163 588 1262L312 1280" stroke="#93cfd3" stroke-width="65" fill="none"/>',
 '<ellipse cx="295" cy="1274" rx="154" ry="101" fill="#74b5c4"/>',
 '<path d="M364 750Q361 881 487 936L733 1089 842 1101 891 1245Q1043 1324 1241 1251M891 1245Q1164 1124 1298 931" stroke="#efd690" stroke-width="21" stroke-linecap="round" fill="none" stroke-dasharray="8 43"/>',
 '<path d="M845 1095L878 1224" stroke="#d2945e" stroke-width="87"/>',
 '<g stroke="#f2cd93" stroke-width="6" fill="#396f76"><rect x="1176" y="769" width="248" height="180" rx="37"/><circle cx="1346" cy="1245" r="139"/></g>'
 ];
 for(const [x,y] of [[120,879],[198,999],[725,922],[948,883],[519,1329],[1490,1024],[1120,1373]]){
   art.push('<circle cx="'+x+'" cy="'+y+'" r="61" fill="#234f46"/>');
   for(let j=0;j<9;j++)art.push('<circle cx="'+(x+43*Math.cos(j*2.4))+'" cy="'+(y+36*Math.sin(j*2.4))+'" r="'+(12+j%3*5)+'" fill="'+['#79ae83','#f4b28d','#e8ce78'][j%3]+'"/>');
 }
 const block=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="19" stroke="#e7ca96" stroke-width="4" fill="'+c+'"/>';
 for(const v of [[32,30,734,503,'#90634b'],[778,30,384,326,'#875341'],[778,369,384,398,'#655776'],[1175,30,374,737,'#94634d'],[32,546,734,220,'#477777'],[189,368,288,92,'#d19469'],[244,106,192,52,'#654533'],[846,489,221,173,'#b392ac'],[898,120,99,138,'#694439'],[1423,449,74,260,'#68473e']])art.push(block(...v));
 art.push('<path d="M412 500h109M742 300h60m-60 134h60m210-72h80m43-67h70m-70 358h70M340 768h88" stroke="#ffdd9c" stroke-width="17" stroke-linecap="round"/>');
 // A little plan of the actual furniture, with the same river and bridge as the walk.
 art.push(`<defs>
   <pattern id="wood" width="131" height="32" patternUnits="userSpaceOnUse"><path d="M0 31H131 M77 31V0" stroke="#ffe0a2" stroke-opacity=".12" fill="none" stroke-width="2"/></pattern>
   <pattern id="tiles" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M27 4 51 27 27 51 4 27Z" fill="none" stroke="#fbdb9f" stroke-opacity=".28" stroke-width="4"/></pattern>
   <radialGradient id="lamp"><stop stop-color="#ffdc77" stop-opacity=".88"/><stop offset="1" stop-color="#fb9352" stop-opacity="0"/></radialGradient>
   <g id="flowerpot"><circle r="32" fill="#513634"/><circle r="29" fill="#c67d48"/><path d="M0 0Q-55 8-45-33Q-11-42 0 0Q5-47 37-39Q45-7 0 0Q34-6 39 28Q4 42 0 0Q-39 41-40 4Z" fill="#83b276" stroke="#386c5a" stroke-width="4"/><circle r="11" fill="#ffdb76"/></g>
   <path id="starlet" d="M0-21Q4-4 21 0Q4 4 0 21Q-4 4-21 0Q-4-4 0-21" fill="#ffedaf"/>
 </defs>
 <rect x="33" y="33" width="1514" height="733" fill="url(#wood)"/>
 <rect x="39" y="552" width="717" height="207" fill="url(#tiles)"/>
 <path d="M47 159V343 M890 46H1050 M1292 46H1451M877 750H1031" stroke="#8ecada" stroke-width="25" stroke-linecap="round"/>
 <g stroke="#f0ba7e" stroke-width="5" fill="#753c35"><rect x="213" y="381" width="91" height="63" rx="16"/><rect x="314" y="381" width="131" height="63" rx="16"/><path d="M1035 92H1122V269H1035ZM796 99H865V211H796ZM867 494H887V657H867"/><path d="M1049 110h61m-61 34h61m-61 34h61m-61 34h61m-61 34h61"/></g>
 <path d="M141 342V218 M1477 149v81m-27-27h54M1200 875h195M1347 1163v160m-80-80h160" stroke="#fec189" stroke-width="9" stroke-linecap="round"/>
 <circle cx="1472" cy="596" r="27" fill="#9cd5c7"/><circle cx="1472" cy="510" r="25" fill="#ff885d"/>
 <path d="M240 1259c21-39 64-22 100-5q26 12 44-4q-11-18-4-30q23 4 26 24q23-18 37-8q-9 20-35 24q-62 61-148 38q-35-10-20-39" fill="#4d779a" stroke="#dff5ea" stroke-width="5"/>
 <path d="M264 1265q8 9 17 0" fill="none" stroke="#183959" stroke-width="5"/>
 <g fill="none" stroke="#ffd292" stroke-width="7"><circle cx="144" cy="657" r="45"/><circle cx="144" cy="657" r="34"/>
 <path d="M505 89h146v63H505zM653 438v-66m-33 33h66M1351 105v119m-61-54h119 M269 486h100m-50-19v36"/></g>`);
 for(const [x,y] of [[98,100],[133,453],[695,458],[819,297],[824,711],[1234,694],[1230,94],[1489,702],[596,699],[692,618],[1186,880],[1425,943],[947,1321],[1231,1351]])art.push('<use href="#flowerpot" x="'+x+'" y="'+y+'"/>');
 for(const [x,y] of [[519,406],[839,83],[1112,680],[1261,280],[231,617],[784,1039],[923,1192],[1249,793],[1400,1141],[274,1196]]){
   art.push('<circle class="maplight" cx="'+x+'" cy="'+y+'" r="103" fill="url(#lamp)"/><use href="#starlet" x="'+x+'" y="'+y+'"/>');
 }
 map.innerHTML='<svg viewBox="0 0 1580 1460">'+art.join('')+'</svg>';
 Object.entries(rooms).forEach(([id,r],i)=>{
   for(const host of [map,document.querySelector('#places')]){
     const b=document.createElement('button');b.innerHTML=icon(r.icon)+r.name;b.dataset.place=id;
     if(host===map){b.style.left=centers[i][0]/15.8*100+'%';b.style.top=centers[i][1]/14.6*100+'%'}
     b.onclick=()=>{document.querySelector('#map').close();jump(id)};host.append(b);
   }
 });
}
