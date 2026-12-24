/* اختيار لهجة الشرح: فصحى / كويتي — الصف العاشر (الحلقات، المراجعة، قاعة الاختبار) */
(function(){
  var KEY='fahim10-dialect',VER='k5';
  var S={"1":{"fu":[0.0,25.7,38.49,70.79,77.74,113.6,144.4,183.16,206.77,228.05,238.36,275.78,300.25,326.65,352.69,374.87,400.07,430.35,455.19,481.45,506.4,540.1,552.68,645.15,728.76,859.09,912.1,1017.49,1087.0,1169.64,1221.66,1309.32,1381.96],"kw":[0.0,25.7,38.46,67.18,73.56,105.07,132.66,167.2,186.61,205.09,214.34,245.61,267.69,291.54,314.85,334.07,356.31,382.28,404.45,428.19,452.24,483.3,494.24,576.58,651.24,768.11,816.99,911.19,974.67,1056.04,1107.03,1183.13,1247.68]},"2":{"fu":[0.0,25.7,39.8,66.99,73.95,109.08,130.88,153.79,176.99,202.99,212.89,237.24,265.46,295.53,320.81,350.04,379.46,408.07,428.4,451.73,479.4,508.51,521.27,635.32,720.23,824.37,915.93,1023.34,1128.8,1210.41,1283.53,1359.0],"kw":[0.0,25.7,39.43,65.08,71.6,103.93,125.2,146.56,168.15,190.78,199.86,221.28,246.76,274.01,296.85,323.06,349.62,375.64,395.17,416.67,442.16,469.67,481.0,588.91,669.26,766.42,852.07,951.32,1038.74,1110.83,1181.37,1248.59]},"3":{"fu":[0.0,25.7,39.85,71.93,78.92,107.76,130.91,155.9,193.34,231.91,257.84,267.93,295.03,317.81,338.98,367.59,392.19,416.52,438.55,462.64,489.12,514.87,539.39,564.56,584.21,610.46,624.11,696.1,765.79,842.29,918.62,979.92,1033.22,1119.74,1172.18,1243.37,1321.21,1399.16,1464.66],"kw":[0.0,25.7,38.94,68.22,74.58,101.1,122.97,144.84,177.73,214.06,239.45,248.82,273.78,295.09,315.36,341.7,364.97,386.27,406.03,427.95,451.93,474.42,496.86,519.79,538.14,561.44,573.13,635.38,694.88,760.56,827.57,882.03,929.81,1013.2,1063.87,1129.2,1199.54,1271.6,1331.14]},"4":{"fu":[0.0,25.7,40.63,65.28,72.21,98.74,131.82,157.49,183.45,192.87,213.48,239.2,263.57,289.46,307.97,333.64,346.13,397.71,459.16,522.24,586.77,655.53,733.1],"kw":[0.0,25.7,40.55,64.27,70.82,96.11,127.79,153.72,178.4,187.56,206.51,228.8,251.97,275.62,293.46,318.13,329.01,374.85,433.49,492.36,549.05,613.19,680.23]}}; /* بدايات المشاهد في كل حلقة: {n:{fu:[..],kw:[..]}} لمطابقة موضع التشغيل عند التبديل */
  function get(){try{return localStorage.getItem(KEY)==='kw'?'kw':'fu'}catch(e){return 'fu'}}
  function put(v){try{localStorage.setItem(KEY,v)}catch(e){}}
  function base(u){return String(u||'').replace(/\?[^#]*$/,'')}
  function ep(u){var m=base(u).match(/(?:^|\/)ep([1-4])(?:-kw)?\.mp4$/);return m?+m[1]:0}
  function kwOf(u){u=String(u||'');
    if(/(?:^|\/)v\/[EO]\d+\.mp4(\?|$)/.test(u))return u.replace(/(^|\/)v\/([EO]\d+)\.mp4(\?[^#]*)?$/,'$1v-kw/$2.mp4?v='+VER);
    if(/(?:^|\/)v\/x\d_[a-z0-9]+\.mp4(\?|$)/.test(u))return u.replace(/(^|\/)v\/(x\d_[a-z0-9]+)\.mp4(\?[^#]*)?$/,'$1v-kw/$2.mp4?v='+VER);
    if(/(?:^|\/)ep[1-4]\.mp4(\?|$)/.test(u))return u.replace(/(^|\/)ep([1-4])\.mp4(\?[^#]*)?$/,'$1ep$2-kw.mp4?v='+VER);
    return null}
  function url(u){if(get()!=='kw')return u;return kwOf(u)||u}
  /* موضع مقابل في النسخة الأخرى: نفس المشهد ونفس النسبة داخله */
  function mapT(fu,t,from,to,oldD,newD){
    var n=ep(fu),s=S[n];
    if(s&&s[from]&&s[to]){var a=s[from],b=s[to],i=0;while(i+1<a.length&&a[i+1]<=t)i++;
      var e1=(a[i+1]!=null?a[i+1]:oldD),e2=(b[i+1]!=null?b[i+1]:newD),f=e1>a[i]?(t-a[i])/(e1-a[i]):0;
      return b[i]+Math.max(0,Math.min(1,f))*(e2-b[i])}
    return oldD>0&&newD>0?t*newD/oldD:t}
  var css='.dsw{display:inline-flex;align-items:center;gap:0;direction:rtl;border:1.5px solid #C9A23F;border-radius:999px;padding:3px;background:rgba(11,29,54,.85);box-shadow:0 4px 14px rgba(0,0,0,.25);flex:0 0 auto;position:relative;vertical-align:middle}'+
  '.dsw .dsl{font:700 12px/1 inherit;color:#d8c79a;padding:0 8px 0 6px;white-space:nowrap}'+
  '.dsw button{all:unset;cursor:pointer;font:800 14px/1 inherit;font-family:inherit;color:#e9e2cc;padding:8px 14px;border-radius:999px;min-height:20px;white-space:nowrap;transition:background .2s,color .2s}'+
  '.dsw button[aria-pressed="true"]{background:#C9A23F;color:#0b1d36}'+
  '.dsw button:focus-visible{outline:2px solid #fff;outline-offset:2px}'+
  '.dswrow{display:flex;justify-content:center;margin:0 0 10px}'+
  '.dsw .dhint{position:absolute;top:calc(100% + 9px);left:50%;transform:translateX(-50%);background:#C9A23F;color:#0b1d36;font:800 12px/1.4 inherit;padding:6px 10px;border-radius:9px;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.35);pointer-events:none;animation:dsh 5s forwards;z-index:5}'+
  '.dsw .dhint:after{content:"";position:absolute;bottom:100%;left:50%;margin-left:-6px;border:6px solid transparent;border-bottom-color:#C9A23F}'+
  '@keyframes dsh{0%{opacity:0}8%,85%{opacity:1}100%{opacity:0}}'+
  '.dstoast{position:fixed;left:50%;top:16%;transform:translateX(-50%);background:rgba(11,29,54,.94);color:#F2CF73;border:1px solid #C9A23F;font:800 14px/1.5 inherit;font-family:inherit;padding:9px 16px;border-radius:12px;z-index:2147483647;pointer-events:none;transition:opacity .4s}'+
  '@media (max-width:420px){.dsw .dsl{display:none}.dsw button{padding:8px 12px;font-size:13.5px}}';
  function addCss(){if(document.getElementById('dswcss'))return;var s=document.createElement('style');s.id='dswcss';s.textContent=css;(document.head||document.documentElement).appendChild(s)}
  function toast(t){var o=document.createElement('div');o.className='dstoast';o.textContent=t;document.body.appendChild(o);setTimeout(function(){o.style.opacity=0},1700);setTimeout(function(){o.remove()},2200)}
  var V=[];/* الفيديوهات المرتبطة: {v,fu} */
  function paint(){var d=get(),b=document.querySelectorAll('.dsw button');for(var i=0;i<b.length;i++)b[i].setAttribute('aria-pressed',b[i].dataset.d===d?'true':'false')}
  function swap(rec,to){var v=rec.v,fu=rec.fu,k=kwOf(fu);if(!k)return;
    var from=v.dataset.dl||'fu';if(from===to)return;
    var t=v.currentTime||0,od=v.duration||0,was=!v.paused&&!v.ended,rate=v.playbackRate||1,src=to==='kw'?k:fu;
    v.dataset.dl=to;
    var done=false,go=function(){if(done)return;done=true;
      try{v.currentTime=t>0.5?mapT(fu,t,from,to,od,v.duration||0):0}catch(e){}
      v.playbackRate=rate;if(was){var p=v.play();if(p&&p.catch)p.catch(function(){})}};
    v.addEventListener('loadedmetadata',go,{once:true});
    v.src=src;try{v.load()}catch(e){}}
  function choose(d){if(d===get())return;put(d);paint();
    for(var i=0;i<V.length;i++){if(V[i].v.isConnected)swap(V[i],d)}
    V=V.filter(function(r){return r.v.isConnected});
    toast(d==='kw'?'صار الشرح باللهجة الكويتية':'صار الشرح بالفصحى')}
  function make(){addCss();var w=document.createElement('div');w.className='dsw';w.setAttribute('role','group');w.setAttribute('aria-label','لهجة الشرح');
    w.innerHTML='<span class="dsl">الشرح:</span><button type="button" data-d="fu">فصحى</button><button type="button" data-d="kw">كويتي</button>';
    w.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;e.stopPropagation();choose(b.dataset.d)});
    try{if(!localStorage.getItem(KEY+'-seen')){localStorage.setItem(KEY+'-seen','1');var h=document.createElement('span');h.className='dhint';h.textContent='جديد: اختر لهجة الشرح';w.appendChild(h);setTimeout(function(){h.remove()},5200)}}catch(e){}
    return w}
  /* ربط فيديو بالمفتاح. fu = الرابط الأصلي بالفصحى. where = عنصر يوضع المفتاح قبله (أو داخل حاوية) */
  function attach(v,fu,where,mode){
    if(!v)return null;var k=kwOf(fu);
    var old=v.__dsw;if(old&&old.parentNode)old.parentNode.removeChild(old);v.__dsw=null;
    V=V.filter(function(r){return r.v!==v});
    if(!k)return null;
    V.push({v:v,fu:fu});v.dataset.dl=(get()==='kw')?'kw':'fu';
    var w=make();
    if(mode==='append'&&where)where.appendChild(w);
    else{var row=document.createElement('div');row.className='dswrow';row.appendChild(w);(where||v).parentNode.insertBefore(row,where||v);w=row}
    v.__dsw=w;paint();return w}
  /* تغيير مصدر فيديو مرتبط (مثل الانتقال لحلقة أخرى) */
  function setSrc(v,fu){var r=null;for(var i=0;i<V.length;i++)if(V[i].v===v)r=V[i];
    if(r)r.fu=fu;var d=(kwOf(fu)&&get()==='kw')?'kw':'fu';v.dataset.dl=d;v.src=d==='kw'?kwOf(fu):fu}
  window.D10={get:get,url:url,has:function(u){return !!kwOf(u)},attach:attach,setSrc:setSrc};
})();
