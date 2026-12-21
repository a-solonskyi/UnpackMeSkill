// Walkthrough of the UnpackMe report in headless Chrome, using the fictional result only.
// Run from the repository root: node tests/browser/walkthrough.mjs   (exit code 1 on any failure)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { open } from './cdp.mjs';

const root = resolve(import.meta.dirname, '../..'), tmp = mkdtempSync(join(tmpdir(), 'unpackme-walk-'));
const py = (...a) => execFileSync('python3', a, { cwd: root, encoding: 'utf8' });
py('Distribution/build.py');
const report = join(tmp, 'report.html'), hostile = join(tmp, 'hostile.html'), hostileJson = join(tmp, 'hostile.json');
py('unpackme/skills/unpackme/scripts/render.py', 'tests/fictional.json', report);
const fx = JSON.parse(readFileSync(join(root, 'tests/fictional.json'), 'utf8'));
fx.episodes[0].context = '<img src=x onerror="window.__pwned=1"></script><b>bold</b>';
writeFileSync(hostileJson, JSON.stringify(fx));
py('unpackme/skills/unpackme/scripts/render.py', hostileJson, hostile);

const shots = process.argv.includes('--shots') ? join(root, 'tests/browser/screenshots') : null;
let fails = 0;
// The parts run side by side, each in its own browser; each prints its lines together when it ends
async function run(title, size, file, checks) {
  const out = ['', '— ' + title], log = (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));
  const b = await open(size);
  await b.page(file);
  const ev = async js => { const x = await b.cmd('Runtime.evaluate', { expression: `(async()=>{${js}})()`, awaitPromise: true, returnByValue: true }); return x.result.exceptionDetails ? 'EXC ' + x.result.exceptionDetails.exception?.description?.slice(0, 200) : x.result.result.value; };
  const W = `const w=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];const click=n=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));const sh=$('#sheet');const L=t=>$$('#legend button').find(x=>x.textContent.startsWith(t));`;
  for (const [name, js, shot] of checks) {
    const v = await ev(W + js); if (v !== true) fails++;
    log((v === true ? 'ok  ' : 'FAIL') + ' ' + name + (v === true ? '' : ' → ' + JSON.stringify(v)));
    if (shots && shot) { const { mkdirSync } = await import('node:fs'); mkdirSync(shots, { recursive: true }); await b.shot(join(shots, shot)); }
  }
  const errs = await ev('return window.__errs') ?? ['error collector missing'], reqs = b.requests.filter(u => !/^(file|data):/.test(u)).map(u => u.slice(0, 200)) /* data: is the embedded typefaces */;
  if (errs.length || reqs.length) { fails++; log('FAIL page errors or requests →', errs, reqs); } else log('ok   no page errors, no network requests');
  b.close();
  console.log(out.join('\n'));
}

