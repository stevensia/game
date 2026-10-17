// Node VM DOM harness: exercises real event handlers, not layout, touch, SVG rendering or audio.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
import * as engine from '../animal-island/engine.js';import {levels} from '../animal-island/levels.js';
const source=readFileSync(new URL('../animal-island/app.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
function harness(saved=null,privateMode=false){
 let document;class Element{
  constructor(){this.children=[];this.dataset={};this.listeners={};this.attributes={};this.disabled=false;this.hidden=false;this.style={setProperty(){}};this.offsetLeft=10;this.offsetTop=10;this.offsetWidth=60;this.offsetHeight=60;this.parentElement=null;const classes=new Set();this.classList={add:(...c)=>c.forEach(x=>classes.add(x)),remove:(...c)=>c.forEach(x=>classes.delete(x)),toggle:(c,v)=>v?classes.add(c):classes.delete(c),contains:c=>classes.has(c)};}
  append(...children){for(const c of children){c.parentElement=this;this.children.push(c);}}
  replaceChildren(...children){this.children=[];this.append(...children);}
  setAttribute(k,v){this.attributes[k]=v;}addEventListener(k,f){this.listeners[k]=f;}
  focus(){document.activeElement=this;}showModal(){this.open=true;}close(){this.open=false;}
  click(){if(!this.disabled)return this.listeners.click?.();}
 }
 const ids=[...readFileSync(new URL('../animal-island/index.html',import.meta.url),'utf8').matchAll(/id="([^"]+)"/g)].map(m=>m[1]);const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
 elements.traveler.parentElement=new Element();document={activeElement:null,getElementById:id=>elements[id],createElement:()=>new Element()};
 const store=new Map(saved==null?[]:[['animal-island-progress-v1',saved]]),timers=[];
 const localStorage={getItem:k=>{if(privateMode)throw Error('private');return store.get(k)||null;},setItem:(k,v)=>{if(privateMode)throw Error('private');store.set(k,v);}};
 vm.runInNewContext(source,{...engine,levels,document,localStorage,window:{matchMedia:()=>({matches:true}),addEventListener(){}},setTimeout:f=>timers.push(f),console});
 const flush=async()=>{for(let cap=0;cap<100;cap++){await Promise.resolve();if(!timers.length){await Promise.resolve();if(!timers.length)return;}const next=timers.shift();next?.();}throw Error('Unbounded animation');};
 const progress=()=>JSON.parse(store.get('animal-island-progress-v1'));
 return {elements,flush,progress,store};
}
test('VM UI: rotate, undo, three-stage adaptive hints, start, complete, replay without duplicate reward and restore',async()=>{
 const h=harness(),e=h.elements;
 const before=e.board.children[5].attributes['aria-label'];e.board.children[5].click();assert.notEqual(e.board.children[5].attributes['aria-label'],before);e.undo.click();assert.equal(e.board.children[5].attributes['aria-label'],before);
 for(let i=0;i<80&&!e.feedback.textContent.includes('已经接通');i++)e.hint.click();
 assert.match(e.feedback.textContent,/已经接通/);
 const running=e.start.click();assert.equal(e.start.disabled,true);await h.flush();await running;
 assert.equal(e.next.hidden,false);assert.deepEqual(h.progress().done,[0]);
 const replay=e.start.click();await h.flush();await replay;assert.deepEqual(h.progress().done,[0]);
 e.next.click();assert.equal(h.progress().last,1);
 const restored=harness(JSON.stringify(h.progress()));assert.equal(restored.elements.title.textContent,levels[1].name);
});
test('VM UI: reset and level changes invalidate stale travel; premature-goal egg feedback',async()=>{
 const h=harness(),e=h.elements;
 const running=e.start.click();e.reset.click();await h.flush();await running;
 assert.equal(e.start.disabled,false);assert.equal(e.next.hidden,true);assert.deepEqual(h.progress().done,[]);
 const pending=e.start.click();e.map.click();e['level-list'].children[9].click();await h.flush();await pending;assert.equal(e.title.textContent,levels[9].name);assert.deepEqual(h.progress().done,[]);
 const l=levels[9],short=engine.solve({...l,egg:null}).solution;
 for(let i=0;i<l.tiles.length;i++)for(let j=0,turns=(short.rotations[i]-l.tiles[i].r+4)%4;j<turns;j++)e.board.children[i].click();
 const wrong=e.start.click();await h.flush();await wrong;assert.match(e.feedback.textContent,/蛋还在/);assert.deepEqual(h.progress().done,[]);
});
test('VM UI: private storage and corrupt save do not prevent playing; clear requires confirmation',()=>{
 const privateGame=harness(null,true);privateGame.elements.map.click();assert.match(privateGame.elements['save-note'].textContent,/不能保存/);
 const h=harness('{"v":1,"done":[0,1,2],"last":2}'),e=h.elements;e.map.click();e['clear-progress'].click();assert.deepEqual(h.progress().done,[0,1,2]);e['cancel-clear'].click();assert.deepEqual(h.progress().done,[0,1,2]);e['clear-progress'].click();e['confirm-yes'].click();assert.deepEqual(h.progress().done,[]);
 assert.equal(harness('{broken').elements.title.textContent,levels[0].name);
});
