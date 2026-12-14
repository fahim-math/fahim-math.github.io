/* لوحة الحل المتحركة – الجداول تُملأ عمودًا عمودًا من اليسار إلى اليمين – أ. فهيم اليوسفي */
(function(){
const css=`
.tvb{position:relative;background:radial-gradient(120% 90% at 80% 0%,#1d2a6b 0%,#0b1233 55%,#070b22 100%);color:#fff;border-radius:14px;overflow:hidden;font:600 17px/1.7 "IBM Plex Sans Arabic","Noto Kufi Arabic",system-ui,sans-serif;direction:rtl}
.tvb .tb-top{display:flex;align-items:center;gap:8px;padding:10px 14px;background:linear-gradient(90deg,#c62828,#8e1414);font-weight:800;font-size:14px}
.tvb .tb-top .dot{width:9px;height:9px;border-radius:50%;background:#fff;animation:tbBl 1.2s infinite}
@keyframes tbBl{50%{opacity:.25}}
.tvb .tb-sc{max-height:min(72vh,640px);overflow:auto;padding:14px 12px 18px;scroll-behavior:smooth}
.tvb .tb-q{background:#fffdf6;color:#14204a;border-radius:12px;padding:12px 14px;border-inline-start:5px solid #f2b54a;font-size:17px;line-height:1.9;box-shadow:0 8px 22px -12px #000}
.tvb .tb-q table{border-collapse:collapse;margin:8px auto 0;direction:rtl}.tvb .tb-q td{border:1.5px solid #14204a;padding:4px 10px;text-align:center}
.tvb .tb-st{margin-top:14px;opacity:0;transform:translateY(14px);transition:opacity .45s ease,transform .45s ease}
.tvb .tb-st.in{opacity:1;transform:none}
.tvb .tb-st.mth{direction:ltr;text-align:center;font-size:19px;background:#ffffff0d;border:1px solid #ffffff1c;border-radius:12px;padding:8px 10px;overflow-x:auto}
.tvb .tb-st.txt{font-size:17px;padding:0 4px}
.tvb .tb-st.fin{background:linear-gradient(135deg,#f2b54a33,#f2b54a12);border:1.5px solid #f2b54a;border-radius:12px;padding:8px 12px;color:#ffe29a;box-shadow:0 0 0 0 #f2b54a88;animation:tbGlow 1.6s ease 1}
.tvb .tb-st.fin *{color:#ffe29a!important}
@keyframes tbGlow{0%{box-shadow:0 0 0 0 #f2b54aaa}100%{box-shadow:0 0 0 16px #f2b54a00}}
.tvb .tb-tw{overflow-x:auto;padding:4px 2px 8px}
.tvb table.tb-t{direction:ltr;border-collapse:separate;border-spacing:0;margin:0 auto;font-size:19px;background:#0e1640;border-radius:12px;overflow:hidden;box-shadow:0 10px 26px -14px #000}
.tvb table.tb-t th,.tvb table.tb-t td{display:table-cell;min-width:52px;height:46px;padding:4px 12px;text-align:center;border-right:1px solid #ffffff22;border-bottom:1px solid #ffffff22;transition:background .3s}
.tvb table.tb-t th:last-child,.tvb table.tb-t td:last-child{border-right:0}
.tvb table.tb-t tr:last-child td{border-bottom:0}
.tvb table.tb-t th{background:#18245e;color:#ffe29a;font-size:18px;white-space:nowrap}
.tvb table.tb-t .tbh>span{display:inline-block;opacity:0;transform:translateY(-10px) scale(.8);transition:all .4s cubic-bezier(.2,.9,.3,1.4)}
.tvb table.tb-t .tbc>span{display:inline-block;opacity:0;transform:scale(.3) rotate(-8deg);transition:all .35s cubic-bezier(.2,.9,.3,1.5)}
.tvb table.tb-t .sh>span{opacity:1;transform:none}
.tvb table.tb-t .col{background:#f2b54a26!important}
.tvb table.tb-t th.col{background:#f2b54a!important;color:#2a1a00}
.tvb table.tb-t td.now{background:#f2b54a55!important}
.tvb table.tb-t .vT{color:#5ee08a;font-weight:800}.tvb table.tb-t .vF{color:#ff7b7b;font-weight:800}
.tvb .tb-pen{position:absolute;width:26px;height:26px;pointer-events:none;transition:left .3s ease,top .3s ease;z-index:3;filter:drop-shadow(0 3px 4px #0008);opacity:0}
.tvb .tb-ctl{display:flex;gap:8px;justify-content:center;padding:10px;background:#070b22;border-top:1px solid #ffffff14}
.tvb .tb-ctl button{min-height:44px;min-width:110px;border-radius:999px;border:1.5px solid #ffffff30;background:#ffffff10;color:#fff;font:800 15px inherit;font-family:inherit;cursor:pointer}
.tvb .tb-ctl button.pr{background:linear-gradient(135deg,#ffe29a,#f2b54a);color:#2a1a00;border:0}
.tvb .tb-hint{font-size:12.5px;color:#aab6e8;text-align:center;margin-top:6px}
.tvb .tb-cap{position:sticky;left:0;right:0;margin:0 auto 10px;max-width:560px;background:#0b1233;border:1.5px solid #f2b54a66;border-radius:12px;padding:8px 12px;text-align:center}
.tvb .tb-rule{font-size:15px;color:#ffe29a;line-height:1.7}.tvb .tb-rule b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#f2b54a;color:#2a1a00;font-size:12px;margin-inline-end:6px}
.tvb .tb-eq{direction:ltr;unicode-bidi:isolate;font:700 22px/1.5 "IBM Plex Sans Arabic",system-ui,sans-serif;color:#fff;min-height:34px;margin-top:4px}
.tvb .tb-eq b{color:#ffe29a;font-size:1.1em}.tvb .tb-eq b.vT{color:#5ee08a}.tvb .tb-eq b.vF{color:#ff7b7b}.tvb .tb-eq i{font-style:normal;color:#8fa2ff}
.tvb .pop{animation:tbPop .45s cubic-bezier(.2,.9,.3,1.3)}@keyframes tbPop{from{opacity:0;transform:translateY(6px) scale(.96)}}
.tvb table.tb-t td.src,.tvb table.tb-t th.src{outline:3px solid #6ea8ff;outline-offset:-3px;background:#6ea8ff33!important}
.tvb table.tb-t .tbc>span{transition:all .5s cubic-bezier(.2,.9,.3,1.5)}
@media (max-width:520px){.tvb table.tb-t{font-size:17px}.tvb table.tb-t th,.tvb table.tb-t td{display:table-cell;min-width:44px;height:42px;padding:3px 8px}.tvb .tb-st.mth{font-size:17.5px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const K=root=>root.querySelectorAll('.m').forEach(e=>{if(e.dataset.r)return;e.dataset.r=1;try{katex.render('\\displaystyle '+e.textContent,e,{throwOnError:false});}catch(x){}});
const PEN='<svg viewBox="0 0 24 24"><path d="M3 21l4-1 11-11-3-3L4 17z" fill="#f2b54a"/><path d="M15 6l3 3 2-2-3-3z" fill="#ffe29a"/></svg>';
window.TVB={has:it=>!!(it&&it.s&&it.s.some(x=>/<table/.test(x))),
play(box,it,title){
 let rate=1,paused=false,alive=true,run=0;
 box.innerHTML=`<div class="tvb"><div class="tb-top"><span class="dot"></span><span>حل تفاعلي متحرك</span><span style="margin-inline-start:auto;opacity:.9">${title||''}</span></div><div class="tb-sc"></div><div class="tb-ctl"><button class="pr" data-tb="pp">⏸ إيقاف</button><button data-tb="re">↺ أعد الحل</button></div></div>`;
 const root=box.querySelector('.tvb'),sc=root.querySelector('.tb-sc'),pp=root.querySelector('[data-tb=pp]');
 const pen=document.createElement('div');pen.className='tb-pen';pen.innerHTML=PEN;root.appendChild(pen);
 const live=()=>alive&&root.isConnected;
 const wait=ms=>new Promise(r=>{let t=0;const id=run;const step=()=>{if(!live()||id!==run)return r(false);if(!paused)t+=50*rate;if(t>=ms)return r(true);setTimeout(step,50);};step();});
 const show=(el)=>{try{el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});}catch(e){}};
 const penTo=el=>{const a=el.getBoundingClientRect(),b=root.getBoundingClientRect();pen.style.opacity=1;pen.style.left=(a.left-b.left+a.width-14)+'px';pen.style.top=(a.top-b.top+a.height-22)+'px';};
 const U=s=>s.replace(/\\left|\\right/g,'').replace(/\\,|\;|\\!/g,'').replace(/\\leftrightarrow/g,'↔').replace(/\\wedge/g,' ∧ ').replace(/\\vee/g,' ∨ ').replace(/\\to/g,' → ').replace(/\\sim\s*/g,'∼').replace(/\\bar\{x\}/g,'x̄').replace(/\\cdot/g,' × ').replace(/\\sum/g,'∑').replace(/\^2/g,'²').replace(/[{}]/g,'').replace(/-/g,' − ').replace(/\s+/g,' ').trim();
 const RAW=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.trim();};
 const NZ=s=>s.replace(/\\left|\\right|\\,|\;|\s/g,'');
 const strip=s=>{s=NZ(s);while(s[0]==='('&&s[s.length-1]===')'){let d=0,ok=true;for(let i=0;i<s.length;i++){if(s[i]==='(')d++;else if(s[i]===')'){d--;if(d===0&&i<s.length-1){ok=false;break}}}if(!ok)break;s=s.slice(1,-1);}return s;};
 const OPS=[['\\leftrightarrow','↔',(a,b)=>a===b],['\\to','→',(a,b)=>!a||b],['\\vee','∨',(a,b)=>a||b],['\\wedge','∧',(a,b)=>a&&b]];
 const RULE={'∧':'عبارة الوصل <bdi>∧</bdi> صائبة فقط إذا كانت العبارتان صائبتين','∨':'عبارة الفصل <bdi>∨</bdi> خاطئة فقط إذا كانت العبارتان خاطئتين','→':'الشرطية <bdi>→</bdi> خاطئة فقط إذا كانت المقدمة صائبة والتالية خاطئة','↔':'الشرطية الثنائية <bdi>↔</bdi> صائبة إذا تساوت قيمتا العبارتين','∼':'النفي <bdi>∼</bdi> يعكس قيمة الصواب: T تصبح F و F تصبح T'};
 function split(s){let d=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='('||c==='{')d++;else if(c===')'||c==='}')d--;else if(d===0&&c==='\\'){for(const o of OPS){if(s.startsWith(o[0],i))return [s.slice(0,i),o,s.slice(i+o[0].length)];}}}return null;}
 const fmt=v=>{const r=Math.round(v*100)/100;return (r<0?'−':'')+String(Math.abs(r));};
 const par=v=>v<0?'('+fmt(v)+')':fmt(v);
 function plan(rows){
  const H=rows[0].map(c=>c.th?RAW(c.h):''),nh=H.map(strip),data=rows.slice(1);
  const isTot=r=>{const a=RAW(r[0].h);return a===''||/\\sum|∑/.test(a);};
  const body=data.filter(r=>!isTot(r)),tot=data.find(isTot);
  const val=(r,j)=>RAW(r[j]?r[j].h:'');
  const isTF=body.length&&body.every(r=>r.every(c=>/^[TF]$/.test(RAW(c.h))));
  const P={tf:isTF,cols:[],H,body,tot};
  const find=s=>nh.indexOf(strip(s));
  if(isTF){
   nh.forEach((h,j)=>{
    if(/^[pqr]$/.test(h)){P.cols.push({rule:'العبارة البسيطة <bdi dir="ltr">'+h+'</bdi> : نكتب جميع احتمالات الصواب والخطأ'});return;}
    const sp=split(h);
    if(sp){const a=find(sp[0]),b=find(sp[2]);if(a>=0&&b>=0){P.cols.push({rule:RULE[sp[1][1]],src:[a,b],cap:(r)=>`${val(r,a)} ${sp[1][1]} ${val(r,b)}`});return;}}
    if(h.startsWith('\\sim')){const a=find(h.slice(4));if(a>=0){P.cols.push({rule:RULE['∼'],src:[a],cap:r=>`∼ ${val(r,a)}`});return;}}
    P.cols.push({rule:'عمود <bdi dir="ltr">'+U(H[j])+'</bdi>'});
   });
   return P;
  }
  // statistics tables
  const ix=nh.findIndex(h=>h==='x'),jf=nh.findIndex(h=>h==='f'),num=s=>parseFloat(String(s).replace(/−/g,'-').replace(/[^0-9.\-]/g,''));
  if(ix<0){H.forEach(h=>P.cols.push({rule:'عمود '+U(h)}));return P;}
  const X=body.map(r=>num(val(r,ix))),F=body.map(r=>jf>=0?num(val(r,jf)):1);
  if(X.some(v=>isNaN(v))){H.forEach((h,j)=>P.cols.push({rule:j===0?'الصف الأول قيم x والصف الثاني قيم الدالة':`نعوّض x = ${U(h)} في الدالة`}));return P;}
  const sf=F.reduce((a,b)=>a+b,0),sfx=X.reduce((a,x,i)=>a+x*F[i],0),m=sfx/sf;P.mean=m;
  nh.forEach((h,j)=>{
   const k=h.replace(/\\cdot|\*/g,'');
   if(j===ix){P.cols.push({rule:'نكتب القيم <bdi dir="ltr">x</bdi> كما في المعطيات',sum:true});return;}
   if(j===jf){P.cols.push({rule:'نكتب التكرارات <bdi dir="ltr">f</bdi> كما في المعطيات',sum:true});return;}
   if(k==='fx'||k==='xf'){P.cols.push({rule:'نضرب كل قيمة في تكرارها <bdi dir="ltr">( f × x )</bdi>',src:[ix,jf],cap:(r,i)=>`${fmt(F[i])} × ${fmt(X[i])}`,sum:true});return;}
   if(k==='x-\\bar{x}'){P.cols.push({rule:`نطرح الوسط الحسابي <bdi dir="ltr">x̄ = ${fmt(m)}</bdi> من كل قيمة`,src:[ix],cap:(r,i)=>`${fmt(X[i])} − ${fmt(m)}`,sum:true});return;}
   if(k==='(x-\\bar{x})^2'){const jd=nh.findIndex(z=>z==='x-\\bar{x}');P.cols.push({rule:jd>=0?'نربّع كل انحراف <bdi dir="ltr">(x − x̄)</bdi>':`نطرح <bdi dir="ltr">x̄ = ${fmt(m)}</bdi> من القيمة ثم نربّع الناتج`,src:[jd>=0?jd:ix],cap:(r,i)=>jd>=0?`${par(X[i]-m)}²`:`(${fmt(X[i])} − ${fmt(m)})²`,sum:true});return;}
   if(/^f\(x-\\bar\{x\}\)\^2$|^\(x-\\bar\{x\}\)\^2f$/.test(k)){const jq=nh.findIndex(z=>z==='(x-\\bar{x})^2');P.cols.push({rule:'نضرب كل مربع انحراف في التكرار <bdi dir="ltr">f</bdi>',src:[jf,jq],cap:(r,i)=>`${fmt(F[i])} × ${fmt((X[i]-m)**2)}`,sum:true});return;}
   P.cols.push({rule:'عمود '+U(H[j])});
  });
  return P;
 }
 async function table(html,id){
  const tmp=document.createElement('div');tmp.innerHTML=html;const t=tmp.querySelector('table');
  const rows=[...t.rows].map(r=>[...r.cells].map(c=>({h:c.innerHTML,th:c.tagName==='TH'})));
  const nc=Math.max(...rows.map(r=>r.length));
  let P=null;try{P=plan(rows);}catch(e){P=null;}
  const wrap=document.createElement('div');wrap.className='tb-st tb-tw in';
  wrap.innerHTML=`<div class="tb-cap"><div class="tb-rule">نكوّن الجدول عمودًا عمودًا من اليسار إلى اليمين</div><div class="tb-eq">&nbsp;</div></div><table class="tb-t">${rows.map(r=>`<tr>${r.map(c=>{const v=c.h.trim();const cls=v==='T'?' vT':v==='F'?' vF':'';return c.th?`<th class="tbh"><span>${c.h}</span></th>`:`<td class="tbc${cls}"><span>${c.h}</span></td>`}).join('')}</tr>`).join('')}</table>`;
  sc.appendChild(wrap);K(wrap);const T=wrap.querySelector('table'),rule=wrap.querySelector('.tb-rule'),eq=wrap.querySelector('.tb-eq');show(wrap);
  const setEq=h=>{eq.classList.remove('pop');void eq.offsetWidth;eq.innerHTML=h;eq.classList.add('pop');};
  if(!await wait(900))return false;
  const R=[...T.rows];
  for(let j=0;j<nc;j++){
   const C=P&&P.cols[j]||{};
   const col=R.map(r=>r.cells[j]).filter(Boolean);
   col.forEach(c=>c.classList.add('col'));
   rule.innerHTML=`<b>${j+1}</b> ${C.rule||'العمود التالي'}`;rule.classList.remove('pop');void rule.offsetWidth;rule.classList.add('pop');setEq('&nbsp;');
   const hd=col[0];hd.classList.add('sh');show(hd);
   if(!await wait(1500))return false;
   let bi=0;
   for(let r=1;r<R.length;r++){
    const c=R[r].cells[j];if(!c)continue;
    if(id!==run||!live())return false;
    const rawRow=rows[r];const isTot=P&&P.tot===rawRow;
    const vv=RAW(rawRow[j]?rawRow[j].h:'');if(isTot&&vv===''){continue;}
    let srcs=[];
    if(isTot&&C.sum){srcs=R.slice(1,r).map(x=>x.cells[j]).filter(Boolean);
      const vals=P.body.map(br=>RAW(br[j].h));setEq(`∑ = ${vals.join(' + ')}`);}
    else if(C.src&&!isTot){srcs=C.src.filter(k=>k>=0).map(k=>R[r].cells[k]).filter(Boolean);setEq(C.cap(rawRow,bi)+' = <i>؟</i>');}
    else setEq('&nbsp;');
    srcs.forEach(s=>s.classList.add('src'));
    if(srcs.length&&!await wait(850))return false;
    c.classList.add('sh','now');penTo(c);show(c);
    const v=RAW(rawRow[j]?rawRow[j].h:'');
    if(isTot&&C.sum)setEq(`∑ = ${P.body.map(br=>RAW(br[j].h)).join(' + ')} = <b>${v}</b>`);
    else if(C.src&&!isTot)setEq(C.cap(rawRow,bi)+` = <b class="${v==='T'?'vT':v==='F'?'vF':''}">${v}</b>`);
    if(!await wait(srcs.length?950:520))return false;
    srcs.forEach(s=>s.classList.remove('src'));c.classList.remove('now');
    if(!isTot)bi++;
   }
   if(!await wait(450))return false;
   col.forEach(c=>c.classList.remove('col'));
  }
  rule.innerHTML='✓ اكتمل الجدول';setEq('&nbsp;');pen.style.opacity=0;return true;
 }
 async function go(){
  const id=++run;sc.innerHTML='';pen.style.opacity=0;
  const q=document.createElement('div');q.className='tb-q';q.innerHTML=`<div>${it.q}</div>${it.tbl||''}`;sc.appendChild(q);K(q);
  if(!await wait(1600))return;
  for(const s of it.s){
   if(id!==run)return;
   if(/<table/.test(s)){
     const tm=document.createElement('div');tm.innerHTML=s;const before=tm.querySelector('.sl.tw')?null:null;
     if(!await table(s,id))return;
     if(!await wait(700))return;continue;}
   const d=document.createElement('div');d.innerHTML=s;const el=d.firstElementChild||d;
   const cls=el.className||'';const n=document.createElement('div');
   n.className='tb-st '+(/mth/.test(cls)?'mth':'txt')+(/fin/.test(cls)?' fin':'');n.innerHTML=el.innerHTML;
   sc.appendChild(n);K(n);requestAnimationFrame(()=>n.classList.add('in'));show(n);
   if(!await wait(/fin/.test(cls)?1400:1500))return;
  }
  pp.textContent='✓ انتهى الحل';
 }
 root.addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(!b)return;
  if(b.dataset.tb==='pp'){if(pp.textContent.startsWith('✓')){paused=false;go();pp.textContent='⏸ إيقاف';return;}paused=!paused;pp.textContent=paused?'▶ تشغيل':'⏸ إيقاف';}
  else{paused=false;pp.textContent='⏸ إيقاف';go();}});
 go();
 return {rate(r){rate=+r||1;},stop(){alive=false;}};
}};
})();
