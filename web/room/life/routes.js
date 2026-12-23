import {rooms,route,distance} from '../roam/plan.js';

// The aisle ends just short of a piece of furniture. Only that activity
// may approach its own chair, stool or planter beyond the walkable floor.
export const stops={
 sofa:{place:'living',near:[2.85,3.23],seat:[2.85,3.96],yaw:Math.PI,
   what:'窝在沙发里发呆',odds:[3,5,2],clue:'有个靠垫，刚刚被压出了一个小窝。',reply:'我往旁边挪一点，这里还坐得下一个你。'},
 window:{place:'living',near:[1.3,2.4],yaw:-Math.PI/2,
   what:'在窗前看街景',odds:[2,4,2],clue:'窗玻璃上有一小片雾，像谁在上面呵了口气。',reply:'对面那扇窗亮起来的时候，我就有点想你。'},
 desk:{place:'study',near:[8.716,2.77],stand:[8.71,2.26],seat:[8.737,1.949],yaw:Math.PI/2,
   what:'在写手记',odds:[6,5,4],clue:'沙沙，沙沙。写到一半，笔尖停了一下。',reply:'这一页本来只写了日期。现在可以写，你来了。'},
 bookshelf:{place:'study',near:[10.554,1.427],yaw:Math.PI-.315,
   what:'在书架旁找书',odds:[2,2,2],clue:'一本蓝脊的小书，被人抽出来一半。',reply:'这本上次只读到一半。我们接着往下看吧？'},
 bed:{place:'bedroom',near:[9.51,4.38],seat:[9.472,4.768],yaw:2.598,
   what:'坐在床边歇脚',odds:[1,2,11],clue:'有一颗装在玻璃瓶里的星星，旁边的被角还翘着。',reply:'你听，枕头里面好像藏着海。'},
 easel:{place:'studio',near:[13.12,3.07],stand:[13.07,2.56],seat:[13.2,2.2],yaw:1.345,
   what:'在画画',odds:[8,7,3],clue:'洗笔的水，已经变成了很浅很浅的蓝。',reply:'别动呀，我想把你站在门口的样子也画进去。'},
 railing:{place:'balcony',near:[3.53,6.26],stand:[3.6,6.8],yaw:-1.249,
   what:'在阳台吹风',odds:[4,10,3],clue:'风铃响了两声，有人把信角折成了小小的帆。',reply:'信还没寄出去，你倒是比小鲸鱼先到了。'},
 bench:{place:'garden',near:[6.44,11],seat:[6.8,10.4],yaw:Math.atan2(-1.4,1.7),
   what:'坐在长椅上看花',odds:[7,7,2],clue:'小溪旁有条木头长椅。花瓣落在谁的裙子上了？',reply:'嘘，手心摊开。等一会儿，它会自己游过来。'},
 observatory:{place:'observatory',near:[13.103,12.19],yaw:-Math.PI/2,
   what:'在观星亭看天空',odds:[1,4,10],clue:'圆圆的穹顶下，有人给天空里的一颗星取了名字。',reply:'我把最容易认的那颗叫作「回家」。这样你也找得着。'},
 greenhouse:{place:'greenhouse',near:[13.044,9.15],stand:[13.107,8.668],yaw:-.622,
   what:'照顾番茄和薄荷',odds:[9,5,2],clue:'一片薄荷叶动了一下。明明隔着玻璃，没有风呀。',reply:'你来得正好，帮我挑一颗最红的番茄吧。'}
};

