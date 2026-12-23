'use strict'
// Horizontal cheek sections taper continuously into the bridge of the nose.
function vulpineHead(head,coat,stonework=false){
 if(!stonework)head.scale.set(1.125,1.119,.92)
 let rings=[[-.151,.01,.005,.005],[-.129,.015,.095,.093],[-.053,.015,.148,.128],[.012,.004,.153,.13],[.067,-.006,.133,.108],[.103,-.021,.108,.085],[.138,-.036,.076,.061],[.191,-.052,.054,.045],[.236,-.054,.035,.032],[.246,-.054,.008,.013]]
 let v=[],ix=[],n=36
 for(let [z,y,w,h] of rings)for(let i=0;i<n;i++){
 let a=i*U/n,b=v.length,l=b+1-(i===n-1?n:0)
 v.push([w*cos(a)*(1-.23*sin(a)),y+h*sin(a),z])
 if(b>=n)ix.push(b-n,l-n,b,l-n,l,b)
 }
 add(head,meshGeo(v,ix),coat)
 let nose=stonework?0x474050:0x211d32
 oval(head,nose,0,-.046,.239,.028,.021,.019,null,24)
 if(!stonework)oval(head,0xece5ec,-.008,-.037,.253,.006,.003,.002)
 let ears=[],eyes=[],closed=group(head)
 for(let s of sides){
 let ear=group(head,s*.095,.065,-.032,s*.19);ears.push(ear)
 if(!stonework)ear.scale.set(1.18,.924,1.11)
 sweep(ear,coat,[[0,0,0,.076],[s*.012,.063,-.006,.072],[s*.034,.134,-.015,.044],[s*.053,.19,-.021,.021],[s*.058,.222,-.022,.001]],18,18,.664)
 sweep(ear,stonework?stone:[0xf5a182,23],[[s*.008,.054,.033,.04],[s*.023,.092,.033,.044],[s*.041,.149,.011,.022],[s*.052,.183,-.004,.001]],12,14,.36)
 sweep(head,coat,[[s*.063,-.041,.019,.064],[s*.111,-.045,.029,.071],[s*.155,-.049,.012,.054],[s*.221,-.04,-.008,.002]],19,16,.82)
 for(let j=0;j<2;j++)sweep(head,coat,[[s*.094,-.056-j*.01,.015,.036],[s*.142,-.072-j*.009,.007,.033],[s*(.194-j*.021),-.065-j*.024,-.016,.001]],9,10,.74)
 let eye=group(head,s*.074,.006,.117,s*.637);eyes.push(eye)
 eye.rotation.z=s*.085
 if(!stonework)eye.scale.set(.727,2.04,1.46)
 oval(eye,stonework?nose:[0x291925,23],0,0,0,.036,.016,.0095,null,32)
 if(!stonework){
 oval(eye,[0x613931,23],0,-.008,.004,.022,.0067,.006,null,24)
 oval(eye,[0x241526,12],0,.001,.005,.027,.011,.0066,null,24)
 oval(eye,[white,12],-.008,.005,.011,.008,.0031,.0035,null,20)
 oval(eye,[white,12],.009,-.006,.011,.0036,.0014,.001)
 sweep(head,[0xd8432e,23],[[.093*s,-.014,.116,.002],[.108*s,-.021,.103,.0085],[.134*s,-.034,.083,.009],[.154*s,-.044,.067,.002]],16,10)
 wire(closed,nose,[[s*.052,.001,.143],[s*.077,-.006,.122],[s*.101,.006,.104]],.0038,12)
 }
 wire(head,nose,[[0,-.064,.245],[s*.022,-.074,.231],[s*.043,-.076,.195],[s*.054,-.069,.178]],.0022,12)
 }
 return {ears,eyes,closed}
}
function whiteFox(){
 let root=group(H.groups.life),body=group(root),head=group(root),tail=group(root),coat=[0xfbf6ee,22],legs=[]
 let {ears,eyes,closed}=vulpineHead(head,coat)
 let chest=group(root),rear=group(root)
 oval(body,coat,0,0,0,.131,.145,.269,null,30)
 sweep(chest,coat,[[0,.184,-.017,.112],[0,.282,.036,.125],[0,.385,.076,.109],[0,.489,.102,.083],[0,.553,.123,.067]],28,24)
 for(let s of sides){
 oval(rear,coat,.077*s,.121,-.127,.103,.124,.159,[.18,0,0],28)
 for(let j of sides){
 let leg=group(root,.052*s,.248,.129*j)
 sweep(leg,coat,[[0,.084,-.034,.032],[0,.01,-.018,.052],[0,-.063,-.013,.041],[0,-.171,.006,.026],[0,-.218,.022,.032]],16,16,1.12)
 oval(leg,coat,0,-.219,.043,.04,.029,.062,null,24)
 for(let i of sides)oval(leg,coat,.013*i,-.225,.084,.016,.021,.026,null,16)
 legs.push({s,j,leg})
 }}
 let plume=group(tail),brush=group(tail)
 sweep(plume,coat,[[0,.115,-.168,.062],[-.172,.144,-.239,.081],[-.263,.127,-.119,.116],[-.279,.124,.093,.128],[-.228,.105,.262,.109],[-.123,.081,.348,.082],[-.042,.066,.382,.052],[.049,.084,.398,.008]],58,28,1,.022)
 sweep(plume,[0xfff1cd,22],[[-.062,.064,.377,.055],[.023,.073,.401,.038],[.107,.129,.41,.001]],15,20)
 sweep(brush,coat,[[0,.24,-.14,.049],[-.016,.26,-.324,.078],[-.034,.22,-.53,.126],[-.096,.19,-.684,.09],[-.171,.224,-.832,.003]],34,24)
 function pose(t,act='sit',d=0){
 let walk=act==='walk'||act==='hide',curled=act==='curl',lick=act==='groom',back=act==='lookBack',breath=.006*sin(t*2.3)
 
 chest.visible=rear.visible=!walk&&!curled
 body.position.set(0,(walk?.245:curled?.151:.237)+breath,walk?0:-.052);body.rotation.x=walk||curled?0:-.933
 body.scale.set(curled?1.43:1,1,walk?1.14:1)
 head.position.set(lick?.055:curled?-.025:0,(walk?.345:curled?.196:lick?.449:.534)+breath,walk?.263:curled?.13:lick?.192:.111)
 head.rotation.set(curled?.293:lick?.83+.14*sin(t*7):back?-.104:.012+.057*sin(t*2.05),curled?-.44:back?-1.417:lick?.08:.146*sin(t*1.19),.068*sin(t*1.65))
 let shut=curled||mod(t,5.17)>4.97
 eyes.forEach(o=>o.visible=!shut);closed.visible=shut
 ears.forEach((q,j)=>{q.rotation.z=.274*sin(23*t+j)*arc(mod(t+j*.36,3.97),1.1,1.87);q.rotation.x=back?-.16:curled?-.46:.09*sin(3*t+j)})
 for(let {leg,s,j} of legs){
 let phase=U*d/.59+(s*j>0?P:0)
 leg.visible=!curled&&(walk||j>0)
 leg.position.set(s*(walk?.073:.045),.248+(walk?.033*max(0,-sin(phase)):0),walk?j*.166:.142)
 leg.rotation.x=walk?.49*cos(phase):lick&&s>0?-1.76+.11*sin(7*t):0
 }
 brush.visible=walk;plume.visible=!walk;tail.rotation.y=walk?.188*sin(t*2.3):.094*sin(1.78*t)
 tail.rotation.x=curled?-.162:.034*sin(t*2.21)
 }
 pose(0);return {root,body,head,pose}
}
function stoneFox(p,x,y,c,porcelain){
 let f=group(p,0,y,0,porcelain?.24*sin(29*x):x<14?.19:-.19)
 oval(f,c,0,.342,-.093,.205,.335,.246)
 sweep(f,c,[[0,.188,-.12,.195],[0,.427,-.053,.196],[0,.684,.021,.174],[0,.949,.068,.129]],18,14)
 let h=group(f,0,.949,.082);h.scale.setScalar(1.63)
 vulpineHead(h,c,true)
 for(let s of sides){
 oval(f,c,s*.081,.261,.133,.059,.252,.063)
 oval(f,c,s*.081,.055,.17,.075,.055,.111)
 oval(f,c,s*.135,.16,-.149,.125,.16,.184)
 }
 let s=x<14?-1:1
 sweep(f,c,[[0,.114,-.112,.06],[s*.243,.29,-.241,.105],[s*.345,.577,-.227,.142],[s*.327,.88,-.253,.085],[s*.255,1.107,-.296,.005]],25,16)
 ring(f,red,0,.734,.041,.183,.039)
 add(f,meshGeo([[-.19,.742,.164],[.19,.742,.164],[0,.405,.231],[0,.702,.245]],[0,1,3,1,2,3,2,0,3]),red)
 if(!porcelain){
 if(x<14){oval(f,metal,0,.799,.466,.062,.062,.064,null,24);ring(f,brass,0,.79,.473,.064,.007)}
 else{line(f,brass,[-.186,.81,.453],[.183,.81,.453],.018);ring(f,brass,-.19,.81,.453,.049,.015,front);box(f,brass,.137,.782,.454,.055,.068,.021)}
 }
}
