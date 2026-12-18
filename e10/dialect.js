/* اختيار لهجة الشرح: فصحى / كويتي — الصف العاشر (الحلقات، المراجعة، قاعة الاختبار) */
(function(){
  var KEY='fahim10-dialect',VER='k2';
  var S={"1":{"fu":[0.0,12.79,45.09,52.04,87.9,118.7,157.46,181.07,202.35,212.66,250.08,274.55,300.95,326.99,349.17,374.37,404.65,429.49,455.75,480.7,514.4,526.98,619.45,703.06,833.39,886.4,991.79,1061.3,1143.94,1195.96,1283.62,1356.26],"kw":[0.0,12.76,41.48,47.86,79.37,106.96,141.5,160.91,179.39,188.64,219.91,241.99,265.84,289.15,308.37,330.61,356.58,378.75,402.49,426.54,457.6,468.54,550.88,625.54,742.41,791.29,885.49,948.97,1030.34,1081.33,1157.43,1221.98]},"2":{"fu":[0.0,14.1,41.29,48.25,83.38,105.18,128.09,151.29,177.29,187.19,211.54,239.76,269.83,295.11,324.34,353.76,382.37,402.7,426.03,453.7,482.81,495.57,609.62,694.53,798.67,890.23,997.64,1103.1,1184.71,1257.83,1333.3],"kw":[0.0,13.73,39.38,45.9,78.23,99.5,120.86,142.45,165.08,174.16,195.58,221.06,248.31,271.15,297.36,323.92,349.94,369.47,390.97,416.46,443.97,455.3,563.21,643.56,740.72,826.37,925.62,1013.04,1085.13,1155.67,1222.89]},"3":{"fu":[0.0,14.15,46.23,53.22,82.06,105.21,130.2,167.64,206.21,232.14,242.23,269.33,292.11,313.28,341.89,366.49,390.82,412.85,436.94,463.42,489.17,513.69,538.86,558.51,584.76,598.41,670.4,740.09,816.59,892.92,954.22,1007.52,1094.04,1146.48,1217.67,1295.51,1373.46,1438.96],"kw":[0.0,13.24,42.52,48.88,75.4,97.27,119.14,152.03,188.36,213.75,223.12,248.08,269.39,289.66,316.0,339.27,360.57,380.33,402.25,426.23,448.72,471.16,494.09,512.44,535.74,547.43,609.68,669.18,734.86,801.87,856.33,904.11,987.5,1038.17,1103.5,1173.84,1245.9,1305.44]},"4":{"fu":[0.0,14.93,39.58,46.51,73.04,106.12,131.79,157.75,167.17,187.78,213.5,237.87,263.76,282.27,307.94,320.43,372.01,433.46,496.54,561.07,629.83,707.4],"kw":[0.0,14.85,38.57,45.12,70.41,102.09,128.02,152.7,161.86,180.81,203.1,226.27,249.92,267.76,292.43,303.31,349.15,407.79,466.66,523.35,587.49,654.53]}}; /* بدايات المشاهد في كل حلقة: {n:{fu:[..],kw:[..]}} لمطابقة موضع التشغيل عند التبديل */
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
