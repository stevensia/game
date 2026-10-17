import {ports} from './engine.js';
// Explicit routes define tile shapes only. Neither game nor solver reads these routes.
// All endpoints are fixed single connectors; fixed bridges retain their shown angle.
const specs=[
 ['第一座桥',4,[4,5,6,7],[],[0,2,10,13],null,'点木桥 ↻，让两头接上。'],
 ['拐个小弯',4,[12,8,9,5,6,7],[],[0,2,10,14],null,'弯桥也能转。沿路看一看。'],
 ['溪流转角',4,[0,1,5,9,10,6,7,11,15],[],[3,12,13],null,'从小恐龙和妈妈两边找路。'],
 ['荷叶弯弯',4,[8,9,5,1,2,6,10,11],[],[0,7,12,14],null,'直桥和弯桥，各有方向。'],
 ['穿过瀑布',5,[20,15,16,17,12,7,8,9,14,19,24],[],[0,2,4,10,21,23],null,'先看转角，再接中间。'],
 ['远处的妈妈',5,[0,5,10,11,12,7,8,13,18,19,24],[],[2,4,15,20,21,23],null,'想一想下一个转角在哪里。'],
 ['石头挡路',4,[12,8,4,5,6,10,11,7,3],[5,10],[0,2,9,13,15],null,'带铆钉的桥不能转，绕开石头。'],
 ['绕过大岩岛',5,[10,5,0,1,2,7,12,17,18,19,14],[2,17],[4,6,8,11,16,20,22,24],null,'先接固定桥两边。'],
 ['曲折芦苇湾',5,[20,21,16,11,6,7,8,13,18,19,24],[11,13],[0,2,4,5,10,12,15,22],null,'这次要多看几个转角。'],
 ['先救小恐龙蛋',5,[10,11,6,1,2,3,8,13,14],[],[0,4,5,9,20,21,22,23,24],2,'先到蛋，再去妈妈身边。',[11,16,17,18,13]],
 ['蛋在芦苇深处',5,[15,16,11,6,1,2,3,8,13,18,19],[6],[0,4,5,9,10,14],2,'近路没有蛋，要选另一边。',[16,21,22,23,18]],
 ['团圆大冒险',5,[2,7,6,5,10,15,16,17,22],[5,15],[0,1,3,4,9,14,19,20,21,23,24],10,'记住蛋的位置，规划完整路线。',[7,8,13,18,17]],
];
const dir=(a,b,n)=>b===a-n?0:b===a+1?1:b===a+n?2:3;
function shape(ds){for(const kind of ['I','L','end'])for(let r=0;r<4;r++){const p=ports({kind},r);if(p.length===ds.length&&ds.every(d=>p.includes(d)))return {kind,r};}throw Error('Invalid shape');}
export const levels=specs.map(([name,size,path,fixed,rocks,egg,clue,alternative],id)=>{
 const tiles=Array.from({length:size*size},(_,i)=>({kind:rocks.includes(i)?'rock':(i+id)%3?'L':'I',r:(i*3+id)%4,fixed:rocks.includes(i)}));
 // Alternative route has identical shape at branch/rejoin points, with another orientation.
 for(const route of [alternative,path].filter(Boolean))route.forEach((i,k)=>{
  const ds=[];if(k)ds.push(dir(i,route[k-1],size));if(k<route.length-1)ds.push(dir(i,route[k+1],size));
  if(route===alternative&&(k===0||k===route.length-1))return;
  const s=shape(ds);tiles[i]={...s,fixed:fixed.includes(i)||i===path[0]||i===path.at(-1)};
 });
 for(let i=0;i<tiles.length;i++)if(!tiles[i].fixed&&tiles[i].kind!=='rock')tiles[i].r=(tiles[i].r+1+((i+id)%3))%4;
 return {id,name,size,start:path[0],goal:path.at(-1),egg,clue,tiles};
});