await Promise.all([
run('report, Life and Self, 1440 × 1000', { width: 1440, height: 1000 }, report, [
  ['every lens code maps to a domain', `return document.documentElement.dataset.check==='ok'||document.documentElement.dataset.check`, '01-life.png'],
  ['CSP forbids requests; two Anima links without tracking', `const a=$$('a[href^="https://anima.help"]');return $('meta[http-equiv=Content-Security-Policy]').content==="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:"&&a.length===2&&a.every(x=>x.getAttribute('href')==='https://anima.help/'&&/noopener/.test(x.rel)&&/noreferrer/.test(x.rel))`],
  ['both embedded typefaces load', `await document.fonts.ready;const f=[...document.fonts].filter(x=>x.status==='loaded').map(x=>x.family.replace(/"/g,''));return f.includes('Tektur')&&f.includes('UM Text')||f`],
  ['pointing at Try Anima forms an eye that follows the pointer and scatters in 2.5 seconds', `const b=$('.anima'),c=$('#eye'),n=()=>{const d=c.getContext('2d').getImageData(0,0,c.width||1,c.height||1).data;let k=0,s=0;for(let i=3;i<d.length;i+=4)if(d[i]>60){const x=(i-3)/4%c.width;k++;s+=x}return[k,s/k]},mv=(x,y)=>dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y}));mv(60,30);b.dispatchEvent(new PointerEvent('pointerenter'));await w(3000);const a=n();mv(900,30);await w(600);const r=n();b.dispatchEvent(new PointerEvent('pointerleave'));await w(2800);const z=n();return a[0]>300&&r[1]-a[1]>4&&z[0]===0||[a,r,z]`],
  ['no sample words from the private preview', `const t=document.body.innerText+$('#panes').innerText;return !/Naive|Overcommitted|Self-critical|Isolation|Supportive|Affectionate|Purposeful/.test(t)||t.match(/Naive|Overcommitted|Self-critical|Isolation|Supportive|Affectionate|Purposeful/)[0]`],
  ['8 spheres; the unseen one is marked and opens a plain sheet', `const b=$$('#legend button');const m=L('Spirituality');const ok=b.length===8&&m.classList.contains('empty')&&/not seen/.test(m.textContent);click(m);await w(300);const t=sh.innerText;sh.close();await w(200);return ok&&/did not come up/.test(t)||[b.length,m.textContent,t.slice(0,80)]`],
  ['the ? button holds scope, limits and privacy; no Overview link', `const b=$('#help');b.focus();click(b);await w(300);const t=sh.innerText;const r=b.getBoundingClientRect();const ok=!$('#meta')&&r.left<130&&r.bottom>900&&/17 episodes from 10 chats · 6 comparisons/.test(t)&&/Research Domain Criteria/.test(t)&&/Brief COPE/.test(t)&&/not a prediction/.test(t)&&/Fictional example/.test(t)&&/Not seen: Spirituality/.test(t)&&/Limits/.test(t)&&/not a diagnosis|not clinical/.test(t)&&/Privacy/.test(t);sh.close();await w(200);return ok&&document.activeElement===b||t.slice(0,300)`, '02-help.png'],
  ['a pattern opens from its episode with its alternative and sources', `click($('#skip [data-ep=e7]'));await w(300);click(sh.querySelector('[data-cmp=p3]'));await w(300);const t=sh.innerText;const ok=/Leaving the choice/.test(t)&&/Another explanation/.test(t)&&sh.querySelectorAll('.u-ep[data-ep]').length===2;sh.close();await w(200);return ok||t.slice(0,200)`],
  ['episode sheet order, source cue, Escape returns focus', `const c=$('#skip [data-ep=e1]');c.focus();click(c);await w(300);const t=sh.innerText;const i=['Choosing a night-photography course','I ','Interpretation','Repeats and contrasts','Correct this example','Chat c1 · Excerpt turn 2 · e1'].map(s=>t.indexOf(s));const ok=sh.querySelector('.u-out').textContent==='Curious'&&!/paraphrased|One-word reading|How the lenses|None reported/.test(t)&&/Big Five · Open-mindedness · intellectual curiosity/.test(t)&&i.every((v,k)=>v>=0&&(k===0||v>i[k-1]));sh.close();await w(300);return ok&&document.activeElement===c||[ok,i]`, null],
  ['correction draft survives reopen', `click($('#skip [data-ep=e1]'));await w(300);sh.querySelector('details').open=true;const ta=$('#u-ta');ta.value+=' test';ta.dispatchEvent(new Event('input',{bubbles:true}));sh.close();await w(200);click($('#skip [data-ep=e1]'));await w(300);const v=$('#u-ta').value.endsWith(' test');sh.close();await w(200);return v`],
  ['health episodes show openly, with no reveal step', `const s=$('#skip [data-ep=e2]');click(s);await w(300);const ok=s.textContent.startsWith('Stretched')&&/Late practice sessions/.test(sh.innerText)&&/Sleep loss/.test(sh.innerText)&&!sh.querySelector('[data-rev]');sh.close();await w(200);return ok||sh.innerText.slice(0,120)`],
  ['a map label opens its episodes, patterns and linked spheres, and stays highlighted', `const g=$('#globe'),h=g.hubs.find(x=>x.k==='career'),o={bubbles:true,pointerId:1,clientX:h.x+40,clientY:h.y};g.dispatchEvent(new PointerEvent('pointerdown',o));g.dispatchEvent(new PointerEvent('pointerup',o));await w(300);const t=sh.innerText,n=sh.querySelectorAll('.u-ep[data-ep]').length,pats=sh.querySelectorAll('.u-ep[data-cmp]').length;sh.close();await w(200);const p=$('#legend [aria-pressed=true]')?.textContent;window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await w(100);return /Career & finances/.test(t)&&/Also involves/.test(t)&&n>1&&pats>0&&p==='Career & finances'&&!$('#legend [aria-pressed=true]')||[t.slice(0,160),n,pats,p]`],
  ['the globe turns past the poles with no stop', `const g=$('#globe'),y=()=>g.hubs.find(x=>x.k==='career').y,o={bubbles:true,pointerId:1,clientX:700,clientY:200},ys=[y()];g.dispatchEvent(new PointerEvent('pointerdown',o));for(let i=1;i<=6;i++){g.dispatchEvent(new PointerEvent('pointermove',{...o,clientY:200+i*90}));await w(60);ys.push(y())}g.dispatchEvent(new PointerEvent('pointerup',{...o,clientY:740}));await w(100);const steps=ys.slice(1).map((v,i)=>Math.abs(v-ys[i]));return steps.filter(d=>d>3).length>=5||ys.map(Math.round)`],
  ['five views in order', `return $$('#modes button').map(x=>x.textContent.replace(/^\\d/,'')).join()==='Life,Self,Mind,Patterns,Strengths & Gaps'||$('#modes').textContent`],
  ['Self: two statues larger than the window, the flow and the story; no lists or summaries', `click($('[data-m=self]'));await w(3200);const n=$$('#legend button').map(x=>x.textContent).join(),d=$('#dom').hidden&&!/Half of a couple/.test(document.body.innerText);return n==='Desired Self,Present State,Feared Self,Story so far'&&d&&$('#globe').pts.length===10||[n,d,$('#globe').pts.length]`, '09-self.png'],
  ['the flow and the parts it feeds move; Pause stops them, an earlier drag does not', `const g=$('#globe'),snap=()=>{const c=document.createElement('canvas');c.width=360;c.height=250;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(g,0,0,360,250);return x.getImageData(0,0,360,250).data},diff=(a,b,x0,x1)=>{let n=0;for(let y=20;y<200;y++)for(let x=x0;x<x1;x++){const i=(y*360+x)*4;if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])>24)n++}return n};const a=snap();await w(700);const b=snap();click($('#spin'));await w(200);const c=snap();await w(500);const d=snap();click($('#spin'));const r=[diff(a,b,170,220),diff(a,b,105,165),diff(c,d,0,360)];return r[0]>50&&r[1]>50&&r[2]===0||r`],
  ['the feared self opens from its statue; the present lists each direction with its reason', `const g=$('#globe'),o={bubbles:true,pointerId:1,clientX:215,clientY:320};g.dispatchEvent(new PointerEvent('pointerdown',o));g.dispatchEvent(new PointerEvent('pointerup',o));await w(300);const a=sh.innerText;sh.close();await w(200);click(L('Present'));await w(300);const b=sh.innerText;sh.close();await w(200);return /^×?\\s*Feared Self/.test(a)&&/Moments that lead here/.test(a)&&/Putting off a talk/.test(a)&&['Toward the desired self','Toward the feared self','In another direction','What you expect'].every(t=>b.includes(t))&&/silence I said I fear/.test(b)||[a.slice(0,200),b.slice(0,200)]`],
]),

run('report, Mind to Strengths & Gaps, 1440 × 1000', { width: 1440, height: 1000 }, report, [
  ['Mind: three lenses, Big Five bars, motivation definitions', `click($('[data-m=lenses]'));await w(400);const on=()=>$$('#legend [aria-pressed=true]').map(x=>x.textContent).join();const a=on(),bars=$$('#dom .bar').length,unseen=$$('#dom .empty').length;click(L('Motivation'));await w(300);const dd=$$('#dom .dd').length,rUnseen=$$('#dom .empty').length;click($('#dom button'));await w(300);const opened=sh.open&&/Interest/.test(sh.innerText)&&$$('#legend button').length===3;sh.close();await w(200);click(L('Big Five'));await w(1200);return a.startsWith('Big Five')&&bars===5&&unseen===0&&on().startsWith('Big Five')&&dd===3&&rUnseen===0&&opened||[a,bars,unseen,dd,rUnseen,opened]`, '03-mind-big-five.png'],
  ['Values: border values join both neighbours', `click(L('Values'));await w(300);const n=$$('#dom small').map(x=>x.textContent);click(L('Big Five'));await w(200);return n.join('|')==='3 episodes|1 episode|1 episode|6 episodes'||n`],
  ['Patterns: only the eight domains at left; RDoC named only in the ? sheet', `click($('[data-m=patterns]'));await w(3200);const b=$$('#legend button'),n=$('#dom').hidden,g=$('#globe');return b.length===8&&b[5].classList.contains('empty')&&n&&g.tags.length>8&&!/RDoC/.test(document.body.innerText)||[b.length,n,g.tags.length]`, '07-patterns.png'],
  ['a pattern splits what you did from what you said, with its pattern and alternative', `const g=$('#globe'),h=g.tags.find(x=>x.b&&x.b.code==='performance-monitoring')||g.tags[0],o={bubbles:true,pointerId:1,clientX:h.x+8,clientY:h.y-4};g.dispatchEvent(new PointerEvent('pointerdown',o));g.dispatchEvent(new PointerEvent('pointerup',o));await w(300);const t=sh.innerText;const i=['Performance monitoring','in several chats','Checking before it counts','Another explanation','What you did','Checking a report','What you said about yourself','First presentation'].map(s=>t.indexOf(s));sh.close();await w(200);return i.every((v,k)=>v>=0&&(k===0||v>i[k-1]))||[i,t.slice(0,200)]`],
  ['a disc on the top layer opens its comparison', `const g=$('#globe'),h=g.tags.find(x=>x.cmp),o={bubbles:true,pointerId:1,clientX:h.x+11,clientY:h.y-8};g.dispatchEvent(new PointerEvent('pointerdown',o));g.dispatchEvent(new PointerEvent('pointerup',o));await w(300);const t=sh.innerText,ok=t.includes(h.cmp.title)&&/Another explanation/.test(t);sh.close();await w(200);return ok||t.slice(0,160)`],
  ['a Patterns domain lists its patterns and the unseen ones; the field turns', `click(L('Cognitive'));await w(300);const t=sh.innerText;sh.close();await w(200);click($('#spin'));await w(100);const g=$('#globe'),y=()=>g.tags.map(x=>Math.round(x.x)).join(),a=y();g.focus();g.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));await w(150);return /Goal maintenance/.test(t)&&/Not seen/.test(t)&&/Working memory/.test(t)&&a!==y()||t.slice(0,200)`],
  ['Strengths & Gaps: real words in all four panes', `click($('[data-m=effects]'));await w(3200);const p=$$('.pane'),txt=p.map(x=>x.innerText);const ok=!$('#panes').hidden&&p.length===4&&/Curious\\s*2/.test(txt[0])&&/Rushed/.test(txt[1])&&/Worn down/.test(txt[1])&&/Sleep loss/.test(txt[1])&&/New faces/.test(txt[2])&&/Permit delay/.test(txt[3]);return ok||txt`, '04-strengths-gaps.png'],
  ['a chip opens its episodes, then every view still draws', `click($$('.pane .chip').find(x=>x.textContent.startsWith('Curious')));await w(300);const n=sh.querySelectorAll('.u-ep[data-ep]').length;sh.close();await w(200);for(const m of ['patterns','self','spheres']){click($('[data-m='+m+']'));await w(3000)}return n===2&&$('#panes').hidden&&$('#globe').hubs.length===8||[n,$('#panes').hidden]`],
]),

run('hostile text in the data', { width: 1440, height: 1000 }, hostile, [
  ['markup in the data stays text', `click($('#skip [data-ep=e1]'));await w(300);const ok=!window.__pwned&&!sh.querySelector('img')&&sh.querySelector('h2').textContent.includes('<b>bold</b>');sh.close();return ok||sh.innerHTML.slice(0,200)`],
]),

run('viewer, 1440 × 1000', { width: 1440, height: 1000 }, join(root, 'Distribution/UnpackMe.html'), [
  ['opens with the loader and both Anima links visible', `return !$('#load').hidden&&document.body.classList.contains('loading')&&$$('a[href="https://anima.help/"]').every(a=>a.offsetParent!==null)`, '05-viewer.png'],
  ['explains invalid input and the old format', `$('#ld-t').value='hello';click($('#ld-go'));const a=$('#ld-err').textContent;$('#ld-t').value='{"version":1,"episodes":[]}';click($('#ld-go'));const b=$('#ld-err').textContent;return /not valid JSON/.test(a)&&/version 1/.test(b)||[a,b]`],
  ['pasted JSON inside a code fence renders the map', `const d=JSON.parse(document.getElementById('um-sample').textContent);d.scope='Pasted result';$('#ld-t').value='Here it is:\\n\`\`\`json\\n'+JSON.stringify(d)+'\\n\`\`\`';click($('#ld-go'));await w(800);click($('#help'));await w(300);const t=sh.innerText;sh.close();return $('#load').hidden&&/Pasted result/.test(t)&&$$('#legend button').length===8||t.slice(0,100)`],
]),

run('report, phone 390 × 844', { width: 390, height: 844, mobile: true }, report, [
  ['Self and Patterns fit; all five views are reachable', `click($('[data-m=self]'));await w(3200);const a=document.documentElement.scrollWidth<=390;click($('[data-m=patterns]'));await w(3200);return a&&document.documentElement.scrollWidth<=390&&$$('#modes button').every(x=>x.getBoundingClientRect().right<=390)`, '08-phone-patterns.png'],
  ['no horizontal overflow; panes fit', `const a=document.documentElement.scrollWidth<=390;click($('[data-m=effects]'));await w(3200);const p=$$('.pane').every(x=>x.getBoundingClientRect().right<=390);return a&&p||[document.documentElement.scrollWidth]`, '06-phone-panes.png'],
  ['episode sheet fills the screen', `click($('[data-m=spheres]'));await w(3000);click($('#skip [data-ep=e5]'));await w(400);const r=sh.getBoundingClientRect();sh.close();return r.width>=389||r.width`],
]),
]);

console.log('\nfailures:', fails);
process.exit(fails ? 1 : 0);
