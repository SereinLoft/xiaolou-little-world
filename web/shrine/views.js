'use strict'
const views=H.views
function view(id,title,a,b,fov=48){views[id]={title,a,b,fov}}
view('all','全景',[-7,29,52],[0,2.2,.6],34)
view('slice','池畔剖面',[6,3.6,27],[0,-.65,14],44)
view('sando','鸟居与参道',[8.5,3.74,21],[9,2.94,4],49)
view('basin','手水舍',[3.144,5.037,-4.721],[2.035,4.397,-6.403],62)
view('hall','社殿',[7.22,5.51,-3.72],[9,5.297,-10.21],57)
view('fox','稻荷小径',[14,4.26,-5.658],[14,4.42,-12],57)
view('inariTunnel','稻荷 · 朱门之间',[14.18,3.923,-4.88],[13.962,4.171,-11.617],68)
view('gold','御神木与红毡长凳',[3,3.2,3.14],[-1.66,2.29,-3.39],59)
view('brook','小桥与枯山水',[3.2,4.4,9.84],[-2,.46,5.1],55)
view('gate','庭门与花台',[-15.76,5.94,19],[-10,1,9.88],58)
view('tart','甜点水池',[3.5,7.3,20.4],[0,0,12.13],48)
view('flowers','檐廊花摊',[-12.636,2.64,1.179],[-13.425,1.953,-.638],59)
view('room','画室全貌',[-10.39,12.26,2.39],[-9.98,1.37,-4.76],46)
view('sphere','观星球',[-10.42,1.926,-3.31],[-9,2.39,-6.3],51)
view('tea','画画与茶席',[-10.38,2.75,-1.93],[-11.95,1.1,-5.49],49)
view('canvas','画架旁',[-8.644,2.041,-1.168],[-6.935,1.823,-2.861],57)
view('desk','读书角',[-6.036,2.121,-6.489],[-6.86,1.548,-8.57],60)
view('out','从画室看庭院',[-10.707,2.576,-2.721],[1.934,1,12.238],58)
view('stars','圆形天窗',[-8.58,1.67,-4.64],[-9,5.898,-6.33],49)
view('perch','参道 · 横梁上的鸟',[8.72,6.61,16.45],[8.753,6.325,13.84],36)
view('drink','手水舍 · 水盆边',[1.49,4.68,-5.76],[2.42,4.269,-6.43],42)
view('lawn','庭院 · 草地上',[-3.13,.46,5.01],[-3.14,.22,3.33],42)
function frame(a,b,fov=48){
 H.skylight=b===views.stars.b
 camera.position.set(...a);camera.lookAt(...b);camera.fov=fov;camera.updateProjectionMatrix()
 uniforms.nearView.value=H.groups.far.visible=hypot(...a)<25
 uniforms.nearView.value=+H.groups.far.visible
 H.aim=b;H.angle=fov
}
H.view=id=>{let v=views[id];frame(v.a,v.b,v.fov)}

function eye(id){
 let a=anchors[id],b=a.pos.slice();b[1]+=a.pose==='sit'?.75:1
 frame(b,[b[0]+sin(a.yaw),b[1]+Math.tan(a.pitch),b[2]+cos(a.yaw)],60)
}
function cam(id){
 let a=anchors[id],[x,y,z]=a.pos
 let off={torii:[-1.2,3.41,6.54],shrine:[-1.201,2.754,3.714],bench:[1.89,2.21,3.5],haidenEave:[-1.99,2.27,2.53],temizuEave:[.256,1.9,1.212],temizuya:[1.381,2.39,2.951],inari:[0,1.826,3.647],reading:[-1.231,1.992,2.267],catIndoor:[1.87,1.673,1.706],engawa:[1.38,2.175,3.48],catEngawa:[-1.1,2.021,3.38],orrery:[-1.272,2.06,1.741],gate:[-.628,2.298,4],stairsTop:[-1.017,2.229,-2.583]}[id]||[-3.8*sin(a.yaw+.278),2.151,-3.8*cos(a.yaw+.278)]
 frame([x+off[0],y+off[1],z+off[2]],[x+.37*sin(a.yaw),y+({torii:2.97,shrine:1.674,orrery:1.487}[id]||.72),z+.37*cos(a.yaw)],54)
}
H.setup=async()=>{
 if(arg('cam') in anchors)cam(arg('cam'))
 if(arg('eye') in anchors)eye(arg('eye'))
 if(arg('figure') in anchors)await preview(arg('figure'),true,arg('cat')==='lap')
 if(arg('cat')&&arg('cat')!=='lap')H.cat.act(arg('cat'))
 if(arg('fox'))H.fox.act(arg('fox'))
 if(arg('koi'))H.koi[arg('koi')]?.()
 if(arg('crow'))H.crows.act('torii',arg('crow'))
 if(arg('sparrow'))arg('sparrow')==='scare'?H.sparrows.scare([8,6,14],3):H.sparrows.perch(arg('sparrow'))
 if(arg('shot'))await H.shoot(arg('shot'))
 if(arg('xiaolou')==='demo'){await H.xiaolou.load();H.xiaolou.play(H.xiaolou.itinerary,0,true)}
 if(arg('player'))await H.player.enter(arg('player'))
 H.controls?.()
}
