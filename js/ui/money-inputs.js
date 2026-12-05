/* Formato automático de campos de dinero. */
(function(){
  var SEL="input[data-money]";
  function fmtAll(){ document.querySelectorAll(SEL).forEach(function(el){ if(document.activeElement!==el && el.value!=="" && el.value.indexOf("$")<0) el.value=formatMXN(parseMoney(el.value)); }); }
  document.addEventListener("focusin",function(e){ var t=e.target; if(t.matches&&t.matches(SEL)&&!t.readOnly&&!t.disabled){ var n=parseMoney(t.value); t.value=n?String(n):""; setTimeout(function(){ try{t.select();}catch (_) { logWarn(_); } },0); } });
  document.addEventListener("focusout",function(e){ var t=e.target; if(t.matches&&t.matches(SEL)&&t.value!==""){ t.value=formatMXN(parseMoney(t.value)); } });
  document.addEventListener("input",function(e){ var t=e.target; if(t.matches&&t.matches(SEL)){ var c=t.value.replace(/[^0-9.]/g,""); if(c!==t.value) t.value=c; } },true);
  var pend=false;
  new MutationObserver(function(){ if(pend) return; pend=true; requestAnimationFrame(function(){ pend=false; fmtAll(); }); }).observe(document.body,{childList:true,subtree:true});
  document.addEventListener("DOMContentLoaded",fmtAll); setTimeout(fmtAll,0);
})();
