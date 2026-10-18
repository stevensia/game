// Fish tokens encode both colour and a visible marking (dot / stripes / star).
const fishSpecs=[
 ['双双交替',[0,1,0,1,0], [1,2,3],1,'● 蓝点、▥ 金纹，轮流出现。'],
 ['三鱼一组',[0,0,1,0,0,1,0,0],[0,1,2],1,'按「蓝点、蓝点、金纹」三条一组。'],
 ['镜像鱼队',[0,1,1,0,0,1,1],[0,1,2],0,'按「蓝、金、金、蓝」四条一组。'],
 ['颜色与花纹',[0,1,2,3,0,1,2],[0,2,3],3,'颜色蓝金轮流；花纹按「点、纹、纹、点」。'],
 ['越来越多',[0,1,0,0,1,0,0,0,1,0,0,0],[0,1,3],0,'每群蓝点鱼多 1 条；金纹鱼隔开每群。下一群要 4 条蓝鱼。']
];
export const fish=fishSpecs.map(([name,row,choices,answer,instruction],k)=>({id:`fish-${k+1}`,type:'fish',name,row,choices,answer,instruction}));
export const accepts=(l,v)=>v[0]===l.answer;