const originalIds=Object.keys(stops);
export const localStops=Object.fromEntries(originalIds.map(k=>[k,stops[k]]));
Object.assign(stops,{
 tv:{place:'living',near:[3.86,3.27],seat:[3.95,3.96],yaw:Math.PI,reply:'这一段，陪我一起看吧。'},
 figures:{place:'living',near:[6.18,2.665],yaw:Math.PI,reply:'这里也住着好多小家伙。'},
 gallery:{place:'studio',near:[13.59,5.76],yaw:-Math.PI/2,reply:'站在这里看，颜色会变一点。'},
 bridge:{place:'garden',near:[8.6,11.6],yaw:-1.27,reply:'桥下也有一小片天。'},
 pond:{place:'garden',near:[3.62,11.62],yaw:-.475,reply:'慢一点，它们游过来了。'},
 exit:{place:'living',near:[1.01,1.36],yaw:-Math.PI/2}
});
export function passages(from,to){
 const seen=new Set([from]),queue=[{place:from,path:[]}];
 for(const {place,path} of queue){
   if(place===to)return path;
   for(const door of rooms[place].doors)if(!seen.has(door.to)){
     seen.add(door.to);queue.push({place:door.to,path:[...path,door]});
   }
 }
 throw Error('No passage from '+from+' to '+to);
}
const point=([x,z])=>({x,z});
const stairs=(a,b)=>[a,b].includes('garden')&&[a,b].includes('balcony');
// Follow the stepping stones from garden.js. These are two branches on
// either side of the creek. Each segment is also checked against the floor.
const stones=[
 [[4.04,9.09],[4.72,9.37],[5.63,10.15],[6.32,10.88]],
 [],
 [[9.61,12.85],[10.72,12.97],[11.65,12.70]],
 [[9.58,12.13],[10.46,11.47],[11.39,11.08],[12.08,10.58]]
];
const bridge=[[7.22,10.97],[8.04,10.83],[8.47,11.05],[8.6,11.6],[8.73,12.15]];
function gardenWay(p,q){
 const arm=({x,z})=>x<5?0:x<8?1:z>11?2:3;
 const atBridge=v=>Math.abs(v.z-11.6)<.834&&Math.abs(v.x-8.6-.198*(v.z-11.6))<.38;
 if(atBridge(q)&&!atBridge(p))return gardenWay(q,p).reverse();
 if(atBridge(p)){
    if(atBridge(q))return [];
    const dest=arm(q);
    const goSouth=dest>=2;
    return [...(goSouth?bridge.slice(3):bridge.slice(0,3).reverse()),...(dest===0?[...stones[0]].reverse():stones[dest])].map(point);
 }
 const a=arm(p),b=arm(q);
 if(a>b)return gardenWay(q,p).reverse();
 if(a===b)return [];
 const start=a===0?stones[0]:[...stones[a]].reverse();
 return [...start,
   ...((a<2&&b>=2)?bridge:[]),...(a===2?[[8.99,12.46]]:[]),...stones[b]].map(point);
}
const trailCache=new Map();
export function trail(from,to,origin){
 const key=from+'/'+to;
 if(!origin&&trailCache.has(key))return trailCache.get(key);
 const start=origin||stops[from],end=stops[to],steps=[];
 let place=start.place,p=point(start.stand||start.near);
 function push(q,kind){
   const length=distance(p,q);
   if(length>.00001||kind==='door')steps.push({place,a:p,b:q,length,kind});
   p=q;
 }
 function across(q){
   if(place==='garden')for(const v of gardenWay(p,q))floor(v);
   floor(q);
 }
 function floor(q){
   const path=route(place,p,q);
   if(!path.length)throw Error('Blocked route '+key+' in '+place);
   for(const {x,z} of path)push({x,z},'walk');
 }
 push(point(start.near),'approach');
 for(const d of passages(place,end.place)){
   across({x:d.x,z:d.z});
   const q={x:d.u,z:d.v};
   if(stairs(place,d.to)){
     push({x:3.62,z:8.06},'stairs');place=d.to;push(q,'stairs');
   }else if([place,d.to].includes('garden')){
     // The apron of the pavilion and greenhouse overlaps the outdoor floor.
     const mid={x:(d.x+d.u)/2,z:(d.z+d.v)/2};
     push(mid,'apron');place=d.to;push(q,'apron');
   }else{
     if([place,d.to].includes('living')&&[place,d.to].some(k=>k==='bedroom'||k==='balcony')){
       const mid=d.to==='bedroom'||place==='bedroom'?{x:7.731,z:4.382}:{x:5.356,z:5.421};
       push(mid,'sill');place=d.to;push(q,'sill');
     }else{push(q,'door');place=d.to;}
   }
 }
 across(point(end.near));
 if(end.stand)push(point(end.stand),'approach');
 if(!origin)trailCache.set(key,steps);return steps;
}

