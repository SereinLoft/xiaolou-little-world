'use strict'
// Small possessions carry the colours of one room out into the garden.
function details(){
 let g=H.groups.interior,a=H.groups.studio,b=H.groups.garden
 // Eaves and traces of the atelier
 for(let x of [-13.3,-6.3]){
 for(let j=0;j<5;j++)fall(a,x,5.143+j*.115,-8.757+j*.316,.911,.114,9,true)
 }
 let chime=group(a,-7.22,4.238,.145);sway(chime,.082,'x',4.9)
 line(chime,ink,[0,0,0],[0,-.346,0],.006)
 oval(chime,0x73d5cf,0,-.386,0,.128,.119,.128,null,18,water)
 ring(chime,gold,0,-.437,0,.119,.011)
 box(chime,rice,0,-.731,0,.092,.416,.014)
 for(let j=0;j<3;j++)oval(chime,red,0,-.61-j*.089,.009,.026,.027,.006)
 for(let i=0;i<17;i++)cyl(a,0xc18d51,-5.981,3.812-i*.043,-1.337,.019,1.172,.019,8,[0,0,P/2])
 cyl(a,cedar,-5.981,3.091,-1.337,.09,1.191,.09,14,[0,0,P/2])
 for(let i=0;i<7;i++){
 let z=-2.13-i*.931
 pot(a,choose([0xbb693e,0x6a8178,wood]),-4.39,.115,z,.182,.301)
 }
 box(a,wood,-5.49,.286,.29,.668,.417,.515)
 for(let s of sides){
 oval(b,0x845235,-10.12+.159*s,.118,2.556,.125,.059,.243,[0,-.12*s,0])
 oval(b,rice,-10.12+.159*s,.145,2.672,.128,.089,.123)
 }
 let bag=group(a,-5.93,.683,-.568)
 pot(bag,cedar,0,0,0,.311,.226);ring(bag,oak,0,.289,0,.29,.018,front)
 for(let i=0;i<14;i++)oval(bag,choose([wood,0x9e5031,0xc88544]),rnd(-.182,.173),rnd(.216,.325),rnd(-.168,.156),.066,.069,.067)
 line(a,bark,[-5.66,.74,-.533],[-5.317,1.876,-1.25],.027)
 line(a,red,[-5.66,.74,-.533],[-5.431,1.566,-1.03],.029,.179,14)
 for(let j=0;j<3;j++){
 pot(g,0x468782,-5.715,.724,-5.48+j*.496,.164,.251)
 for(let i=0;i<8;i++)oval(g,pine,-5.712+.156*cos(i),1.136,-5.47+j*.496+.173*sin(i),.065,.239,.067,[.73*sin(i),0,-.783*cos(i)],8)
 }
 for(let j=0;j<12;j++){let v=j*.207;line(g,bark,[-5.72,1.037,-4.548],[-5.793-.419*sin(v),1.163+v*.517,-4.534+.109*cos(v)],.009);leaf(g,-5.793-.419*sin(v),1.163+v*.517,-4.534+.109*cos(v),.195,j,false,-.856)}
 let light=source(g,-13.842,1.239,-8.615,.14)
 box(g,light,-13.842,1.15,-8.615,.361,.742,.361)
 for(let s of sides)for(let j of sides)box(g,bark,-13.842+s*.183,1.15,-8.615+j*.183,.036,.764,.038)
 for(let y of [.797,1.544])box(g,wood,-13.842,y,-8.615,.474,.071,.474)
 paper(a,-10.897,3.492,-1.104,.884,.48)
 for(let i=0;i<4;i++){
 let x=-7.501+i*.427
 print(g,drawing(i%2?'stars':'garden'),-5.398,2.487+.251*sin(i),-3.959+i*.57,.499,.613,[0,-P/2,-.117+.085*i])
 box(g,0xefc88c,-5.421,2.778+.251*sin(i),-3.959+i*.57,.016,.059,.226)
 box(g,oak,-5.588,1.23,-3.87+i*.334,.069,.958,.638,[0,0,-.269])
 }
 let apron=group(g,-5.468,2.943,-2.036,-P/2)
 ring(apron,oak,0,0,0,.173,.016,front)
 box(apron,0x637e8c,0,-.556,0,.55,.937,.081)
 for(let i=0;i<9;i++)oval(apron,choose([rice,peach,red]),rnd(-.219,.19),rnd(-.863,-.323),.052,.018,.039,.01)
 box(apron,wine,-.371,-.412,0,.117,1.187,.083)
 for(let i=0;i<4;i++){
 let x=-6.844+i*.188
 box(g,ink,x,.751,-2.17,.172,.052,.259)
 for(let j=0;j<2;j++)box(g,choose([red,pine,peach,metal]),x,.79,-2.221+j*.118,.135,.024,.088)
 line(g,cedar,[-7.486+i*.046,.747,-2.066],[-7.612+i*.037,.742,-2.298],.009)
 }
 for(let i=0;i<11;i++)oval(g,white,-7.28+rnd(-.139,.115),.736,-2.135+rnd(-.074,.116),.023,.009,.007)
 cyl(g,rice,-12.77,1.142,-5.153,.131,.053)
 for(let i=0;i<3;i++)oval(g,[0xf298a3,0x869f59,rice][i],-12.844+.081*i,1.197,-5.153,.055,.054,.056)
 // The stall: pruners, paper rolls, tying twine and reflected flowers.
 let p=group(a,-11.834,.716,-.892)
 pot(p,metal,0,0,0,.159,.298);line(p,metal,[0,.178,0],[.339,.38,0],.046,.031);ring(p,metal,0,.303,0,.126,.017,front)
 for(let i=0;i<3;i++)cyl(p,cedar,-.226,.081,.35+i*.096,.044,.426,.044,12,[0,0,P/2])
 for(let j=0;j<4;j++){
 let flowers=group(a,-14.426+.621*j,4.02,-1.034);sway(flowers,.054,'z',4)
 for(let l=0;l<6;l++){
 let end=[rnd(-.12,.12),rnd(-.813,-.51),rnd(-.061,.07)]
 line(flowers,0xb1a159,[0,0,0],end,.009);burst(flowers,choose([0xffb531,0xca7867,0xa798be]),...end,.065)
 }
 }
 for(let j=0;j<6;j++){
 let x=-14.311+j*.424
 for(let i=0;i<11;i++){
 let h=rnd(2.068,2.552),z=-.548+rnd(-.131,.15),u=x+rnd(-.209,.211)
 line(a,pine,[x,1.913,-.651],[u,h,z],.009)
 let c=[0xf76b70,0xf8a12e,0x996aca,0xfef4be,0xd42f37,0x9274ce][j]
 if(j===5){
 for(let l=0;l<7;l++)oval(a,c,u,h-.16+l*.037,z,.055-l*.004,.043,.044)
 }else{
 let bloom=group(a,u,h,z);bloom.rotation.x=rnd(.391,1.26);burst(bloom,c,0,0,0,rnd(.061,.112),j===0?7:j===1?13:9,j%3+1)
 }
 oval(a,c,u,h,-1.623,.087,.081,.038,null,7,glass)
 }
 }
 for(let s of sides){ring(a,metal,-12.019+s*.044,1.574,-.366,.036,.008);line(a,metal,[-12.019+s*.044,1.575,-.405],[-12.019-s*.069,1.579,-.58],.006)}
 for(let i=0;i<6;i++)ring(a,cedar,-14.583,.718+i*.015,-.015,.092,.012)
 fall(a,-13.377,.687,.139,1.279,.228,27)
 // Garden edges
 line(b,cedar,[-3.908,.247,-1.536],[-3.601,1.47,-2.476],.021)
 line(b,0xce9e4a,[-4.022,.071,-1.266],[-3.869,.481,-1.74],.178,.045)
 line(b,0xbe995f,[-5.756,.124,9.719],[-6.177,.284,11.171],.03)
 for(let i=0;i<8;i++)line(b,cedar,[-5.533-.074*i,.151,9.719],[-5.533-.074*i,.086,9.621],.012)
 for(let i=0;i<32;i++){
 let x=choose([-5.61,3.63,5.511,-12.412])+rnd(-.43,.43),z=choose([3.346,7.047,11.463])+rnd(-.32,.34)
 if(x>5&&z<8)continue
 cyl(b,rice,x,.087,z,.026,.179);oval(b,choose([0xee8654,wine,rice]),x,.18,z,.092,.061,.091)
 }
 for(let j=0;j<14;j++){
 let x=j<9?rnd(-15.4,-12.41):rnd(-7.559,-5.958),z=rnd(13.86,14.693)
 oval(b,pine,x,.523,z,.52,rnd(.46,.917),.4)
 for(let i=0;i<5;i++)burst(b,0xfc8090,x+rnd(-.34,.34),rnd(.754,1.089),z-.218,.098)
 }
 for(let i=0;i<18;i++){
 let x=rnd(-4.599,-3.451),z=rnd(8.594,9.37)
 for(let j=0;j<6;j++){
 let v=j*2.39,t=rnd(.432,1.044),tip=[x+sin(v)*.211,t,z+cos(v)*.315]
 line(b,[0xb6ad64,3],[x,0,z],tip,.012,.004);oval(b,[0xffebb7,3],...tip,.028,.173,.028,[cos(v)*.49,0,-sin(v)*.49],7)
 }}
 for(let j=0;j<50;j++){
 let z=rnd(-3.27,3.92),x=choose([.364,2.678])+rnd(-.119,.139)
 for(let i=0;i<6;i++){
 let a=U*i/6
 oval(b,pine,x+.118*sin(a),.136,z+.118*cos(a),.035,.212,.037,[.947*cos(a),0,-.947*sin(a)],7)
 }
 }
 // A moving row of light on streambed pebbles and the rain chain.
 for(let i=0;i<42;i++)slab(b,choose([rock,stone]),1.486+rnd(-.543,.543),.047,rnd(-3,7.27),.117,.047,.136,8)
 for(let j=0;j<8;j++){
 let x=-3.9+.967*j
 for(let i=0;i<12;i++)oval(b,0xffc256,x+rnd(-.213,.157),.106,pondZ-sqrt(pr*pr-x*x)-.32+rnd(-.08,.08),.023,.013,.024,null,5)
 }
}

