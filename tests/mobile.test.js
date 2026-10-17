const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('jurassic-ankylosaurus/index.html','utf8');
test('dinosaur pointer drag captures touch and clears cancelled input',()=>{
 const block=html.match(/    let mouseTarget = null;([\s\S]*?)    function update\(\)/)[1];
 const listeners={}; const canvas={width:640,height:900,getBoundingClientRect:()=>({left:0,top:0,width:320,height:450}),addEventListener:(n,f)=>listeners[n]=f,setPointerCapture:()=>{}};
 const context={canvas,window:{addEventListener:()=>{}},document:{addEventListener:()=>{}},keys:{},running:true};
 vm.createContext(context); vm.runInContext('let mouseTarget=null;'+block+';globalThis.target=()=>mouseTarget;',context);
 assert.ok(listeners.pointerdown,'touch-capable pointerdown required');
 listeners.pointerdown({button:0,pointerId:1,clientX:100,clientY:120});
 assert.equal(context.target().x,200); assert.equal(context.target().y,240);
 listeners.pointercancel({pointerId:1});assert.equal(context.target(),null);
});
test('mobile overlay is top aligned and scrollable; actions fit narrow screens',()=>{
 assert.match(html,/justify-content:\s*safe center/);
 assert.match(html,/@media\s*\(max-width:\s*700px\)/);
 assert.match(html,/touch-action:\s*none/);
 assert.equal(html,fs.readFileSync('jurassic-ankylosaurus/jurassic-ankylosaurus.html','utf8'));
});
test('dinosaur runtime starts, drags, rotates, wins, loses and restarts at phone/desktop sizes',()=>{
 for(const [width,height] of [[360,800],[390,844],[844,390],[1440,900]]){
  const elements=new Map(),events={};
  const ctx=new Proxy({}, {get:(_,key)=>key.startsWith('create')?()=>({addColorStop(){}}):()=>{}});
  function element(id){if(!elements.has(id))elements.set(id,{width:300,height:150,style:{},textContent:'',classList:{add(){},remove(){},contains(){return true},toggle(){}},addEventListener(){},getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width,height}),setPointerCapture(){}});return elements.get(id)}
  const context={window:{innerWidth:width,innerHeight:height,addEventListener:(name,fn)=>events[name]=fn,AudioContext:class{}},document:{getElementById:element,querySelectorAll:()=>[],addEventListener(){}},requestAnimationFrame(){},console,Math};
  vm.createContext(context);vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
  vm.runInContext('startGame();globalThis.before=player.x;mouseTarget={x:player.x+100,y:player.y};update();globalThis.moved=player.x>before;score=diffConfig.goalScore;checkWinCondition();globalThis.won=!running;startGame();triggerLose("test");globalThis.lost=!running;startGame();globalThis.reset=score===0&&kills===0&&running;',context);
  assert.ok(context.moved);assert.ok(context.won);assert.ok(context.lost);assert.ok(context.reset);
  context.window.innerWidth=height;context.window.innerHeight=width;events.resize();
  assert.ok(vm.runInContext('Number.isFinite(player.x)&&Number.isFinite(player.y)&&player.x>=0&&player.x<=canvas.width',context));
 }
});
test('landscape phone hides long keyboard labels as well as portrait',()=>{
 assert.match(html,/@media \(max-width: 950px\)[\s\S]*?\.desktop-key \{ display: none; \}/);
});
