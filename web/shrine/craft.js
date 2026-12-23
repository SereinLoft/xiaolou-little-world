'use strict'
// Transport the section plane down a spline. Radii belong to the control points.
function sweep(g,c,knots,steps=26,slices=14,aspect=1,grain=0){
 const path=new T.CatmullRomCurve3(knots.map(([x,y,z])=>V(x,y,z))),v=[],faces=[]
 let normal=V(1,0,0)
 for(let i=0;i<=steps;i++){
 let u=i/steps,p=path.getPoint(u),axis=path.getTangent(u),t=u*(knots.length-1),j=min(floor(t),knots.length-2)
 if(abs(normal.dot(axis))>.987)normal=V(0,0,1)
 let other=V().crossVectors(axis,normal).normalize();normal.crossVectors(other,axis).normalize()
 let radius=mix(knots[j][3],knots[j+1][3],t-j)
 for(let k=0;k<slices;k++){
 let a=k*U/slices,r=radius*(1+grain*(sin(5*a+u*2.7)+.57*sin(9*a-u)))
 let n=v.length,l=n+1-(k===slices-1?slices:0)
 v.push(p.clone().addScaledVector(normal,cos(a)*r).addScaledVector(other,sin(a)*r*aspect).toArray())
 if(i)faces.push(n-slices,l-slices,n,l-slices,l,n)
 }
 }
 add(g,meshGeo(v,faces),c)
}
function sacredTree(g,x,y,z){
 let tree=group(g,x,y,z),brown=[0x704435,18]
 sweep(tree,brown,[[0,-.13,0,1.04],[-.061,.41,.02,.823],[-.167,1.58,.006,.663],[-.33,2.84,.02,.616],[-.465,3.67,0,.55],[-.31,4.43,.04,.5],[.094,5.41,-.074,.44],[.37,6.56,-.25,.388],[.21,8.05,-.27,.23],[.49,9.21,-.37,.07],[.56,9.74,-.36,.008]],64,32,1,.034)
 for(let j=0;j<11;j++){
 let a=j*U/11-.18,dx=cos(a),dz=sin(a)
 if(dz>.31)continue
 sweep(tree,brown,[[-.13,1.29,.01,.26],[dx*.61,.64,dz*.61,.32],[dx*1.05,.22,dz*1.12,.234],[dx*1.68,.12,dz*1.56,.149],[dx*2.23,-.095,dz*2.02,.022]],24,12,1,.055)
 }
 for(let k=-2;k<=2;k++){
 let X=.65*k,Y=1.35+.61*sin(k*4.1),turn=.24*sin(k+1)
 sweep(tree,brown,[[-.139,1.44,.22,.375],[X*.36,.74,.61,.346],[X*.66,.24,1.19,.274],[X,.15,1.59,.199],[X+turn,-.105,1.808,.159],[X+turn*1.28,-.64,1.842,.132],[X-.01,-Y,1.857,.089],[X-.2,-Y-.318,1.55,.022]],34,16,1,.055)
 sweep(tree,brown,[[X+turn,-.62,1.82,.084],[X+.28,-.805,1.846,.061],[X+.528,-.887,1.79,.041],[X+.71,-.917,1.59,.012]],14,9)
 }
 sweep(tree,brown,[[-.44,3.31,0,.31],[.11,4.06,.109,.235],[.91,4.42,.234,.175],[1.85,4.68,.13,.112],[2.49,5.24,.12,.02]])
 // A snug three-ply rice-straw collar with uneven lay and dangling shide.
 const point=(t,j)=>{let q=U*t,b=q*22+j*U/3,r=.684+.044*cos(b)+.019*sin(q*5+2)
 return [-.162+r*cos(q),1.62-.081*sin(q)+.044*sin(b),.008+r*sin(q)]}
 for(let j=0;j<3;j++)wire(tree,[0xe0b878,0xf3d296,0xbf955f][j],Array.from({length:181},(_,i)=>point(i/180,j)),.046,264,7)
 for(let j=0;j<9;j++){let q=U*j/9+.11;let p=group(tree,-.17+.766*cos(q),1.58-.082*sin(q),.78*sin(q),P/2-q);shide(p,0,0,0,.78)}
}
function atelierRoof(g){
 // Work in the plane of the back slope, with the opening centred at (0,0).
 const a=group(g,-9,5.85,-6.3);a.rotation.x=-.35
 const left=-6.22,right=4.02,back=-4.62,front=1.82,R=1.42
 let poly=[],idx=[]
 let angles=Array.from({length:144},(_,i)=>U*i/144)
 for(let x of [left,right])for(let z of [back,front])angles.push(mod(atan2(z,x),U))
 angles.sort((a,b)=>a-b)
 for(let i=0;i<angles.length;i++){
 let t=angles[i],x=cos(t),z=sin(t),L=min(abs(x)<1e-7?99:(x>0?right:left)/x,abs(z)<1e-7?99:(z>0?front:back)/z),b=i*4,n=(b+4)%(4*angles.length)
 for(let [r,y] of [[L,-.138],[L,0],[R,0],[R,-.138]])poly.push([x*r,y,z*r])
 for(let j=0;j<4;j++){let k=(j+1)%4;idx.push(b+j,n+j,n+k,b+j,n+k,b+k)}
 }
 add(a,meshGeo(poly,idx),[0x34364a,7])
 let width=(right-left)/36
 for(let i=0;i<36;i++){
 let x=left+width*(i+.5),dx=max(0,abs(x)-width*.5),cut=sqrt(max(0,R*R-dx*dx))
 for(let j=0;j<17;j++){
 let low=back+j*.38,high=min(front,low+.38)
 for(let [l,r] of cut?[[low,min(high,-cut)],[max(cut,low),high]]:[[low,high]]){
 if(r-l<.022)continue
 let col=[0x444955,0x4d515b,0x404655,0x515668][floor(noise(i*77+j)*4)],z=(r+l)/2
 box(a,[col,7],x,.037,z,width-.004,.067,r-l+.002,[.054,0,0])
 cyl(a,[0x5b6170,7],x-width*.5,.075,z,.067,r-l+.006,.06,12,[P/2,0,0])
 cyl(a,slate,x-width*.5,.075,l+.009,.074,.026,.074,12,[P/2,0,0])
 }}
 let X=x-width*.5
 for(let [z,d] of [[back,-1],[front,1]]){
 cyl(a,coal,X,.046,z,.099,.083,.099,20,[P/2,0,0])
 ring(a,tile,X,.046,z+d*.043,.077,.012,frontRotation,16)
 oval(a,stone,X,.046,z+d*.047,.028,.028,.007)
 }
 }
 for(let z of [back,front])box(a,bark,(left+right)/2,-.108,z,right-left,.211,.169)
 for(let s of sides){
 let end=s<0?left:right,len=abs(end)-1.53
 box(a,slate,s*(1.53+len*.5),.103,0,len,.196,.328)
 line(a,tile,[s*1.54,.246,0],[end,.246,0],.14,.14,20)
 for(let i=1;i<len/.32;i++)ring(a,slate,s*(1.54+i*.32),.246,0,.142,.019,[0,P/2,0],18)
 }
 ring(a,bark,0,.012,0,1.408,.185,flat,96)
 ring(a,oak,0,.138,0,1.412,.082,flat,96)
 ring(a,wood,0,-.117,0,1.358,.067,flat,96)
 for(let i=0;i<18;i++){let t=U*i/18;oval(a,brass,1.404*cos(t),.219,1.404*sin(t),.023,.013,.023)}
 for(let x of [-14.88,-13.46,-11.84,-7.63,-6.47,-5.27])line(g,wood,[x,6.37,-4.65],[x,4.45,-1.56],.086,.069,8)
 for(let x of [-14.88,-5.27])line(g,bark,[x,4.382,-1.56],[x,6.34,-4.64],.133,.113)
 box(g,bark,-10.075,4.456,-1.56,9.79,.194,.194)
}
const frontRotation=[0,0,0]
