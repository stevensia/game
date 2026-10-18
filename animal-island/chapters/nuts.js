const nutsSpecs=[
 [2,8,[['equal',0,1]],'共 8 颗，两篮一样多。'],
 [2,10,[['diff',1,0,2]],'共 10 颗，右篮比左篮多 2。'],
 [3,12,[['equal',0,1],['diff',2,0,3]],'共 12 颗，前两篮一样多；第 3 篮多 3。'],
 [3,16,[['diff',1,0,2],['equal',1,2]],'共 16 颗，后两篮一样多；第 2 篮比第 1 篮多 2。'],
 [3,18,[['diff',1,0,2],['diff',2,1,2]],'共 18 颗，从左到右，每篮多 2。']
];
export const nuts=nutsSpecs.map(([count,total,clues,instruction],k)=>({id:`nuts-${k+1}`,type:'nuts',name:['公平的午餐','多两颗心意','三篮野餐','双胞胎的篮子','秋日分享会'][k],count,total,clues,instruction}));
export const accepts=(l,v)=>v.every(x=>Number.isInteger(x)&&x>=0)&&v.reduce((a,b)=>a+b,0)===l.total&&l.clues.every(([op,a,b,d])=>op==='equal'?v[a]===v[b]:v[a]-v[b]===d);
