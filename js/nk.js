/* Shared behaviour for every page: nav, progress, reveal, counters, spotlight, toast, search menu, photo viewer. */
{
const root=document.documentElement;root.classList.add('js');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Toast
let tEl=$('#toast');if(!tEl){tEl=document.createElement('div');tEl.className='toast';tEl.id='toast';tEl.setAttribute('role','status');document.body.append(tEl)}
const toast=m=>{tEl.textContent=m;tEl.classList.add('show');clearTimeout(tEl._h);tEl._h=setTimeout(()=>tEl.classList.remove('show'),2400)};
window.site={toast,esc,reduce};

// Live Phoenix time (any element with data-clock)
const tick=()=>{try{const t=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Phoenix'})+' MST';$$('[data-clock]').forEach(e=>e.textContent=t)}catch(e){}};tick();setInterval(tick,30000);

// Nav: highlight the current page
const ind=$('.pill .ind'),cur=$('.pill a[aria-current="page"]');
const moveInd=()=>{if(!ind)return;if(!cur||!cur.offsetWidth){ind.style.opacity=0;return}ind.style.left=cur.offsetLeft+'px';ind.style.width=cur.offsetWidth+'px';ind.style.opacity=1};
if(cur)cur.classList.add('on');moveInd();addEventListener('resize',moveInd);addEventListener('load',moveInd);

// Scroll progress
const onScroll=()=>{const h=root.scrollHeight-innerHeight;root.style.setProperty('--p',h>0?scrollY/h:0)};
addEventListener('scroll',onScroll,{passive:true});onScroll();

// Reveal + counters
const count=el=>{const to=+el.dataset.count,pre=el.dataset.pre||'',suf=el.dataset.suf||'';if(reduce)return;const t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-k,3);el.textContent=pre+Math.round(to*e).toLocaleString('en-US')+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');en.target.querySelectorAll('[data-count]').forEach(count);io.unobserve(en.target)}}),{rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(el=>io.observe(el));

// Spotlight borders
$$('.spot').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}));

// Photo viewer for any [data-lb] button holding an <img>
const groups=$$('[data-lb]');
if(groups.length){
  const d=document.createElement('dialog');d.className='lb';d.setAttribute('aria-label','Photo viewer');
  d.innerHTML='<img alt=""><div class="bar"><button type="button" data-a="p">← Prev</button><span class="lbl"></span><span><button type="button" data-a="n">Next →</button> <button type="button" data-a="c">Close</button></span></div>';
  document.body.append(d);let pool=[],i=0;
  const show=k=>{i=(k+pool.length)%pool.length;const b=pool[i],im=b.querySelector('img');d.querySelector('img').src=im.currentSrc||im.src;d.querySelector('img').alt=im.alt;d.querySelector('.lbl').textContent=(b.dataset.cap||im.alt)+'  ·  '+(i+1)+' / '+pool.length};
  groups.forEach(b=>b.addEventListener('click',()=>{pool=groups.filter(x=>x.dataset.lb===b.dataset.lb&&x.offsetParent!==null);show(pool.indexOf(b));d.showModal()}));
  d.addEventListener('click',e=>{const a=e.target.dataset.a;if(a==='p')show(i-1);else if(a==='n')show(i+1);else if(a==='c'||e.target===d)d.close()});
  d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
}

// Search menu (⌘K or /)
const openBtn=$('#openK');
if(openBtn){
  const k=document.createElement('dialog');k.className='cmdk';k.setAttribute('aria-label','Search');
  k.innerHTML='<input type="text" placeholder="Jump to a page or try a command…" autocomplete="off" aria-label="Search"><ul role="listbox"></ul>';document.body.append(k);
  const q=k.querySelector('input'),list=k.querySelector('ul'),nav=u=>()=>{location.href=u};
  const items=[
    {t:'Home',h:'Page',r:nav('index.html')},{t:'Work',h:'Page',r:nav('work.html')},{t:'Projects',h:'Page',r:nav('projects.html')},{t:'About me',h:'Page',r:nav('about.html')},
    {t:'Cool Stuff',h:'Page',r:nav('cool.html')},{t:'Contact',h:'Page',r:nav('contact.html')},{t:"Riley's page",h:'Page',r:nav('riley.html')},
    {t:'Career timeline',h:'Work',r:nav('work.html#timeline')},{t:'Skills and licenses',h:'Work',r:nav('work.html#skills')},
    {t:'Sports and staying active',h:'About me',r:nav('about.html#active')},
    {t:'Building projects',h:'Cool Stuff',r:nav('cool.html#build')},{t:'Flying',h:'Cool Stuff',r:nav('cool.html#fly')},{t:'Exploring',h:'Cool Stuff',r:nav('cool.html#explore')},
    {t:'Open GitHub',h:'Link',r:nav('https://github.com/Nateshizel')},
    {t:'Blueprint mode (↑↑↓↓←→←→BA)',h:'Secret',r:()=>{if(window.konami)window.konami()}},
    ...(window.cmdExtras||[])];
  let sel=0,shown=items;
  const render=()=>{const v=q.value.trim().toLowerCase();shown=items.filter(x=>(x.t+' '+x.h).toLowerCase().includes(v));sel=Math.min(sel,Math.max(0,shown.length-1));
    list.innerHTML=shown.length?shown.map((x,n)=>`<li role="option" aria-selected="${n===sel}" data-k="${n}"><span>${esc(x.t)}</span><span>${esc(x.h)}</span></li>`).join(''):'<div class="empty">Nothing found. Try "work" or "Riley".</div>'};
  const open=()=>{q.value='';sel=0;render();k.showModal();q.focus()};
  openBtn.addEventListener('click',open);
  addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();k.open?k.close():open()}
    else if(e.key==='/'&&!k.open&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();open()}});
  q.addEventListener('input',()=>{sel=0;render()});
  q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,shown.length-1);render()}
    else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);render()}
    else if(e.key==='Enter'&&shown[sel]){e.preventDefault();k.close();shown[sel].r()}});
  list.addEventListener('click',e=>{const li=e.target.closest('li');if(li){k.close();shown[+li.dataset.k].r()}});
  k.addEventListener('click',e=>{if(e.target===k)k.close()});
}
}
