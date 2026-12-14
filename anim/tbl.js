/* عرض الجداول عمودًا عمودًا ومن الأعلى إلى الأسفل خلية خلية – أ. فهيم اليوسفي */
(function TA(){
 if(window.__TA)return;window.__TA=1;
 const D=document;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const css=`td.ta-h,th.ta-h{color:transparent!important}td.ta-h *,th.ta-h *{visibility:hidden!important}
 td.ta-c,th.ta-c{background-color:rgba(242,181,74,.22)!important;transition:background-color .25s}
 th.ta-c{background-color:rgba(242,181,74,.55)!important}
 td.ta-s,th.ta-s{animation:taPop .42s cubic-bezier(.2,.9,.3,1.5)}
 td.ta-n,th.ta-n{box-shadow:inset 0 0 0 2.5px #f2b54a!important}
 @keyframes taPop{0%{transform:scale(.35);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}`;
 const st=D.createElement('style');st.textContent=css;(D.head||D.documentElement).appendChild(st);
 const NUM=/[0-9٠-٩]|^\s*[TFصخ]\s*$/;
 const seen=new Map();
 function ok(t){
  if(t.dataset.ta||t.classList.contains('tb-t')||t.closest('.tb-t,.tvb'))return false;
  const rows=t.rows;if(!rows||rows.length<2)return false;
  let cells=0,nums=0;for(const r of rows)for(const c of r.cells){cells++;if(NUM.test(c.textContent))nums++;}
  return cells>=4&&nums>=3;
 }
 function grid(t){const G=[];[...t.rows].forEach((r,i)=>{let j=0;[...r.cells].forEach(c=>{while(G[i]&&G[i][j])j++;const cs=c.colSpan||1,rs=c.rowSpan||1;for(let a=0;a<rs;a++)for(let b=0;b<cs;b++){(G[i+a]=G[i+a]||[])[j+b]=c;}j+=cs;});});return G;}
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function run(t){
  t.dataset.ta=1;
  const sig=t.textContent.replace(/\s+/g,'').slice(0,300),now=Date.now();
  if(seen.has(sig)&&now-seen.get(sig)<25000)return;seen.set(sig,now);
  const G=grid(t),nc=Math.max(...G.map(r=>r.length)),all=[...new Set(G.flat())].filter(Boolean);
  all.forEach(c=>c.classList.add('ta-h'));
  const per=all.length>40?110:all.length>24?150:200;
  const done=new Set();
  for(let j=0;j<nc;j++){
   if(!t.isConnected)break;
   const col=[];for(let i=0;i<G.length;i++){const c=G[i]&&G[i][j];if(c&&!col.includes(c))col.push(c);}
   col.forEach(c=>c.classList.add('ta-c'));
   for(const c of col){
    if(done.has(c))continue;done.add(c);
    c.classList.remove('ta-h');c.classList.add('ta-s','ta-n');
    await sleep(per);c.classList.remove('ta-n');
   }
   await sleep(per*1.2);
   col.forEach(c=>c.classList.remove('ta-c'));
  }
  all.forEach(c=>c.classList.remove('ta-h','ta-c','ta-n'));
  setTimeout(()=>all.forEach(c=>c.classList.remove('ta-s')),600);
 }
 const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>0.25){io.unobserve(e.target);run(e.target);}}),{threshold:[0.25]}):null;
 function scan(root){(root.querySelectorAll?root:D).querySelectorAll('table').forEach(t=>{if(t.dataset.taw)return;t.dataset.taw=1;if(!ok(t))return;if(io)io.observe(t);else run(t);});}
 function inject(f){try{const d=f.contentDocument;if(!d||!d.documentElement)return;const w=f.contentWindow;if(w.__TA)return;const s=d.createElement('script');s.textContent='('+TA.toString()+')()';(d.body||d.documentElement).appendChild(s);}catch(e){}}
 function hookFrames(root){(root.querySelectorAll?root:D).querySelectorAll('iframe').forEach(f=>{if(f.dataset.tai)return;f.dataset.tai=1;f.addEventListener('load',()=>inject(f));inject(f);});}
 const start=()=>{scan(D);hookFrames(D);new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.tagName==='TABLE'||n.querySelector&&n.querySelector('table'))scan(n.tagName==='TABLE'?n.parentNode||D:n);if(n.tagName==='IFRAME'||n.querySelector&&n.querySelector('iframe'))hookFrames(n.tagName==='IFRAME'?n.parentNode||D:n);}}).observe(D.documentElement,{childList:true,subtree:true});};
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
})();
