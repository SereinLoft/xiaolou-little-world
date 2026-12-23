'use strict'
function cabinView(i=0,d=0){
 let g=fleet[i].g,cam=g.localToWorld(V(.026,1.931,-1.289+d*.237)),dest=g.localToWorld(V(-.019,1.719,1.091))
 frameAt(cam.toArray(),dest.toArray(),47)
}
const details=H.details={
 'cabin-white':()=>cabinView(0),
 'cabin-red':()=>cabinView(1),
 hall:()=>frameAt([-2.432,1.12,-8.184],[-2.204,1.294,-12.599],47),
 lounge:()=>frameAt([4.984,1.449,-8.388],[5.046,1.207,-12.823],44),
 deep:()=>frameAt([2.536,-2.035,17.663],[2.043,-3.138,12.683],48),
 cases:()=>frameAt([2.022,1.452,-4.703],[4.063,.264,-6.65],43),
 nets:()=>frameAt([-7.771,2.065,6.22],[-11.344,1.573,4.637],49),
 cat:()=>frameAt([-10.495,.423,7.981],[-10.761,.152,8.913],36)
}
films.tour={duration:60,frame(t){
 let [i,u,f]=shotTime(t,[0,5,10,15,20,25,30,35,40,45,50,55,60])
 H.setHour(14);H.setWeather('sunshower',{transition:0})
 H.boat.setTrip(t<50?1e6:t-(t-50)*6.974)
 H.cat.curlAt(H.cat.home);H.cat.look(21.313)
 if(i===2&&u>=2)H.gulls.birds[0].start=12
 update(t)
 switch(i){
 case 0:fullView(.561-.127*f,1.021-f*.296);break
 case 1:frameAt([5.836-2.411*f,2.115,8.993-6.991*f],[-4,.3,5.191-5.741*f],43);break
 case 2:
 frameAt([-4.91-.391*f,1.241,2.308-.414*f],H.gulls.birds[0].g.position.clone().add(V(0,.155,0)).toArray(),32)
 if(u>=2&&H.gulls.birds[0].start<0)H.gulls.scare([-6.36,.7,1.04],1.21)
 break
 case 3:frameAt([1.473+f,1.413,-4.849],[4.032,.281,-6.637],44);break
 case 4:
 frameAt([-10.353-f*.192,.449-.058*f,7.852+.188*f],[-10.751,.163,8.916],36)
 H.cat.look(21.313)
 break
 case 5:frameAt([-7.127,2.478,7.572-4.172*f],[-11.388,1.861,4.971-.72*f],51);break
 case 6:cabinView(0,f);break
 case 7:frameAt([-3.78+2.2*f,1.177,-7.953-.46*f],[-2.214,1.193,-12.267],45);break
 case 8:frameAt([4.733+.576*f,1.345,-8.49],[4.91,1.313,-12.37],45);break
 case 9:frameAt([1.371+3.414*f,mix(-.623,-2.966,smooth(f)),18.168],[1.297+2.181*f,-2.498-.806*f,12.645],46);break
 case 10:frameAt([6.171+f*1.647,3.251,13.62],[11.749,2.47,2.651],44);break
 case 11:{
 let p=H.boat.group.position.toArray()
 frameAt(add(p,[6.427+5*f,5.873+10*f,8.556]),add(p,[.87,1.273,-2.43-f*5]),45)
 }
 }
}}

