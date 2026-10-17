import {levels} from './levels.js';
import {ports,trace,solve,createState,rotate,undo,reset,loadProgress} from './engine.js';
const $=id=>document.getElementById(id),key='animal-island-progress-v1';
let storageAvailable=true,raw=null;try{raw=localStorage.getItem(key);}catch{storageAvailable=false;}
let progress=loadProgress(raw),index=progress.last,level=levels[index],state=createState(level);
let generation=0,busy=false,won=false,hintStage=0,highlight=-1,position=level.start,trail=[],problem=-1,sound=false,audio=null;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const directions=['上','右','下','左'];
// All SVG markup below comes from local numeric level data, never from saved data or URL input.
const svg=content=>`<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${content}</svg>`;
const dino=(mother=false)=>svg(`<path d="M20 65 Q2 66 7 47 L27 51 Q24 30 46 27 Q57 13 75 27 Q93 29 91 43 Q89 55 70 53 L65 70 L72 83 L58 83 L53 69 L41 70 L36 84 L23 84 L27 66Z" fill="${mother?'#b68950':'#80b65e'}" stroke="#254f3c" stroke-width="3" stroke-linejoin="round"/><path d="M30 38L27 27L39 30M43 29L46 18L55 26M17 51L14 40L26 47" fill="#efca63" stroke="#254f3c" stroke-width="2"/><ellipse cx="48" cy="54" rx="13" ry="12" fill="#deebad"/><circle cx="77" cy="35" r="3" fill="#153c34"/><circle cx="78" cy="34" r="1" fill="white"/><path d="M78 45Q84 48 88 43" fill="none" stroke="#254f3c" stroke-width="2"/><circle cx="71" cy="43" r="3" fill="#db9369"/>`);
const egg=svg('<ellipse cx="51" cy="54" rx="19" ry="25" fill="#fff4d5" stroke="#6c6748" stroke-width="3"/><path d="M36 54l10-6 9 9 12-6M45 35l4 6 7-3" fill="none" stroke="#b69a61" stroke-width="3"/>');
function habitatArt(group,active){
 const colors=active?['#669e4e','#478c83','#7b9d3e','#bc9b55']:['#a6b2a0','#b6bfa9','#c6c5aa','#aeb49e'];
 const animal=group===0?'<path d="M43 59q-15-29-13-30 9 0 15 16 3-27 11-26 6 7-1 30 16-3 18 10 0 17-22 17-22 0-22-12" fill="#eee3c2" stroke="#42634b" stroke-width="2"/><circle cx="57" cy="55" r="2"/>':group===1?'<path d="M31 61Q46 31 69 59L75 69H26Z" fill="#af9d57" stroke="#42634b" stroke-width="2"/><circle cx="77" cy="64" r="8" fill="#75a674"/><path d="M42 52l9 14 10-15M51 66l-12 8m12-8 13 8" fill="none" stroke="#42634b" stroke-width="2"/>':group===2?'<path d="M27 47q10-14 21 0 11-15 24 0-4 20-23 22-19-4-22-22" fill="#f3c35c" stroke="#42634b" stroke-width="2"/><path d="M48 52v20m-3-8-8 9m16-9 8 8" stroke="#42634b" stroke-width="2"/>':'<path d="M24 65q-10-13 3-18 1-20 22-17 25-4 27 18 13 9 0 19Z" fill="#7dac5d" stroke="#42634b" stroke-width="2"/><path d="M36 59l-4 16m28-16 7 16M28 40l-5-12m40 10 7-13" stroke="#42634b" stroke-width="4"/><circle cx="63" cy="46" r="2"/>';
 return svg(`<ellipse cx="50" cy="78" rx="46" ry="16" fill="${colors[group]}"/><path d="M15 70L21 35 28 70M79 73L85 44 92 73" fill="${active?'#58864d':'#9aa58e'}"/><path d="M19 42L6 36 20 34 17 23 26 33 37 27 29 42Z" fill="${active?'#7db25c':'#b8bfa8'}"/>${active?animal:'<path d="M35 69l12-20 21 21" fill="#8f9d8d"/><path d="M46 47v-9m-14 5-7-7m39 2 8-8" stroke="#7c8e7c" stroke-width="3"/>'}`);
}
function saved(){progress.last=index;try{localStorage.setItem(key,JSON.stringify(progress));}catch{storageAvailable=false;}}
function feedback(text){$('feedback').textContent=text;}
function tone(note=440,duration=.08){if(!sound||!audio)return;try{const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.type='sine';oscillator.frequency.value=note;gain.gain.setValueAtTime(.05,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();oscillator.stop(audio.currentTime+duration);}catch{/* Sound is optional. */}}
function tileMarkup(tile,i){
 if(tile.kind==='rock')return svg('<path d="M14 73L23 39 44 20 71 29 89 72 69 84 30 84Z" fill="#94a798" stroke="#446b64" stroke-width="3"/><path d="M23 39l25 12 23-22M48 51l-6 32" fill="none" stroke="#bbccaf" stroke-width="3"/><path d="M65 24q-5-15 7-15 7 10-7 15" fill="#acd188"/>');
 const ps=ports(tile,state.rotations[i]);let path='';
 for(const d of ps){const [x,y]=[[50,0],[100,50],[50,100],[0,50]][d];path+=`M50 50L${x} ${y}`;}
 let art=`<circle cx="50" cy="50" r="22" fill="#95b46d" stroke="#cce0a5" stroke-width="4"/><path d="${path}" stroke="#705134" stroke-width="28" stroke-linecap="butt" fill="none"/><path d="${path}" stroke="#e3b875" stroke-width="21" stroke-linecap="butt" fill="none"/><path d="${path}" stroke="#ad7a44" stroke-width="2" stroke-dasharray="3 9" fill="none"/>`;
 if(tile.fixed)art+='<path d="M48 42l8 8-8 8-8-8Z" fill="#4f5344" stroke="#fff1cb" stroke-width="2"/>';
 else art+='<path d="M75 19a9 9 0 1 1-12 3m0-7v8h8" fill="none" stroke="#e5f1c9" stroke-width="3"/>';
 if(i===level.goal)art+=`<circle cx="52" cy="49" r="33" fill="#f6e0ae"/>${dino(true).replace('<svg ','<svg x="9" y="5" width="83" height="83" ')}`;
 if(i===level.egg)art+='<g class="egg-symbol">'+egg.replace('<svg ','<svg x="19" y="8" width="62" height="77" ')+'</g>';
 if(i===level.start)art+='<path d="M44 61l10-16 10 16Z" fill="#fef1bb" stroke="#5c6640" stroke-width="2"/>';
 return svg(art);
}
function moveTo(i){position=i;const cell=$('board').children[i];if(!cell)return;const token=$('traveler');token.style.left=`${$('board').offsetLeft+cell.offsetLeft}px`;token.style.top=`${$('board').offsetTop+cell.offsetTop}px`;token.style.width=`${cell.offsetWidth}px`;token.style.height=`${cell.offsetHeight}px`;}
function render(move=true){
 const active=document.activeElement?.dataset?.tile;
 $('board').style.setProperty('--n',level.size);$('traveler').parentElement.style.setProperty('--n',level.size);
 $('board').replaceChildren();
 level.tiles.forEach((tile,i)=>{
  const b=document.createElement('button');b.type='button';b.className=`tile ${tile.fixed?'fixed':''} ${highlight===i?'hinted':''} ${trail.includes(i)?'traced':''} ${problem===i?'problem':''}`;
  b.dataset.tile=i;b.disabled=busy||tile.fixed||tile.kind==='rock';
  const object=i===level.start?'起点':i===level.goal?'妈妈':i===level.egg?'恐龙蛋':tile.kind==='rock'?'石头':tile.fixed?'固定桥':tile.kind==='I'?'直桥':'弯桥';
  b.setAttribute('aria-label',`${Math.floor(i/level.size)+1}行${i%level.size+1}列，${object}${tile.kind==='rock'?'':`，连接${ports(tile,state.rotations[i]).map(d=>directions[d]).join('和')}`}${b.disabled?'':'，点击顺时针转动'}`);
  b.innerHTML=tileMarkup(tile,i);b.addEventListener('click',()=>turn(i));$('board').append(b);
 });
 $('chapter').textContent=`${String(index+1).padStart(2,'0')} / 12`;$('title').textContent=level.name;$('clue').textContent=level.clue;
 $('undo').disabled=busy||!state.history.length;$('hint').disabled=busy;$('start').disabled=busy;$('start').textContent=busy?'小恐龙走路中…':'出发 →';
 $('hint').textContent=`☀ 提示 ${hintStage+1}/3`;$('next').hidden=!won;$('next').textContent=index===11?'看看修好的动物岛 →':'继续探险 →';
 $('board').classList.toggle('egg-found',!move&&trail.includes(level.egg));$('traveler').classList.toggle('carrying',!move&&trail.includes(level.egg));
 if(move)moveTo(level.start);else moveTo(position);
 if(active!=null){const target=$('board').children[Number(active)];if(target&&!target.disabled)target.focus({preventScroll:true});}
 drawProgress();
}
const names=['兔兔花园','小龟湿地','飞鸟芦苇','恐龙家园'];
function drawProgress(){
 $('progress').replaceChildren();$('island-art').replaceChildren();
 for(let g=0;g<4;g++){
  const count=progress.done.filter(i=>Math.floor(i/3)===g).length,restored=count===3;
  const box=document.createElement('div');box.innerHTML=habitatArt(g,restored);const caption=document.createElement('span');caption.textContent=`${names[g]} ${restored?'✓':`${count}/3`}`;box.append(caption);$('progress').append(box);
  const art=document.createElement('div');art.style.width='25%';art.innerHTML=habitatArt(g,restored);$('island-art').append(art);
 }
}
function cancel(){generation++;busy=false;$('traveler').classList.remove('celebrate');}
function enter(i){cancel();index=i;level=levels[i];state=createState(level);hintStage=0;highlight=-1;won=false;trail=[];problem=-1;position=level.start;saved();render();feedback(level.egg==null?'接好木桥，再点「出发」。':'先带上恐龙蛋，再到妈妈身边。');}
function turn(i){if(busy)return;if(rotate(level,state,i)){won=false;hintStage=0;highlight=-1;trail=[];problem=-1;tone(350);render();feedback('木桥转好了。沿着两头看看能不能接上。');}}
$('traveler').innerHTML=dino()+'<span class="carried-egg">'+egg+'</span>';
$('start').addEventListener('click',async()=>{
 if(busy)return;cancel();const ticket=generation;busy=true;won=false;highlight=-1;problem=-1;trail=[];position=level.start;const result=trace(level,state.rotations);render();feedback('慢慢走，看看路通不通…');
 const pause=()=>new Promise(resolve=>setTimeout(resolve,reduced.matches?70:340));
 await pause();if(ticket!==generation)return;
 for(const step of result.path){moveTo(step);trail.push(step);tone(step===level.egg?740:260+trail.length*18);if(step===level.egg){$('board').classList.add('egg-found');$('traveler').classList.add('carrying');feedback('找到蛋了！一起去找妈妈。');}await pause();if(ticket!==generation)return;}
 busy=false;
 if(result.ok){
  won=true;const first=!progress.done.includes(index);if(first){progress.done.push(index);progress.done.sort((a,b)=>a-b);}saved();
  const count=progress.done.filter(i=>Math.floor(i/3)===Math.floor(index/3)).length;
  feedback(first&&count===3?`到家啦！${names[Math.floor(index/3)]}修好了，新朋友来住啦！`:level.egg==null?'到家啦！小恐龙和妈妈团圆了。':'蛋也安全到家了！妈妈轻轻抱住你们。');
  $('traveler').classList.add('celebrate');tone(660,.25);
 }else{
  problem=result.at;const reasons={broken:'前面两座桥的接口没接上。看看虚线格的出口和下一格。',edge:'桥头朝着河岸外面了。把前面的木桥转向岛里试试。',loop:'这条路绕回来了。换个转角，找一条不绕圈的路。',egg:'已经到妈妈这里了，可是蛋还在河边。先绕去接蛋，再来团圆。',dead:'这段桥没有出口。看看前一格的方向。'};feedback(reasons[result.reason]||'前面还没接好，转一转再试试。');
 }
 render(false);
});
$('undo').addEventListener('click',()=>{if(busy)return;cancel();if(undo(state)){won=false;highlight=-1;hintStage=0;trail=[];problem=-1;render();feedback('撤回一步了，可以换个方向想。');}});
$('reset').addEventListener('click',()=>{cancel();reset(level,state);hintStage=0;highlight=-1;won=false;trail=[];problem=-1;render();feedback('木桥回到最初的样子。完成记录还在。');});
$('hint').addEventListener('click',()=>{
 if(busy)return;
 const result=solve(level,state.rotations);
 if(!result.solution||result.truncated){feedback('先看看起点附近，试着让两个接口面对面。');return;}
 const target=result.solution.path.find(i=>state.rotations[i]!==result.solution.rotations[i]);
 if(target==null){hintStage=0;highlight=-1;feedback('这条路已经接通了！点「出发」让小恐龙走一走。');render();return;}
 if(hintStage===0){feedback(level.egg==null?'沿着起点看：下一格的桥头，要朝着小恐龙来的方向。带 ◆ 的桥不能转。':'先找蛋在哪条路上。离妈妈近的路，不一定能接到蛋。');hintStage=1;}
 else if(hintStage===1){highlight=target;feedback(`看看虚线木桥：第 ${Math.floor(target/level.size)+1} 行、第 ${target%level.size+1} 列。想想下一格在哪里。`);hintStage=2;}
 else{rotate(level,state,target);highlight=target;won=false;trail=[];problem=-1;hintStage=0;tone(520);feedback('示范转了一下虚线木桥。还可以接着想，或再点提示。');}
 render();
});
function showMap(){
 $('level-list').replaceChildren();
 levels.forEach((l,i)=>{const b=document.createElement('button'),number=document.createElement('strong'),label=document.createElement('span');number.textContent=`${progress.done.includes(i)?'✓ ':''}${i+1}`;label.textContent=l.name;b.append(number,label);b.setAttribute('aria-current',String(index===i));b.addEventListener('click',()=>{$('island-dialog').close();enter(i);});$('level-list').append(b);});
 $('confirm-clear').hidden=true;$('save-note').textContent=storageAvailable?'进度只保存在此浏览器；没有账号或网络上传。':'此浏览器不能保存进度；本次游玩仍可正常完成。';drawProgress();$('island-dialog').showModal();
}
$('map').addEventListener('click',showMap);$('close-map').addEventListener('click',()=>$('island-dialog').close());
$('next').addEventListener('click',()=>{if(index<11)enter(index+1);else showMap();});
$('clear-progress').addEventListener('click',()=>{$('confirm-clear').hidden=false;$('cancel-clear').focus();});
$('cancel-clear').addEventListener('click',()=>{$('confirm-clear').hidden=true;});
$('confirm-yes').addEventListener('click',()=>{progress={v:1,done:[],last:0};$('island-dialog').close();enter(0);});
$('sound').addEventListener('click',()=>{
 sound=!sound;try{if(sound){const Context=window.AudioContext||window.webkitAudioContext;if(Context){audio=audio||new Context();const resume=audio.resume();if(resume?.catch)resume.catch(()=>{});}else sound=false;}}catch{sound=false;}
 $('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent=sound?'♪ 音效开':'♪ 音效关';$('sound').setAttribute('aria-label',sound?'关闭音效':'打开音效');tone(540);
});
window.addEventListener('resize',()=>moveTo(position));
if(window.ResizeObserver)new ResizeObserver(()=>moveTo(position)).observe($('board'));
enter(index);
