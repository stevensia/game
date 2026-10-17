import test from 'node:test';
import assert from 'node:assert/strict';
import {trace, solve, rotate, undo, reset, createState, loadProgress, ports} from '../animal-island/engine.js';
import {levels} from '../animal-island/levels.js';
const tile=(kind,r=0,fixed=false)=>({kind,r,fixed});
const line={size:3,start:3,goal:5,egg:null,tiles:[tile('rock'),tile('rock'),tile('rock'),tile('end',1,true),tile('I',1),tile('end',3,true),tile('rock'),tile('rock'),tile('rock')]};
test('reciprocal path, missing connection and boundary',()=>{
 assert.equal(trace(line,line.tiles.map(t=>t.r)).ok,true);
 const r=line.tiles.map(t=>t.r);r[4]=0;assert.equal(trace(line,r).reason,'broken');
 const out={...line,tiles:line.tiles.map(t=>({...t}))};out.tiles[3].r=3;assert.equal(trace(out,out.tiles.map(t=>t.r)).reason,'edge');
});
test('goal requires egg first; no teleport',()=>{
 const l={...line,egg:0};assert.equal(trace(l,l.tiles.map(t=>t.r)).reason,'egg');
 assert.equal(solve(l).solution,null);
});
test('fixed rotation, history and reset',()=>{
 const s=createState(line);assert.equal(rotate(line,s,3),false);assert.equal(s.history.length,0);
 rotate(line,s,4);assert.equal(s.rotations[4],2);undo(s);assert.equal(s.rotations[4],1);
 rotate(line,s,4);reset(line,s);assert.deepEqual(s.rotations,line.tiles.map(t=>t.r));assert.equal(s.history.length,0);
});
test('bounded loop detection',()=>{
 const l={size:2,start:0,goal:8,egg:null,tiles:[tile('L',1),tile('L',2),tile('L',0),tile('L',3)]};
 assert.equal(trace(l,[1,2,0,3]).reason,'loop');
});
test('save schema guards corruption, versions, range, duplicate rewards',()=>{
 for(const bad of ['{','null','{"v":2}', '{"v":1,"done":[99],"last":99}']) assert.deepEqual(loadProgress(bad),{v:1,done:[],last:0});
 assert.deepEqual(loadProgress('{"v":1,"done":[0,0,2],"last":2}'),{v:1,done:[0,2],last:2});
});
test('all twelve distinct maps solvable from data with actual rotations, initial unsolved',()=>{
 assert.equal(levels.length,12);const signatures=new Set();
 for(const l of levels){
  signatures.add(JSON.stringify([l.size,l.start,l.goal,l.egg,l.tiles]));
  const initial=l.tiles.map(t=>t.r);assert.equal(trace(l,initial).ok,false,l.name);
  const result=solve(l,initial);assert.ok(result.solution,l.name);assert.equal(result.truncated,false,l.name);
  assert.equal(trace(l,result.solution.rotations).ok,true,l.name);
  assert.ok(result.expanded<60000);
  for(let i=0;i<l.tiles.length;i++) if(l.tiles[i].fixed) assert.equal(result.solution.rotations[i],l.tiles[i].r);
  console.log(`${l.id+1} ${l.name}: ${result.solution.path.length} path tiles, ${result.solution.cost} clockwise taps, ${result.expanded} solver expansions`);
 }
 assert.equal(signatures.size,12);
});
test('last three levels have a real premature-goal alternative; adaptive solver handles user turns',()=>{
 for(const l of levels.slice(9)){
  const short=solve({...l,egg:null});assert.ok(short.solution);
  assert.equal(trace(l,short.solution.rotations).reason,'egg');
  const good=solve(l);assert.ok(good.solution.path.length>short.solution.path.length);
  const r=l.tiles.map((t,i)=>t.fixed?t.r:(t.r+i)%4);
  const adapted=solve(l,r);assert.ok(adapted.solution);assert.equal(trace(l,adapted.solution.rotations).ok,true);
 }
});
test('all port orientations are two distinct directions except endpoints',()=>{
 for(const kind of ['I','L']) for(let r=0;r<4;r++) assert.equal(new Set(ports({kind},r)).size,2);
});
test('adaptive solver remains bounded across deterministic arbitrary user rotations',()=>{
 for(const l of levels)for(let seed=0;seed<16;seed++){
  const r=l.tiles.map((t,i)=>t.fixed?t.r:(seed*17+i*7+Math.floor(i/3))%4);
  const result=solve(l,r);assert.equal(result.truncated,false,`${l.id}/${seed}`);assert.ok(result.solution);assert.equal(trace(l,result.solution.rotations).ok,true);
 }
});
test('solver budget is explicit and cannot block indefinitely',()=>{
 const result=solve(levels[11],undefined,1);assert.equal(result.truncated,true);assert.equal(result.solution,null);
});
