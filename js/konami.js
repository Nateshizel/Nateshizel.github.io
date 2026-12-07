/* Easter egg: the Konami Code (↑ ↑ ↓ ↓ ← → ← → B A) turns the site into a blueprint.
   On phones: swipe up, up, down, down, left, right, left, right, then tap twice. */
(()=>{
const KEY='nk-blueprint',root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const code=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let layer=null,moveH=null;

const css=`
.kn-l{position:fixed;inset:0;z-index:9990;pointer-events:none;opacity:0;transition:opacity .6s ease}
.kn-on .kn-l{opacity:1}
.kn-tint{background:#1f5fd6;mix-blend-mode:color}
.kn-lift{background:#0d3a8c;mix-blend-mode:screen}
.kn-grid{
  background-image:linear-gradient(rgba(255,255,255,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.09) 1px,transparent 1px),
  linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);
  background-size:120px 120px,120px 120px,24px 24px,24px 24px}
.kn-x,.kn-y{position:absolute;background:rgba(255,255,255,.55);opacity:0;transition:opacity .2s}
.kn-x{left:0;right:0;height:1px}.kn-y{top:0;bottom:0;width:1px}
.kn-xy{position:absolute;font:500 11px/1 "IBM Plex Mono",ui-monospace,Menlo,monospace;color:#fff;background:rgba(13,58,140,.85);
  border:1px solid rgba(255,255,255,.5);padding:4px 6px;opacity:0;transition:opacity .2s;white-space:nowrap}
.kn-live .kn-x,.kn-live .kn-y,.kn-live .kn-xy{opacity:1}
.kn-stamp{position:fixed;right:16px;bottom:16px;z-index:9991;width:min(330px,calc(100vw - 32px));
  font:12px/1.35 "IBM Plex Mono",ui-monospace,Menlo,monospace;color:#fff;background:rgba(9,40,104,.92);
  border:1.5px solid #fff;box-shadow:0 10px 40px rgba(0,0,0,.45);transform:translateY(20px);opacity:0;transition:.5s cubic-bezier(.2,.8,.2,1)}
.kn-on .kn-stamp{transform:none;opacity:1}
.kn-stamp>div{display:grid;grid-template-columns:96px 1fr;border-bottom:1px solid rgba(255,255,255,.55)}
.kn-stamp>div:last-of-type{border-bottom:0}
.kn-stamp span{padding:6px 8px}.kn-stamp span:first-child{border-right:1px solid rgba(255,255,255,.55);opacity:.7;font-size:10px;letter-spacing:.08em;text-transform:uppercase}
.kn-stamp .kn-head{display:block;padding:8px;font-weight:600;letter-spacing:.06em;font-size:13px}
.kn-stamp button{position:absolute;top:4px;right:4px;border:1px solid rgba(255,255,255,.6);background:transparent;color:#fff;
  font:inherit;font-size:11px;padding:3px 7px;cursor:pointer;border-radius:3px}
.kn-stamp button:hover,.kn-stamp button:focus-visible{background:#fff;color:#0d3a8c}
.kn-paws{position:fixed;left:0;right:0;bottom:24%;height:60px;z-index:9992;pointer-events:none}
.kn-paws svg{position:absolute;width:22px;height:22px;fill:#fff;opacity:0;animation:knpaw 2.6s ease forwards}
@keyframes knpaw{0%{opacity:0;transform:scale(.6) rotate(90deg)}12%{opacity:.95;transform:scale(1) rotate(90deg)}70%{opacity:.8}100%{opacity:0;transform:scale(1) rotate(90deg)}}
@media (max-width:640px){.kn-stamp{font-size:11px}.kn-stamp>div{grid-template-columns:80px 1fr}.kn-stamp span{padding:4px 7px}.kn-paws{bottom:55%}}
@media (prefers-reduced-motion:reduce){.kn-l,.kn-stamp{transition:none}.kn-paws{display:none}}
`;

const paw='<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><ellipse cx="5.5" cy="10" rx="2.2" ry="2.8"/><ellipse cx="9.8" cy="6.2" rx="2.2" ry="2.9"/><ellipse cx="14.2" cy="6.2" rx="2.2" ry="2.9"/><ellipse cx="18.5" cy="10" rx="2.2" ry="2.8"/></svg>';
const page=({work:'Work',about:'About me',contact:'Contact',cool:'Cool Stuff',riley:'Riley'})[(location.pathname.match(/(\w+)\.html$/)||[])[1]]||'Home';
const today=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});

