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
