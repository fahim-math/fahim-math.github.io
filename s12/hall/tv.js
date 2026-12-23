/* factorisation colouring, common-factor strike and simplified-result colouring for KaTeX strings */
(function(G){
function grp(t,i){let d=0;for(let k=i;k<t.length;k++){if(t[k]==='{')d++;else if(t[k]==='}'){d--;if(!d)return k+1}}return -1}
function norm(s){return s.replace(/\\left|\\right|\\,|\\!|\\;|\\displaystyle|\s/g,'')}
function factors(s){const out=[];let i=0;s=s.trim();if(s[0]==='-')i=1;
 while(i<s.length){const rest=s.slice(i);
  const L=s.startsWith('\\left(',i)?6:(s[i]==='('?1:0);
  if(L){let d=0,k=i;for(;k<s.length;k++){if(s.startsWith('\\left(',k)){d++;k+=5;continue}if(s.startsWith('\\right)',k)){d--;if(!d){k+=7;break}k+=6;continue}if(s[k]==='(')d++;else if(s[k]===')'){d--;if(!d){k++;break}}}
   let e=k;if(s[e]==='^'){e=s[e+1]==='{'?grp(s,e+1):e+2}out.push({a:i,b:e,f:s.slice(i,e),par:true});i=e;continue}
  let m=/^(\\cdot|\\times|\s)+/.exec(rest);if(m){i+=m[0].length;continue}
  if(rest.startsWith('\\sqrt{')){const e=grp(s,i+5);out.push({a:i,b:e,f:s.slice(i,e)});i=e;continue}
  m=/^\|[^|]+\|/.exec(rest);if(m){out.push({a:i,b:i+m[0].length,f:m[0]});i+=m[0].length;continue}
  m=/^(\\sin|\\cos|\\tan)(\^\{?\d\}?)?\s*[a-z]/.exec(rest);if(m){out.push({a:i,b:i+m[0].length,f:m[0]});i+=m[0].length;continue}
  m=/^(\d+(\.\d+)?|[a-z])(\^\{?\d\}?)?(?![a-zA-Z{])/.exec(rest);if(m){out.push({a:i,b:i+m[0].length,f:m[0],num:/^\d/.test(m[0])});i+=m[0].length;continue}
  return []}
 return out}
function key(f){let n=norm(f);if(/^\(.*\)$/.test(n)){let d=0,ok=true;for(let k=0;k<n.length-1;k++){if(n[k]==='(')d++;else if(n[k]===')'){d--;if(!d){ok=false;break}}}if(ok)n=n.slice(1,-1)}return n}
function facs(s){const f=factors(s);if(f.length)return f;const t=s.trim();if(/[+-]/.test(t.replace(/^-/,''))&&!/\\frac|\\sqrt|\^/.test(t))return [{a:s.indexOf(t),b:s.indexOf(t)+t.length,f:t,whole:true}];return []}
const FR=/\\(d|t)?frac\{/g;
/* one fraction-level pass. th: colours */
function pass(t,th){
 let out='',cx='',i=0,found=[],fac=false;FR.lastIndex=0;let m;
 while((m=FR.exec(t))){const k=m.index,n0=k+m[0].length-1,n1=grp(t,n0);if(n1<0)break;const d1=t[n1]==='{'?grp(t,n1):-1;if(d1<0)continue;
  const N=t.slice(n0+1,n1-1),D=t.slice(n1+1,d1-1),pre=t.slice(Math.max(0,k-8),k);
  const fn=facs(N),fd=facs(D);const com=[];
  fn.forEach(a=>{if(a.num)return;const b=fd.find(z=>!z.num&&key(z.f)===key(a.f)&&!com.some(c=>c[1]===z));if(b&&!(fn.length===1&&fd.length===1))com.push([a,b])});
  if(!com.length&&norm(N)===norm(D)&&/[a-z]/.test(N)&&!/\\times\s*$|\\cdot\s*$/.test(pre))com.push([{a:0,b:N.length,f:N},{a:0,b:D.length,f:D}]);
  const colF=list=>list.filter(z=>z.par&&!com.some(c=>c[0]===z||c[1]===z));
  const prodN=fn.length>=2&&fn.some(z=>z.par),prodD=fd.length>=2&&fd.some(z=>z.par);
  if(!com.length&&!prodN&&!prodD){continue}
  const wrap=(s,cl,fl,mode)=>{const all=[...cl.map(z=>[z,'c']),...fl.map(z=>[z,'f'])].sort((x,y)=>x[0].a-y[0].a);let o='',p=0;
   all.forEach(([z,kd])=>{let w;if(kd==='f')w=`\\textcolor{${th.fac}}{${z.f}}`;else w=mode==='h'?`\\textcolor{${th.hi}}{${z.f}}`:`\\textcolor{${th.line}}{\\cancel{${th.cfac?`\\textcolor{${th.cfac}}{${z.f}}`:`{\\color{${th.pen}}${z.f}}`}}}`;o+=s.slice(p,z.a)+w;p=z.b});return o+s.slice(p)};
  const fN=prodN?colF(fn):[],fD=prodD?colF(fd):[];if(fN.length||fD.length)fac=true;
  const head=t.slice(i,k)+m[0].slice(0,-1);
  out+=head+`{${wrap(N,com.map(c=>c[0]),fN,'h')}}{${wrap(D,com.map(c=>c[1]),fD,'h')}}`;
  cx+=head+`{${wrap(N,com.map(c=>c[0]),fN,'c')}}{${wrap(D,com.map(c=>c[1]),fD,'c')}}`;
  found.push(...com.map(c=>c[0].f));i=d1;FR.lastIndex=d1}
 if(!found.length&&!fac)return null;
 return {hi:out+t.slice(i),cx:cx+t.slice(i),f:[...new Set(found)],cancel:found.length>0}}
/* colour what follows the cancelling fraction: the next "= …" segment of the same row */
function cutTail(seg){let d=0;for(let k=0;k<seg.length;k++){const c=seg[k];if(c==='{')d++;else if(c==='}')d--;else if(d===0&&(c==='&'||seg.startsWith('\\\\',k)))return [seg.slice(0,k),seg.slice(k)];else if(d===0&&k>0&&(c===','||c===':'||seg.startsWith('\\,',k)||seg.startsWith('\\ ',k)||seg.startsWith('\\quad',k))&&!/\\(begin|end)/.test(seg.slice(0,k).replace(/\\begin\{(\w+)\}[\s\S]*?\\end\{\1\}/g,'')))return [seg.slice(0,k),seg.slice(k)]}return [seg,'']}
function bal(x){let d=0;for(const c of x){if(c==='{')d++;else if(c==='}'){d--;if(d<0)return false}}return d===0&&(x.match(/\\begin\{/g)||[]).length===(x.match(/\\end\{/g)||[]).length}
function topEq(s){const r=[];let d=0;for(let k=0;k<s.length;k++){const c=s[k];if(c==='{')d++;else if(c==='}')d--;else if(c==='='&&d===0)r.push(k)}return r}
function simpAfter(row,th,cancelAt){ // cancelAt: index in row of the cancel fraction end, or -1 → colour rhs of the row
 const eq=topEq(row).filter(k=>k>cancelAt);if(!eq.length)return row;const k=eq[0];let e=row.length;const nx=topEq(row).filter(z=>z>k);
 if(nx.length)e=nx[0];let seg=row.slice(k+1,e);const [core,rest]=cutTail(seg);
 if(/\\(text)?color/.test(core)||!core.trim()||!bal(core))return row;
 return row.slice(0,k+1)+`\\textcolor{${th.simp}}{${core}}`+rest+row.slice(e)}
function annotateRow(row,th){const r=pass(row,th);if(!r)return null;
 if(r.cancel){const ps=[];let q=-1;while((q=r.cx.indexOf('\\cancel',q+1))>=0)ps.push(q);ps.reverse().forEach(p=>{r.cx=simpAfter(r.cx,th,p)})}
 return r}
/* full string (may be an aligned block) for static solutions */
function annotate(t,th){
 const A='\\begin{aligned}',Z='\\end{aligned}';const tt=t.trim();
 if(tt.startsWith(A)&&tt.endsWith(Z)){const b=tt.slice(A.length,-Z.length);const rows=[];let d=0,cur='';for(let i=0;i<b.length;i++){const ch=b[i];if(ch==='{')d++;else if(ch==='}')d--;if(d===0&&b.startsWith('\\\\',i)){rows.push(cur);cur='';i++;continue}cur+=ch}rows.push(cur);
  let any=false,prevCancel=false;const o=rows.map(r=>{let x=r;const a=annotateRow(r,th);if(a){x=a.cx;any=true}else if(prevCancel&&!/\\color/.test(r)){const q=r.indexOf('&=');if(q>=0){const seg=r.slice(q+2);const [core,rest]=cutTail(seg);if(core.trim()&&bal(core)){x=r.slice(0,q+2)+`\\textcolor{${th.simp}}{${core}}`+rest;any=true}}}prevCancel=!!(a&&a.cancel);return x});
  return any?A+o.join('\\\\')+Z:null}
 const a=annotateRow(t,th);return a?a.cx:null}
const TH={paper:{fac:'#0f7c8c',hi:'#b5741a',line:'#C00000',pen:'#16348a',simp:'#13875e'},tv:{fac:'#7fdcff',hi:'#f2b233',line:'#ff5a5a',cfac:'#f2b233',pen:'#fff',simp:'#5cf0b6'}};
const api={annotate:(t,k)=>annotate(t,TH[k||'paper']),row:(t,k)=>annotateRow(t,TH[k||'tv']),simpRow:(t,k)=>{const th=TH[k||'tv'];if(/\\color|\\begin\{aligned\}/.test(t))return null;if(/^\s*=\s*\\begin\{cases\}/.test(t)){return t.replace(/(\\begin\{cases\}|\\\\(\[[^\]]*\])?)\s*([^&]*?)\s*&/g,(m0,a,b,c)=>`${a} \\textcolor{${th.simp}}{${c}} &`)}const q=topEq(t);if(!q.length)return null;return simpAfter(t,th,-1)},TH};
if(typeof module!=='undefined')module.exports=api;else G.ANNOT=api;
})(typeof window!=='undefined'?window:globalThis);
/* قناة الرياضيات 12 – broadcast-style solution player. window.TV.open(list, index) */
(function(){
const W=window,doc=document;
function splitRows(t){if(!/^\\begin\{aligned\}/.test(t)||!/\\end\{aligned\}$/.test(t))return null;const b=t.slice(15,-13);const rows=[];let d=0,cur='';for(let i=0;i<b.length;i++){const ch=b[i];if(ch==='{')d++;else if(ch==='}')d--;if(d===0&&b.startsWith('\\\\',i)){rows.push(cur);cur='';i++;continue}cur+=ch}rows.push(cur);return rows.map(r=>r.trim())}
function explode(root){root.querySelectorAll('.sl.m').forEach(sl=>{if(sl.closest('.cc'))return;const m=sl.querySelector('.md[data-t],.mi[data-t]');if(!m)return;const rows=splitRows(m.dataset.t.trim());if(!rows||rows.length<2)return;
 const lhs=rows[0].split('&=')[0].trim();const out=rows.map((r,k)=>{const rhs=r.includes('&=')?r.split('&=').slice(1).join('&='):r.replace(/&/g,'');return (k?'\\phantom{'+lhs+'}':lhs)+' = '+rhs.trim()});
 const frag=doc.createDocumentFragment();out.forEach(t=>{const d=doc.createElement('div');d.className='sl m';const s=doc.createElement('span');s.className='md';s.dataset.t=t;d.appendChild(s);frag.appendChild(d)});sl.replaceWith(frag)})}
const KM=el=>{if(!W.katex)return;el.querySelectorAll('.mi:not([data-r]),.md:not([data-r])').forEach(e=>{e.dataset.r=1;const d=e.classList.contains('md');try{katex.render((d?'\\displaystyle ':'')+e.dataset.t,e,{throwOnError:false,strict:false,displayMode:d})}catch(x){e.textContent=e.dataset.t}})};
const ICON={list:'<svg viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1.3"/><circle cx="4" cy="12" r="1.3"/><circle cx="4" cy="18" r="1.3"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>',pause:'<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
 prev:'<svg viewBox="0 0 24 24"><path d="M14 6l6 6-6 6M5 6l6 6-6 6"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M10 6L4 12l6 6M19 6l-6 6 6 6"/></svg>',
 snd:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',mute:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
 fs:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 rot:'<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M12 3v2M12 19v2"/></svg>'};
const PEN='<svg viewBox="0 0 48 48"><path d="M6 42l4-12L34 6l8 8-24 24z" fill="#f2b233" stroke="#1b0f00" stroke-width="2" stroke-linejoin="round"/><path d="M6 42l4-12 8 8z" fill="#ffe2a0" stroke="#1b0f00" stroke-width="2" stroke-linejoin="round"/><path d="M6 42l2-6 4 4z" fill="#1b0f00"/><path d="M30 10l8 8" stroke="#1b0f00" stroke-width="2"/></svg>';
const STAMP='<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#ff5a5a" stroke-width="6" stroke-dasharray="300 30" /><circle cx="60" cy="60" r="42" fill="#ff3b3b22" stroke="#ff5a5a" stroke-width="2"/><path d="M38 62l15 15 30-34" fill="none" stroke="#ff5a5a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- sound: synthesized, no files ---------- */
let AC=null,bed=null,muted=false;try{muted=localStorage.getItem('tv-mute2')==='1'}catch(e){}
function ac(){if(!AC){try{AC=new (W.AudioContext||W.webkitAudioContext)()}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,t0,d,v,type){const a=ac();if(!a||muted)return;const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,a.currentTime+t0);g.gain.linearRampToValueAtTime(v,a.currentTime+t0+.02);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t0+d);o.connect(g).connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+d+.05)}
function noise(d,f0,f1,v){const a=ac();if(!a||muted)return;const n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;const fl=a.createBiquadFilter();fl.type='bandpass';fl.Q.value=1.2;fl.frequency.setValueAtTime(f0,a.currentTime);fl.frequency.exponentialRampToValueAtTime(f1,a.currentTime+d);const g=a.createGain();g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);s.connect(fl).connect(g).connect(a.destination);s.start()}
const SFX={sting(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.11,1.4,.09,'triangle'));tone(130.8,0,1.8,.12,'sine');noise(.9,300,4000,.05)},
 whoosh(){noise(.45,2500,300,.06)},slash(){noise(.18,5000,1500,.05);tone(220,0,.12,.04,'sawtooth')},pen(d){noise(Math.min(d,1.6),1800,2600,.012)},tick(){tone(1320,0,.08,.05,'square')},
 win(){[783.99,987.77,1174.66,1567.98].forEach((f,i)=>tone(f,i*.07,.9,.08,'triangle'))},
 bedOn(){const a=ac();if(!a||muted||bed)return;const g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.022,a.currentTime+2);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;const os=[110,164.81,220.5].map(f=>{const o=a.createOscillator();o.type='triangle';o.frequency.value=f;o.connect(lp);o.start();return o});lp.connect(g).connect(a.destination);bed={g,os}},
 bedOff(){if(!bed||!AC)return;const b=bed;bed=null;b.g.gain.linearRampToValueAtTime(0,AC.currentTime+.6);setTimeout(()=>b.os.forEach(o=>{try{o.stop()}catch(e){}}),800)}};

