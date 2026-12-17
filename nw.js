/* Keep every math expression on one line: if KaTeX wraps inside an answer
   option, the option grid switches to one column; elsewhere the expression
   moves whole to the next line (scrolls sideways only if wider than the box). */
(function(){
  var st=document.createElement('style');
  st.textContent='.nw-1{grid-template-columns:1fr!important}.nw-k{white-space:nowrap!important}';
  document.head.appendChild(st);
  function wrapped(k){
    var b=k.querySelectorAll('.katex-html > .base');
    if(b.length<2)return false;
    var a=b[0].getBoundingClientRect(),z=b[b.length-1].getBoundingClientRect();
    return Math.abs(z.top-a.top)>a.height*0.6&&a.height>0;
  }
  function cellOf(k){
    var c=k.closest('button,.op,.opt,.ch,.choice,li');
    if(!c)return null;var g=c.parentElement;
    if(!g)return null;var d=getComputedStyle(g).display;
    return /grid/.test(d)?g:null;
  }
  function avail(k){
    var p=k.parentElement;
    while(p&&/^inline/.test(getComputedStyle(p).display))p=p.parentElement;
    if(!p)return 1e9;var cs=getComputedStyle(p);
    return p.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
  }
  /* keep on one line only when the whole expression fits its box; otherwise let it wrap as before */
  function keep(k){
    k.classList.add('nw-k');
    if(k.getBoundingClientRect().width>avail(k)+1){k.classList.remove('nw-k');k.classList.add('nw-x');return false}
    return true;
  }
  var busy=false;
  function fix(){
    if(busy)return;busy=true;
    try{
      var ks=document.querySelectorAll('.katex');
      for(var i=0;i<ks.length;i++){
        var k=ks[i];if(k.closest('.katex-display'))continue;
        if(!k.offsetParent)continue;
        var g=cellOf(k);
        if(g&&!g.classList.contains('nw-1')){
          // any option overflowing or wrapped -> single column
          if(k.classList.contains('nw-x'))continue;
          keep(k);
          var cells=g.children,bad=false;
          for(var j=0;j<cells.length;j++){var c=cells[j];if(c.scrollWidth>c.clientWidth+2){bad=true;break}}
          if(bad||wrapped(k))g.classList.add('nw-1');
          continue;
        }
        if(!k.classList.contains('nw-k')&&!k.classList.contains('nw-x')&&wrapped(k))keep(k);
        else if(k.classList.contains('nw-k')&&k.getBoundingClientRect().width>avail(k)+1){k.classList.remove('nw-k');k.classList.add('nw-x');}
      }
      // text options that wrap onto several lines -> single column
      var gs=document.querySelectorAll('.ops,.opts,.chs,.choices');
      for(var m=0;m<gs.length;m++){
        var G=gs[m];if(G.classList.contains('nw-1')||!/grid/.test(getComputedStyle(G).display)||!G.offsetParent)continue;
        var cs=G.children;
        for(var n=0;n<cs.length;n++){
          var sp=cs[n].lastElementChild||cs[n];if(sp.querySelector('.katex'))continue;
          var lh=parseFloat(getComputedStyle(sp).lineHeight)||parseFloat(getComputedStyle(sp).fontSize)*1.5;
          if(sp.getBoundingClientRect().height>lh*1.6){G.classList.add('nw-1');break}
        }
      }
    }catch(e){}
    busy=false;
  }
  var t=0;function soon(){clearTimeout(t);t=setTimeout(fix,120)}
  function start(){
    soon();
    try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){}
    var lastW=window.innerWidth;addEventListener('resize',function(){if(Math.abs(window.innerWidth-lastW)<2)return;lastW=window.innerWidth;document.querySelectorAll('.nw-x').forEach(function(k){k.classList.remove('nw-x')});document.querySelectorAll('.nw-1').forEach(function(g){g.classList.remove('nw-1')});soon()});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
