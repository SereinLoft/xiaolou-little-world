'use strict'
;(()=>{
function create(I){
 const frames=[],index=new Map(),add=(key,caption,kind,id,period,extra={})=>{
  const f={key,caption,kind,id,period,...extra};
  if(index.has(key))throw Error(key);frames.push(f);index.set(key,f)
 };
 const views={
 pier:['我刚走上栈桥，红屋顶从候船亭后面露出来。','木板晒了一天，脚下还留着一点暖色。','我沿着栈桥上的灯往前走，街上的窗子都亮了。','栈桥上落满了雨点，我想先去亭子里。','雾从海上吹来，我先认出了星岛的牌子。'],
 shelter:['我在长椅上坐了一会儿，外面就是栈桥。','我坐在候船亭里，看影子慢慢移到脚边。','坐在这里，能看见出去坐船的路。','雨顺着亭檐落下来，长椅这边还是干的。','我坐着等了一会儿，栈桥那头还是白茫茫的。'],
 street:['我站在坡道中间，星砂商店就在左手边。','小街的屋檐染上了一层橘色。','我沿着亮灯的小街往上看。','雨落在石板路上，屋檐下的花盆也湿了。','我隔着雾看见了商店的招牌。'],
 shop:['我靠在柜台前，想看清糖罐里的颜色。','我站在布帘下，柜台上还留着夕阳的颜色。','我在店前停了一会儿，玻璃罐里映着灯光。','我躲到商店的屋檐下，挨着明信片架站着。','雾把小街遮住了，柜台就在我面前。'],
 postbox:['我走到红邮筒旁边，低头找收信时间。','傍晚的光落在红邮筒的圆盖子上。','我走近些，看见了邮筒上的白色标记。','雨点打在邮筒的顶盖上。','雾里这只邮筒还是红得很显眼。'],
 beach:['我踩到细沙上，浪花就到脚边了。','我看着海水一点一点变成晚霞的颜色。','我站在沙滩上，听浪一阵一阵地过来。','海面上起了好多小圈，和浪花叠在一起。','我只能看清贴着岸边的一小截浪。'],
 tidepool:['我蹲在礁石边，潮水退后留下了这一小汪水。','我低下头，水面上有一点晚霞的颜色。','我俯身看了看，水里有星星一样的亮点。','雨点在潮池里打出了一圈圈波纹。','四周都起雾了，潮池里的石头倒看得很清楚。'],
 lighthouse:['我站在灯塔门廊里，朝海的方向看。','从这里能看到傍晚的海。','我站在灯塔下，等着光束再扫过来。','我往门廊里躲了躲，看雨落在外面的石头上。','从灯塔下看出去，海和天连在了一起。'],
 stairs:['走到石阶拐弯的地方，我停下来回头看。','我在半山腰看了一会儿晚霞。','我从这里望回去，村子里亮起了小灯。','石阶湿了，我扶着栏杆慢慢走。','我回过头，雾里只剩下近处的栏杆。'],
 meadow:['我坐在草地上，仰头看云。','我坐下来的时候，天边还有一点橘色。','我在草地上仰起头，没有屋檐挡住星星。','雨落在草尖上，我想去玻璃屋里坐。','我坐在草地上，海的方向只剩一片白。'],
 bench:['我坐在长椅上，面前是草坡和海。','我坐在这里，等着天色暗下来。','我靠着椅背，慢慢认头顶的星星。','我刚坐下，雨就打到椅背上了。','从长椅看出去，连海平线也找不到了。'],
 glasshouse:['我坐在玻璃屋里，光从屋顶照进来。','玻璃一块一块映着晚霞。','我坐在软垫上，隔着屋顶看星星。','我坐在屋里，听着雨打在玻璃上。','玻璃屋外一片雾，里面倒很安静。'],
 telescope:['我站到望远镜旁边，看了看镜筒上的旋钮。','天快黑了，我先来看看望远镜。','我站在望远镜后面，准备抬头找月亮。','我在玻璃屋里看望远镜，今天先不开天窗。','我站在镜架旁边，雾太浓了，看不远。']
 };
 const periods=['day','dusk','night','rain','fog'],when=['白天','傍晚','夜里','下雨时','起雾时'];
 for(let [id,caps] of Object.entries(views))periods.forEach((p,i)=>add('eye-'+id+'-'+p,caps[i],'eye',id,p,{anchor:id}))
 const ferries={far:'船刚离开汐见港，我在船头找星岛。',sea:'船走到海面中间，岛上的房子渐渐看清了。',near:'船快靠岸了，我看见了星岛码头的牌子。'};
 for(let id in ferries)periods.slice(0,3).forEach((p,i)=>add('ferry-'+id+'-'+p,when[i]+'，'+ferries[id],'ferry',id,p))
 const objects={starfish:'海星的五只小角上有一排排浅色的小点。',crab:'寄居蟹背着螺壳，探出两只眼睛。',glass:'水里有几块蓝绿色的海玻璃，边缘都磨圆了。',candy:'玻璃罐里装着一颗颗带小尖角的金平糖。',postcard:'我凑近看明信片，里面有一张画着鲸鱼。',postbox:'投信口下面有个小牌子。',lighthouse:'我仰头看灯塔，白色的塔身上绕着一道红圈。',telescope:'镜筒斜斜地架在赤道仪上。',glasshouse:'从外面就能看见玻璃屋里的座位。',rabbit:'小白兔的耳朵动了一下。'};
 for(let id in objects)periods.slice(0,id==='rabbit'?2:3).forEach((p,i)=>add('near-'+id+'-'+p,when[i]+'，'+objects[id],'near',id,p,{anchor:I.closeups[id]}))
 const stellar={orion:'我先找到了猎户座腰带上排成一排的三颗星。',cassiopeia:'仙后座的五颗星连起来像折好的纸。',dipper:'我找到了北斗七星，顺着斗口往外看。',cygnus:'天鹅座张开了翅膀，正好跨过银河。',lyra:'织女星很亮，旁边是小小的天琴座。',aquila:'我把河鼓二和旁边的星星连成了天鹰座。',taurus:'我沿着金牛座的星星找到了毕宿五。',pleiades:'昴星团挤在一起，我数了好几遍。',gemini:'我顺着北河二和北河三认出了双子座。',leo:'我在狮子座里看到了一把小镰刀。','ursa-minor':'小熊座尾巴尖上的那颗就是北极星。',andromeda:'我顺着一串星星认出了仙女座。',perseus:'我把英仙座的几颗亮星连了起来。',crux:'换到南半球的夜空，我才看见南十字座。',centaurus:'南十字旁边的亮星指向半人马座。',moon:'我仰头看了一会儿月亮。',milkyway:'一条淡淡的银河从头顶斜着穿过去。',meteor:'刚刚有颗流星从眼前划过去了。'};
 for(let id in stellar)add('sky-'+id,stellar[id],'sky',id,'night',{southern:id==='crux'||id==='centaurus'})
 const objectsInScope={lighthouse:'我把镜头对准汐见港的灯塔。',boat:'我在镜头里找到了白波丸。',gull:'防波堤上的海鸥被放得好大。',moon:'月面上那些凹下去的圆坑看得很清楚。',pleiades:'我在目镜里看见昴星团的星星散开了。',orion:'猎户座大星云像一小团发光的雾。',jupiter:'这颗行星很像木星，表面有一条条云带。',saturn:'我看见了一圈斜斜的光环，是土星。'};
 for(let id in objectsInScope)add('scope-'+id,objectsInScope[id],'scope',id,['lighthouse','boat','gull'].includes(id)?'day':'night')
 const pre={pier:'我在栈桥上',shelter:'我坐在候船亭的长椅上',street:'我在小街的坡道上',shop:'我在星砂商店门口',postbox:'我在红邮筒旁',beach:'我在沙滩上',tidepool:'我在潮池边',lighthouse:'我在灯塔的门廊下',stairs:'我在半山腰的石阶上',meadow:'我坐在山顶的草地上',bench:'我坐在观星长椅上',glasshouse:'我坐在玻璃屋的软垫上',telescope:'我在望远镜旁边'};
 for(let id in pre)periods.slice(0,['shelter','glasshouse'].includes(id)?4:3).forEach((p,i)=>add('photo-'+id+'-'+p,when[i]+'，'+pre[id]+'拍了张照片。','photo',id,p,{anchor:id}))
 const presets={day:13.4,dusk:17.49,night:21.86,rain:14.11,fog:11.25}
 function season(id){
  const base=I.clock.at().date.getTime();
  let best=-100,offset=0;
  for(let i=0;i<365;i+=5){
    const date=new Date(base+i*86400000);I.sky.update(date,3);
    const frame=I.sky.frame(id),alt=frame.altitude,level=min(alt-30,70-alt)+min(0,frame.minAltitude-19)*3+min(0,frame.direction.angleTo(I.sky.direction("moon"))*180/Math.PI-frame.fov*.95)*2;
    if(level>best){best=level;offset=i}
  }
  I.clock.setClock({date:new Date(base+offset*86400000),hour:null})
 }
 async function render(key){
  const f=index.get(key);if(!f)throw RangeError('Unknown shot '+key)
  let {id,period,kind}=f;
  const firstPortrait=kind==='photo'&&!I.xiaolou.root;
  I.stop();const token=I.isolate();I.paused=true;I.shot=key;
  const c={...I.clock.snapshot(),date:I.params.get("date")||IslandConfig.dates.album,light:{...IslandConfig.light,mode:"fixed"},hour:presets[period]};
  if(f.southern&&c.lat>=0)Object.assign(c,IslandConfig.southern);
  I.clock.setClock(c);I.sky.setLocation(c.lat,c.lon);
  if(kind==='sky'&&!['moon','meteor','milkyway'].includes(id))season(id);
  I.weather.setWeather(period==='rain'?'rain':period==='fog'?'fog':'clear',{transition:0,reset:true});
  I.ferry.seek(kind==='ferry'?({far:.07,sea:.5,near:.963})[id]:1);
  I.update(3.53);
  switch(kind){
   case 'eye':I.cameras.eye(id);break
   case 'ferry':I.cameras.boat(id);break
   case 'near':I.cameras.detail(id);break
   case 'photo':await I.xiaolou.load();if(!I.valid(token))return;I.cameras.portrait(id);break
   case 'scope':I.telescope(id);break
   case 'sky':I.sky.setLines(['moon','milkyway','meteor'].includes(id)?false:id);I.cameras.stars(id);break
  }
  // Settle skinning and compile the extra material variants once on first use.
  if(firstPortrait){
    I.update(3.53);I.draw()
    await I.renderer.compileAsync(I.scene,I.camera)
    if(!I.valid(token))return
  }
  I.update(3.53);I.draw();return f
 }
 return {frames,render,index}
}
globalThis.IslandShots={create}
})()
