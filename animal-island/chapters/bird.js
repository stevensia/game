// Clues are executable constraints, not hidden answer arrays.
const birdSpecs=[
 [2,[['at',0,1]],'蓝点住右窝 →'],
 [3,[['at',1,2],['before',0,2]],'金纹住 3 号窝；蓝点在红星左边。'],
 [3,[['not',0,0],['not',0,2],['before',2,1]],'蓝点不住两端；红星在金纹左边。'],
 [4,[['adjacent',0,2],['at',1,3],['before',3,0],['not',3,1],['before',0,2]],'金纹住 4；蓝点紧挨红星左边；绿叶在蓝点左边，且不住 2。'],
 [4,[['before',1,0],['adjacent',0,3],['not',2,0],['not',2,2],['not',2,1],['not',1,1],['before',0,3]],'金纹在蓝点左边；蓝点紧挨绿叶左边；红星只住端头，且不住 1；金纹不住 2。']
];
export const bird=birdSpecs.map(([count,clues,instruction],k)=>({id:`bird-${k+1}`,type:'bird',name:['两位新邻居','谁先入住','中间的朋友','树梢四邻居','最后一间空窝'][k],count,clues,instruction}));
export function accepts(l,v){if(v.some(x=>x<0)||new Set(v).size!==l.count)return false;const pos=a=>v.indexOf(a);return l.clues.every(([op,a,b])=>op==='at'?pos(a)===b:op==='not'?pos(a)!==b:op==='before'?pos(a)<pos(b):Math.abs(pos(a)-pos(b))===1);}