function illumination(){
 let map=canvasMap((ctx,w,h)=>{
 let gr=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
 for(let [s,a] of [[0,1],[.14,.63],[.35,.287],[.59,.09],[1,0]])gr.addColorStop(s,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=gr;ctx.fillRect(0,0,w,h)
 },128,128)
 function bloom(pos,r,c){
 let b=new T.Sprite(new T.SpriteMaterial({map,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 b.position.copy(pos);b.scale.set(r,r,1);b.layers.set(1);H.groups.fx.add(b)
 return b
 }
 let ball=bloom(V(-9,2.362,-6.3),4.173,0x7be7ff)
 let lights=lamps.map(a=>bloom(a,1.613,0xff9b37))
 let starMap=group(H.groups.interior,-8.942,2.562,-9.021)
 for(let i=0;i<19;i++){
 let x=rnd(-3.59,3.3),y=rnd(0,1.37)
 let p=[x,y,0]
 oval(starMap,blue,...p,.018,.018,.019)
 }
 tick(t=>{
 for(let [i,o] of lights.entries()){
 let amt=uniforms.lamp.value
 o.material.opacity=(.144+.63*amt+.22*S.mist)*clamp(2*amt-(uniforms.lights.value[i]?.w||0))
 o.position.copy(lamps[i]).addScaledVector(camera.position.clone().sub(lamps[i]).normalize(),.304)
 }
 starMap.position.x=-9+.23*sin(t*.35)
 ball.position.set(-9,2.362,-6.3);ball.position.addScaledVector(camera.position.clone().sub(ball.position).normalize(),.51)
 ball.material.opacity=.41+.09*S.night+.08*sin(t)
 })
}
function starPool(){
 // A brass whale suspended beneath a miniature moving star chart.
 let p=group(H.groups.garden,3.618,0,2.79)
 let astrolabe=group(p,0,1.434,0)
 for(let s of sides){
 line(p,wood,[.529*s,0,0],[.529*s,1.86,0],.042)
 line(p,brass,[.529*s,1.497,0],[.38*s,1.451,0],.018)
 }
 ring(astrolabe,brass,0,0,0,.429,.029,front)
 for(let j=0;j<7;j++){
 let a=j*U/7,x=.353*sin(a),y=.354*cos(a)
 oval(astrolabe,blue,x,y,0,.026,.026,.027)
 line(astrolabe,gold,[x,y,0],[.354*sin(a+U/7),.354*cos(a+U/7),0],.004)
 }
 let whale=group(astrolabe)
 oval(whale,0x335f88,0,0,0,.177,.119,.082,null,24)
 oval(whale,rice,-.021,-.053,.012,.148,.068,.075)
 line(whale,0x335f88,[.087,0,0],[.246,.073,0],.083,.013,16)
 for(let s of sides){oval(whale,0x335f88,.239+s*.039,.101,0,.058,.026,.024,[0,0,.516*s]);oval(whale,ink,-.101,.012,.069*s,.012,.014,.009)}
 box(p,wood,0,1.912,0,1.21,.07,.106);line(p,brass,[0,1.941,0],[0,1.57,0],.005)
 let k=group(p,0,.564,0)
 ring(k,brass,0,0,0,.411,.026);cyl(k,aqua,0,-.031,0,.391,.027)
 cyl(p,stone,0,.271,0,.259,.526,.407)
 for(let j=0;j<7;j++)oval(k,blue,.283*sin(j*U/7),.013,.28*cos(j*U/7),.021,.006,.022)
 tick(t=>{astrolabe.rotation.z=.21*sin(t*.671);whale.rotation.z=.103*cos(t*.83);k.rotation.y=t*.226})
 obstacle(3.618,2.79,1.124,.874,0,1.98,'星鲸水盘')
 view('whale','星鲸水盘',[3.996,1.488,4.674],[3.611,1.181,2.79],51)
}