/* ---------- teacher voice (أ. فهيم اليوسفي): recorded clips only, never synthetic ---------- */
const VOB='/s12/vo/';let VOI=null,VA=null,VON=false;
try{fetch('/s12/vo.json?v=r2').then(r=>r.ok?r.json():null).then(d=>{VOI=d}).catch(()=>{})}catch(e){}
function vokey(ep){const s=ep.q+'|'+(ep.steps?ep.steps.join('|'):(ep.obj?ep.obj.opts.join('|')+'|'+ep.obj.ans:''));let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function vaUnlock(){try{if(!VA){VA=new Audio();VA.preload='auto'}VA.muted=true;VA.src='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABAAAAlgAenp6enp6enp6enp6enp6enp6enp6enp6pqampqampqampqampqampqampqampqamptPT09PT09PT09PT09PT09PT09PT09PT09P/////////////////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCcQAAAAAAAAJY+/rsqgAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';const p=VA.play();if(p)p.then(()=>{VA.pause();VA.muted=false}).catch(()=>{VA.muted=false})}catch(e){}}
function hush(){VON=false;if(VA)try{VA.pause()}catch(e){}}
function say(f,g){return new Promise((res,rej)=>{if(!f||!VA||!R)return res();hush();let done=false,t=0;const fin=()=>{if(done)return;done=true;clearInterval(t);VON=false;res()};
 VA.onended=fin;VA.onerror=fin;VA.src=VOB+f;VA.muted=muted;try{VA.playbackRate=R.speed}catch(e){}VON=true;
 t=setInterval(()=>{if(!R||g!==R.G){done=true;clearInterval(t);hush();rej('x')}},120);
 if(!R.paused)VA.play().catch(()=>{setTimeout(()=>{if(!done&&VA.paused&&R&&!R.paused)fin()},1500)})})}
/* ---------- captions from the mathematics ---------- */
function caption(u,last){
 if(u.classList.contains('cc'))return 'شروط الحل: نتحقق من شرط الجذر وشرط المقام عند هذه الخطوة';
 const ts=[...u.querySelectorAll('[data-t]')].map(e=>e.dataset.t).join(' '),txt=u.textContent;
 if(u.querySelector('[data-cx]'))return 'نحلّل البسط والمقام، ونحدّد العامل المشترك';
 if(u.querySelector('[data-simp]'))return 'بعد الاختصار يصبح المقدار أبسط';
 if(u.querySelector('[data-fac]'))return 'نحلّل إلى عوامل';
 if(u.querySelector('table.tb,.tbw table'))return 'نكوّن جدول الإشارة ونقرأ سلوك الدالة';
 if(u.querySelector('.tbw svg'))return 'نرسم البيان';
 if(last)return 'وهذا هو الناتج النهائي';
 if(u.matches('.sl.a, .u:has(> .sl.a:only-child)'))return '';
 if(u.matches('.sl.a')&&!ts)return '';
 if(/صيغة غير معي|frac\{0\}\{0\}/.test(txt+ts))return 'التعويض المباشر يعطي صيغة غير معيّنة 0/0، فنعيد كتابة الدالة';
 if(/المرافق/.test(txt)||/\\times\s*\\frac\{\\sqrt/.test(ts))return 'نضرب البسط والمقام في المرافق';
 if((ts.match(/\\lim/g)||[]).length>=2&&/\\frac\{\s*\\(displaystyle\\)?lim/.test(ts.replace(/\s/g,'')))return 'نوزّع النهاية على البسط وعلى المقام';
 if(/\\neq/.test(ts)&&/,/.test(ts))return 'نختصر العامل المشترك، مع شرط ألا يساوي صفرًا';
 if(/\|x\|/.test(ts))return 'نتعامل مع القيمة المطلقة حسب اتجاه x';
 if(/\\infty/.test(ts)&&/\\frac\{\d+\}\{x/.test(ts))return 'كل حد على صورة عدد ÷ x^n يقترب من الصفر';
 if(/\\sin|\\cos|\\tan/.test(ts)&&/\\lim/.test(ts))return 'نستخدم نهايات الدوال المثلثية الأساسية';
 if(/f'|y'|\\prime|\\frac\{d/.test(ts))return 'نشتق خطوةً خطوة';
 if(/\\bar\{x\}|\\sigma|\\mu|Z\s*=/.test(ts))return 'نعوّض في قانون الإحصاء';
 if(/\\lim/.test(ts))return 'نعوّض مباشرةً في النهاية';
 if(/\\because/.test(ts))return 'نبرّر الخطوة';
 if(/\\therefore|∴/.test(ts+txt))return 'إذن نستنتج';
 return GEN[(GI++)%GEN.length];
}
const GEN=['نكمل التبسيط خطوةً خطوة','نبسّط المقدار','نتابع الحل بهدوء','خطوة تبسيط جديدة'];let GI=0;

/* ---------- player ---------- */
let R=null;
function open(list,idx,opts){close();vaUnlock();R={list,idx,G:0,paused:false,speed:1,anims:new Set(),timers:[],opts:opts||{}};R.prog=!!R.opts.program;build();load(idx)}
function close(){hush();if(!R)return;R.G++;SFX.bedOff();R.anims.forEach(a=>{try{a.cancel()}catch(e){}});const t=doc.getElementById('tv');if(t){if(doc.fullscreenElement)doc.exitFullscreen().catch(()=>{});t.remove()}doc.body.style.overflow=R.ov||'';removeEventListener('resize',fit);removeEventListener('keydown',key);R=null}
function build(){
 R.ov=doc.body.style.overflow;doc.body.style.overflow='hidden';
 const t=doc.createElement('div');t.id='tv';t.setAttribute('role','dialog');t.setAttribute('aria-label','مشاهدة الحل');
 t.innerHTML=`<div class="vp"><div class="st"></div></div><div class="deck">
 <button class="x" aria-label="إغلاق">${ICON.x}</button>${R.prog?`<button class="chb" aria-label="فصول الحلقة">${ICON.list}</button>`:''}<button class="pv" aria-label="الخطوة السابقة">${ICON.prev}</button><button class="pp" aria-label="تشغيل أو إيقاف">${ICON.pause}</button><button class="nx" aria-label="الخطوة التالية">${ICON.next}</button>
 <div class="tl" aria-label="شريط الحلقة"></div><span class="tvttl"></span><button class="sp" aria-label="السرعة">1×</button><button class="so" aria-label="الصوت">${muted?ICON.mute:ICON.snd}</button><button class="ro" aria-label="تبديل الإطار">${ICON.rot}</button><button class="fsb" aria-label="ملء الشاشة">${ICON.fs}</button></div>`;
 doc.body.appendChild(t);R.t=t;R.st=t.querySelector('.st');
 const q=s=>t.querySelector(s);
 q('.x').onclick=close;if(R.prog)q('.chb').onclick=chapters;q('.pp').onclick=()=>pause(!R.paused);q('.nx').onclick=()=>jump(R.cur+1);q('.pv').onclick=()=>jump(Math.max(0,R.cur-1));
 q('.sp').onclick=e=>{const S=[1,1.25,1.5,.75];R.speed=S[(S.indexOf(R.speed)+1)%S.length];e.currentTarget.textContent=R.speed+'×';R.anims.forEach(a=>a.playbackRate=R.speed);if(VA)try{VA.playbackRate=R.speed}catch(x){}};
 q('.so').onclick=e=>{muted=!muted;try{localStorage.setItem('tv-mute2',muted?'1':'0')}catch(x){}e.currentTarget.innerHTML=muted?ICON.mute:ICON.snd;if(VA)VA.muted=muted;if(muted)SFX.bedOff();else SFX.bedOn()};
 q('.ro').onclick=()=>{R.force=R.layout==='land'?'port':'land';load(R.idx,R.cur)};
 q('.fsb').onclick=()=>{try{doc.fullscreenElement?doc.exitFullscreen():t.requestFullscreen().catch(()=>{})}catch(e){}};
 q('.tl').onclick=e=>{const b=e.target.closest('b');if(b)jump(+b.dataset.k)};
 addEventListener('resize',fit);addEventListener('keydown',key);
}
function key(e){if(!R)return;if(e.key==='Escape')close();else if(e.key===' '){e.preventDefault();pause(!R.paused)}else if(e.key==='ArrowLeft')jump(R.cur+1);else if(e.key==='ArrowRight')jump(Math.max(0,R.cur-1))}
function fit(){if(!R)return;const vp=R.t.querySelector('.vp'),w=vp.clientWidth,h=vp.clientHeight;
 const want=R.force||(w<h*0.9?'port':'land');if(want!==R.layout&&R.layout&&!R.force){load(R.idx,R.cur);return}
 const [W0,H0]=R.layout==='port'?[720,1280]:[1280,720];R.S=Math.min(w/W0,h/H0)*0.98;R.st.style.transform=`translate(-50%,-50%) scale(${R.S})`}
function load(idx,at){
 R.G++;const g=R.G;R.anims.forEach(a=>{try{a.cancel()}catch(e){}});R.anims.clear();
 R.idx=idx;const ep=R.list[idx];hush();R.vo=(VOI&&!ep.card&&VOI[vokey(ep)])||null;const vp=R.t.querySelector('.vp');
 R.layout=R.force||(vp.clientWidth<vp.clientHeight*0.9?'port':'land');
 const st=R.st;st.className='st '+R.layout;
 if(R.opts.onItem)try{R.opts.onItem(idx)}catch(e){}
 if(ep.card){card(ep,g);return}
 const isObj=!!ep.obj;
 st.innerHTML=`<div class="bg"></div>${[[8,20,'#5b6cff',140],[78,70,'#ff4f8b',180],[55,12,'#f2b233',90]].map(([x,y,c,s],i)=>`<i class="bok" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;background:${c};animation-delay:${i*2}s"></i>`).join('')}
 <div class="thd"><div class="bug"><span class="lg">12</span><span><b>قناة الرياضيات</b><small>${R.prog?R.opts.program.title:'الثاني عشر علمي'}</small></span></div><span class="live">الحل</span><span class="tles">${ep.sub||''}</span></div>
 <div class="tick"><span class="k">${ep.kicker||'المسألة'}</span><div class="tq">${ep.q}</div></div>
 <div class="bd"><div class="in"><div class="spot"></div><div class="pen">${PEN}</div></div></div>
 <div class="cap"><div class="n">جاهز</div><div class="t"><span></span></div></div>
 <div class="wm">أ. فهيم اليوسفي</div>
 <div class="think"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff22" stroke-width="6"/><circle class="tr" cx="32" cy="32" r="27" fill="none" stroke="#f2b233" stroke-width="6" stroke-linecap="round" stroke-dasharray="170" transform="rotate(-90 32 32)"/><text x="32" y="41" text-anchor="middle" font-family="Cairo" font-weight="800" font-size="24" fill="#fff">3</text></svg><span>فكّر قبل أن نكشف الإجابة</span></div>
 <div class="tstamp">${STAMP}</div><div class="conf"></div>
 <div class="sc intro"><div><svg class="ring" viewBox="0 0 220 220"><circle class="r1" cx="110" cy="110" r="96" stroke="#f2b233" stroke-dasharray="600 700"/><circle class="r2" cx="110" cy="110" r="80" stroke="#e5484d" stroke-dasharray="420 700"/><text x="110" y="132" text-anchor="middle">12</text></svg><div class="kick">${ep.kicker||''}</div><div class="ti">${ep.title||''}</div><div class="su">${ep.sub||''}</div></div></div>
 <div class="sc qsc"><div class="tbox"><span class="lb">${isObj?'البند':'المسألة'}</span><div class="qq">${ep.q}</div></div></div>
 <div class="sc outro"><div><div class="ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h3>انتهى الحل</h3><div style="font:700 20px Cairo;color:#c9d0f5;margin-top:10px">الناتج النهائي</div><div class="ans"></div><div class="acts"><button class="g rp">أعد المشاهدة</button>${idx+1<R.list.length?(R.prog?'<button class="nxe">التالي</button>':'<button class="nxe">الحلقة التالية</button>'):''}</div><div class="cd"></div></div></div>`;
 R.t.querySelector('.tvttl').textContent=(ep.kicker||'')+' • '+(idx+1)+' من '+R.list.length;
 const IN=st.querySelector('.in');
 /* board units */
 const units=[];
 const add=(html,cls)=>{const d=doc.createElement('div');d.className='u '+(cls||'');d.innerHTML=html;IN.appendChild(d);return d};
 if(isObj){const o=ep.obj;
  const ob=add(`${o.img?`<div class="oimg">${o.img}</div>`:''}<div class="op2 c${o.tf?2:(o.per||4)}">${o.opts.map((x,k)=>`<div class="o2" data-v="${'abcd'[k]}"><span class="lt">${'abcd'[k]}</span>${x}</div>`).join('')}</div>`);
  units.push({el:ob,cap:o.tf?'هل العبارة صحيحة أم خاطئة؟':'أربعة اختيارات، واحد فقط صحيح',kind:'opts'});
  units.push({el:ob,cap:'',kind:'think'});
  units.push({el:ob,cap:`الإجابة الصحيحة ( ${o.ans} )`,kind:'reveal'});
  if(o.why){const w=add(`<div class="sl a fin">${o.why}</div>`);units.push({el:w,cap:'لماذا؟ هذا هو السبب'})}
 }else{
  ep.steps.forEach(h=>{const d=add(h);explode(d);const g2=d.querySelector('.g2');
   if(g2)[...g2.children].forEach(c=>{if(c.classList.contains('cc')&&!c.classList.contains('on'))return;units.push({el:c})});
   else{const sls=[...d.children].filter(c=>c.classList.contains('sl'));if(sls.length>1)sls.forEach(c=>units.push({el:c}));else units.push({el:d})}});
 }
 if(W.ANNOT){let prev=null;IN.querySelectorAll('[data-t]').forEach(e=>{if(e.closest('.cc')||e.closest('.tq'))return;const t=e.dataset.t;const r=W.ANNOT.row(t,'tv');
  if(r){e.dataset.t=r.hi;if(r.cancel){e.dataset.cx=r.cx;e.dataset.cf=r.f.join('\\ ,\\ ')}else e.dataset.fac='1'}
  else if(prev&&prev.dataset.cx){const q=W.ANNOT.simpRow(t,'tv');if(q){e.dataset.t=q;e.dataset.simp='1'}}
  prev=e})}
 KM(st);
 /* shrink over-wide lines */
 const shrink=()=>{if(g!==R.G)return;const tq=st.querySelector('.tick .tq');if(tq){tq.style.fontSize='';let fs=parseFloat(getComputedStyle(tq).fontSize)||20,n=0;const mn=st.classList.contains('land')?18:13;while(tq.scrollHeight>tq.clientHeight+2&&fs>mn&&n++<30){fs-=1;tq.style.fontSize=fs+'px'}}const bw=IN.clientWidth-72;IN.querySelectorAll('.u').forEach(u=>{u.style.zoom='';let r=1;if(u.scrollWidth>bw+4)r=bw/u.scrollWidth;u.querySelectorAll('.sl.m,.katex-display').forEach(s=>{const k=s.querySelector('.katex')||s;const need=Math.max(s.scrollWidth,k.scrollWidth),av=s.clientWidth;if(av>40&&need>av+2)r=Math.min(r,av/need)});if(r<1)u.style.zoom=Math.max(.42,r*.97)})};
 requestAnimationFrame(shrink);if(doc.fonts&&doc.fonts.ready)doc.fonts.ready.then(()=>requestAnimationFrame(shrink));setTimeout(shrink,700);setTimeout(shrink,1800);
 const lastIdx=units.length-1;units.forEach((u,i)=>{if(u.cap==null)u.cap=caption(u.el,i===lastIdx)});
 if(!isObj)units.forEach(u=>u.el.classList.add('hid'));
 else IN.querySelectorAll('.u').forEach(u=>u.classList.add('hid'));
 /* beats */
 R.beats=[{t:'intro',d:2.8},{t:'q',d:isObj?3.2:Math.min(5.5,2.6+ep.q.replace(/<[^>]+>/g,'').length/50)},...units.map(u=>({t:'u',u,d:2.6})),{t:'end',d:6}];
 R.units=units;
 const tl=R.t.querySelector('.tl');tl.innerHTML=R.beats.map((b,k)=>`<b data-k="${k}" class="${b.t==='u'?'':'k'}" style="flex:${b.t==='u'?2:1.2}"><i></i></b>`).join('');
 fit();SFX.bedOn();
 st.querySelector('.rp').onclick=()=>load(R.idx);const nx=st.querySelector('.nxe');if(nx)nx.onclick=()=>load(R.idx+1);
 pause(false,true);run(at||0,g);
}
/* time that respects pause, speed and cancellation */
function sleep(ms,g){return new Promise((res,rej)=>{let left=ms,last=performance.now();const step=now=>{if(!R||g!==R.G)return rej('x');if(!R.paused)left-=(now-last)*R.speed;last=now;if(left<=0)res();else requestAnimationFrame(step)};requestAnimationFrame(step)})}
function anim(el,kf,o,g){const a=el.animate(kf,{duration:o.duration,easing:o.easing||'cubic-bezier(.45,.05,.55,.95)',fill:'forwards'});a.playbackRate=R.speed;if(R.paused)a.pause();R.anims.add(a);return a.finished.then(()=>{R&&R.anims.delete(a);if(!R||g!==R.G)throw 'x'})}
function pause(p,silent){if(!R)return;R.paused=p;if(VA&&VON){if(p)VA.pause();else VA.play().catch(()=>{})}R.anims.forEach(a=>p?a.pause():a.play());const b=R.t.querySelector('.pp');b.innerHTML=p?ICON.play:ICON.pause;if(!silent&&!p)ac()}
function prog(k,f){R.cur=k;R.t.querySelectorAll('.tl b').forEach((b,i)=>{b.firstChild.style.width=i<k?'100%':i===k?Math.round(f*100)+'%':'0'})}
function cap(n,t){const st=R.st;st.querySelector('.cap .n').textContent=n;const s=st.querySelector('.cap .t');s.innerHTML=t?`<span>${t}</span>`:'<span></span>';s.parentElement.style.opacity=t||n?1:0}
function rel(el){const a=el.getBoundingClientRect(),b=R.st.querySelector('.in').getBoundingClientRect(),S=R.S;return {x:(a.left-b.left)/S,y:(a.top-b.top)/S,w:a.width/S,h:a.height/S}}
function camera(el){const IN=R.st.querySelector('.in'),bd=R.st.querySelector('.bd'),r=rel(el),H=bd.clientHeight;const cur=new DOMMatrix(getComputedStyle(IN).transform).m42/1;const top=r.y;let y=r.h>H*0.62?Math.min(0,-(top-24)):Math.min(0,-(top+r.h/2-H*0.5));const z=parseFloat(IN.style.zoom)||1,tot=IN.scrollHeight*z;y=Math.max(y,Math.min(0,H-tot-28));IN.style.transform=`translateY(${y}px)`;return y-cur}
function jump(k){if(!R)return;hush();k=Math.max(0,Math.min(k,R.beats.length-1));R.G++;const g=R.G;R.anims.forEach(a=>{try{a.cancel()}catch(e){}});R.anims.clear();
 const st=R.st;st.querySelectorAll('.sc').forEach(s=>s.classList.remove('on'));st.querySelector('.tstamp').classList.remove('on');st.querySelector('.think').classList.remove('on');
 const ui=R.beats.slice(0,k).filter(b=>b.t==='u').length;
 R.units.forEach((u,i)=>{if(i<ui){u.el.classList.remove('hid');u.el.style.clipPath='none';if(u.kind==='reveal')markWin(true)}else if(!R.units.slice(0,ui).some(v=>v.el===u.el)){u.el.classList.add('hid')}});
 if(R.units.length&&R.units[0].kind&&ui<=2)markWin(false);
 if(k>=2)st.querySelector('.tick').classList.add('on');
 pause(false,true);run(k,g)}
function markWin(on){R.st.querySelectorAll('.o2').forEach(o=>{o.classList.toggle('win',on&&o.dataset.v===R.list[R.idx].obj.ans);o.classList.toggle('dim',on&&o.dataset.v!==R.list[R.idx].obj.ans)})}
async function run(k,g){
 try{
  const st=R.st,ep=R.list[R.idx],N=R.units.length;
  for(;k<R.beats.length;k++){const b=R.beats[k];prog(k,0);
   if(b.t==='intro'){const s=st.querySelector('.intro');s.classList.add('on');cap('','');R.prog?SFX.whoosh():SFX.sting();await sleep(R.prog?1700:2600,g);s.classList.remove('on')}
   else if(b.t==='q'){const s=st.querySelector('.qsc');s.classList.add('on');SFX.whoosh();cap('المطلوب','اقرأ السؤال جيدًا، وحدّد المعطيات');await Promise.all([sleep(b.d*1000,g),R.vo&&R.vo.q?say(R.vo.q,g):0]);s.classList.remove('on');st.querySelector('.tick').classList.add('on');await sleep(400,g)}
   else if(b.t==='u'){const ui=R.units.indexOf(b.u),vf=R.vo&&R.vo.u&&R.vo.u[ui];const vp=vf?say(vf,g):0;await beat(b.u,ui,N,g);if(vp)await vp}
   else if(b.t==='end'){await finale(g)}
   prog(k,1)}
 }catch(e){if(e!=='x')console.error(e)}
}
async function beat(u,i,N,g){
 const st=R.st,el=u.el,spot=st.querySelector('.spot'),pen=st.querySelector('.pen');
 cap(`الخطوة ${i+1} / ${N}`,u.cap);if(u.cap)KM(st.querySelector('.cap'));
 if(u.kind==='think'){const t=st.querySelector('.think'),tx=t.querySelector('text');t.classList.add('on');for(let s=3;s>0;s--){tx.textContent=s;SFX.tick();await sleep(1000,g)}t.classList.remove('on');return}
 if(u.kind==='reveal'){markWin(true);SFX.win();const w=st.querySelector('.o2.win');if(w){const r=rel(w);spot.style.cssText=`opacity:1;left:${r.x-10}px;top:${r.y-10}px;width:${r.w+20}px;height:${r.h+20}px`}await sleep(2600,g);return}
 const dy=camera(el);await sleep(dy?650:120,g);
 const r=rel(el);
 spot.style.cssText=`opacity:1;left:${r.x-12}px;top:${r.y-6}px;width:${r.w+24}px;height:${r.h+12}px`;
 /* content extent */
 const er=el.getBoundingClientRect();let a=0,bx=er.width/R.S;
 {const ar=el.matches('.sl.a')||!!el.querySelector(':scope > .sl.a:only-child');let rs;if(!ar){rs=[...el.querySelectorAll('.katex-html .base span, .katex-html .base svg')].filter(e=>!e.closest('[style*="transparent"]')&&((e.tagName==='svg')||(!e.firstElementChild&&e.textContent.trim()))).map(e=>e.getBoundingClientRect()).filter(q=>q.width>0);rs=rs.concat([...el.querySelectorAll('.o2, .tbw svg, table')].map(e=>e.getBoundingClientRect()))}if(ar||!rs.length){const rg=doc.createRange();rg.selectNodeContents(el);rs=[...rg.getClientRects()].filter(q=>q.width>0&&q.height>0&&q.width<er.width-2)}
  if(rs.length){a=Math.max(0,(Math.min(...rs.map(q=>q.left))-er.left)/R.S);bx=Math.min(er.width/R.S,(Math.max(...rs.map(q=>q.right))-er.left)/R.S)}}
 const Wd=er.width/R.S,H=er.height/R.S,rtl=getComputedStyle(el).direction==='rtl'&&!el.querySelector('.katex-display'),tall=H>150;
 const len=Math.min(140,(el.textContent||'').length),dur=Math.max(900,Math.min(3800,700+len*28+(tall?900:0)));
 SFX.pen(dur/1000);
 let kf,pk;
 if(tall){kf=[{clipPath:`inset(-10px -10px ${H+10}px -10px)`},{clipPath:'inset(-10px -10px -10px -10px)'}];pk=[{left:r.x+a+'px',top:r.y+'px'},{left:r.x+a+'px',top:r.y+H+'px'}]}
 else if(rtl){kf=[{clipPath:`inset(-10px -10px -10px ${bx+4}px)`},{clipPath:`inset(-10px -10px -10px ${Math.max(-10,a-4)}px)`}];pk=[{left:r.x+bx+'px',top:r.y+H*.62+'px'},{left:r.x+a+'px',top:r.y+H*.62+'px'}]}
 else{kf=[{clipPath:`inset(-10px ${Wd-a+4}px -10px -10px)`},{clipPath:`inset(-10px ${Math.max(-10,Wd-bx-4)}px -10px -10px)`}];pk=[{left:r.x+a+'px',top:r.y+H*.62+'px'},{left:r.x+bx+'px',top:r.y+H*.62+'px'}]}
 pk[0].opacity=1;pk[1].opacity=1;el.style.clipPath=kf[0].clipPath;el.classList.remove('hid');
 await Promise.all([anim(el,kf,{duration:dur},g),anim(pen,pk,{duration:dur},g)]);
 el.style.clipPath='none';el.getAnimations().forEach(a=>a.cancel());pen.getAnimations().forEach(a=>a.cancel());pen.style.opacity=0;
 await strike(el,i,N,g);
 const fin=el.querySelector('.fin')||(el.classList.contains('fin')?el:null)||(el.querySelector('.sl.a.fin'));
 const hasRed=fin||[...el.querySelectorAll('[style*="color"]')].some(s=>/192, 0, 0|c00000|#C00000/i.test(s.getAttribute('style')));
 if(hasRed&&i===N-1){const t=[...el.querySelectorAll('[style*="color"]')].filter(s=>/192, 0, 0|c00000/i.test(s.getAttribute('style'))).pop()||fin||el;const q=t.getBoundingClientRect(),S0=st.getBoundingClientRect(),sp=st.querySelector('.tstamp');
  let x=(q.right-S0.left)/R.S+18,y=(q.top+q.height/2-S0.top)/R.S-60;x=Math.min(x,st.offsetWidth-140);sp.style.left=x+'px';sp.style.top=y+'px';sp.classList.add('on');SFX.win()}
 const read=u.cap?1500:1100;await sleep(Math.min(4800,read+len*30),g);
}
async function recap(g){
 const st=R.st,IN=st.querySelector('.in'),bd=st.querySelector('.bd'),us=[...IN.querySelectorAll(':scope > .u')];if(us.length<2)return;
 st.querySelector('.tstamp').classList.remove('on');const sp=st.querySelector('.spot');sp.style.opacity=0;
 const last=us[us.length-1];const ch=(last.offsetTop+last.offsetHeight)+20,H=bd.clientHeight-24;
 cap('الحل كاملًا','راجع الحل كاملًا قبل الانتقال');SFX.whoosh();
 IN.style.transformOrigin='50% 0';
 const t=Math.min(10000,3500+us.length*450);
 if(ch<=H){IN.style.transform='translateY(0px)';await sleep(t,g);return}
 const s0=Math.max(.62,H/ch);IN.style.transform=`translateY(0px) scale(${s0})`;await sleep(1200,g);
 if(ch*s0<=H){await sleep(t,g);return}
 const end=-(ch*s0-H);await anim(IN,[{transform:`translateY(0px) scale(${s0})`},{transform:`translateY(${end}px) scale(${s0})`}],{duration:t+us.length*300,easing:'linear'},g);IN.style.transform=`translateY(${end}px) scale(${s0})`;IN.getAnimations().forEach(a=>a.cancel());await sleep(1500,g);
}
async function finale(g){
 const st=R.st,ep=R.list[R.idx],s=st.querySelector('.outro'),ans=s.querySelector('.ans');
 if(!ep.obj)await recap(g);
 st.querySelector('.tstamp').classList.remove('on');
 const lastU=R.units[R.units.length-1];
 if(lastU&&!ep.obj){const md=[...lastU.el.querySelectorAll('[data-t]')].pop();ans.style.display='';
  if(md&&lastU.el.matches('.sl.m, .mr, .u:has(> .sl.m:only-child)')){let t=md.dataset.t;t=stripCmd(t,'\\phantom');t=t.replace(/\\color\{[^}]*\}/g,'').replace(/^\s*=\s*/,'');ans.innerHTML='';const s=doc.createElement('span');ans.appendChild(s);try{katex.render('\\displaystyle '+t,s,{throwOnError:false,strict:false})}catch(e){s.textContent=t}}
  else{const c=lastU.el.cloneNode(true);c.style.clipPath='none';c.classList.remove('hid');c.style.zoom='';ans.innerHTML='';ans.appendChild(c)}}
 else if(ep.obj){ans.innerHTML=`<span style="font:800 34px Cairo;color:#ff8a8a">الإجابة ( ${ep.obj.ans} )</span>`}
 else ans.style.display='none';
 cap('','');s.classList.add('on');SFX.win();
 const cd=s.querySelector('.cd');
 if(R.prog){if(R.idx+1<R.list.length){for(let n=6;n>0;n--){cd.textContent=`نتابع بعد ${n} ثوانٍ… (اضغط ⏸ للتوقف)`;await sleep(1000,g)}load(R.idx+1)}return}
 confetti();
 if(R.idx+1<R.list.length){for(let n=8;n>0;n--){cd.textContent=`الحلقة التالية بعد ${n} ثوانٍ…`;await sleep(1000,g)}load(R.idx+1)}
 else{cd.textContent='أنهيت كل حلقات هذه الصفحة';SFX.bedOff()}
}
async function strike(el,i,N,g){
 const cs=[...el.querySelectorAll('[data-cx]')];if(!cs.length)return;
 await sleep(900,g);
 cap(`الخطوة ${i+1} / ${N}`,`نختصر العامل المشترك <span class="mi" data-t="${cs[0].dataset.cf}"></span> من البسط والمقام`);KM(R.st.querySelector('.cap'));
 for(const e of cs){const d=e.classList.contains('md');try{katex.render((d?'\\displaystyle ':'')+e.dataset.cx,e,{throwOnError:false,strict:false,displayMode:d})}catch(x){}
  const ls=[...e.querySelectorAll('svg line')];
  ls.forEach(l=>{l.setAttribute('pathLength','1');l.style.strokeDasharray='1';l.style.strokeDashoffset='1';l.style.filter='drop-shadow(0 0 4px #ff3b3b)'});
  for(const l of ls){SFX.slash();await anim(l,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:420,easing:'cubic-bezier(.6,.05,.3,1)'},g);l.style.strokeDashoffset='0';await sleep(160,g)}}
 await sleep(1500,g);
}
function card(ep,g){
 const st=R.st,P=R.opts.program||{};
 const bok=[[8,20,'#5b6cff',160],[78,70,'#ff4f8b',200],[55,12,'#f2b233',110]].map(([x,y,c,s],i)=>`<i class="bok" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;background:${c};animation-delay:${i*2}s"></i>`).join('');
 let body='',beats=[];
 if(ep.card==='open'){
  body=`<div class="cd-open"><div class="eno">الحلقة <b>${ep.no}</b></div><div class="unit">${ep.unit}</div><h1>${ep.title}</h1><div class="en">${ep.en||''}</div>
  <div class="stats">${ep.stats.map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
  <div class="lsn">${ep.lessons.map(([l,n])=>`<span><i>${l}</i>${n}</span>`).join('')}</div></div>`;
  beats=[{t:'open',d:7}];
 }else if(ep.card==='chap'){
  body=`<div class="cd-chap"><div class="top"><span class="ln">الدرس ${ep.l}</span><span class="of">الفصل ${ep.n} من ${ep.of}</span></div><h2>${ep.title}</h2><div class="kh">أهم الأفكار</div><ol>${ep.ideas.map(x=>`<li class="hid2">${x}</li>`).join('')}</ol><div class="nx">${ep.cnt}</div></div>`;
  beats=[{t:'chap',d:3+ep.ideas.length*3.4}];
 }else if(ep.card==='quiz'){
  body=`<div class="cd-quiz"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#f2b233" stroke-width="6" stroke-dasharray="250 80"/><text x="60" y="80" text-anchor="middle" font-family="Cairo" font-weight="800" font-size="62" fill="#fff">؟</text></svg><h2>اختبر نفسك</h2><p>${ep.sub||''}</p></div>`;
  beats=[{t:'quiz',d:2.6}];
 }else{
  body=`<div class="cd-close"><div class="eno">نهاية الحلقة <b>${ep.no}</b></div><h2>خلاصة ${ep.title}</h2><div class="lsn">${ep.lessons.map(([l,n])=>`<span><i>${l}</i>${n}<em>✓</em></span>`).join('')}</div>
  <div class="acts">${ep.next?`<button class="nu">${ep.next}</button>`:''}<button class="g rw">أعد الحلقة من البداية</button></div></div>`;
  beats=[{t:'close',d:9}];
 }
 st.innerHTML=`<div class="bg"></div>${bok}<div class="thd"><div class="bug"><span class="lg">12</span><span><b>قناة الرياضيات</b><small>${P.title||''}</small></span></div><span class="live">${ep.card==='open'?'بداية الحلقة':ep.card==='close'?'الختام':'فصل جديد'}</span></div><div class="cdw ${ep.card}">${body}</div><div class="wm">أ. فهيم اليوسفي</div><div class="conf"></div>`;
 KM(st);R.units=[];R.beats=beats;
 R.t.querySelector('.tvttl').textContent=(P.title||'')+' • '+(R.idx+1)+' من '+R.list.length;
 const tl=R.t.querySelector('.tl');tl.innerHTML=`<b data-k="0" class="k" style="flex:1"><i></i></b>`;
 const rw=st.querySelector('.rw');if(rw)rw.onclick=()=>load(0);const nu=st.querySelector('.nu');if(nu)nu.onclick=()=>{if(R.opts.onNext)R.opts.onNext()};
 fit();SFX.bedOn();pause(false,true);
 (async()=>{try{const d=beats[0].d*1000;prog(0,0);
  const CV=(VOI&&ep.vk&&VOI['card:'+ep.vk])||null;
  if(ep.card==='open'){SFX.sting();st.querySelector('.cdw').classList.add('on');await Promise.all([sleep(d,g),CV?say(CV.a,g):0])}
  else if(ep.card==='chap'){SFX.whoosh();st.querySelector('.cdw').classList.add('on');await Promise.all([sleep(1600,g),CV?say(CV.a,g):0]);let li_i=0;for(const li of st.querySelectorAll('.cd-chap li')){li.classList.remove('hid2');li.classList.add('in2');SFX.tick();const f=CV&&CV.i&&CV.i[li_i++];await Promise.all([sleep(f?600:3400,g),f?say(f,g):0])}await sleep(1200,g)}
  else if(ep.card==='quiz'){SFX.tick();st.querySelector('.cdw').classList.add('on');await Promise.all([sleep(d,g),CV?say(CV.a,g):0])}
  else{st.querySelector('.cdw').classList.add('on');confetti();SFX.win();await Promise.all([sleep(d,g),CV?say(CV.a,g):0]);prog(0,1);SFX.bedOff();return}
  prog(0,1);if(R.idx+1<R.list.length)load(R.idx+1)}catch(e){if(e!=='x')console.error(e)}})();
}
function chapters(){
 const t=R.t;let p=t.querySelector('.chp');if(p){p.remove();return}
 p=doc.createElement('div');p.className='chp';
 p.innerHTML=`<div class="chi"><div class="chh"><b>فصول الحلقة</b><button class="cx" aria-label="إغلاق">${ICON.x}</button></div>${R.list.map((e,i)=>e.card==='chap'||e.card==='open'||e.card==='close'?`<button class="cr ${i<=R.idx?'seen':''}" data-i="${i}"><i>${e.card==='chap'?e.l:e.card==='open'?'▶':'■'}</i><span>${e.card==='chap'?e.title:e.card==='open'?'افتتاحية الحلقة':'خلاصة الحلقة'}</span><small>${e.card==='chap'?e.cnt:''}</small></button>`:'').join('')}</div>`;
 t.appendChild(p);KM(p);p.querySelector('.cx').onclick=()=>p.remove();
 p.querySelectorAll('.cr').forEach(b=>b.onclick=()=>{p.remove();load(+b.dataset.i)});
}
function stripCmd(t,cmd){let i;while((i=t.indexOf(cmd+'{'))>=0){let d=0,k=i+cmd.length;for(;k<t.length;k++){if(t[k]==='{')d++;else if(t[k]==='}'){d--;if(!d)break}}t=t.slice(0,i)+t.slice(k+1)}return t}
function confetti(){const c=R.st.querySelector('.conf'),C=['#f2b233','#e5484d','#3ee0a8','#5b6cff','#ffffff'];c.innerHTML=Array.from({length:60},(_,i)=>`<i style="left:${Math.random()*100}%;background:${C[i%5]};animation-delay:${Math.random()*.6}s;animation-duration:${1.8+Math.random()*1.4}s"></i>`).join('')}
W.TV={open,close,vokey};
})();