function build(){
  if(layer)return;
  const st=document.createElement('style');st.textContent=css;document.head.append(st);
  // Each blend layer sits directly on the page (a shared wrapper would isolate the blending)
  const mk=c=>{const d=document.createElement('div');d.className='kn-l '+c;return d};
  layer=mk('kn-guides');layer.innerHTML='<div class="kn-x"></div><div class="kn-y"></div><div class="kn-xy"></div>';
  const stamp=document.createElement('aside');stamp.className='kn-stamp';stamp.setAttribute('aria-live','polite');
  stamp.innerHTML=`<span class="kn-head">CHEAT CODE ACCEPTED</span><button type="button" aria-label="Turn off blueprint mode">Exit</button>
    <div><span>Mode</span><span>Blueprint</span></div>
    <div><span>Sheet</span><span>${page.replace(/[<>&]/g,'')}</span></div>
    <div><span>Drawn by</span><span>N. Kane</span></div>
    <div><span>Inspected</span><span>Riley, who always found the secrets first</span></div>
    <div><span>Date</span><span>${today}</span></div>`;
  stamp.querySelector('button').addEventListener('click',off);
  document.body.append(mk('kn-tint'),mk('kn-lift'),mk('kn-grid'),layer,stamp);
  const x=layer.querySelector('.kn-x'),y=layer.querySelector('.kn-y'),xy=layer.querySelector('.kn-xy');
  moveH=e=>{if(e.pointerType!=='mouse')return;layer.classList.add('kn-live');
    x.style.top=e.clientY+'px';y.style.left=e.clientX+'px';
    xy.style.left=Math.min(e.clientX+12,innerWidth-170)+'px';xy.style.top=Math.max(e.clientY-28,4)+'px';
    xy.textContent=`N ${(e.clientY+scrollY).toFixed(0).padStart(5,'0')}  E ${e.clientX.toFixed(0).padStart(5,'0')}`};
}
function walk(){
  if(reduce)return;
  const w=document.createElement('div');w.className='kn-paws';document.body.append(w);
  const steps=Math.max(6,Math.round(innerWidth/90));
  for(let i=0;i<steps;i++){
    const p=document.createElement('div');p.innerHTML=paw;const s=p.firstChild;
    s.style.left=(20+i*(innerWidth-60)/steps)+'px';s.style.top=(i%2?30:6)+'px';s.style.animationDelay=(i*.22)+'s';w.append(s)}
  setTimeout(()=>w.remove(),steps*220+2800);
}
function on(fresh){
  build();
  requestAnimationFrame(()=>root.classList.add('kn-on'));
  addEventListener('pointermove',moveH,{passive:true});
  try{sessionStorage.setItem(KEY,'1')}catch(e){}
  if(fresh)walk();
}
function off(){
  root.classList.remove('kn-on');layer&&layer.classList.remove('kn-live');
  removeEventListener('pointermove',moveH);
  try{sessionStorage.removeItem(KEY)}catch(e){}
}
const toggle=()=>root.classList.contains('kn-on')?off():on(true);
window.konami=toggle;

// Keyboard: compare the last 10 keys, so extra presses before the code don't matter
let buf=[];
const keyName=e=>{if(e.code==='KeyB')return 'b';if(e.code==='KeyA')return 'a';return e.key&&e.key.length===1?e.key.toLowerCase():e.key};
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&root.classList.contains('kn-on')&&!document.querySelector('dialog[open]')){off();return}
  const t=document.activeElement;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
  buf.push(keyName(e));if(buf.length>code.length)buf.shift();
  if(buf.join()===code.join()){buf=[];toggle()}
},true);

// Touch: swipe up, up, down, down, left, right, left, right, then tap twice (B, A)
let sx=0,sy=0,tbuf=[],last=0;
const want=[...code.slice(0,8),'tap','tap'];
addEventListener('touchstart',e=>{const t=e.changedTouches[0];sx=t.clientX;sy=t.clientY},{passive:true,capture:true});
const tend=e=>{
  const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy,now=Date.now();
  if(now-last>3000)tbuf=[];last=now;
  const g=Math.max(Math.abs(dx),Math.abs(dy))<30?'tap':Math.abs(dx)>Math.abs(dy)?(dx>0?'ArrowRight':'ArrowLeft'):(dy<0?'ArrowUp':'ArrowDown');
  tbuf.push(g);if(tbuf.length>want.length)tbuf.shift();
  if(tbuf.join()===want.join()){tbuf=[];toggle()}
};
addEventListener('touchend',tend,{passive:true,capture:true});
addEventListener('touchcancel',tend,{passive:true,capture:true});

// Stay on while browsing other pages in the same visit
try{if(sessionStorage.getItem(KEY)==='1'){document.readyState==='loading'?addEventListener('DOMContentLoaded',()=>on(false)):on(false)}}catch(e){}
})();
