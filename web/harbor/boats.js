'use strict'
function hull(g,L,W,c,rail=milk){
 // Lofted sections from transom to raised bow. Port and starboard sides share a keel.
 const stations=[[-.5,.735,0],[-.393,.943,0],[-.17,1,0],[.171,.979,.012],[.32,.797,.054],[.43,.48,.126],[.5,.024,.277]]
 let edges=[[-.436,.564],[-.14,.86],[.115,.968],[.186,.994],[.62,1],[.68,1.02]]
 let vertex=(s,i,k)=>[s*W*.5*stations[i][1]*edges[k][1],edges[k][0]+stations[i][2],L*stations[i][0]]
 function panel(col,a,b,c,d){
 let g0=new T.BufferGeometry()
 g0.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d,...c,...b,...a,...d,...c,...a],3))
 g0.computeVertexNormals();mesh(g,g0,col)
 }
 for(let i=0;i<6;i++){
 for(let k=0;k<5;k++)for(let s of [-1,1])panel([0x26505c,c,0xe55d3b,white,rail][k],vertex(s,i,k),vertex(s,i+1,k),vertex(s,i+1,k+1),vertex(s,i,k+1))
 panel(0xe3d5b8,...[vertex(-1,i,4),vertex(1,i,4),vertex(1,i+1,4),vertex(-1,i+1,4)])
 for(let s of [-1,1])bar(g,ink,vertex(s,i,5),vertex(s,i+1,5),.034)
 }
 for(let i of [0,6])panel(white,vertex(-1,i,0),vertex(1,i,0),vertex(1,i,5),vertex(-1,i,5))
 for(let s of [-1,1])for(let i=0;i<19;i++){
 let x=W/2,y=rnd(.266,.561),z=rnd(-.205,.16)*L
 oval(g,pick([0xc58956,0xac6548,0xdab893]),s*x*(.989-.014*abs(z)),y,z,.014,rnd(.017,.067),rnd(.008,.051),true)
 }
}
function wheel(p,x,y,z){
 let g=group(p,x,y,z)
 ring(g,teak,0,0,0,.223,.029)
 for(let i=0;i<8;i++){
 let a=i*pi/4
 bar(g,brass,[0,0,0],[sin(a)*.238,cos(a)*.238,0],.012)
 bar(g,0x844828,[sin(a)*.225,cos(a)*.225,0],[sin(a)*.278,cos(a)*.278,0],.019)
 }
 cyl(g,brass,0,0,0,.068,.108).rotation.x=pi/2
}
function radar(g,x,y,z){
 let m=paint(white,sheet(256,192,(a,w,h)=>{
 a.fillStyle='#11414d';a.fillRect(0,0,w,h);a.strokeStyle='#6cdac2';a.lineWidth=2
 for(let i=1;i<=4;i++){a.beginPath();a.arc(101,98,i*21,0,tau);a.stroke()}
 for(let j=0;j<6;j++){a.beginPath();a.moveTo(101,98);a.lineTo(101+87*sin(j*pi/3),98+87*cos(j*pi/3));a.stroke()}
 a.fillStyle='#88db7b88';a.beginPath();a.moveTo(101,98);a.arc(101,98,82,-1.56,-.663);a.fill()
 for(let j=0;j<9;j++){a.fillStyle='#ffbf43';a.fillRect(rnd(42,169),rnd(40,148),6,6)}
 a.fillStyle='#fff58d';a.font='17px monospace';a.fillText('SONAR',194,34);a.fillText('18.4',195,79);a.fillText('12kn',195,128)
 }))
 m.emissiveMap=m.map;m.emissive.set(0xbefce9)
 box(g,ink,x,y,z,.421,.343,.124)
 plane(g,m,x,y,z+.066,.379,.281)
}
function cabin(g,c,idx){
 // Local cabin faces aft, with a clear open doorway behind the bench.
 let h=group(g,0,.639,.42,pi)
 box(h,0xb67a49,0,.016,0,1.882,.041,2.18)
 for(let j=-4;j<=4;j++)box(h,0xe3ab71,j*.207,.045,0,.192,.019,2.148)
 for(let s of [-1,1]){
 box(h,milk,s*.915,.416,0,.082,.831,2.184)
 box(h,c,s*.961,.762,0,.024,.106,2.17)
 for(let z of [-1.061,.054,1.051])box(h,white,s*.914,1.371,z,.086,1.289,.102)
 for(let z of [-.516,.552])lattice(group(h,s*.911,0,z,pi/2),0,1.389,0,1.01,1.104)
 box(h,white,s*.779,.417,1.053,.274,.815,.093)
 box(h,white,s*.667,1.361,1.053,.054,1.213,.065)
 lattice(h,s*.777,1.371,1.053,.219,1.152)
 }
 box(h,white,0,.415,-1.061,1.844,.829,.086)
 lattice(h,0,1.388,-1.058,1.772,1.128);box(h,white,0,1.4,-1.064,.06,1.228,.075)
 box(h,ink,0,1.953,0,2.073,.088,2.562)
 box(h,c,0,2.012,0,2.105,.078,2.591);box(h,white,0,2.091,0,2.063,.094,2.53)
 lamp(h,0,1.878,-.331,.543,7+idx)
 box(h,0x226273,-.021,.345,-.753,1.636,.593,.582)
 box(h,teak,0,.685,-.751,1.747,.093,.722)
 bar(h,steel,[-.149,.731,-.582],[-.149,.969,-.284],.049)
 wheel(h,-.149,.988,-.253);radar(h,-.45,1.248,-.83)
 label(h,.333,1.277,-.977,.527,.625,'潮 汐 表|満  5:03|干 11:36|満 17:15')
 box(h,red,.331,1.584,-.949,.113,.06,.025)
 let map=paint(white,sheet(240,264,(a,w,h)=>{
 a.fillStyle='#abe0e0';a.fillRect(0,0,w,h);a.fillStyle='#ffe7aa'
 for(let i=0;i<33;i++){a.beginPath();a.arc(rnd(0,85),rnd(0,264),rnd(6,44),0,tau);a.fill()}
 a.strokeStyle='#f37059';a.lineWidth=4;a.setLineDash([7,7]);a.beginPath();a.moveTo(93,44);a.lineTo(212,99);a.lineTo(148,243);a.stroke()
 }))
 plane(h,map,-.623,.734,-.654,.353,.46,0,-pi/2)
 flask(h,.598,.732,-.681);cyl(h,milk,.366,.806,-.516,.059,.143,.079);ring(h,red,.366,.88,-.516,.076,.009,pi/2)
 ring(h,milk,.438,.813,-.511,.044,.012)
 // Folded yellow slicker on a hook
 let coat=group(h,.663,.854,.515,-.573)
 bar(coat,steel,[0,.82,-.213],[0,.82,0]);ring(coat,brass,0,.794,0,.056,.012)
 cyl(coat,0xffbd12,0,.341,0,.205,.711,.149,9).scale.z*=.51
 oval(coat,0xfbd342,0,.681,-.051,.158,.155,.1)
 for(let k of [-1,1])box(coat,0xffc526,k*.193,.369,0,.132,.484,.112,0,0,k*.181)
 box(coat,0xfbeebb,0,.375,.097,.023,.618,.022)
 for(let i=0;i<4;i++)oval(coat,ink,.037,.161+i*.115,.093,.009)
 let charm=group(h,-.64,1.519,.294,.26)
 line(charm,red,[[0,.389,0],[.067,.157,0],[0,.065,0]],.009)
 label(charm,0,0,0,.138,.21,'安|全','#c53625','#ffe893')
 let photo=group(h,-.654,1.193,.227,.48);photo.rotation.z=.11
 box(photo,milk,0,0,0,.303,.236,.02);box(photo,seaBlue,0,.008,.013,.27,.17,.012)
 oval(photo,silver,.017,.01,.027,.096,.049,.014);oval(photo,ink,.064,.026,.043,.01)
 box(photo,milk,-.084,.01,.026,.057,.057,.014,0,0,.71)
 // Radar dome and canopy
 cyl(h,steel,.39,2.839,-.113,.042,1.49)
 bar(h,milk,[-.34,3.304,-.112],[.833,3.304,-.112],.045)
 cyl(h,white,-.381,2.342,-.59,.214,.447,.181)
 oval(h,white,-.381,2.569,-.59,.189,.116,.189)
 for(let i of [-1,1]){
 bar(h,ink,[i*.659,2.11,0],[i*.721,3.78,-.213],.012)
 bar(h,silver,[i*.974,.052,1.704],[i*.974,1.918,1.704],.029)
 bar(h,silver,[i*.974,1.918,1.704],[i*.91,2,1],.029)
 oval(h,i===1?red:0x008878,i*.94,2.193,.937,.089,.074,.077)
 }
 bar(h,silver,[-.974,1.918,1.704],[.974,1.918,1.704],.029)
 box(h,0xe9dfbb,0,1.959,1.461,1.85,.053,.68)
}
function dinghy(p,c,L,W,hasCabin=false,id=0){
 let g=group(p);hull(g,L,W,c)
 for(let i of [-1,1]){
 for(let j of [-.274,.113,.294]){
 let x=i*(W*.498+.044)*(j>.26?.863:1)
 ring(g,ink,x,.357,j*L,.185,.071,0,pi/2)
 line(g,honey,[[x,.515,j*L],[x,.763,j*L+.037],[x*.819,.654,j*L+.11]],.016)
 }
 if(hasCabin){
 lifering(g,i*W*.526,.637,.071,i*pi/2,.25)
 for(let a of [.267,.372,.46])cyl(g,silver,i*W*(.91-a*1.38)*.418,.96,a*L,.023,.614)
 line(g,silver,[[i*W*.446,1.266,L*.235],[i*W*.359,1.306,L*.347],[i*W*.187,1.339,L*.467],[0,1.338,L*.492]],.027)
 label(g,i*W*.5,.405,.943,1.145,.264,id?'汐見  218':'白 波 丸   07','#fffbee','#2c515c',i*pi/2)
 }
 }
 if(hasCabin)cabin(g,c,id)
 else for(let j of [-1,0,1])box(g,teak,0,.723,j*L*.231,W*.818,.124,.326)
 return g
}
const fleet=[]
;(()=>{
 for(let [i,x,z,l,w,a,c] of [[0,-4.02,7.01,7.12,2.422,pi,0x29788f],[1,-4.31,-1.662,6.85,2.37,0,0xc44333],[2,.382,-4.417,5.111,1.699,1.571,0x3679a8],[3,.117,-1.809,4.67,1.592,1.43,0x318878]]){
 let g=dinghy(boats,c,l,w,i<2,i);g.position.set(x,-1,z);g.rotation.y=a
 if(!i){
 for(let side of [-1,1])bench(g,side*.582,.62,-1.889,.615,pi,false)
 box(g,0x246e7b,0,.748,-3.04,1.35,.215,.459)
 }else{
 crate(g,0,.628,-l*.286,true);pail(g,.423,.628,-l*.368,flame,.15)
 lifering(g,-.293,.854,-l*.411,pi,.198)
 }
 bake(g)
 fleet.push({g,x,z,a,l,w})
 }
 for(let j=0;j<3;j++){
 let x=3.65+1.268*j,z=6.68+sin(j*5)*1.645,g=group(boats,x,-1,z)
 oval(g,flame,0,.067,0,.299,.288,.296)
 cyl(g,milk,0,.139,0,.293,.106,.261)
 ring(g,steel,0,.39,0,.077,.022)
 label(g,0,.119,.299,.234,.138,'0'+(j+2),'#fbf2cd','#6a7365')
 bake(g);tick(t=>{let wake=H.waveAt?.(x,z)||0;g.rotation.z=.11*sin(t*1.69+j)+.35*wake;g.position.y=-1+.049*sin(2*t+j)+wake*.139})
 }
 tick(t=>{
 for(let [i,{g,x,z,a}] of fleet.entries()){
 if(!i&&H.boat)continue
 let wake=H.waveAt?.(x,z)||0
 g.position.y=-1+.036*sin(t*1.32+i*4.57)+.06*wake
 g.rotation.set(.016*cos(t+i*3),a+.014*sin(.51*t+i),.025*sin(t*1.53+i*1.83)+wake*.074,'YXZ')
 }
 })
})()

