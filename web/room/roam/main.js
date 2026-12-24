import * as T from '../../vendor/three/three.module.min.js';
import {createRoom3d} from '../../room3d.js';
import {prints} from '../pigment/portfolio.js';
import {stationery} from '../breeze/stamps.js';
import {ring} from '../breeze/ring.js';
import {glass} from '../zenith/lens.js';
import {routine} from '../life/routine.js';
import {companion} from '../life/companion.js';
import {awayText,comeHome,greet as sayHello,presence,until} from '../../world/world.js';
import {messenger,memento} from '../life/keepsake.js';
import {rooms} from './plan.js';
import {orbitControl} from './orbit.js';
import {walker} from './walk.js';
import {chart} from './chart.js';
const $=s=>document.querySelector(s);
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
const wishes={
 bedroom:['关灯许愿','点亮月灯'],studio:['放飞小鲸鱼','回到画里'],garden:['唤醒星花','收起星光'],
 balcony:['寄一封信','拆开来信'],observatory:['放飞星星','收回星星'],greenhouse:['浇一点水','回到花苞']
};
const moments=['day','dusk','night'];
export function launch(layout,town,asset,urls){
 const canvas=$('#world'),cameras=$('#cameras'),load=$('#load'),shade=$('#shade');
 let place='living',view='living',bucket='dusk',season='spring',weather='clear',stage=5;
 const [initial,light]=location.hash.slice(1).split('/');
 if(Object.hasOwn(rooms,initial)){place=initial;view=rooms[initial].home}
 if(moments.includes(light))bucket=light;
 let lines=true,full=false,walking=false,changing=false,ready=false,failed=false;
 let dimmer,brighten,message,delivery,resizing;
 const portfolio=prints(),letters=new Map(),telescope=glass($('#ocular'));
 for(const {image,name} of portfolio.rows)urls.set('/drawings/'+name,image.toDataURL());
 function fail(why){
   failed=true;load.style.opacity=1;const heading=document.createElement('b'),detail=document.createElement('span');
   heading.textContent='暂时打不开'+XiaolouConfig.name+'的家';detail.textContent=why;
   load.replaceChildren(heading,detail);
 }
 const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
 if(!context){fail('请使用支持 WebGL 2 的桌面浏览器，开启硬件加速后重新打开。');return}
 function tell(s){
   const toast=$('#toast');toast.textContent=s;toast.className='show';clearTimeout(message);
   message=setTimeout(()=>toast.className='',2450);
 }
 function showArt(title,src,name,alt=title){
   const art=$('#art');walk.stop();$('#art h2').textContent=title;$('#picture').alt=alt;
   $('#picture').src=$('#save').href=src;$('#save').download=name;
   if(!art.open)art.showModal();
 }
 const life=routine(),her=life.her;
 let saved=null,note='';
 try{note=localStorage.getItem('little-house.chalk.1')||''}catch{}
 const orbit=orbitControl(canvas,her,id=>jump(id),tell);
 const outside=['garden','greenhouse','observatory','balcony'];
 function stopOrbit(){
   if(!orbit.mode)return;
   orbit.exit();app.drive(null);document.body.classList.remove('orbiting');saved=null;
 }
 function switchOrbit(){
   if(changing)return;
   if(orbit.mode){
     const previous=saved;stopOrbit();
     view=previous.view;walking=previous.walking;following=previous.following;
     if(following&&!same()){place=her.location;view=main()}
     apply();camera();
     if(walking)app.drive(walk.frame);
     else if(following&&her.moving){tracked=true;app.drive(companion(her))}
     else if(!following)previous.restore();
     controls();return;
   }
   saved={view,restore:app.bookmark(),following,walking};walk.stop();
   following=walking=false;ask(false);shade.className='';
   view=outside.includes(place)?'garden':rooms[place].home;
   orbit.reset(outside.includes(place)?'yard':place);
   app.drive(null);apply();camera();app.drive(orbit.frame);
   document.body.classList.add('orbiting');controls();
   tell('拖动环绕　·　滚轮缩放　·　Shift 拖动平移　·　V 返回');
 }
 $('#orbit').onclick=$('#orbitExit').onclick=switchOrbit;
 $('#orbitLanding').onclick=()=>{orbit.reset(orbit.mode==='balcony'?'yard':'balcony');view=orbit.mode==='yard'?'garden':'balcony';apply();camera();app.drive(orbit.frame);controls()};
 $('#chalk').onsubmit=e=>{
   e.preventDefault();note=$('#sentence').value.trim();
   try{localStorage.setItem('little-house.chalk.1',note)}catch{}
   $('#memo').close();apply();controls();
 };
 const keepsakeKey='little-house.meetings.1';
 try{
   const ids=JSON.parse(localStorage.getItem(keepsakeKey)||'[]');
   for(const id of ids)if(Object.hasOwn(rooms,id))life.met.add(id);
 }catch{} // file: storage is optional. The encounter book also works in memory.
 const same=()=>her.location===place;
 const together=()=>same()&&life.resting;
 let revision=-1,following=false,tracked='',replyTimer,skyKey='',gift='';
 const whale=messenger();
 for(const img of document.querySelectorAll('#find img,#whisper img'))img.src=whale;
 function ask(on=$('#whisper').hidden){
   $('#whisper').hidden=!on;
   $('#find').setAttribute('aria-expanded',String(on));
   if(on)hint();
 }
 function hint(){
   $('#clue').textContent=life.clue();
   $('#lead').hidden=$('#follow').hidden=life.away;
   $('#lead').textContent=together()?'看看她':life.resting?'带我去找她':'去前面等她';
   $('#follow').textContent=following?'让她自己逛':'跟她散步';
   const trail=$('#trail');trail.replaceChildren('相遇　'+life.met.size+' / 8　');
   for(const [id,room] of Object.entries(rooms)){
     const b=document.createElement('b');b.textContent='✦';b.title=room.name;
     if(life.met.has(id))b.className='lit';
     trail.append(b);
   }
   $('#gift').hidden=life.met.size!==8;
 }
 function hello(){
   if(!together())return;
   ask(false);
   const first=!life.met.has(place),note=life.greet(),reply=$('#reply');
   try{localStorage.setItem(keepsakeKey,JSON.stringify([...life.met]))}catch{}
   sayHello(rooms[place].name).catch(()=>{}); // A connected AI hears about it.
   if(!her.asleep)app.react('happy',2850);
   $('#reply b').textContent=her.asleep?'轻轻地':XiaolouConfig.name;
   $('#reply em').textContent=first?'✦ '+rooms[place].name+'　'+life.met.size+' / 8':'';
   $('#reply span').textContent=note;reply.hidden=false;
   clearTimeout(replyTimer);replyTimer=setTimeout(()=>{reply.hidden=true;if(first&&life.met.size===8&&!full)ask(true)},5570);
   controls();
 }
 $('#find').onclick=()=>ask();
 $('#whisper .shut').onclick=()=>ask(false);
 $('#gift').onclick=()=>{
   gift||=memento(life.met);ask(false);
   showArt('在家里遇见你',gift,XiaolouConfig.name+' · 在家里遇见你.png');
 };
 $('#lead').onclick=()=>{
   if(changing||life.away)return;
   ask(false);following=walking=false;
   const target=life.goal;
   if(target!==place)jump(target);
   else focus(main());
   if(!life.resting)tell('去'+rooms[target].name+'等她吧，听听脚步声。');
 };
 function follow(){
   if(changing||life.away)return;
   stopOrbit();ask(false);following=!following;walking=false;
   shade.className='';
   if(following&&!same())jump(her.location,null,true);
   else{view=main();apply();frame();controls()}
 }
 $('#follow').onclick=follow;
 function onLife(dt){
   if(!ready||failed)return;
   life.tick(dt,bucket,weather);
   if(changing)return;
   if(life.away&&following){following=false;app.drive(null);shade.className='';view=main();frame()}
   if(orbit.mode){if(revision!==life.revision){apply();controls()}return}
   if(following&&!same()){
     if(her.moving){
       place=her.location;view=main();apply();frame();controls();shade.className='';
     }else jump(her.location,null,true);
     return;
   }
   if(revision===life.revision)return;
   shade.classList.toggle('on',following&&her.passing);
   if(!together())$('#reply').hidden=true;
   // Restore close-ups after walking. Never move a visitor's free camera.
   const moving=following&&her.moving;
   if(following&&(tracked!==moving||view!==main())){
     view=main();apply();frame();
   }else if(!walking&&together()&&place==='study'&&['study','study-shelf'].includes(view)&&main()!==view){
     view=main();apply();frame();
   }else apply();
   controls();
 }
 // With an AI connected, it decides where she is. Otherwise state.json leaves her to herself.
 async function listen(){
   try{
     const {mode,live,home,outing,note}=await presence();
     life.guide(mode!=='guest'?null:outing?{spot:'exit',activity:awayText(outing),asleep:false}:home&&{spot:home.spot,activity:home.activity,asleep:home.asleep});
     $('#letter').hidden=!note;
     if(note)$('#letter').textContent='纸条 · '+until(note.at)+'　'+note.text;
     if(!live)return;
   }catch{} // The local server may be restarting.
   setTimeout(listen,5000);
 }
 const walk=walker(canvas,(to,entry)=>jump(to,entry),tell);
 const app=createRoom3d({layout,town,canvas,cameras,context,bubble:document.createElement('div'),
   spriteNames:[],spriteFor:()=>'',paintFish(){},onLife,positionAt:()=>her.pos,isFacingLeft:()=>false,
   openDrawing(d){if(place==='studio'&&d)showArt(d.title||XiaolouConfig.name+'的画',asset('/drawings/'+d.name),d.name)},
   openNotes(){if(place==='study')focus('study-page')},
   onModelConfig(){app.setAppearance('model')},
   onUnavailable(){fail('画面中断了，刷新页面再试一次。')},
   onModelFailure(){fail('她的模型没有读出来。刷新页面再试一次；如果换过模型，请检查 web/model/figures.json。')}});
 for(const extra of ['study-page','study-shelf','bedroom-jar','studio-art','garden-pond','garden-wide','balcony-bell','balcony-view','greenhouse-wide','greenhouse-bed','greenhouse-book','greenhouse-bloom']){
   const b=document.createElement('button');b.dataset.room=extra;cameras.append(b);
 }
 function apply(){
   const night=bucket==='night',hour=({day:10+1/3,dusk:18.25,night:23.15})[bucket];
   const at=Date.UTC(2026,2,20,0,Math.round(hour*60));
   revision=life.revision;
   const wish=life.wish,writing=her.spot==='desk'&&!her.rising,studio=her.location==='studio',dream=wish&&her.location==='bedroom';
   const now=Date.now(),age=[0,1,2,4,5,7][stage]*86400000;
   app.setSnapshot({her,window:bucket,events:[],moodWords:'',at,place,orbit:orbit.mode});
   app.setDecor({floorLamp:night,deskLamp:night||writing,bedLamp:night?(place==='study'||place==='living'?1:.35):bucket==='dusk'&&['bedroom','studio'].includes(place)?.58:0,
      writing,watching:her.spot==='tv'&&!her.rising,chatting:her.spot==='sofa',asleep:her.asleep,wish:dream,
      blank:studio&&wish?portfolio.light:null,flyWhale:studio&&wish,atWindow:her.spot==='window',cats:false,
      studioLights:['living','study','studio'].includes(place),festive:false,openCount:0,today:0,treeLight:0
   },bucket,weather,null,hour);
   app.setGarden({season,weather,observatoryNotes:note?[{text:note}]:[],wish:her.location==='garden'&&wish,mail:her.location==='balcony'&&wish,star:her.location==='observatory'&&wish,sprinkle:her.location==='greenhouse'&&wish,
     plants:{tomato:{plantedAt:now-age,wateredAt:now,grownMs:age,harvests:0},mint:{wateredAt:now}}},bucket);
   const sky=view==='observatory-scope'?bucket:'';
   if(sky!==skyKey){skyKey=sky;telescope.set(sky)}
 }
 function camera(){
   const b=cameras.querySelector('[data-room="'+view+'"]');
   if(!b)throw Error('Unknown camera '+view);
   b.click();
 }
 function frame(entry){
   app.drive(null);walk.exit();camera();
   tracked=following&&her.moving;
   if(tracked)app.drive(companion(her));
   if(walking){walk.start(place,entry);app.drive(walk.frame)}
 }
 function curtain(fn,delay=240){
   clearTimeout(brighten);clearTimeout(dimmer);walk.stop();
   changing=true;shade.className='on';
   dimmer=setTimeout(()=>{
     fn();
     brighten=setTimeout(function lift(){
       if(!app.drawn&&!document.hidden){brighten=setTimeout(lift,80);return}
       shade.className='';changing=false;
     },delay);
   },186);
 }
 function main(){return place==='study'&&her.spot==='bookshelf'?'study-shelf':rooms[place].home}
 function jump(to,entry,track=false){
   if(changing||!rooms[to])return;
   if(orbit.mode){
     stopOrbit();following=walking=false;place=to;view=main();apply();frame();controls();return;
   }
   following=track;
   $('#reply').hidden=true;
   if(place===to){shade.className='';view=main();apply();frame();controls();return}
   curtain(()=>{
     place=track?her.location:to;view=main();
     apply();frame(entry);controls();
   },track?110:344);
 }
 function focus(next){
   if(changing)return;
   stopOrbit();
   following=walking=false;
   view=next;shade.className='';
   apply();frame();controls();
 }
 function time(next){
   if(changing||!moments.includes(next))return;
   bucket=next;
   if(her.asleep&&bucket!=='night')life.surprise(false);
   apply();controls();
 }
 function toggleWalk(on=!walking){
   if(changing||on===walking)return;
   stopOrbit();
   following=false;walking=on;view=main();shade.className='';
   apply();frame();controls();
   if(walking)tell('WASD 走动　·　拖动环视　·　点地名带路　·　F 返回');
 }
 function reset(){
   if(changing)return;
   if(orbit.mode){orbit.reset(orbit.mode);return}
   if(view==='observatory-scope'){telescope.reset();return}
   if(walking){frame();return}
   if(following){follow();return}
   camera();
 }
 function surprise(){
   if(changing||!together())return;
   if(place==='balcony'&&life.wish){
     if(!app.delivered)return;
     if(!letters.has(bucket))letters.set(bucket,stationery(bucket));
     const card=letters.get(bucket);showArt(XiaolouConfig.name+'的来信',card.src,card.name,card.alt);return;
   }
   if(place==='bedroom')bucket='night';
   life.surprise(!life.wish);
   if(!(place==='greenhouse'&&view==='greenhouse-bloom'))view=main();
   walking=false;apply();frame();controls();
 }
 function letterButton(){
   const b=$('#wish');
   if(!b||place!=='balcony'||!life.wish)return;
   b.disabled=!app.delivered;
   b.textContent=b.disabled?'送信中…':'拆开来信';
   if(b.disabled)delivery=setTimeout(letterButton,154);
 }
 function controls(){
   if(!$('#whisper').hidden)hint();
   clearTimeout(delivery);document.body.dataset.moment=bucket;
   for(const b of document.querySelectorAll('[data-place]'))b.setAttribute('aria-pressed',String(b.dataset.place===place));
   for(const b of document.querySelectorAll('[data-time]'))b.setAttribute('aria-pressed',String(b.dataset.time===bucket));
   $('#walk').setAttribute('aria-pressed',String(walking));$('#walk span').textContent=walking?'结束漫游':'自由走动';
   $('#orbit').setAttribute('aria-pressed',String(!!orbit.mode));
   $('#roaming').hidden=!walking;document.body.classList.toggle('walking',walking);
   $('#radar b').textContent=rooms[place].name;
   $('#back').hidden=!(full&&(walking||view==='observatory-scope'));
   const row=$('#actions');row.replaceChildren();
   function button(id,label,action,pressed){
     const b=document.createElement('button');b.id=id;b.textContent=label;
     if(pressed!=null)b.setAttribute('aria-pressed',String(pressed));
     b.onclick=()=>{if(!changing)action()};row.append(b);return b;
   }
   function select(id,label,choices,current,fn){
     const s=document.createElement('select');s.id=id;s.setAttribute('aria-label',label);s.title=label;
     for(const [v,n] of Object.entries(choices))s.add(new Option(n,v));
     s.value=String(current);s.onchange=()=>{fn(s.value);apply();s.blur()};row.append(s);
   }
   function lens(key,name){
     const active=!walking&&!orbit.mode&&key===view;
     const b=button('to-'+key,name,()=>focus(key),active);b.dataset.lens=key;
   }
   if(following)button('together','结束跟随',follow);
   if(together())button('greet',her.asleep?'轻轻陪她':'打个招呼',hello);
   if(place==='study'){
     if(view!=='study-page')lens(view==='study-shelf'?'study':'study-shelf',view==='study-shelf'?'看书桌':'看书架');
     if(view==='study-page')lens(main(),'看书房');else lens('study-page','看手记');
   }
   if(place==='bedroom'){

     if(view==='bedroom-jar')lens(main(),'看卧室');else lens('bedroom-jar','看星瓶');
   }
   if(place==='studio'){
     lens('studio-easel','画架');lens('studio-art','看画布');lens('studio-gallery','看画廊');
   }
   if(orbit.mode==='yard'||['garden','balcony'].includes(place)){
     select('season','季节',{spring:'春天',summer:'夏天',autumn:'秋天',winter:'冬天'},season,v=>season=v);
     select('weather','天气',{clear:'晴天',cloudy:'阴天',rain:'下雨',snow:'下雪'},weather,v=>weather=v);
   }
   if(place==='garden'){lens('garden','长椅');lens('garden-pond','去池边');lens('garden-wide','看全园')}
   if(place==='balcony'){
     lens('balcony','栏杆');lens('balcony-bell','看风铃');lens('balcony-view','看花园');
     button('ring','听风铃',()=>{app.ringBell();ring()});
   }
   if(place==='greenhouse'){
     lens('greenhouse','花房里');lens('greenhouse-wide','看全景');lens('greenhouse-bed','番茄圃');lens('greenhouse-book','植物手记');lens('greenhouse-bloom','星星花盆');
     select('stage','番茄生长阶段',['种子','发芽','幼苗','开花','青果','红果'],stage,v=>stage=Number(v));
   }
   if(place==='observatory'){
     button('writeChalk','写黑板',()=>{$('#sentence').value=note;dialog('#memo')});
     for(const [v,l] of Object.entries({deck:'亭内',hill:'看全亭',board:'观星手记',up:'仰望',scope:'望远镜'}))lens('observatory-'+v,l);
     if(view==='observatory-up'&&bucket==='night'){
       button('trace',lines?'隐去连线':'星座连线',()=>{lines=!lines;app.trace(lines);controls()});
       button('meteor','许个愿',()=>app.meteor());
     }
   }
   if(!orbit.mode&&together()&&wishes[place]&&!(view==='observatory-up'&&bucket==='night')){
     button('wish',wishes[place][Number(life.wish)],surprise,life.wish);
     letterButton();
   }
 }

 function toggle(){
   full=!full;document.body.classList.toggle('full',full);
   controls();
 }
 function dialog(q){walk.stop();$(q).showModal()}
 chart(jump);
 for(const b of document.querySelectorAll('[data-time]'))b.onclick=()=>time(b.dataset.time);
 for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
 for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{
   const r=d.getBoundingClientRect();
   if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
 });
 $('#art').addEventListener('close',()=>{if(place==='balcony'&&together()){life.surprise(false);apply();controls()}});
 $('#clearProgress').onclick=()=>{
   if(!confirm('清除当前浏览器中这个小世界的黑板、相遇记录和出游进度？纸条和来访记录会保留。'))return;
   try{
     localStorage.removeItem('little-house.chalk.1');
     localStorage.removeItem(keepsakeKey);
     comeHome();
   }catch{alert('无法访问浏览器存储，请在浏览器设置中清除本站数据。');return}
   location.reload();
 };
 $('#help').onclick=()=>dialog('#guide');$('#mapBtn').onclick=()=>dialog('#map');
 $('#walk').onclick=()=>toggleWalk();$('#reset').onclick=reset;$('#hide').onclick=$('#back').onclick=toggle;
 let tap=null;
 canvas.addEventListener('pointerdown',e=>{tap=e});
 canvas.addEventListener('click',e=>{
   if(!orbit.mode&&!walking&&full&&tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<5)toggle();
 });
 document.addEventListener('keydown',e=>{
   if(!ready||changing||e.altKey||e.ctrlKey||e.metaKey||$('dialog[open]')||e.target instanceof HTMLSelectElement)return;
   const k=e.code;
   if(!e.repeat&&(k==='KeyV'||(orbit.mode&&k==='Escape'))){switchOrbit();return}
   if(orbit.mode&&movement.includes(k)){
     if(k==='ArrowUp'||k==='ArrowDown')orbit.lift(k==='ArrowUp'?.072:-.072);
     e.preventDefault();return;
   }
   if(movement.includes(k)||['ShiftLeft','ShiftRight'].includes(k)){
     if(!walking&&movement.includes(k))toggleWalk(true);
     if(walking){e.preventDefault();walk.steer(k,true)}
     return;
   }
   if(e.repeat)return;
   if(k==='KeyQ'){if(full)toggle();ask();return}
   if(k==='Escape'){if(full)toggle();else if(!$('#whisper').hidden)ask(false);else if(following)follow();else if(walking)toggleWalk(false);else if(view!==main())focus(main());return}
   if(k==='KeyH')toggle();
   if(k==='KeyF')toggleWalk();
   if(k==='KeyE'&&walking)walk.interact();
   if(k==='KeyM')dialog('#map');
   if(k==='KeyR')reset();
   if(e.key==='?')dialog('#guide');
   if(['1','2','3'].includes(e.key))time(moments[+e.key-1]);
 });
 window.addEventListener('keyup',e=>walk.steer(e.code,false));
 window.addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(()=>{if(!orbit.mode&&!walking&&!changing)camera()},170)});
 let timer;
 T.DefaultLoadingManager.onLoad=()=>{
   clearTimeout(timer);timer=setTimeout(function reveal(){
     if(failed||ready)return;
     if(!app.drawn){timer=setTimeout(reveal,120);return}
     ready=true;load.style.opacity=0;app.prepareRest();
   },840);
 };
 app.setLook('toon-soft');app.setActive(true);app.setDrawings(portfolio.rows.map(({image,...row})=>row));
 apply();frame();controls();void listen();
 window.atelier={app,get orbit(){return orbit.state},toggle,jump,focus,time,reset,telescope,get nav(){return walk.state},
    get resident(){return life.info()},get following(){return following},get room(){return place},get view(){return view},get bucket(){return bucket},get ready(){return ready},get failed(){return failed},get busy(){return changing}};
}
