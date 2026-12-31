/* الآلة الحاسبة العلمية في العروض – أ. فهيم اليوسفي
   - زر عائم لفتح الآلة واستخدامها بحرية
   - زر 🧮 صغير بجوار كل خطوة حسابية تحتاج آلة (قسمة، جذر، نسب مثلثية، أسس، كسور عشرية)
     يفتح الآلة ويضغط الأزرار أمام الطالب ثم يقارن الناتج بالحل */
(function CALC(){
 if(window.__CALC)return;window.__CALC=1;
 const D=document,W=window;
 /* ---------- evaluator ---------- */
 function tokenize(s){const t=[];let i=0;s=s.replace(/\s+/g,'');
  while(i<s.length){const c=s[i];
   if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;t.push({k:'n',v:parseFloat(s.slice(i,j))});i=j;continue}
   const fn=['sqrt','sin','cos','tan','asin','acos','atan','log','ln','cbrt'].sort((a,b)=>b.length-a.length).find(f=>s.startsWith(f,i));
   if(fn){t.push({k:'f',v:fn});i+=fn.length;continue}
   if(s.startsWith('pi',i)){t.push({k:'n',v:Math.PI});i+=2;continue}
   if('+-*/^()!%'.includes(c)){t.push({k:'o',v:c});i++;continue}
   throw 0}
  return t}
 function evaluate(s,deg=true){const t=tokenize(s);let p=0;
  const peek=()=>t[p],eat=v=>{if(t[p]&&t[p].v===v){p++;return true}return false};
  const R=x=>deg?x*Math.PI/180:x,A=x=>deg?x*180/Math.PI:x;
  function prim(){const k=t[p];if(!k)throw 0;
   if(k.k==='n'){p++;return k.v}
   if(k.v==='('){p++;const v=expr();eat(')');return v}
   if(k.k==='f'){p++;let v;if(eat('(')){v=expr();eat(')')}else v=unary();
    switch(k.v){case'sqrt':return Math.sqrt(v);case'cbrt':return Math.cbrt(v);case'sin':return Math.sin(R(v));case'cos':return Math.cos(R(v));case'tan':return Math.tan(R(v));case'asin':return A(Math.asin(v));case'acos':return A(Math.acos(v));case'atan':return A(Math.atan(v));case'log':return Math.log10(v);case'ln':return Math.log(v)}}
   throw 0}
  function post(){let v=prim();while(t[p]&&(t[p].v==='!'||t[p].v==='%')){if(t[p].v==='%')v/=100;else{let r=1;for(let i=2;i<=v;i++)r*=i;v=r}p++}return v}
  function pw(){const b=post();if(eat('^')){return Math.pow(b,unary())}return b}
  function unary(){if(eat('-'))return -unary();if(eat('+'))return unary();return pw()}
  function term(){let v=unary();for(;;){if(eat('*'))v*=unary();else if(eat('/'))v/=unary();else if(peek()&&(peek().v==='('||peek().k==='f'||peek().k==='n'))v*=unary();else return v}}
  function expr(){let v=term();for(;;){if(eat('+'))v+=term();else if(eat('-'))v-=term();else return v}}
  const v=expr();if(p<t.length)throw 0;return v}
 const fmt=v=>{if(!isFinite(v))return 'Math ERROR';let s=Math.abs(v)>=1e10||(Math.abs(v)<1e-6&&v!==0)?v.toExponential(6):String(+v.toPrecision(10));return s.replace('-','−')};
 /* ---------- TeX / HTML to expression ---------- */
 function grp(s,i){if(s[i]!=='{'){return [s[i]||'',i+1]}let d=0,j=i;for(;j<s.length;j++){if(s[j]==='{')d++;else if(s[j]==='}'){d--;if(!d)break}}return [s.slice(i+1,j),j+1]}
 function tex(s){
  s=s.replace(/\\displaystyle|\\left|\\right|\\,|\\;|\\!|\\quad|~|\\text\{[^}]*\}|\\mathrm\{[^}]*\}/g,'').replace(/\^\{\\circ\}|\^\\circ|°/g,'').replace(/\\times|\\cdot/g,'*').replace(/\\div/g,'/').replace(/\\pi/g,'pi').replace(/−/g,'-');
  let o='',i=0,g=0;
  while(i<s.length){if(++g>5000||i<0)break;
   if(s.startsWith('\\dfrac',i)||s.startsWith('\\frac',i)||s.startsWith('\\tfrac',i)){i+=s.startsWith('\\frac',i)?5:6;while(s[i]===' ')i++;const [a,j]=grp(s,i);const [b,k]=grp(s,j);o+='(('+tex(a)+')/('+tex(b)+'))';i=k;continue}
   if(s.startsWith('\\sqrt',i)){i+=5;let n='';if(s[i]==='['){const e=s.indexOf(']',i);n=s.slice(i+1,e);i=e+1}const [a,j]=grp(s,i);o+=n==='3'?'cbrt('+tex(a)+')':n?'(('+tex(a)+')^(1/'+n+'))':'sqrt('+tex(a)+')';i=j;continue}
   const m=s.slice(i).match(/^\\(sin|cos|tan|log|ln)\b/);if(m){o+=m[1];i+=m[0].length;
     if(s.startsWith('^{-1}',i)){o=o.slice(0,-m[1].length)+'a'+m[1];i+=5}
     const r=s.slice(i).match(/^\s*([0-9.]+)/);if(r&&s[i]!=='('){o+='('+r[1]+')';i+=r[0].length}continue}
   if(s[i]==='^'){const [a,j]=grp(s,i+1);o+='^('+tex(a)+')';i=j;continue}
   if(s[i]==='{'||s[i]==='}'){o+=s[i]==='{'?'(':')';i++;continue}
   if(s[i]==='\\'){const m2=s.slice(i).match(/^\\[a-zA-Z]+/);o+=' @'+(m2?m2[0].slice(1):'')+' ';i+=m2?m2[0].length:1;continue}
   o+=s[i];i++}
  return o}
 const AD='٠١٢٣٤٥٦٧٨٩';
 function html(el){let o='';
  el.childNodes.forEach(n=>{
   if(n.nodeType===3){o+=n.textContent;return}
   if(n.nodeType!==1)return;const c=n.classList;
   if(c.contains('fr')){const nu=n.querySelector(':scope>.nu'),de=n.querySelector(':scope>.de');o+='(('+(nu?html(nu):'')+')/('+(de?html(de):'')+'))';return}
   if(c.contains('sq')){const r=n.querySelector('.rad');o+='sqrt('+(r?html(r):'')+')';return}
   if(c.contains('rsv')||c.contains('sgv'))return;
   if(n.tagName==='SUP'){o+='^('+html(n)+')';return}
   if(n.tagName==='SUB'||c.contains('sb')){o+=' @ ';return}
   o+=html(n)});
  return o}
 function norm(s){return s.replace(/[٠-٩]/g,d=>AD.indexOf(d)).replace(/٫/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/‏|‎/g,'')}
 /* split into segments on = and ≈ and test pairs */
 function demos(expr){
  const parts=expr.split(/=|≈|\\approx|@approx/);const out=[];
  for(let k=0;k+1<parts.length;k++){
   let a=parts[k].trim(),b=parts[k+1].trim();
   a=a.replace(/^[^0-9(\-sqrtcbransilogp.]*/,'');
   if(!a||/[a-zA-Z@؀-ۿ]/.test(a.replace(/a?sin|a?cos|a?tan|sqrt|cbrt|log|ln|pi/g,'')))continue;
   const bm=b.match(/^\(?\s*(-?\s*[0-9][0-9.]*)/);if(!bm)continue;
   const bv=parseFloat(bm[1].replace(/\s/g,''));
   if(!/[\/*^]|sqrt|cbrt|sin|cos|tan|log|ln|pi/.test(a))continue;
   let v;try{v=evaluate(a)}catch(e){continue}
   if(!isFinite(v))continue;
   const nums=(a.match(/[0-9.]+/g)||[]).length;if(nums<2&&!/sqrt|sin|cos|tan|log|ln|cbrt/.test(a))continue;
   const hard=/sqrt|cbrt|sin|cos|tan|log|ln|pi|\^/.test(a)||/\./.test(a)||(/\//.test(a)&&Math.abs(v-Math.round(v))>1e-9)||Math.abs(v)>=100||/\/\(/.test(a);
   if(!hard)continue;
   const dec=(bm[1].split('.')[1]||'').length,tol=Math.max(0.5*Math.pow(10,-dec)*1.02,Math.abs(bv)*0.004,1e-9);
   if(Math.abs(v-bv)<=tol){out.push({a,v,b:bv});}
  }
  return out}
 /* expression -> key presses */
 function simp(s){s=s.replace(/\s+/g,'');for(let n=0;n<8;n++){const o=s;s=s.replace(/(^|[^a-z])\((-?[0-9.]+|pi)\)/g,'$1$2').replace(/\/\(((?:a?sin|a?cos|a?tan|sqrt|cbrt|log|ln)\([^()]*\))\)/g,'/$1');
   if(s[0]==='('){let d=0,w=true;for(let i=0;i<s.length;i++){if(s[i]==='(')d++;else if(s[i]===')'){d--;if(d===0&&i<s.length-1){w=false;break}}}if(w&&s[s.length-1]===')')s=s.slice(1,-1)}if(s===o)break}return s}
 function keys(a){const K=[];let s=simp(a),i=0,prev='';
  while(i<s.length){const c=s[i];
   const fn=['asin','acos','atan','sqrt','cbrt','sin','cos','tan','log','ln'].find(f=>s.startsWith(f+'(',i)||s.startsWith(f,i));
   if(fn){K.push({asin:'sin⁻¹',acos:'cos⁻¹',atan:'tan⁻¹',sqrt:'√',cbrt:'∛',sin:'sin',cos:'cos',tan:'tan',log:'log',ln:'ln'}[fn]);i+=fn.length;if(s[i]==='(')i++;prev='(';continue}
   if(s.startsWith('pi',i)){K.push('π');i+=2;prev='n';continue}
   if(/[0-9.]/.test(c)){K.push(c);i++;prev='n';continue}
   if(c==='-'){K.push(prev===''||prev==='('||prev==='o'?'(−)':'−');i++;prev='o';continue}
   const map={'+':'+','*':'×','/':'÷','^':'^','(':'(',')':')'};if(map[c]){K.push(map[c]);i++;prev=c==='('?'(':c===')'?'n':'o';continue}
   i++}
  K.push('=');return K}
 /* ---------- UI: the FAHIM scientific calculator (/calc/) in a full-screen panel ---------- */
 const css=`
 .fcal-fab{position:fixed;left:14px;bottom:72px;z-index:2147483000;width:54px;height:54px;border-radius:18px;border:0;cursor:pointer;background:linear-gradient(145deg,#2b3550,#121829);box-shadow:0 10px 24px -8px #000a,inset 0 1px 0 #ffffff22;display:grid;place-items:center;transition:transform .2s}
 .fcal-fab:hover{transform:translateY(-2px)}.fcal-fab svg{width:30px;height:30px}
 .fcal-chip{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin:0 6px;border-radius:8px;border:1.5px solid #f2c65c;background:#1d2233;vertical-align:middle;cursor:pointer;box-shadow:0 3px 8px -3px #000a;animation:fcChip 2.2s ease 1;padding:0;line-height:1}
 .fcal-chip svg{width:17px;height:17px}
 @keyframes fcChip{0%,100%{box-shadow:0 3px 8px -3px #000a}50%{box-shadow:0 0 0 5px #f2c65c44}}
 .fcal-wrap{position:fixed;inset:0;z-index:2147483001;background:#05081599;backdrop-filter:blur(3px);display:flex;align-items:stretch;justify-content:center;padding:0}
 .fcal-box{position:relative;width:min(560px,100%);height:100%;display:flex;flex-direction:column}
 .fcal-box iframe{flex:1;width:100%;border:0;background:transparent;color-scheme:light}
 .fcal-x{position:absolute;top:10px;inset-inline-end:10px;z-index:2;border:1.5px solid #d8ad3a;background:#1a2540;color:#f2cf6b;border-radius:999px;padding:6px 14px;font:800 13px Tajawal,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 12px #0007}
 @media(min-width:760px){.fcal-box{height:calc(100% - 20px);margin-top:10px}}
 `;
 const ICON='<svg viewBox="0 0 32 32"><rect x="5" y="2" width="22" height="28" rx="5" fill="#f2c65c"/><rect x="8" y="5" width="16" height="7" rx="1.5" fill="#cfe0bf"/><g fill="#1d2233"><circle cx="11" cy="16.5" r="1.8"/><circle cx="16" cy="16.5" r="1.8"/><circle cx="21" cy="16.5" r="1.8"/><circle cx="11" cy="21.5" r="1.8"/><circle cx="16" cy="21.5" r="1.8"/><circle cx="21" cy="21.5" r="1.8"/><rect x="9.2" y="24.8" width="7.6" height="3" rx="1.4"/><rect x="19.2" y="24.8" width="3.6" height="3" rx="1.4" fill="#2b5fd6"/></g></svg>';
 function addCss(){if(D.getElementById('fcal-css'))return;const st=D.createElement('style');st.id='fcal-css';st.textContent=css;(D.head||D.documentElement).appendChild(st)}
 let UI=null,FR=null,ready=false,queue=null;
 const SRC='/calc/?embed=1';
 function build(){addCss();
  const w=D.createElement('div');w.className='fcal-wrap';w.setAttribute('dir','rtl');
  w.innerHTML='<div class="fcal-box" role="dialog" aria-label="الآلة الحاسبة العلمية"><iframe title="حاسبة فهيم العلمية" src="'+SRC+'"></iframe></div>';
  D.body.appendChild(w);UI=w;FR=w.querySelector('iframe');FR.dataset.fci=1;
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-x]'))close()});
  W.addEventListener('message',e=>{if(e.source===FR.contentWindow&&e.data&&e.data.fcalc==='ready'){ready=true;if(queue){send(queue);queue=null}}if(e.source===FR.contentWindow&&e.data&&e.data.fcalc==='close')close();});
  D.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI&&UI.style.display!=='none')close()});
 }
 function send(m){try{FR.contentWindow.postMessage(m,location.origin)}catch(e){}}
 function open(){if(!UI)build();UI.style.display='';}
 function close(){if(UI){UI.style.display='none';if(ready)send({fcalc:'reset'})}}
 function play(d){open();const m={fcalc:'play',keys:keys(d.a),expect:d.b};if(ready)send(m);else queue=m}
 /* ---------- floating button ---------- */
 let fab=null;
 function covered(){const vw=innerWidth*innerHeight;return [...D.querySelectorAll('iframe')].some(f=>{const r=f.getBoundingClientRect();const st=getComputedStyle(f);return st.display!=='none'&&st.visibility!=='hidden'&&r.width*r.height>vw*0.5})}
 function fabTick(){if(!D.body)return;if(!fab){addCss();fab=D.createElement('button');fab.className='fcal-fab';fab.title='الآلة الحاسبة العلمية';fab.setAttribute('aria-label','الآلة الحاسبة العلمية');fab.innerHTML=ICON;fab.onclick=()=>{open();if(ready)send({fcalc:'reset'})};D.body.appendChild(fab)}fab.style.display=covered()?'none':''}
 /* ---------- chips next to calculations ---------- */
 function scan(root){
  const cands=new Set();
  (root.querySelectorAll?root:D).querySelectorAll('.katex').forEach(k=>{if(!k.closest('.katex .katex'))cands.add(k)});
  (root.querySelectorAll?root:D).querySelectorAll('.sl,.ln,.step,.steps>div').forEach(e=>{if(!e.querySelector('.katex')&&!e.querySelector('.sl,.ln'))cands.add(e)});
  cands.forEach(el=>{
   if(el.dataset.fc||el.closest('.fcal,.fcal-wrap,table,.tb-t'))return;el.dataset.fc=1;
   let ex='';
   if(el.classList.contains('katex')){const an=el.querySelector('annotation[encoding="application/x-tex"]');if(!an)return;ex=tex(an.textContent)}
   else ex=norm(html(el));
   if(ex.length>400||!/[0-9٠-٩]/.test(ex)||!/=|≈|approx/.test(ex))return;
   let ds;try{ds=demos(ex)}catch(e){return}
   if(!ds.length)return;
   const d=ds[ds.length-1];
   const b=D.createElement('button');b.type='button';b.className='fcal-chip';b.title='احسبها بالآلة الحاسبة';b.setAttribute('aria-label','احسبها بالآلة الحاسبة');b.innerHTML=ICON;
   b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();play(d)});
   (el.classList.contains('katex')?el:el).insertAdjacentElement(el.classList.contains('katex')?'afterend':'beforeend',b);
  });
 }
 let pend=null;const later=()=>{if(pend)return;pend=setTimeout(()=>{pend=null;try{scan(D)}catch(e){}},700)};
 function inject(f){try{const d=f.contentDocument;if(!d||!d.documentElement)return;if(f.contentWindow.__CALC)return;const s=d.createElement('script');s.textContent='('+CALC.toString()+')()';(d.body||d.documentElement).appendChild(s);}catch(e){}}
 function hook(){D.querySelectorAll('iframe').forEach(f=>{if(f.dataset.fci)return;f.dataset.fci=1;f.addEventListener('load',()=>inject(f));inject(f)})}
 const start=()=>{fabTick();setInterval(fabTick,1200);hook();later();new MutationObserver(ms=>{let t=false;for(const m of ms)for(const n of m.addedNodes){if(n.nodeType===1&&!(n.closest&&n.closest('.fcal-wrap'))&&!n.classList.contains('fcal-chip')){t=true;if(n.tagName==='IFRAME'||n.querySelector&&n.querySelector('iframe'))hook()}}if(t)later()}).observe(D.documentElement,{childList:true,subtree:true})};
 W.FCAL={open,play,evaluate,demos,tex};
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
})();
