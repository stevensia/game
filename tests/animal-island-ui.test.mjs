import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>{try{return readFileSync(new URL('../animal-island/'+p,import.meta.url),'utf8')}catch{return ''}};
test('UI contract: responsive accessible controls, nonblocking feedback and no external dependencies',()=>{
 const html=read('index.html'),css=read('style.css'),js=read('app.js');
 for(const id of ['board','start','undo','reset','hint','map','next','feedback','progress','sound'])assert.ok(html.includes(`id="${id}"`),id);
 assert.match(html,/aria-live="polite"/);assert.match(html,/viewport-fit=cover/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/min-height:\s*44px/);assert.match(css,/:focus-visible/);
 assert.doesNotMatch(js,/alert\(|eval\(|innerHTML\s*=\s*(raw|progress|location)/);assert.match(js,/localStorage/);assert.match(js,/generation/);assert.match(js,/textContent/);
 assert.doesNotMatch(html,/<(?:script|link)[^>]+(?:src|href)="https?:/);
});
