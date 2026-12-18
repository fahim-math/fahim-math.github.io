/* Tell the page that embeds this one when a solution player is open, so it can show the player full screen. */
(function(){
  var s=document.currentScript,SEL=(s&&s.getAttribute('data-sel'))||'.tv',cur=false,t;
  try{var st=document.createElement('style');st.textContent='html.tv-open .fcal-fab{display:none!important}';(document.head||document.documentElement).appendChild(st)}catch(e){}
  function vis(el){if(!el)return false;var cs=getComputedStyle(el);return cs.display!=='none'&&cs.visibility!=='hidden'&&el.getClientRects().length>0}
  function chk(){var on=false;try{on=vis(document.querySelector(SEL))}catch(e){}
    if(on!==cur){cur=on;document.documentElement.classList.toggle('tv-open',on);try{if(parent!==window)parent.postMessage({tvfull:on?1:0},'*')}catch(e){}}}
  function soon(){if(t)return;t=setTimeout(function(){t=0;chk()},120)}
  function start(){new MutationObserver(soon).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','style']});chk()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  addEventListener('pagehide',function(){if(cur&&parent!==window)try{parent.postMessage({tvfull:0},'*')}catch(e){}});
})();
