// Directions clockwise: north, east, south, west. Connections must be reciprocal.
export const opposite=d=>(d+2)%4;
export function ports(tile,r=tile.r){return (tile.kind==='end'?[0]:tile.kind==='I'?[0,2]:tile.kind==='L'?[0,1]:[]).map(d=>(d+r)%4);}
export function neighbor(i,d,size){const x=i%size,y=Math.floor(i/size);return d===0?(y?i-size:-1):d===1?(x<size-1?i+1:-1):d===2?(y<size-1?i+size:-1):(x?i-1:-1);}
export function trace(level,rotations){
 const path=[],visited=new Set();let current=level.start,incoming=null,egg=false;
 for(let count=0;count<=level.tiles.length;count++){
  if(visited.has(current))return {ok:false,reason:'loop',path,at:current};
  visited.add(current);path.push(current);if(current===level.egg)egg=true;
  if(current===level.goal)return {ok:level.egg==null||egg,reason:level.egg!=null&&!egg?'egg':'home',path,at:current};
  const p=ports(level.tiles[current],rotations[current]);
  const outgoing=p.find(d=>d!==incoming);
  if(outgoing==null)return {ok:false,reason:'dead',path,at:current};
  const next=neighbor(current,outgoing,level.size);
  if(next<0)return {ok:false,reason:'edge',path,at:current};
  if(!ports(level.tiles[next],rotations[next]).includes(opposite(outgoing)))return {ok:false,reason:'broken',path,at:current,next};
  incoming=opposite(outgoing);current=next;
 }
 return {ok:false,reason:'loop',path,at:current};
}
export function solve(level,initial=level.tiles.map(t=>t.r),budget=60000){
 let expanded=0,best=null,truncated=false;const seen=new Set(),path=[],r=[...initial];
 function search(i,incoming,cost,egg){
  if(++expanded>budget){truncated=true;return;}
  if(seen.has(i)||level.tiles[i].kind==='rock'||(best&&cost>=best.cost))return;
  const tile=level.tiles[i];seen.add(i);path.push(i);egg=egg||i===level.egg;
  const options=tile.fixed?[tile.r]:[0,1,2,3].sort((a,b)=>(a-initial[i]+4)%4-(b-initial[i]+4)%4);
  const unique=new Set();
  for(const rotation of options){
   const p=ports(tile,rotation),key=[...p].sort().join('');if(unique.has(key))continue;unique.add(key);
   if(incoming!=null&&!p.includes(incoming))continue;
   const nextCost=cost+(rotation-initial[i]+4)%4;if(best&&nextCost>=best.cost)continue;
   r[i]=rotation;
   if(i===level.goal){if(level.egg==null||egg)best={rotations:[...r],path:[...path],cost:nextCost};continue;}
   for(const d of p){if(d===incoming)continue;const n=neighbor(i,d,level.size);if(n>=0&&!seen.has(n))search(n,opposite(d),nextCost,egg);}
  }
  r[i]=initial[i];seen.delete(i);path.pop();
 }
 search(level.start,null,0,false);return {solution:best,expanded,truncated};
}
export const createState=level=>({rotations:level.tiles.map(t=>t.r),history:[]});
export function rotate(level,state,i){if(!level.tiles[i]||level.tiles[i].fixed||level.tiles[i].kind==='rock')return false;state.history.push([i,state.rotations[i]]);state.rotations[i]=(state.rotations[i]+1)%4;return true;}
export function undo(state){const last=state.history.pop();if(last)state.rotations[last[0]]=last[1];return !!last;}
export function reset(level,state){state.rotations=level.tiles.map(t=>t.r);state.history=[];}
export function loadProgress(raw){
 const blank=()=>({v:1,done:[],last:0});
 try{const p=JSON.parse(raw);if(p?.v!==1||!Array.isArray(p.done)||!Number.isInteger(p.last)||p.last<0||p.last>=12||p.done.some(x=>!Number.isInteger(x)||x<0||x>=12))return blank();return {v:1,done:[...new Set(p.done)].sort((a,b)=>a-b),last:p.last};}catch{return blank();}
}
