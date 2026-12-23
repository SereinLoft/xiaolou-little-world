'use strict'
const originals={
 "shrine/close/cat/1": {
  "caption": "三花在茶角的坐垫上睡着了，身子团成一团。",
  "subject": "猫"
 },
 "shrine/close/cat/2": {
  "caption": "三花站在池边的石沿上，竖着耳朵，好像在看什么。",
  "subject": "猫"
 },
 "shrine/close/cat/3": {
  "caption": "三花踩着铺石慢慢走过来，尾巴翘着，扭头看了我一眼。",
  "subject": "猫"
 },
 "shrine/close/crow/1": {
  "caption": "鸟居横梁上停着一只乌鸦，歪着脑袋往下看，嘴又粗又弯。",
  "subject": "乌鸦"
 },
 "shrine/close/crow/2": {
  "caption": "乌鸦蹲在鸟居横梁上，黑羽毛在太阳底下泛着一点蓝紫色的光，正盯着我看。",
  "subject": "乌鸦"
 },
 "shrine/close/crow/3": {
  "caption": "社殿的屋脊上也停着一只乌鸦，缩着脖子往下瞧。",
  "subject": "乌鸦"
 },
 "shrine/close/ema-mine/1": {
  "caption": "我写的那块绘马挂在架子上，新木头的颜色比旁边的浅一些。",
  "subject": "绘马"
 },
 "shrine/close/ema-mine/2": {
  "caption": "绘马架上挂着我写的木牌，红绳子在风里轻轻晃。",
  "subject": "绘马"
 },
 "shrine/close/ema/1": {
  "caption": "绘马架上挂满了木牌，画着狐狸、猫和红色的星星。",
  "subject": "绘马"
 },
 "shrine/close/ema/2": {
  "caption": "一排绘马在风里轻轻晃，木牌上写着别人的心愿。",
  "subject": "绘马"
 },
 "shrine/close/ema/3": {
  "caption": "从侧面看绘马架，木牌一块挨着一块。",
  "subject": "绘马"
 },
 "shrine/close/fox/1": {
  "caption": "稻荷小祠的鸟居后面，一只白狐狸端端正正地坐着。",
  "subject": "小狐狸"
 },
 "shrine/close/fox/2": {
  "caption": "白狐狸就坐在眼前，眼角一抹红，尾巴绕在脚边。",
  "subject": "小狐狸"
 },
 "shrine/close/fox/3": {
  "caption": "白狐狸转过头去，大尾巴蓬蓬的。",
  "subject": "小狐狸"
 },
 "shrine/close/koi/1": {
  "caption": "站在池边往下看，一红一黄一金三条锦鲤挨着游过睡莲叶中间。",
  "subject": "锦鲤"
 },
 "shrine/close/koi/2": {
  "caption": "池边往下看，几条锦鲤从睡莲叶底下慢慢游出来。",
  "subject": "锦鲤"
 },
 "shrine/close/koi/3": {
  "caption": "清水里，三条锦鲤在睡莲叶之间摆着尾巴，游得不紧不慢。",
  "subject": "锦鲤"
 },
 "shrine/close/leaves/1": {
  "caption": "站在银杏树下往上看，满树金黄，叶子一片片飘下来。",
  "subject": "落叶"
 },
 "shrine/close/leaves/2": {
  "caption": "银杏树下铺了厚厚一层金黄的叶子，还有几片正往下落。",
  "subject": "落叶"
 },
 "shrine/close/leaves/3": {
  "caption": "抬头是一棵红透了的枫树，旁边的银杏也黄了，叶子在风里打着转往下掉。",
  "subject": "落叶"
 },
 "shrine/close/sparrow/1": {
  "caption": "三只麻雀并排停在鸟居的横梁上，背后是蓝天。",
  "subject": "麻雀"
 },
 "shrine/close/sparrow/2": {
  "caption": "两只麻雀停在手水舍的石盆边上，一只正低头喝水。",
  "subject": "麻雀"
 },
 "shrine/close/sparrow/3": {
  "caption": "几只麻雀落在院子的草地上找吃的，三花在后面盯着它们。",
  "subject": "麻雀"
 },
 "shrine/lap/catEngawa": {
  "caption": "我低头看，三花趴在我腿上，仰着脸眯起眼睛，我的手搭在它身上。檐廊外面是院子。"
 },
 "shrine/lap/catIndoor": {
  "caption": "我低头看，三花趴在我腿上，仰着脸眯起眼睛，我的手搭在它身上。身下是画室的榻榻米。"
 },
 "shrine/moment/cat/1": {
  "caption": "三花在我腿上抬起头，张大嘴打了个哈欠，眼睛眯成一条缝，一只爪子搭在我手上。",
  "subject": "猫"
 },
 "shrine/moment/cat/2": {
  "caption": "三花在我腿上伸了个懒腰，两只前爪顺着我的腿往前伸得直直的，背微微拱起来。",
  "subject": "猫"
 },
 "shrine/moment/cat/3": {
  "caption": "三花在我腿上抬起头，张大嘴打了个哈欠，眼睛眯成一条缝，一只爪子搭在我手上。",
  "subject": "猫"
 },
 "shrine/moment/cat/4": {
  "caption": "三花在我腿上伸了个懒腰，两只前爪顺着我的腿往前伸得直直的，背微微拱起来。",
  "subject": "猫"
 },
 "shrine/moment/crow/1": {
  "caption": "乌鸦张开翅膀从鸟居上飞起来，张着嘴「啊——」地叫了一声。",
  "subject": "乌鸦"
 },
 "shrine/moment/ema/1": {
  "caption": "一阵风吹过，绘马架上的木牌一齐晃起来，红绳子都斜了。",
  "subject": "绘马"
 },
 "shrine/moment/fox/1": {
  "caption": "白狐狸背对着我坐着，耳朵一竖，扭过头来看了我一眼。",
  "subject": "小狐狸"
 },
 "shrine/moment/fox/2": {
  "caption": "白狐狸竖起耳朵，回过头来盯着我看。",
  "subject": "小狐狸"
 },
 "shrine/moment/koi/1": {
  "caption": "一条锦鲤把头探出水面，圆圆的嘴一张一合，嘴边荡开一圈圈白色的波纹。",
  "subject": "锦鲤"
 },
 "shrine/moment/leaves/1": {
  "caption": "一阵风贴着地面卷过来，满地的银杏叶打着旋飞起来，有几片从我眼前擦过去。",
  "subject": "落叶"
 },
 "shrine/moment/sparrow/1": {
  "caption": "鸟居横梁上的麻雀扑棱棱飞起来两只，翅膀张得开开的，还有一只没动。",
  "subject": "麻雀"
 },
 "shrine/moment/sparrow/2": {
  "caption": "三花一走近，草地上的麻雀扑着翅膀飞起来，只剩一只还低着头找吃的。",
  "subject": "麻雀"
 },
 "shrine/photo/bench": {
  "caption": "在银杏树下拍的一张：我坐在红毡长椅上。"
 },
 "shrine/photo/bridge": {
  "caption": "在小红桥上拍的一张：我站在桥上，身后是溪水。"
 },
 "shrine/photo/catEngawa": {
  "caption": "和三花的合影：我坐在檐廊上，三花窝在我腿上。"
 },
 "shrine/photo/catIndoor": {
  "caption": "和三花的合影：我坐在画室里，三花窝在我腿上。"
 },
 "shrine/photo/dry": {
  "caption": "在枯山水旁拍的一张：我站在白砂旁边。"
 },
 "shrine/photo/engawa": {
  "caption": "在檐廊拍的一张：我坐在檐廊上。"
 },
 "shrine/photo/orrery": {
  "caption": "在老画室拍的一张：我站在观星球旁边。"
 },
 "shrine/photo/pond": {
  "caption": "在圆池边拍的一张：我站在池边，身后是睡莲和锦鲤。"
 },
 "shrine/photo/reading": {
  "caption": "在读书角拍的一张：我站在书架和窗边。"
 },
 "shrine/photo/shrine": {
  "caption": "在社殿前拍的一张：我站在中间，身后是社殿。"
 },
 "shrine/photo/temizuya": {
  "caption": "在手水舍拍的一张：我站在石灯笼旁边，身后是手水舍。"
 },
 "shrine/stop/bench": {
  "caption": "我坐在银杏树下的红毡长椅上，地上铺满了金黄的叶子，远处是小红桥和鸟居。",
  "near": [
   "落叶",
   "乌鸦"
  ]
 },
 "shrine/stop/bridge": {
  "caption": "我站在小红桥上，溪水从脚下流过去，岸边开着红色的彼岸花。",
  "near": [
   "落叶"
  ]
 },
 "shrine/stop/dry": {
  "caption": "我站在枯山水旁边，白砂耙出一圈圈纹路，中间立着一块大石头。",
  "near": [
   "落叶"
  ]
 },
 "shrine/stop/engawa": {
  "caption": "我坐在画室的檐廊上，眼前是院子和铺石小路。",
  "near": [
   "猫",
   "落叶"
  ]
 },
 "shrine/stop/orrery": {
  "caption": "我在老画室里，面前立着观星球，一圈圈铜环亮着光，后面是书架和墙上的星图。",
  "near": [
   "猫"
  ]
 },
 "shrine/stop/pond": {
  "caption": "我站在圆池边，睡莲叶一片挨着一片，水下有锦鲤游过。",
  "near": [
   "锦鲤",
   "落叶"
  ]
 },
 "shrine/stop/reading": {
  "caption": "我在画室的读书角，矮桌上摊着一本书，台灯亮着，旁边放着坐垫。",
  "near": [
   "猫"
  ]
 },
 "shrine/stop/shrine": {
  "caption": "我站在社殿前，两边蹲着石狮子，赛钱箱后面垂着铃绳，上面是翘起的屋檐。",
  "near": [
   "绘马",
   "麻雀",
   "小狐狸",
   "落叶"
  ]
 },
 "shrine/stop/temizuya": {
  "caption": "我走到手水舍旁边，石水盆上架着竹勺，旁边挂着一排绘马。",
  "near": [
   "绘马",
   "麻雀",
   "落叶"
  ]
 },
 "shrine/walk/bench": {
  "caption": "我正往银杏树下的长椅走。"
 },
 "shrine/walk/bridge": {
  "caption": "我正往小红桥那边走，溪水的声音近了。"
 },
 "shrine/walk/catEngawa": {
  "caption": "我往檐廊那边走，三花就在那附近。"
 },
 "shrine/walk/catIndoor": {
  "caption": "我在画室里往茶角走，三花常在那边打盹。"
 },
 "shrine/walk/dry": {
  "caption": "我正往枯山水那边走。"
 },
 "shrine/walk/engawa": {
  "caption": "我正走向画室的檐廊。"
 },
 "shrine/walk/orrery": {
  "caption": "我走进了老画室，往观星球那边去。"
 },
 "shrine/walk/pond": {
  "caption": "我正往圆池那边走，水面在前面闪着光。"
 },
 "shrine/walk/reading": {
  "caption": "我在画室里往读书角走。"
 },
 "shrine/walk/shrine": {
  "caption": "我沿着石板参道往社殿走，两边蹲着石狮子。"
 },
 "shrine/walk/temizuya": {
  "caption": "我正走向手水舍，石灯笼立在路边。"
 },
 "shrine/walk/torii": {
  "caption": "我沿着参道往鸟居走，该回家了。"
 }
},nearStop={"shrine":["绘马","麻雀","小狐狸","落叶","乌鸦"],"temizuya":["绘马","麻雀","落叶"],"bench":["落叶","乌鸦"],"bridge":["落叶"],"pond":["锦鲤","落叶"],"engawa":["猫","落叶"],"dry":["落叶"],"orrery":["猫"],"reading":["猫"],"cat":["猫"],"torii":["麻雀","落叶","乌鸦"]},subjectKeys={"猫":"cat","小狐狸":"fox","锦鲤":"koi","落叶":"leaves","麻雀":"sparrow","绘马":"ema","乌鸦":"crow"}
Object.assign(nearStop,{catEngawa:['猫'],catIndoor:['猫'],inari:['小狐狸','落叶']})
H.subjects={}
Object.entries(subjectKeys).forEach(([name,id])=>{
 H.subjects[name]={near:Object.keys(nearStop).filter(k=>nearStop[k].includes(name)),get focus(){
 return ({cat:H.cat.root,fox:H.fox.root,koi:H.koi.fishes[0].p,sparrow:H.sparrows.birds[1].root,crow:H.crows.birds[0].root,ema:H.ema.rack,leaves:[-1.38,.14,-1.7]})[id]
 }}
})
const shots=H.shots={},locations={
 shrine:'我抬头看见铃绳和纸垂，狛犬守在两边',temizuya:'我看见竹管里的水落进一盆花里',bench:'我坐在银杏树下，透过小红桥望见了鸟居',bridge:'我往小桥下看，溪水从彼岸花中间流过去',pond:'我低头看池里的睡莲叶，水面上一闪一闪的',engawa:'我坐在檐廊上，往庭院的石板路看',dry:'我看见石头旁边一圈圈的白砂',orrery:'我站在观星球前面，铜环间透出蓝光',reading:'我看见小桌上摊开的书和旁边的台灯',catIndoor:'我在茶桌旁坐下，三花趴在我腿上',catEngawa:'我在檐廊上坐下，三花窝在我腿上',torii:'我站在鸟居下，往石阶上看',haidenEave:'我在社殿檐下，望着参道',temizuEave:'我在手水舍檐下，水从竹管里落下来',inari:'我站在小鸟居尽头，白狐狸就在小祠前面',stairsTop:'我回头往下看，参道一直通到鸟居',gate:'我走进庭门，看见红邮筒和篱笆边的自行车'
}
for(let id of ['inari','stairsTop','gate']){
 originals['shrine/stop/'+id]={caption:locations[id]+'。'}
 originals['shrine/walk/'+id]={caption:'我正走向'+anchors[id].label+'。'}
}
originals['shrine/photo/inari']={caption:'我在稻荷小祠前拍了一张，身后是戴红围兜的狐狸。'}
for(let id of 'engawa orrery reading haidenEave temizuEave bench pond torii'.split(' '))originals['shrine/rain/'+id]={caption:locations[id]+'，外面落着细雨。'}
function later(type,id,n,night){
 let subject={
 cat:['三花团在坐垫上睡觉','三花站在水边，竖着耳朵','三花走过来，尾巴翘得高高的'],
 crow:['我看见横梁上那只乌鸦歪着头','乌鸦的羽毛泛着蓝紫色','我看见屋脊上的乌鸦缩着脖子'],
 sparrow:['三只麻雀挨着停在横梁上','我看见两只麻雀在水盆边喝水','草地上有麻雀，后面是三花'],
 koi:['锦鲤游过青柠片旁边','我看见几条鱼从睡莲叶下游出来','水里的锦鲤慢慢摆着尾巴'],
 fox:['我看见一只白狐狸坐在小祠前','小狐狸的眼角有一抹红，尾巴绕在脚边','白狐狸转头看着旁边'],
 leaves:['我抬头看，头顶满是银杏叶','我脚边是一大片落叶','红枫和银杏挨在一起'],
 ema:['我看见木牌上画的小狐狸和星星','我看见一排排绘马','我从边上看过去，木牌挨得好紧'],
 'ema-mine':['我那一块木牌颜色浅些','我的绘马上系着红绳']
 }
 let a=locations[id]
 if(type==='close')a=night&&id==='sparrow'?'麻雀挤在鸟居的横梁下睡着了':night&&id==='crow'?'那只乌鸦闭着眼，缩起了脖子':subject[id][n-1]
 if(type==='moment')a=({cat:n%2?'三花趴在我腿上，张大嘴打了个哈欠':'三花在我腿上伸直了前爪',fox:'白狐狸竖着耳朵，回过头看我',crow:'乌鸦张着嘴从横梁上飞起来了',ema:'一阵风过来，绘马都吹斜了',leaves:'银杏叶从地上打着旋飞起来',koi:'锦鲤探出水面，嘴边荡开了小圈',sparrow:'几只麻雀扑着翅膀飞起来了'})[id]
 if(type==='walk')a='我往'+anchors[id].label.replace('（找猫）','')+'走去'
 if(type==='photo')a='我在'+anchors[id].label.replace('（找猫）','')+'拍了张照'+(id.startsWith('cat')?'，三花窝在腿上':'')
 if(type==='lap')a='我低头看，三花在我腿上眯着眼'
 if(type==='rain')a+='，雨丝还在往下落'
 return (night?'夜里，':'暮色里，')+a+'。'
}
function register(key,info,hour,weather){
 let [,type,id,n]=key.split('/')
 shots[key]={...info,near:info.near||nearStop[id]||[],file:key.replaceAll('/','__')+'.jpg',hour,weather,type,id,n:+n||1}
}
for(let [k,info] of Object.entries(originals)){
 let [,type,id,n]=k.split('/'),wet=type==='rain'?'shower':'clear'
 register(k,info,15,wet)
 if(id==='fox'||id==='inari'&&(type==='stop'||type==='photo')){
 register(k+'/mist',{...info,caption:'晨雾里，'+info.caption},8,'mist')
 }
 for(let end of ['dusk','night']){
 let night=end==='night'
 if(night&&type==='moment'&&id==='sparrow')continue
 register(k+'/'+end,{...info,caption:later(type,id,+n,night)},night?21:16.22,wet)
 }
}
for(let id of 'torii shrine temizuya bench bridge pond engawa dry inari stairsTop gate'.split(' '))register('shrine/mist/'+id,{caption:'晨雾里，'+locations[id]+'。'},8,'mist')
for(let [suffix,h,w] of [['',12.45,'clear'],['/dusk',16.22,'clear'],['/night',21,'clear'],['/mist',8,'mist']]){
 register('shrine/view/inariTunnel'+suffix,{caption:({12.45:'光从一排小鸟居之间斜斜地落下来。',21:'小祠的灯在一重重朱门后面亮着。',8:'我沿着晨雾中的朱门望向小祠。'})[h]||'斜阳把朱门的影子拉长了。'},h,w)
}
register('shrine/night/skylight',{caption:'我抬起头，透过画室的圆天窗看到了星星和月亮。'},21,'clear')
register('shrine/night/sando',{caption:'我站在石阶顶，两排灯笼一直亮到鸟居。'},21,'clear')
const walkFrom={shrine:[9,4.82,-4.34],torii:[9,1.31,6.3],bench:[-1.46,1.1,3.494],bridge:[5.31,1.2,4.9],pond:[-1.448,1.24,5.337],dry:[-6.81,1.198,4.71],engawa:[-9.33,1.29,4.37],catEngawa:[-9.65,1.573,2.187],orrery:[-9.44,1.889,-1.074],reading:[-6.568,1.83,-4.65],catIndoor:[-9.59,1.959,-2.737],temizuya:[6.35,4.369,-5.868],inari:[14,4.34,-5.64],gate:[-9.584,1.5,15.834],stairsTop:[9,3.463,-1.356]}
function transferShot(id){
 let a=walkFrom[id],b=anchors[id].pos.slice()
 b[1]+=(id==='shrine'?2.07:id==='orrery'?1.53:id==='torii'?2.49:.521)
 if(id==='pond')b[2]=9.7
 if(id==='gate')b[2]=10.83
 if(id==='temizuya')b=[2.58,4.51,-6.3]
 if(id==='catIndoor')b=[-11.969,1.332,-5.249]
 if(id==='catEngawa')H.cat.curlAt([-10.71,.692,.174],.3)
 frame(a,b,58)
}
function portrait(id,n,moment){
 let dark=S.hour>18
 if(id==='cat'){
 if(n===1)frame([-11.612,1.663,-3.144],[-11.27,.945,-4.013],36)
 if(n===2){H.cat.place([-2.442,.374,8.145],1.182,'watch');frame([-1.506,1.096,9.086],[-2.38,.67,8.11],34)}
 if(n===3){H.cat.place([-9.594,.061,4.416],.28,'walk');frame([-9.747,.527,5.772],[-9.548,.394,4.494],38)}
 }else if(id==='fox'){
 H.fox.act(moment||n===3?'lookBack':'sit',moment?n:n===3?3:0)
 let k=dark?-.372:0,y=dark?.366:0
 frame(moment?(n===1?[14.734+k,4.156,-9.822+y]:[13.324-k*.97,3.963,-9.91+y]):[[14.34+k,3.979,-9.501+y],[13.551+k*.36,3.942,-9.81+y],[14.606+k,4.084,-9.837+y]][n-1],[14+k,3.715,-11.423+y],n===1?40:45)
 }else if(id==='crow'){
 H.crows.act(n===3?'ridge':'torii',moment?'takeoff':dark?'hunch':n===1?'peer':n===2?'perch':'peer')
 if(n===3)frame([10.494,9.287,-10.411],[9.67,9.188,-11.39],38)
 else if(moment)frame([10.012,6.919,15.368],[9.53,6.454,14.06],43)
 else frame(n===1?[10.422,6.47,14.928]:[9.347,6.53,14.743],[9.858,6.331,13.841],35)
 }else if(id==='sparrow'){
 let k=moment&&n===2?2:n-1;H.sparrows.perch(dark?'torii':k)
 if(dark)frame([8.13+.12*n,4.956,14.79],[7.841,4.873,13.84],36)
 else if(k===0)frame([8.198,6.143,15.076],[8.17,moment?6.407:6.234,13.846],moment?48:34)
 else if(k===1)frame([1.682,4.498,-6.017],[2.458,4.292,-6.476],35)
 else{H.cat.place([-3.187,.047,2.217],0,'watch');frame([-3.118,.341,4.91],[-3.154,moment?.369:.223,3.28],41)}
 if(moment)H.sparrows.scare(k===0?[8.14,6.12,13.84]:[-3.3,0,3.36],1.8)
 }else if(id==='ema'||id==='ema-mine'){
 if(id==='ema-mine')H.ema.setMine(n===1?7:9)
 else H.ema.setMine(0)
 let rack=H.ema.rack
 if(moment)H.ema.tilt=.426
 let target=id==='ema-mine'?(n===1?.146:.728):0
 let to=(x,y,z)=>rack.localToWorld(V(x,y,z)).toArray()
 frame(to(target+(n===3?-.756:n===2?-.47:.117),1.451,n===3?1.226:id==='ema-mine'?.97:1.756),to(target,id==='ema'?1.179:1.336,0),45)
 }else if(id==='leaves'){
 if(moment){H.leaves.swirl([-1.507,.057,-1.45]);frame([-1.21,1.281,.294],[-1.463,.599,-1.73],57)}
 else if(n===1)frame([-1.031,1.25,-2.262],[-1.53,11,-5.46],55)
 else if(n===2)frame([-2.062,.801,-.428],[-1.793,0,-1.562],46)
 else frame([-4.79,1.091,1.624],[-3.033,6.631,-3.8],68)
 }else if(id==='koi'){
 if(moment){H.koi.surface();frame([.889,.494,10.61],[.094,-.016,10.239],36)}
 else frame([[.214,2.477,8.081],[1.531,1.874,8.826],[-1.288,2.028,8.326]][n-1],[0,-.174,9.747],46)
 }
}
H.shoot=async key=>{
 let info=shots[key];if(!info)throw Error('未知镜头 '+key)
 H.shooting=key;let {type,id,n,hour,weather}=info
 S.t=0;H.setHour(hour);H.setWeather(weather,{transition:0})
 lapCamera(false);if(visitor)visitor.root.visible=false
 for(let a of [H.cat,H.fox,H.crows,H.sparrows,H.koi,H.leaves])a.release()
 H.ema.tilt=0;H.ema.setMine(0)
 if(type==='view')H.view(id)
 else if(type==='photo')await preview(id,true,id.startsWith('cat'))
 else if(type==='lap'||type==='moment'&&id==='cat'){
 let dest=type==='lap'?id:n>2?'catIndoor':'catEngawa'
 await preview(dest,true,true)
 if(type==='moment')H.cat.act(n%2?'yawn':'stretch')
 lapCamera(true)
 }else if(type==='walk')transferShot(id)
 else if(type==='moment'||type==='close')portrait(id,n,type==='moment')
 else if(type==='night'){
 if(id==='skylight')H.view('stars')
 else frame([9,4.389,-4.342],[9,.986,10.679],56)
 }else{
 eye(id)
 if(id==='orrery')frame([-9.279,1.783,-3.21],[-8.965,2.226,-6.413],62)
 if(id==='shrine')frame([9,4.366,-5.197],[9,5.016,-9.637],69)
 if(id==='temizuya')frame([3.04,4.722,-4.905],[2.633,4.425,-6.567],74)
 if(id==='reading')frame([-6.418,1.829,-6.252],[-6.819,1.363,-8.336],62)
 if(id==='bridge')frame([1.562,1.574,4.793],[1.732,.292,1.952],69)
 if(id==='inari')frame([14.052,4.34,-9.476],[14,3.997,-11.66],59)
 if(id==='gate')frame([-9.623,1.424,15.833],[-9.523,1.121,12.149],86)
 if(id==='temizuEave')frame([3.437,4.817,-7.26],[1.787,4.454,-5.97],69)
 if(type==='rain'&&id==='reading')frame([-7.764,2.269,-7.41],[-5.826,2.038,-8.172],60)
 if(type==='rain'&&id==='orrery')frame([-9.964,2.053,-8.161],[-8.479,2.091,-5.154],70)
 }
 let t=type==='moment'?({leaves:2.32,sparrow:.195,crow:0,koi:0,cat:.881})[id]??.41:0
 H.update(t);H.draw()
}

