/* Animated graphing for «شاهد الحل»: reference curve drawn through its points,
   then stretched/reflected, shifted left/right, then up/down. */
(function(){
var NS='http://www.w3.org/2000/svg';
var FIN='وهذا هو بيان الدالة المطلوبة.';
var REF={
 q:'نبدأ بدالة المرجع: واي يساوي إكس تربيع. نعيّن النقاط، ثم نصل بينها بمنحنى أملس.',
 e2:'نبدأ بدالة المرجع: واي يساوي اثنين أُس إكس. نعيّن النقاط، ثم نصل بينها بمنحنى أملس، وخط التقارب الأفقي هو محور السينات.',
 e3:'نبدأ بدالة المرجع: واي يساوي ثلاثة أُس إكس. نعيّن النقاط، ثم نصل بينها بمنحنى أملس، وخط التقارب الأفقي هو محور السينات.',
 l6:'نبدأ بدالة المرجع: واي يساوي لوغاريتم إكس للأساس ستة. نعيّن النقاط، ثم نصل بينها بمنحنى أملس، وخط التقارب الرأسي هو محور الصادات.'
};
/* t: q quadratic, e exponential, l logarithm ; y = a*ref(x-h)+k */
var SPECS=[
 {k:'y=-0.5(x-2)^2+3',t:'q',b:0,a:-0.5,h:2,v:3,lab:'y = −0.5(x − 2)² + 3',n:[REF.q,'نضرب في سالب صفر فاصلة خمسة: ينعكس المنحنى حول محور السينات، ويتّسع.','نزيح المنحنى وحدتين إلى اليمين.','ثم نزيحه ثلاث وحدات إلى الأعلى.','فيصبح رأس المنحنى النقطة اثنين، ثلاثة، ومعادلة خط التماثل إكس يساوي اثنين.']},
 {k:'y=-2(x-2)^2+3',t:'q',b:0,a:-2,h:2,v:3,lab:'y = −2(x − 2)² + 3',n:[REF.q,'نضرب في سالب اثنين: ينعكس المنحنى حول محور السينات، ويضيق.','نزيح المنحنى وحدتين إلى اليمين.','ثم نزيحه ثلاث وحدات إلى الأعلى.','فيصبح رأس المنحنى النقطة اثنين، ثلاثة، ومعادلة خط التماثل إكس يساوي اثنين.']},
 {k:'y=(x+3)^2+1',t:'q',b:0,a:1,h:-3,v:1,lab:'y = (x + 3)² + 1',n:[REF.q,null,'نزيح المنحنى ثلاث وحدات إلى اليسار.','ثم نزيحه وحدة واحدة إلى الأعلى.','فيصبح رأس المنحنى النقطة سالب ثلاثة، واحد، ومعادلة خط التماثل إكس يساوي سالب ثلاثة.']},
 {k:'y=2^x-1+2',t:'e',b:2,a:1,h:1,v:2,lab:'y = 2ˣ⁻¹ + 2',n:[REF.e2,null,'نزيح المنحنى وحدة واحدة إلى اليمين.','ثم نزيحه وحدتين إلى الأعلى، فيصبح خط التقارب واي يساوي اثنين.',FIN]},
 {k:'y=(3)^x-3+1',t:'e',b:3,a:1,h:3,v:1,lab:'y = 3ˣ⁻³ + 1',n:[REF.e3,null,'نزيح المنحنى ثلاث وحدات إلى اليمين.','ثم نزيحه وحدة واحدة إلى الأعلى، فيصبح خط التقارب واي يساوي واحدًا.',FIN]},
 {k:'y_2=(2)^x+3-2',t:'e',b:2,a:1,h:-3,v:-2,lab:'y₂ = 2ˣ⁺³ − 2',n:[REF.e2,null,'نزيح المنحنى ثلاث وحدات إلى اليسار.','ثم نزيحه وحدتين إلى الأسفل، فيصبح خط التقارب واي يساوي سالب اثنين.',FIN]},
 {k:'y=3^x+4',t:'e',b:3,a:1,h:-4,v:0,lab:'y = 3ˣ⁺⁴',n:[REF.e3,null,'نزيح المنحنى أربع وحدات إلى اليسار، ويبقى خط التقارب محور السينات.',null,FIN]},
 {k:'y=\\log_6(x+2)-3',t:'l',b:6,a:1,h:-2,v:-3,lab:'y = log₆(x + 2) − 3',n:[REF.l6,null,'نزيح المنحنى وحدتين إلى اليسار، فيصبح خط التقارب إكس يساوي سالب اثنين.','ثم نزيحه ثلاث وحدات إلى الأسفل.',FIN]}
];
function norm(t){return String(t||'').replace(/\\left|\\right|\s|[{}]|&lt;|&gt;/g,'').replace(/\\,/g,'');}
function spec(qhtml){
  var ts=[],re=/data-t=\\?"(.*?)\\?"/g,m;while((m=re.exec(qhtml)))ts.push(norm(m[1]));
  for(var i=0;i<SPECS.length;i++){var k=norm(SPECS[i].k);for(var j=0;j<ts.length;j++)if(ts[j]===k||ts[j].indexOf(k)>=0)return SPECS[i];}
  return null;
}
function texts(){var o=[];SPECS.forEach(function(s){s.n.forEach(function(t){if(t&&o.indexOf(t)<0)o.push(t)})});return o;}
function ref(sp,x){if(sp.t==='q')return x*x;if(sp.t==='e')return Math.pow(sp.b,x);return x>0?Math.log(x)/Math.log(sp.b):NaN;}
function refX(sp){if(sp.t==='q')return[-2,-1,0,1,2];if(sp.t==='e')return sp.b===3?[-1,0,1,2]:[-2,-1,0,1,2];return[1/sp.b,1,sp.b];}
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
function fmt(v){var r=Math.round(v*100)/100;if(Math.abs(r-Math.round(r))<1e-9)return String(Math.round(r)).replace('-','−');
  var f=[[1/6,'1/6'],[1/9,'1/9'],[1/3,'1/3'],[1/4,'1/4'],[1/2,'1/2']];for(var i=0;i<f.length;i++){var a=Math.abs(v);if(Math.abs(a-f[i][0])<1e-6||Math.abs(a-Math.round(a)-f[i][0])<1e-6){var w=Math.floor(a+1e-9);var s=(v<0?'−':'')+(w?w+' '+f[i][1]:f[i][1]);return s;}}
  return String(r).replace('-','−');}
function mount(step,sp){
  var W=360,H=300,P=26;
  var xs=refX(sp),pts=[];xs.forEach(function(x){var y=ref(sp,x);pts.push([x,y]);pts.push([x,sp.a*y]);pts.push([x+sp.h,sp.a*y]);pts.push([x+sp.h,sp.a*y+sp.v]);});
  var X=[0],Y=[0];pts.forEach(function(p){X.push(p[0]);Y.push(p[1]);});
  if(sp.t==='e'){Y.push(sp.v);}if(sp.t==='l'){X.push(sp.h);}
  var x0=Math.floor(Math.min.apply(0,X))-1,x1=Math.ceil(Math.max.apply(0,X))+1,y0=Math.floor(Math.min.apply(0,Y))-1,y1=Math.ceil(Math.max.apply(0,Y))+1;
  if(sp.t==='e'){y1=Math.min(y1,Math.max(6,sp.v+6));}
  var u=Math.min((W-2*P)/(x1-x0),(H-2*P)/(y1-y0));
  var ox=(W-u*(x1-x0))/2,oy=(H-u*(y1-y0))/2;
  function sx(x){return ox+(x-x0)*u;}function sy(y){return H-oy-(y-y0)*u;}
  var box=document.createElement('div');box.className='ga';box.style.cssText='direction:ltr;margin:6px auto;max-width:520px;position:relative';
  var svg=el('svg',{viewBox:'0 0 '+W+' '+H,width:'100%',style:'display:block;background:#fff;border-radius:10px;border:1px solid #d7e0ea;touch-action:manipulation'},box);
  var g0=el('g',{},svg);
  for(var x=x0;x<=x1;x++)el('line',{x1:sx(x),y1:sy(y0),x2:sx(x),y2:sy(y1),stroke:'#e6ecf2','stroke-width':1},g0);
  for(var y=y0;y<=y1;y++)el('line',{x1:sx(x0),y1:sy(y),x2:sx(x1),y2:sy(y),stroke:'#e6ecf2','stroke-width':1},g0);
  el('line',{x1:sx(x0),y1:sy(0),x2:sx(x1),y2:sy(0),stroke:'#33475b','stroke-width':1.4},g0);
  el('line',{x1:sx(0),y1:sy(y0),x2:sx(0),y2:sy(y1),stroke:'#33475b','stroke-width':1.4},g0);
  var step2=(x1-x0)>12?2:1;
  for(x=x0+1;x<x1;x++)if(x&&x%step2===0)el('text',{x:sx(x),y:sy(0)+13,'font-size':10,'text-anchor':'middle',fill:'#5b6b7c'},g0).textContent=String(x).replace('-','−');
  var ys=(y1-y0)>12?2:1;
  for(y=y0+1;y<y1;y++)if(y&&y%ys===0)el('text',{x:sx(0)-5,y:sy(y)+3.5,'font-size':10,'text-anchor':'end',fill:'#5b6b7c'},g0).textContent=String(y).replace('-','−');
  el('text',{x:sx(x1)-4,y:sy(0)-6,'font-size':12,'font-style':'italic','text-anchor':'end',fill:'#33475b'},g0).textContent='x';
  el('text',{x:sx(0)+6,y:sy(y1)+12,'font-size':12,'font-style':'italic',fill:'#33475b'},g0).textContent='y';
  var gG=el('g',{},svg),gA=el('g',{},svg),gC=el('g',{},svg),gP=el('g',{},svg),gL=el('g',{},svg);
  var ghost=el('path',{fill:'none',stroke:'#9fb3c8','stroke-width':2,'stroke-dasharray':'5 5',opacity:0},gG);
  var asy=el('line',{stroke:'#c0392b','stroke-width':1.6,'stroke-dasharray':'6 5',opacity:0},gA);
  var axl=el('line',{stroke:'#8e44ad','stroke-width':1.6,'stroke-dasharray':'6 5',opacity:0},gA);
  var cur=el('path',{fill:'none',stroke:'#1565c0','stroke-width':3,'stroke-linecap':'round'},gC);
  var dots=xs.map(function(){var c=el('g',{opacity:0},gP);el('circle',{r:4.2,fill:'#e67e22',stroke:'#fff','stroke-width':1.5},c);var t=el('text',{'font-size':9.5,fill:'#a04000','text-anchor':'start'},c);return{g:c,t:t};});
  var lab=el('text',{x:sx(x0)+8,y:sy(y1)+16,'font-size':13,'font-weight':700,fill:'#1565c0'},gL);
  var arr=el('text',{'font-size':15,'font-weight':800,fill:'#c0392b','text-anchor':'middle',opacity:0},gL);
  var S={a:1,h:0,v:0};
  function f(x){return S.a*ref(sp,x-S.h)+S.v;}
  function pathFor(fn){var d='',pen=false,n=240;var lo=x0,hi=x1;if(sp.t==='l')lo=Math.max(x0,S.h+0.0005);
    for(var i=0;i<=n;i++){var x=lo+(hi-lo)*Math.pow(i/n,sp.t==='l'?2.2:1);var y=fn(x);
      if(!isFinite(y)||y<y0-2||y>y1+2){pen=false;continue;}var yy=Math.max(y0-1,Math.min(y1+1,y));
      d+=(pen?'L':'M')+sx(x).toFixed(1)+' '+sy(yy).toFixed(1);pen=true;}
    return d;}
  function draw(){cur.setAttribute('d',pathFor(f));
    dots.forEach(function(d,i){var rx=xs[i],ry=ref(sp,rx),px=rx+S.h,py=S.a*ry+S.v;
      d.g.setAttribute('transform','translate('+sx(px)+','+sy(py)+')');d.t.setAttribute('x',6);d.t.setAttribute('y',-6);d.t.textContent='('+fmt(px)+', '+fmt(py)+')';});
    if(sp.t==='e'){asy.setAttribute('x1',sx(x0));asy.setAttribute('x2',sx(x1));asy.setAttribute('y1',sy(S.v));asy.setAttribute('y2',sy(S.v));}
    if(sp.t==='l'){asy.setAttribute('y1',sy(y0));asy.setAttribute('y2',sy(y1));asy.setAttribute('x1',sx(S.h));asy.setAttribute('x2',sx(S.h));}}
  var raf=0,tos=[];
  function stop(){cancelAnimationFrame(raf);tos.forEach(clearTimeout);tos=[];}
  function labs(o){dots.forEach(function(d){d.t.style.opacity=o})}
  function tween(key,to,ms,after){var from=S[key],t0=performance.now();stop();labs(0);var a0=after;after=function(){labs(1);if(a0)a0();};
    (function fr(now){var p=Math.min(1,(now-t0)/ms);S[key]=from+(to-from)*ease(p);draw();if(p<1)raf=requestAnimationFrame(fr);else if(after)after();})(t0);}
  function blank(){stop();S={a:1,h:0,v:0};draw();cur.style.transition='none';cur.style.strokeDasharray='';cur.style.strokeDashoffset='';cur.setAttribute('d','');
    dots.forEach(function(d){d.g.setAttribute('opacity',0)});ghost.setAttribute('opacity',0);asy.setAttribute('opacity',0);axl.setAttribute('opacity',0);arr.setAttribute('opacity',0);lab.textContent='';}
  function finalState(){stop();S={a:sp.a,h:sp.h,v:sp.v};draw();ghost.setAttribute('d',pathFor(function(x){return ref(sp,x);}));ghost.setAttribute('opacity',.8);
    cur.style.strokeDasharray='';cur.style.strokeDashoffset='';dots.forEach(function(d){d.g.setAttribute('opacity',1)});
    if(sp.t!=='q')asy.setAttribute('opacity',1);else showAxis();lab.textContent=sp.lab;arr.setAttribute('opacity',0);}
  function showAxis(){axl.setAttribute('x1',sx(sp.h));axl.setAttribute('x2',sx(sp.h));axl.setAttribute('y1',sy(y0));axl.setAttribute('y2',sy(y1));axl.setAttribute('opacity',1);}
  function arrow(txt,x,y){arr.textContent=txt;arr.setAttribute('x',x);arr.setAttribute('y',y);arr.setAttribute('opacity',1);}
  var pieces=[];
  pieces.push({n:sp.n[0],run:function(spd){blank();var k=0,gap=420/spd;
    dots.forEach(function(d,i){tos.push(setTimeout(function(){d.g.setAttribute('opacity',1);},gap*(i+0.5)));});
    var tDots=gap*(dots.length+0.5);
    tos.push(setTimeout(function(){draw();var L=0;try{L=cur.getTotalLength();}catch(e){}cur.style.transition='none';cur.style.strokeDasharray=L;cur.style.strokeDashoffset=L;cur.getBoundingClientRect();
      cur.style.transition='stroke-dashoffset '+(1900/spd)+'ms ease-in-out';cur.style.strokeDashoffset=0;
      lab.textContent=sp.t==='q'?'y = x²':sp.t==='e'?'y = '+sp.b+'ˣ':'y = log'+(sp.b===6?'₆':'')+' x';
      if(sp.t!=='q')tos.push(setTimeout(function(){draw();asy.setAttribute('opacity',1);},1900/spd));},tDots));
    return tDots+2200/spd;}});
  if(sp.a!==1&&sp.n[1])pieces.push({n:sp.n[1],run:function(spd){finalPrefix();ghost.setAttribute('d',pathFor(function(x){return ref(sp,x);}));ghost.setAttribute('opacity',.8);tween('a',sp.a,1700/spd);return 1900/spd;}});
  if(sp.h&&sp.n[2])pieces.push({n:sp.n[2],run:function(spd){finalPrefix();if(ghost.getAttribute('opacity')=='0'){ghost.setAttribute('d',pathFor(function(x){return ref(sp,x);}));ghost.setAttribute('opacity',.8);}
    arrow(sp.h>0?'→':'←',sx(sp.h/2),sy(y1)+34);tween('h',sp.h,1700/spd,function(){arr.setAttribute('opacity',0);});return 1900/spd;}});
  if(sp.v&&sp.n[3])pieces.push({n:sp.n[3],run:function(spd){finalPrefix();arrow(sp.v>0?'↑':'↓',sx(sp.h)+(sp.t==='l'?-14:14),sy(sp.v/2));tween('v',sp.v,1700/spd,function(){arr.setAttribute('opacity',0);});return 1900/spd;}});
  if(sp.n[4])pieces.push({n:sp.n[4],run:function(spd){finalState();lab.style.opacity=0;lab.getBoundingClientRect();lab.style.transition='opacity .6s';lab.style.opacity=1;return 900/spd;}});
  function finalPrefix(){/* make sure earlier phases are complete when user skips */cur.style.strokeDasharray='';cur.style.strokeDashoffset='';dots.forEach(function(d){d.g.setAttribute('opacity',1)});if(sp.t!=='q')asy.setAttribute('opacity',1);}
  var gph=step.classList&&step.classList.contains('gph')?step:(step.querySelector('.gph')||step);
  [].slice.call(gph.children).forEach(function(c){c.style.display='none'});gph.appendChild(box);
  finalState();
  return{el:box,pieces:pieces,reset:blank,final:finalState,stop:stop};
}
window.GA={spec:spec,mount:mount,texts:texts};
})();
