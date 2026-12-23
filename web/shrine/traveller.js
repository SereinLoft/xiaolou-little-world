'use strict';
(() => {
  // All arm chains are shoulder, elbow, wrist in local +Z forward coordinates.
  const named=(p,name,x,y,z)=>{let b=new T.Bone();p.add(b);b.name=name;b.position.set(x,y,z);return b}
  function traveller(){
    const root=group(scene),hips=group(root,0,.34,0),chest=group(hips),head=group(chest,0,.57,0)
    const cloth=0x336158,shade=0x1b4041,tan=0xc97b3d,sand=0xf9c266,skin=0xffd4ac,hair=0x422934,trim=0x813e2b
    const arms={},legs=[]
    // Waxed coat with two patch pockets and an enamel pin.
    cyl(chest,cloth,0,.154,0,.2,.319,.147,20)
    cyl(chest,shade,0,.014,0,.204,.034,.2,20)
    line(chest,shade,[0,.02,.201],[0,.3,.15],.009)
    for(let i=0;i<3;i++)oval(chest,sand,0,.07+.07*i,.194-i*.012,.014,.014,.012)
    for(let s of sides){
      box(chest,shade,.1*s,.094,.159,.095,.093,.022,[0,s*.49,0])
      box(chest,0x719373,.1*s,.136,.164,.099,.022,.026,[0,s*.49,0])
      const thigh=named(hips,'thigh'+s,s*.085,0,0),leg=named(thigh,'shin'+s,0,-.135,0)
      legs.push({thigh,leg,s})
      cyl(thigh,0x384059,0,-.068,0,.07,.154,.073)
      cyl(leg,0x3c465f,0,-.055,0,.061,.138,.07)
      cyl(leg,trim,0,-.124,0,.067,.103,.073)
      oval(leg,trim,0,-.153,.026,.071,.047,.111)
      oval(leg,0x262037,0,-.186,.028,.075,.017,.114)
      for(let i=0;i<2;i++)box(leg,sand,0,-.109-i*.025,.067,.064,.009,.008)
      const side=s>0?'Left':'Right'
      const a=named(chest,side+'Arm',s*.148,.265,0)
      const b=named(a,side+'ForeArm',0,-.143,0),hand=named(b,side+'Hand',0,-.148,0)
      arms[side]=[a,b,hand]
      oval(a,cloth,0,0,0,.074,.074,.078)
      cyl(a,cloth,0,-.067,0,.068,.153,.073)
      oval(b,cloth,0,0,0,.067,.064,.067)
      cyl(b,cloth,0,-.058,0,.059,.126,.069)
      cyl(b,shade,0,-.119,0,.065,.041,.067)
      oval(hand,skin,0,-.019,0,.048,.059,.052)
      oval(hand,skin,-s*.032,-.006,.033,.026,.028,.022)
    }
    // Ribbed scarf, loose ends and small canvas pack.
    box(chest,trim,0,.165,-.181,.316,.29,.122)
    box(chest,tan,0,.177,-.218,.292,.257,.081)
    box(chest,sand,0,.237,-.262,.293,.092,.024)
    box(chest,trim,0,.176,-.28,.047,.114,.02)
    oval(chest,gold,0,.177,-.294,.016,.016,.009)
    for(let s of sides)line(chest,tan,[s*.119,.306,.119],[s*.139,.092,.155],.023)
    for(let i=0;i<3;i++)oval(chest,i===1?0xda4124:0xad2b29,0,.303+i*.032,.01,.207,.058,.212)
    const scarf=group(chest,-.093,.312,.173)
    for(let i=0;i<2;i++){
      const tail=group(scarf,-i*.056,0,i*.021)
      tail.rotation.z=-.41-i*.35;box(tail,0xd54525,0,-.098,0,.089,.198,.026)
      box(tail,0xffb34b,0,-.171,.014,.089,.015,.006)
      for(let j=-2;j<=2;j++)line(tail,wine,[j*.018,-.197,0],[j*.018,-.218,0],.005)
    }
    oval(head,hair,0,.018,-.048,.268,.258,.247,null,24)
    oval(head,skin,0,-.017,.022,.253,.232,.238,null,24)
    for(let s of sides){
      oval(head,skin,.246*s,-.053,.012,.041,.057,.041)
      oval(head,hair,.222*s,.027,.104,.045,.114,.052,[0,0,-s*.25])
      oval(head,0x382636,s*.099,-.045,.242,.023,.04,.014)
      oval(head,white,s*.099-.006,-.032,.256,.006,.008,.004)
      oval(head,0xf09778,s*.152,-.088,.201,.039,.014,.011,[0,s*.56,0])
      line(head,hair,[s*.074,.02,.251],[s*.121,.026,.234],.008)
    }
    for(let j=-2;j<=2;j++)oval(head,hair,.08*j,.122,.207-.016*j*j,.053,.091,.036,[.25,0,-.54])
    wire(head,trim,[[-.025,-.109,.242],[0,-.116,.241],[.025,-.109,.242]],.005)
    oval(head,tan,0,.184,-.018,.284,.146,.265,null,24)
    cyl(head,tan,0,.191,0,.286,.102,.263,24)
    cyl(head,trim,0,.156,0,.287,.048,.28,24)
    oval(head,sand,0,.127,.044,.314,.029,.33,[-.049,0,0],24)
    oval(head,trim,0,.333,-.012,.036,.014,.036)
    oval(head,shade,.204,.171,.196,.053,.045,.023,[0,.69,0])
    line(head,gold,[.19,.159,.23],[.215,.195,.21],.009)
    bake()
    return {root,arms,pose(clip,t,sit,act,u){
      const stride=clip==='little-walk'?sin(t*10.6):0
      hips.position.y=.34-.30*sit+.017*abs(stride)
      chest.rotation.x=act==='pray'?.49*sin(u*U)**2:act==='petCat'?.31:0
      head.rotation.z=.024*sin(S.t*2.3);scarf.rotation.x=-.13-.11*sin(S.t*3)
      for(let {thigh,leg,s} of legs){
        thigh.rotation.x=-1.47*sit+s*.59*stride
        leg.rotation.x=1.52*sit+.51*max(0,-s*stride)
        let [a,b]=arms[s>0?'Left':'Right']
        a.rotation.set(-.14-s*.39*stride-.71*sit,s*0,s*.31)
        b.rotation.set(-.18-.42*sit,0,-s*.22)
        if(act==='pray'){a.rotation.set(-1.02,0,-.35*s);b.rotation.set(-1.58,0,-s*.61)}
        if(act==='petCat')a.rotation.x=-1.14
      }
    }}
  }
  H.traveller=traveller
  H.fitTraveller=async(object,rig)=>{
    const f=await figure(object),height=rig?.height??1.25
    f.model.scale.multiplyScalar(height/H.figureSlot.height)
    const chain=side=>(rig?.arms?.[side]||[side+'Arm',side+'ForeArm',side+'Hand']).map(k=>object.getObjectByName(k)||f.bone(k))
    f.arms={Left:chain('Left'),Right:chain('Right')}
    const pose=f.pose
    f.pose=(clip,t,sit,...args)=>{pose(clip,t,sit,...args);f.model.position.y+=sit*((rig?.seatOffset??-.21)-H.figureSlot.seatOffset)}
    return f
  }
})()
