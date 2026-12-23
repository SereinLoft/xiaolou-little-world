'use strict'
const {anchors,nav,walkMeta:meta,stairs,length3}=ShrineMap,pts=nav.points
Object.assign(H,ShrineMap)
for(let [x,z,w,d,id] of [[-10.95,14.58,.3,.35,'庭门'],[-8.25,14.58,.3,.35,'庭门'],[-1.49,-5.62,1.4,1.4,'银杏'],[-5.45,11.9,.6,.6,'松'],[-11.58,3.1,.87,.87,'缸'],[-4.3,7.84,.71,.66,'凳'],[3.63,1.1,1.06,1.1,'钵'],[2.82,1.08,.99,.55,'水器'],[-4.69,-2.45,.75,.78,'望远镜'],[-4.124,.34,.77,.77,'雨链'],[-13.5,-4.47,.73,.73,'火钵'],[-1.4,-13,4.94,5.42,'林'],[8,-15.36,15,1.22,'杉木'],[12.57,-7.92,.13,5.37,'旗'],[15.46,-7.92,.14,5.44,'旗']])obstacle(x,z,w,d,0,9,id)
H.clearance=(x,y,z)=>{
 let dist=16-max(abs(x),abs(z)),why='边界'
 function keep(n,k){if(n<dist){dist=n;why=k}}
 for(let o of H.colliders)if(o.top>y+.033&&o.bottom<y+1.15)keep(hypot(max(abs(o.x-x)-o.w/2,0),max(abs(o.z-z)-o.d/2,0)),o.name)
 keep(hypot(x,z-pondZ)-pr-.25,'池岸')
 if(z> -4.2&&z<7.9&&abs(z-4.9)>.91&&abs(z-6.95)>.279)keep(abs(x-1.5)-.78,'溪')
 return {dist,why}
}
H.canWalk=(x,z,y,r=.222)=>{
 let h=H.floorAt(x,z)
 if(!Number.isFinite(h)||abs(h-y)>.208||H.clearance(x,h,z).dist<r)return false
 for(let [a,b] of [[-r,0],[r,0],[0,r],[0,-r]]){let l=H.floorAt(x+a,z+b);if(!Number.isFinite(l)||abs(l-h)>.37)return false}
 return true
}
H.slide=([x,y,z],dx,dz)=>{
 let n=Math.ceil(hypot(dx,dz)/.075)
 for(let j=0;j<n;j++){
 if(H.canWalk(x+dx/n,z,y))x+=dx/n
 y=H.floorAt(x,z)
 if(H.canWalk(x,z+dz/n,y))z+=dz/n
 y=H.floorAt(x,z)
 }
 return [x,y,z]
}

