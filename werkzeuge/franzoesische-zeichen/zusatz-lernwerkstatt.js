/*OEC*//* oe = œ und c = ç zählen als richtig (Entscheidung der Lehrkraft, 30.12.2026), mit Hinweis auf die Schreibung.
   Ausnahme: Aufgaben, deren Vorlage das Wort ohne œ/ç zeigt („le garcon → ___“), üben genau dieses Zeichen und bleiben streng. */
(function(root){
"use strict";
if(typeof root.accepts!=="function") return;
var A=root.accepts, HITS=[], STRICT=null;
function fold(x){ return x.replace(/œ/g,"oe").replace(/ç/g,"c"); }
function words(x){ return String(x==null?"":x).normalize("NFC").split(/[^A-Za-zÀ-ÿœŒ]+/).filter(Boolean); }
function lig(v,list){ var H={}, out=[]; list.forEach(function(a){ if(typeof a==="string"&&a.indexOf("_:")!==0) words(a).forEach(function(w){ if(/[œç]/i.test(w)) H[fold(w.toLowerCase())]=w; }); });
  words(v).forEach(function(w){ w=w.toLowerCase(); if(!/[œç]/.test(w)&&H[w]&&out.indexOf(H[w])<0) out.push(H[w]); }); return out.join(", "); }
function flat(a){ return Array.isArray(a)?[].concat.apply([],a.map(flat)):[a]; }
function strict(){ if(STRICT) return STRICT; STRICT=new Set(); var d=null, seen=new Set(); try{ d=DATA; }catch(e){ d=root.DATA; }
  (function walk(o){ if(!o||typeof o!=="object"||seen.has(o)) return; seen.add(o);
    if(o.a&&(o.q||o.s)&&lig(String(o.q||"")+" "+String(o.s||""),flat(o.a))) [o.a].concat(o.a).forEach(function(x){ if(Array.isArray(x)) STRICT.add(x); });
    Object.keys(o).forEach(function(k){ walk(o[k]); }); })(d); return STRICT; }
root.accepts=function(v,ans,opt){ var ok=A(v,ans,opt); if(!ok||(opt&&opt.de)) return ok;
  var w=lig(v,flat(ans)); if(!w) return ok; if(strict().has(ans)) return false; HITS.push({v:String(v).trim(),w:w}); return ok; };
root.__OEC={lig:lig,strict:strict};
if(typeof document==="undefined"||!document.addEventListener) return;
var st=document.createElement("style"); st.textContent=".oec-note{margin:6px 0 0;font-size:.92em;color:#0b3d6e;font-weight:600}"; document.head.appendChild(st);
function show(){ HITS.length=0; Array.from(document.querySelectorAll(".oec-note")).forEach(function(x){ x.remove(); });
  setTimeout(function(){ if(!HITS.length) return; var H=HITS.splice(0); Array.from(document.querySelectorAll(".item input:not([type=checkbox]):not([type=radio])")).forEach(function(x){
    if(!/(^| )(good|ok|ok-mark)( |$)/.test(x.className)) return; var h=H.find(function(y){ return y.v===x.value.trim(); }); if(!h) return;
    var n=document.createElement("div"); n.className="oec-note"; n.textContent="C'est juste. On l'écrit ainsi : "+h.w; x.closest(".item").appendChild(n); }); },30); }
document.addEventListener("click",show,true);
document.addEventListener("keydown",function(e){ if(e.key==="Enter") show(); },true);
})(window);
