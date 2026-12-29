/* Gemeinsamer Hintergrund der Übersichtsseiten, direkt in eine kleine 2D-Leinwand gezeichnet (kein WebGL, kein Übersetzen, kein Ersatzbild).
   Gebäude, Boden und Bäume liegen als fertige Bildpunkte in assets/halle/<Jahreszeit>-<Tageszeit>.webp (werkzeuge/halle: backen);
   Himmel, Wolken, Wind, Figuren, Wetter und Lupen rechnet dieses Skript. Aufbau der Datei: oben Kulisse 840 x 272 (Welt ab x -140, y 0),
   darunter Bäume vorn 640 x 256. Für alle gleich: karte.webp, 640 x 256 (R Schwingweite, G Glas, B Holz). */
(function(){
"use strict";
var PHASEN=[7,9,12.5,16,18.4,19.7,22.5],alt={},innen=false,h0,WUR=document.documentElement,QUELLE=((document.currentScript||{}).src||"").replace(/[^\/]*$/,"")+"halle/";
try{ alt=JSON.parse(sessionStorage.getItem("glashalle"))||{}; }catch(e){}
try{ innen=!!document.referrer&&new URL(document.referrer).origin===location.origin&&(performance.getEntriesByType("navigation")[0]||{}).type!=="reload"; }catch(e){}
/* Beim Betreten eine zufällige Phase; auf dem Weg durch die Untermenüs bleibt sie */
if(innen&&PHASEN.indexOf(alt.h)>=0) h0=alt.h; else do h0=PHASEN[Math.floor(Math.random()*PHASEN.length)]; while(h0===alt.h);
var RM=matchMedia("(prefers-reduced-motion: reduce)");
function hash(a,b){ var v=Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); }
function hx(h){ return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]; }
/* Figuren: Seitenansicht mit Laufzyklus, Sitzende, Tiere. Zelle 20 × 26, sechs Bilder je Figur. */
var PW=20,PH=26,PF=6;
function figurenAtlas(L,winter){
  var n=L.length,w=PW*PF,h=PH*n,d=new Uint8Array(w*h*4);
  function rgb(c){ return [parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]; }
  function dk(c,k){ return "#"+rgb(c).map(function(v){ return ("0"+Math.max(0,Math.min(255,Math.round(v*k))).toString(16)).slice(-2); }).join(""); }
  L.forEach(function(p,row){ for(var f=0;f<PF;f++){ var g={},X0=f*PW,Y0=row*PH;
    function px(x,y,c){ if(x>=0&&y>=0&&x<PW&&y<PH) g[y*PW+x]=c; }
    function r(x,y,W,H,c){ for(var j=0;j<H;j++) for(var i=0;i<W;i++) px(x+i,y+j,c); }
    if(p.tier) tier(p,f,px,r); else if(p.sitzt) sitzend(p,f,px,r); else if(p.steht) stehend(p,f,px,r); else gehend(p,f,px,r);
    var o={},k,c; for(k in g){ k=+k; [[-1,0],[1,0],[0,-1],[0,1]].forEach(function(v){ var x=k%PW+v[0],y=(k/PW|0)+v[1],m=y*PW+x; if(x>=0&&x<PW&&y>=0&&y<PH&&!g[m]) o[m]="#1f1a2b"; }); }
    for(k in o) g[k]=o[k]; for(k in g){ c=rgb(g[k]); var i=((Y0+(k/PW|0))*w+X0+k%PW)*4; d[i]=c[0]; d[i+1]=c[1]; d[i+2]=c[2]; d[i+3]=255; } } });
  /* Kopf von der Seite, Blick nach rechts; oben links x,y */
  function kopf(p,x,y,px,r){ var s=p.haut,sd=dk(s,.8),h=p.haar,hd=dk(h,.72),hl=dk(h,1.35);
    r(x+2,y+2,5,5,s); r(x+2,y+6,4,1,sd); px(x+7,y+4,s); px(x+6,y+3,"#ffffff"); px(x+6,y+4,"#241c26"); px(x+5,y+2,hd); px(x+6,y+2,hd); px(x+6,y+6,dk(s,.6)); px(x+3,y+4,sd); px(x+5,y+5,dk(s,.93));
    if(p.frisur==="tuch"){ r(x+1,y,6,2,h); r(x,y+1,3,7,h); r(x+1,y+7,6,2,h); px(x+6,y+1,h); px(x+7,y+2,h); r(x,y+2,1,5,hd); px(x+2,y,hl); px(x+3,y,hl); r(x+2,y+8,4,1,hd); return; }
    if(p.frisur==="afro"){ r(x-1,y-1,8,4,h); r(x-2,y,3,6,h); r(x,y-2,6,1,h); r(x-2,y+3,1,3,hd); r(x-1,y+5,2,2,hd); px(x+1,y-1,hl); px(x+3,y-1,hl); px(x+5,y,hl); return; }
    r(x+1,y,6,2,h); r(x,y+1,3,4,h); px(x+7,y+1,h); r(x,y+4,1,1,hd); px(x+3,y,hl); px(x+4,y,hl);
    if(p.frisur==="lang"){ r(x-1,y+2,3,9,h); r(x-1,y+4,1,7,hd); px(x,y+3,hl); }
    if(p.frisur==="zopf"){ r(x-2,y+1,2,2,h); r(x-3,y+3,2,5,h); px(x-3,y+7,hd); px(x-1,y+1,"#e0b23a"); }
    if(p.frisur==="dutt"){ r(x-1,y-2,3,3,h); px(x-1,y,hd); px(x,y-2,hl); }
    if(p.frisur==="locken"){ [[0,-1],[2,-1],[4,-1],[-1,1],[-1,3],[-1,5],[6,0]].forEach(function(q){ px(x+q[0],y+q[1],h); }); px(x+1,y+5,h); px(x+2,y,hl); }
    if(p.bart){ r(x+4,y+6,3,1,hd); px(x+3,y+5,hd); }
    if(winter&&!p.innen&&p.muetze){ r(x,y-1,7,3,p.muetze); r(x,y+1,8,1,dk(p.muetze,.75)); px(x+3,y-2,"#ffffff"); }
    if(p.kopfhoerer){ r(x+2,y+3,2,3,p.kopfhoerer); r(x+2,y-1,3,1,p.kopfhoerer); px(x+2,y,p.kopfhoerer); }
    if(p.brille){ px(x+5,y+4,"#241c26"); px(x+4,y+4,"#241c26"); px(x+6,y+3,"#241c26"); } }
  function schuh(x,y,c,px){ px(x,y,c); px(x+1,y,c); px(x+2,y,c); px(x,y+1,"#f4f1ea"); px(x+1,y+1,"#f4f1ea"); px(x+2,y+1,"#f4f1ea"); }
  function lin(x0,y0,x1,y1,b,c,px){ var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1); for(var i=0;i<=n;i++) for(var j=0;j<b;j++) px(Math.round(x0+(x1-x0)*i/n)+j,Math.round(y0+(y1-y0)*i/n),c); }
  function gehend(p,f,px,r){ var t=p.oben,td=dk(t,.72),tl=dk(t,1.18),h=p.hose,hd=dk(h,.7),b=[0,-1,0,0,-1,0][f],y=3+b,
      B=[[3,-3],[1,-1],[-1,1],[-3,3],[-1,1],[1,-1]][f],lift=[0,2,1,0,2,1][f],A=[-3,-1,1,3,1,-1][f];
    lin(8,y+9,8-A,y+13,2,td,px); px(8-A,y+14,p.haut); px(9-A,y+14,p.haut);
    var b1=8+B[1],b2=8+B[0],ba=f>=3?1:0; lin(8,y+14,b1,21-(B[1]<0&&!ba?0:0),2,hd,px); schuh(b1,22-(f===1||f===2?lift:0),dk(p.schuhe,.75),px); lin(9,y+14,b2,21,2,h,px); schuh(b2,22-(f===4||f===5?lift:0),p.schuhe,px); r(7,y+13,5,2,h);
    r(7,y+8,5,6,t); r(7,y+8,1,6,td); r(11,y+9,1,4,tl); r(8,y+13,4,1,td); r(9,y+8,2,1,p.haut);
    if(p.streifen){ r(7,y+10,5,1,p.streifen); r(7,y+12,5,1,p.streifen); } if(p.kapuze){ r(6,y+7,3,2,td); px(10,y+10,"#ffffff"); }
    if(p.mantel||winter&&!p.innen){ r(7,y+13,5,3,t); r(7,y+13,1,3,td); px(11,y+11,"#e8d9a8"); px(11,y+13,"#e8d9a8"); }
    if(winter&&!p.innen){ r(7,y+7,5,2,p.muetze||"#c0453f"); r(6,y+8,2,4,dk(p.muetze||"#c0453f",.8)); }
    if(p.rucksack){ r(3,y+8,4,6,p.rucksack); r(3,y+8,1,6,dk(p.rucksack,.7)); r(3,y+11,4,1,dk(p.rucksack,.7)); r(4,y+8,2,1,dk(p.rucksack,1.3)); px(8,y+8,dk(p.rucksack,.7)); px(8,y+9,dk(p.rucksack,.7)); }
    if(p.tasche){ lin(8,y+8,6,y+14,1,dk(p.tasche,.7),px); r(4,y+14,4,3,p.tasche); r(4,y+14,4,1,dk(p.tasche,1.25)); }
    if(p.handy){ lin(9,y+9,12,y+11,2,td,px); px(13,y+10,p.haut); r(14,y+8,1,3,"#1f1a2b"); px(13,y+8,"#9fe0ff"); px(13,y+9,"#9fe0ff"); }
    else if(p.becher){ lin(9,y+9,12,y+12,2,td,px); px(13,y+12,p.haut); r(13,y+9,2,3,"#f4f1ea"); px(13,y+8,"#7a4a2a"); px(14,y+8,"#7a4a2a"); }
    else if(p.buecher){ lin(9,y+9,11,y+12,2,td,px); r(11,y+9,3,4,p.buecher); r(11,y+10,3,1,"#f4f1ea"); px(12,y+13,p.haut); }
    else { lin(9,y+9,9+A,y+13,2,tl,px); px(9+A,y+14,p.haut); px(10+A,y+14,p.haut); }
    kopf(p,6,y,px,r); }
  function stehend(p,f,px,r){ var q={},k; for(k in p) q[k]=p[k]; var y=3,t=p.oben,td=dk(t,.72),tl=dk(t,1.18),h=p.hose,g=f%3;
    r(7,y+14,2,5,dk(h,.72)); r(9,y+14,3,5,h); schuh(7,22,dk(p.schuhe,.75),px); schuh(9,22,p.schuhe,px);
    r(7,y+8,5,6,t); r(7,y+8,1,6,td); r(11,y+9,1,4,tl); r(8,y+13,4,1,td); r(9,y+8,2,1,p.haut);
    if(p.mantel||winter&&!p.innen){ r(7,y+13,5,3,t); r(7,y+13,1,3,td); } if(winter&&!p.innen){ r(7,y+7,5,2,p.muetze||"#c0453f"); r(6,y+8,2,4,dk(p.muetze||"#c0453f",.8)); }
    if(p.rucksack){ r(3,y+8,4,6,p.rucksack); r(3,y+8,1,6,dk(p.rucksack,.7)); r(4,y+8,2,1,dk(p.rucksack,1.3)); px(8,y+9,dk(p.rucksack,.7)); }
    if(p.handy){ lin(9,y+9,12,y+11,2,td,px); px(13,y+10,p.haut); r(14,y+8,1,3,"#1f1a2b"); px(13,y+8,"#9fe0ff"); px(13,y+9,f<3?"#9fe0ff":"#ffd766"); }
    else { lin(9,y+9,g===1?13:g===2?12:10,g===1?y+8:g===2?y+11:y+13,2,tl,px); px(g===1?14:g===2?13:11,g===1?y+7:g===2?y+11:y+14,p.haut); }
    kopf(q,6,y+(f===4?1:0),px,r); }
  function sitzend(p,f,px,r){ var y=9,t=p.oben,td=dk(t,.72),h=p.hose;
    if(p.rollstuhl){ y=6; var w=f%6; r(3,y+4,1,9,"#4a5264"); r(4,y+13,8,1,"#4a5264"); r(3,y+4,2,1,"#c9ced6"); }
    r(7,y+13,2,1,dk(h,.7)); r(7,y+12,7,3,h); r(7,y+14,7,1,dk(h,.72)); r(12,y+14,2,p.rollstuhl?3:0,h); if(!p.rollstuhl){ r(12,y+13,2,1,h); schuh(12,22,p.schuhe,px); r(12,y+13,2,22-y-13,h); } else schuh(12,y+16,p.schuhe,px);
    r(6,y+7,5,6,t); r(6,y+7,1,6,td); r(8,y+7,2,1,p.haut); if(p.streifen) r(6,y+9,5,1,p.streifen);
    if(p.laptop){ r(11,y+11,5,1,"#c9ced6"); r(15,y+7,1,4,"#c9ced6"); r(14,y+7,1,4,f<3?"#9fe0ff":"#c8efff"); lin(8,y+9,11,y+10,2,td,px); px(12,y+10,p.haut); px(12+(f&1),y+10,p.haut); }
    else if(p.buecher){ r(11,y+8,4,3,p.buecher); r(11,y+8,4,1,"#f4f1ea"); lin(8,y+9,10,y+10,2,td,px); px(11,y+11,p.haut); }
    else { lin(8,y+9,f<3?11:12,f<3?y+11:y+8,2,td,px); px(f<3?12:13,f<3?y+11:y+7,p.haut); }
    kopf(p,5,y-1+(f===5?1:0),px,r);
    if(p.rollstuhl){ for(var a=0;a<40;a++){ var A=a/40*6.283,X=7+Math.cos(A)*5,Y=19+Math.sin(A)*4.6; px(Math.round(X),Math.round(Y),"#2b2f3a"); } for(a=0;a<3;a++){ var S=w/6*1.05+a*1.047; lin(Math.round(7+Math.cos(S)*3.6),Math.round(19+Math.sin(S)*3.4),Math.round(7-Math.cos(S)*3.6),Math.round(19-Math.sin(S)*3.4),1,"#aeb6c2",px); } px(7,19,"#f4f1ea"); r(14,21,2,2,"#2b2f3a"); } }
  /* Dachs: schaut über die Dachkante. Wildschwein: kommt hinter dem Busch hervor. */
  function dachs(f,px,r){ var y=9+(f%3===1?1:0),W="#f3efe6",B="#23222b"; r(1,y+5,9,10,"#8a8792"); r(2,y+4,7,2,"#a5a2ac"); r(1,y+9,9,1,"#6d6a76"); r(8,y+2,8,7,W); r(9,y+1,6,1,W); r(8,y+3,8,2,B); r(9,y+5,3,1,B); px(9,y,B); px(10,y,B); px(10,y-1,W); px(15,y+6,W); px(16,y+5,W); r(16,y+6,2,2,B); px(12,y+3,f===4?B:"#ffffff"); r(8,y+8,7,1,"#d8d3c6"); r(11,y+10,3,4,B); r(5,y+10,3,4,B); }
  /* Wildschwein von vorn, hinter der Hecke: 0 schaut, 1 blinzelt, 2/3 lacht, 4 lacht mit Huf vor der Schnauze, 5 grinst */
  function sau(f,px,r){ var y=f===3?3:4,c="#6b5346",d="#43342f",h="#8a7060",k="#241a17",s="#d49a8c",t="#a86a60",l=f>1&&f<5;
    r(4,y+13,12,9,c); r(2,y+16,16,6,c); r(2,y+16,1,6,d); r(17,y+16,1,6,d); r(6,y+15,8,1,d);
    [8,10,11].forEach(function(x){ px(x,y,d); }); r(7,y+1,6,1,d);
    px(2,y,d); r(2,y+1,3,2,d); r(3,y+3,3,1,d); px(3,y+2,s); px(17,y,d); r(15,y+1,3,2,d); r(14,y+3,3,1,d); px(16,y+2,s);
    r(7,y+2,6,1,c); r(6,y+3,8,1,c); r(5,y+4,10,2,c); r(4,y+6,12,6,c); r(5,y+12,10,2,c); r(8,y+3,4,1,h); r(9,y+4,2,1,h); r(4,y+10,1,2,h); r(15,y+10,1,2,h);
    if(l||f===1){ if(l){ px(5,y+7,k); r(6,y+6,2,1,k); px(8,y+7,k); px(11,y+7,k); r(12,y+6,2,1,k); px(14,y+7,k); } else { r(6,y+7,2,1,k); r(12,y+7,2,1,k); } }
    else { r(6,y+6,2,2,"#ffffff"); r(12,y+6,2,2,"#ffffff"); px(7,y+7,k); px(12,y+7,k); if(f===5){ r(6,y+5,2,1,d); r(12,y+5,2,1,d); } }
    r(7,y+9,6,3,s); r(7,y+11,6,1,t); px(8,y+10,k); px(11,y+10,k);
    if(l){ r(6,y+12,8,f===3?3:2,"#7a2430"); r(8,y+13,4,1,"#e07a7a"); } else r(7,y+13,6,1,k);
    r(5,y+11,1,2,"#fff6e2"); r(14,y+11,1,2,"#fff6e2");
    if(f===4){ r(9,y+12,4,3,d); r(9,y+12,4,1,k); r(10,y+15,3,4,c); r(13,y+14,1,5,d); } }
  /* Eichhörnchen am Stamm: Bild 0–3 klettern, 4–5 aus dem Astloch schauen */
  function kletter(f,px,r){ var c="#b5602c",d="#7f431f",l="#f0d9bd"; if(f>3){ r(8,12,5,4,c); px(8,11,c); px(12,11,c); px(9,13,"#241c26"); px(11,13,"#241c26"); px(10,14,"#241c26"); r(9,15,3,1,l); if(f===5){ r(9,13,3,1,c); } return; } var s=f%2; r(8,9,5,8,c); r(9,5,4,4,c); px(9,4,d); px(12,4,d); px(12,6,"#241c26"); r(8,16,4,1,d); px(13,9+s,d); px(13,14-s,d); px(7,10-s+1,d); px(7,14+s-1,d); r(4,14,3,7,d); r(3,16,3,6,c); r(6,18,3,4,d); px(5,13,c); }
  function tier(p,f,px,r){ if(p.tier==="kletter") return kletter(f,px,r); if(p.tier==="dachs") return dachs(f,px,r); if(p.tier==="sau") return sau(f,px,r); var c=p.oben,d=dk(c,.72),y=14+(f%3===1?-1:0),a=[[3,8,12,15],[5,7,13,14],[6,5,15,12],[4,7,13,15],[6,7,12,14],[5,9,11,16]][f];
    if(p.tier==="fuchs"){ r(5,y+2,9,4,c); r(5,y+5,9,1,"#f4e6d4"); r(13,y,4,4,c); px(13,y-1,d); px(15,y-1,d); px(17,y+2,c); px(18,y+3,"#241c26"); px(16,y+1,"#241c26"); r(15,y+3,3,1,"#f4e6d4"); r(1,y+1,5,3,c); r(0,y+2,2,2,"#f4e6d4"); px(4,y,c); a.forEach(function(x,i){ r(x,y+6,1,23-y-5+(i%2&&f%3===1?-1:0),i%2?d:"#3a2620"); }); }
    else { y=17+(f%2?-1:0); r(6,y+2,5,3,c); r(10,y,3,3,c); px(12,y+1,"#241c26"); px(11,y-1,d); r(3,y-2,3,5,c); r(2,y-3,3,2,dk(c,1.3)); r(4,y+2,2,2,d); px(6,y+5,d); px(9,y+5,d); px(7+(f%2),y+5,d); } }
  return {d:d,w:w,h:h};
}
/* Titelkachel „Digitale Glashalle“ als Pixelbild; folgt Tageszeit, Jahreszeit und Neon */
function Titel(cv){
  var F={D:["######..","#######.","##...###","##....##","##....##","##....##","##....##","##....##","##....##","##...###","#######.","######.."],
  u:["","","","","##...##","##...##","##...##","##...##","##...##","##..###","#######",".###.##"],
  c:["","","","",".#####.","#######","##...##","##.....","##.....","##...##","#######",".#####."],
  i:["##","##","","","##","##","##","##","##","##","##","##"],
  g:["","","","",".#####.","#######","##...##","##...##","##...##","##...##","#######",".######",".....##","#######",".#####."],
  t:["",".##..",".##..",".##..","#####","#####",".##..",".##..",".##..",".##..",".####","..###"],
  I:["####",".##.",".##.",".##.",".##.",".##.",".##.",".##.",".##.",".##.",".##.","####"],
  n:["","","","","##.##..","#######","###..##","##...##","##...##","##...##","##...##","##...##"],
  d:[".....##",".....##",".....##",".....##",".######","#######","##...##","##...##","##...##","##...##","#######",".######"],
  e:["","","","",".#####.","#######","##...##","#######","#######","##.....","#######",".######"],
  r:["","","","","##.###","######","###...","##....","##....","##....","##....","##...."],
  G:[".#######","########","##......","##......","##......","##..####","##..####","##....##","##....##","##....##","########",".######."],
  l:["##","##","##","##","##","##","##","##","##","##","##","##"],
  a:["","","","",".#####.","######.".replace(/\.$/,"#"),".....##",".######","#######","##...##","#######",".######"],
  s:["","","","",".######","#######","##.....","######.",".######",".....##","#######","######."],
  h:["##.....","##.....","##.....","##.....","##.###.","#######","###..##","##...##","##...##","##...##","##...##","##...##"]};
  var W=136,H=24,x=cv.getContext("2d"),im,d,g=new Uint8Array(W*H),word=new Uint8Array(W*H),X=3,Y=7,txt="Digitale Glashalle",i; cv.width=W; cv.height=H; im=x.createImageData(W,H); d=im.data;
  for(i=0;i<txt.length;i++){ var c=txt[i]; if(c===" "){ X+=5; continue; } F[c].forEach(function(r,y){ for(var k=0;k<r.length;k++) if(r[k]==="#"){ g[(Y+y)*W+X+k]=1+i; word[(Y+y)*W+X+k]=i>8?2:1; } }); X+=Math.max.apply(0,F[c].map(function(r){ return r.length; }))+2; }
  function G(a,b){ return a<0||b<0||a>=W||b>=H?0:g[b*W+a]; }
  function frei(a,b){ for(var j=1;j<13;j++) if(G(a,b-j)) return false; return true; }
  function h(a,b){ var v=Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); }
  function n1(v,s){ var k=Math.floor(v),f=v-k; f=f*f*(3-2*f); return h(k,s)*(1-f)+h(k+1,s)*f; }
  var BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function mix(a,b,t){ return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; }
  /* s: L Licht, N Nacht, S Jahreszeit, laub[6], neon. Nur die Schrift; dahinter vergrößert die Lupe der Szene (halle.js) */
  return function(T,s){ var ne=s.neon,flick=h(Math.floor(T*11),3)>.93||(T%9>8.4&&h(Math.floor(T*16),5)>.5),PK=[255,79,163],CY=[72,232,255];
    for(var y=0;y<H;y++) for(var a=0;a<W;a++){ var b=(BY[(y&3)*4+(a&3)]+.5)/16,c=[0,0,0],al=0,ov=function(q,t){ var n=t+al*(1-t); if(n>0) c=mix(c,q,t/n); al=n; };
      /* Schrift */
      var k=G(a,y),W2=k?word[y*W+a]:0;
      if(ne){ var col=null; if(k){ var edge=!G(a-1,y)||!G(a+1,y)||!G(a,y-1)||!G(a,y+1)||1; col=W2===2?CY:PK; if(flick&&k===13) col=mix(col,[40,20,70],.75); al=1; c=(G(a-1,y)&&G(a+1,y)&&G(a,y-1)&&G(a,y+1))?mix(col,[255,255,255],.75):mix(col,[255,255,255],.35); }
        else { var best=9,bw=0; for(var j=-4;j<=4;j++) for(var u=-4;u<=4;u++){ if(G(a+u,y+j)){ var e=Math.hypot(u,j); if(e<best){ best=e; bw=word[(y+j)*W+a+u]; } } } if(best<5) ov(bw===2?CY:PK,(1-best/5)*(.46+.12*b)); } }
      else if(k){ al=1; var lit=s.L>.4,up=!G(a,y-1),lo=!G(a,y+1),ri=!G(a+1,y); if(lit){ var on=h(k,2)>.12||T%7>5?1:.55; c=mix([255,190,92],[255,238,176],1-(y-Y)/13); c=mix([120,96,110],c,on); if(up) c=[255,250,214]; if(lo||ri) c=mix(c,[190,100,40],.45); } else { c=up?[255,255,255]:mix([255,255,255],[216,232,244],(y-Y)/12); if(lo||ri) c=[150,176,200]; } }
      else { if(G(a-1,y-1)||G(a,y-1)||G(a-1,y)) ov([14,18,34],.72); else if(G(a+1,y)||G(a,y+1)||G(a+1,y+1)||G(a-1,y+1)) ov([14,18,34],.45); if(s.L>.4){ for(var z=1,gl=0;z<5&&!gl;z++) if(G(a+z,y)||G(a-z,y)||G(a,y-z)||G(a,y+z)) gl=1-z/6; if(gl) ov([255,186,88],gl*.30); } }
      /* Jahreszeit auf den Buchstaben */
      if(!k&&G(a,y+1)&&frei(a,y+1)){ if(s.S===3) al=1,c=ne?[190,240,255]:mix([255,255,255],[196,210,236],s.N*.5); else if(s.S===2&&h(a,71)>.52) al=1,c=s.laub[3+(h(a,5)*3|0)]; else if(s.S===0&&h(a,71)>.70) al=1,c=h(a,6)>.4?[255,190,214]:[255,236,244]; else if(s.S===1&&h(a>>1,71)>.62) al=1,c=s.laub[2+(h(a,5)*3|0)]; }
      if(!k&&G(a,y+2)&&!G(a,y+1)&&frei(a,y+2)&&(s.S===3&&h(a>>1,31)>.45||s.S===2&&h(a,72)>.86)) al=1,c=s.S===3?(ne?[170,220,255]:mix([244,248,255],[180,196,226],s.N*.5)):s.laub[4];
      if(s.S===3&&!k&&y>Y+11&&G(a,y-1)&&h(a,13)>.8) al=1,c=ne?[200,240,255]:[222,236,252];
      d[(y*W+a)*4]=Math.round(c[0]/9)*9; d[(y*W+a)*4+1]=Math.round(c[1]/9)*9; d[(y*W+a)*4+2]=Math.round(c[2]/9)*9; d[(y*W+a)*4+3]=Math.round(al*255); }
    x.putImageData(im,0,0); };
}
/* ---------- Figuren ---------- */
/* Jede Figur hat ihren eigenen Bereich; gezeichnet wird von hinten nach vorn (y).
   w: Weg [von, bis], y Fußlinie, v Tempo, e 1 innen · 2 außen, n auch abends */
var LEUTE=[
 {frisur:"lang",haut:"#e9b48e",haar:"#5a2f1c",oben:"#e2a33a",hose:"#36486e",schuhe:"#f4f1ea",rucksack:"#3c74b8",w:[556,590],y:203,v:5,e:2},
 {frisur:"afro",haut:"#7a4a30",haar:"#221815",oben:"#3f8f86",hose:"#2c2f3a",schuhe:"#c0453f",kopfhoerer:"#f4c542",kapuze:1,innen:1,w:[343,373],y:97,v:-4,e:1},
 {frisur:"tuch",haut:"#d49c74",haar:"#7b57b5",oben:"#e7e1d4",hose:"#3b3f52",schuhe:"#2b2f3a",buecher:"#c0453f",mantel:1,innen:1,w:[227,256],y:175,v:4,e:1,n:1},
 {frisur:"kurz",haut:"#c98d66",haar:"#2a1c16",oben:"#c0453f",hose:"#4a5a78",schuhe:"#f4f1ea",sitzt:1,laptop:1,innen:1,w:[206,206],y:174,v:0,e:1,n:1},
 {frisur:"locken",haut:"#a8704a",haar:"#33201a",oben:"#6a8fd6",hose:"#5a4636",schuhe:"#f4c542",sitzt:1,streifen:"#f4f1ea",innen:1,w:[383,383],y:174,v:0,e:1},
 {frisur:"dutt",haut:"#f0c6a6",haar:"#8a5a2b",oben:"#5d6f4e",hose:"#2f3442",schuhe:"#7a4a2a",brille:1,becher:1,tasche:"#b98a4e",innen:1,mantel:1,w:[342,374],y:121,v:3.5,e:1,n:1},
 {frisur:"zopf",haut:"#f0c6a6",haar:"#d9b16a",oben:"#7b57b5",hose:"#36486e",schuhe:"#f4f1ea",rucksack:"#d86a3a",muetze:"#3f8f86",w:[200,268],y:213,v:8,n:1,e:2},
 {frisur:"kurz",haut:"#8a5638",haar:"#1f1714",oben:"#2f6fd8",hose:"#2c2f3a",schuhe:"#f4c542",handy:1,kapuze:1,rucksack:"#2b2f3a",muetze:"#c0453f",w:[298,392],y:214,v:-7,e:2,n:1},
 {frisur:"locken",haut:"#d49c74",haar:"#4a2a1c",oben:"#d8577a",hose:"#3b3f52",schuhe:"#2b2f3a",sitzt:1,rollstuhl:1,muetze:"#e2a33a",w:[276,300],y:189,v:4,e:2},
 {frisur:"kurz",haut:"#e9b48e",haar:"#a34a24",oben:"#4b8f5a",hose:"#4a4438",schuhe:"#f4f1ea",steht:1,muetze:"#5a6fb0",rucksack:"#8a5a2b",w:[340,340],y:189,v:0,e:2},
 {frisur:"lang",haut:"#a8704a",haar:"#1f1714",oben:"#f1c9a0",hose:"#6a4a78",schuhe:"#c0453f",steht:1,handy:1,muetze:"#d8577a",w:[363,363],y:190,v:0,e:2,links:1},
 {tier:"eich",oben:"#b5602c",w:[430,492],y:206,v:24,e:4}];
var FUCHS={tier:"fuchs",oben:"#d2702c",w:[424,488],y:209,v:17,e:2};
/* Seltene Begegnungen: je Besuch etwa 1 von 10. Der Dachs lugt über das Dach der Glashalle, das Wildschwein taucht hinter der hinteren Hecke auf, lacht und duckt sich wieder. */
var GAST=[{tier:"dachs",oben:"#8a8792",w:[262,302],y:139,v:0,e:3},{tier:"sau",oben:"#5d4a41",w:[443,470],y:143,v:0,e:5},{tier:"kletter",oben:"#b5602c",w:[526,526],y:0,v:0,e:4}],SELTEN=.1;
var EICHE=[526,208,166];
function besetzung(){ return LEUTE.slice(0,11).concat([st.N>.4?FUCHS:LEUTE[11]],GAST); }
/* 0 versteckt … 1 ganz zu sehen; alle 34 s für etwa 9 s */
function lugt(i){ if(!st.gast[i]) return 0; if(RM.matches) return 1; var t=(T+(i?21:4))%34; return t<9?Math.min(1,t/1.4,(9-t)/1.1):0; }
function figuren(){ var L=[],k=0,o={set:function(v,i){ L[i>>2]=v; }}; st.leute.forEach(function(p,i){ if(i===14) return; if(i>11){ var g=lugt(i-12),f1=Math.floor(T*2.2)%6,n=Math.floor((T+(i>12?21:4))/34),li; if(g<=0) return; if(i===12) o.set([Math.round(p.w[0]+hash(n,3)*(p.w[1]-p.w[0]))-10,p.y-24+Math.round((1-g)*17),i+16*(g<1?0:f1),2*3+(n%2)],k*4); else { li=RM.matches?2:(T+21)%34; var hoch=RM.matches?1:Math.min(1,li/.35,(4.6-li)/.4); if(hoch<=0) return; o.set([p.w[n%2]-10,p.y-(n%2)*6+Math.round((1-hoch)*(20+(n%2)*6)),i+16*(RM.matches?2:li<.9?0:li<1.1?1:li<3.7?[2,3,2,3,2,3,4,4][Math.floor(li*7)%8]:5),2*p.e],k*4); } k++; return; } if(st.N>.4&&!st.neon&&!p.n&&!p.tier) return; var a=p.w[0],s=p.w[1]-a,x=a,f=0,re=!!p.links,u;
    if(s){ u=(T*Math.abs(p.v)+i*83+st.zufall*400)%(2*s); x=u<s?a+u:a+2*s-u; re=u>=s; if(p.v<0){ re=!re; x=2*a+s-x; } f=Math.floor(T*Math.abs(p.v)*(p.tier?.55:.62))%6; if(p.tier==="fuchs"){ var c=8,m=Math.floor(T/c),x0=a+hash(m,41)*s,x1=a+hash(m+1,41)*s,w=Math.min(1,(T-m*c)*p.v*1.6/Math.max(1,Math.abs(x1-x0))); x=x0+(x1-x0)*w; re=x1<x0; f=w<1?Math.floor(T*9)%6:0; }
      /* Eichhörnchen, 40 s: suchen, zur Eiche laufen, hinaufklettern, aus dem Astloch schauen, zurück */
      if(p.tier==="eich"){ var n=Math.floor(T/40),z=T-n*40,q0=a+hash(2*n,41)*s,q1=a+hash(2*n+1,41)*s,q2=a+hash(2*n+2,41)*s,B=EICHE[0]-2,lauf=function(v,b,t0){ var w=Math.min(1,Math.max(0,z-t0)*46/Math.max(1,Math.abs(b-v))); x=v+(b-v)*w; re=b<v; f=w<1&&z>t0?Math.floor(T*10)%6:0; return w; };
        if(z<4) lauf(q0,q0,0); else if(z<16) lauf(q0,q1,4); else if(z<34&&lauf(q1,B,16)<1); else if(z<34){ var t1=16+Math.abs(B-q1)/46,k1=Math.min(1,(z-t1)/2.4),k2=Math.min(1,Math.max(0,(z-31.4)/2.4)),in1=k1>=1&&k2<=0,y1=p.y-(k1-k2)*(p.y-EICHE[2]-13); o.set([EICHE[0]-10,Math.round(in1?EICHE[2]-14:y1-24),14+16*(in1?4+(z%3.1<.25?1:0):Math.floor(T*8)%2),8],k*4); k++; return; } else lauf(B,q2,34); } }
    else f=Math.floor(T*.8+i*2.3)%6; o.set([Math.round(x)-10,p.y-24,i+16*f,2*p.e+(re?1:0)],k*4); k++; }); L.sort(function(a,b){ return a[1]-b[1]; }); return L; }

/* ---------- Tageszeit und Jahreszeit ---------- */
/* Stunde: Himmel oben/Mitte/Horizont · Umgebungslicht · Sonnenfarbe · Licht an · Nacht · Sonne */
var TAG=[[0,"#070b22","#131a3e","#27305c","#4a5590","#000000",.9,1,0],[5.5,"#0d1433","#2a2a58","#5a4470","#565c94","#000000",.8,.9,0],[7,"#3c5590","#c98f9b","#ffd0a0","#c9a8a8","#ffc890",.55,.1,.35],[8.5,"#4f93d6","#9cc9ea","#f3ead2","#f2ead8","#ffe6b0",.18,0,.9],[13,"#3a86d2","#86c0ea","#d8edf2","#ffffff","#fff2c8",.05,0,1],[16.5,"#4a8ad0","#a8cbe6","#f7e2bd","#fbead0","#ffe0a0",.12,0,.9],[18.5,"#3a4d90","#d07f7c","#ffbf78","#cda093","#ffb070",.6,.12,.35],[20,"#141c4a","#46407c","#a35f7c","#6d6a9e","#000000",1,.75,0],[22,"#080d28","#161e46","#2b3262","#4c5792","#000000",.95,1,0],[24,"#070b22","#131a3e","#27305c","#4a5590","#000000",.9,1,0]];
var LAUB=[["#1f3a22","#2f5a2c","#4a7d36","#6fa044","#9cc25a","#d3e28e"],["#16301f","#1f4428","#2d5c2f","#43783a","#649648","#97bb60"],["#3a1d18","#6a2f1c","#98491f","#c26b24","#df9634","#f4c95c"],["#2c2a2e","#3b3638","#4d4646","#63595a","#7d7272","#9a8f8c"]];
var NEON=["#06031c","#1d0a4a","#6a1674","#6f62b4"],NLAUB=["#070a22","#0d1738","#132a56","#1a4672","#2a7490","#56c8c6"];
function f3(h){ return hx(h).map(function(v){ return v/255; }); }
function merk(){ try{ sessionStorage.setItem("glashalle",JSON.stringify({h:st.h,neon:st.neon})); }catch(e){} }
function wuerfeln(){ var i; do i=Math.floor(Math.random()*PHASEN.length); while(PHASEN[i]===st.h); return PHASEN[i]; }
var st={h:h0,m:null,neon:!!alt.neon,run:true,zufall:Math.random(),gast:[Math.random()<SELTEN,Math.random()<SELTEN],N:0,S:0}; merk();
var ps=3,cw,ch,T=40,last=0,dirty=true;
function werte(){ var m=st.m||new Date().getMonth()+1,s=m===12||m<=2?3:m<=5?0:m<=8?1:2,i=0,h=st.h,v; while(i<TAG.length-2&&TAG[i+1][0]<=h) i++; var a=TAG[i],b=TAG[i+1],t=(h-a[0])/(b[0]-a[0]);
  function c(k){ var x=f3(a[k]),y=f3(b[k]); return x.map(function(q,j){ return q+(y[j]-q)*t; }); } function f(k){ return a[k]+(b[k]-a[k])*t; }
  v=st.neon?{s0:f3(NEON[0]),s1:f3(NEON[1]),s2:f3(NEON[2]),am:f3(NEON[3]),sc:[0,0,0],L:1,N:1,Su:0}:{s0:c(1),s1:c(2),s2:c(3),am:c(4),sc:c(5),L:f(6),N:f(7),Su:f(8)*(s===3?.6:1)}; v.S=s; v.std=st.neon?22:h; v.neon=st.neon; v.laub=(st.neon?NLAUB:LAUB[s]).map(hx); st.v=v; st.N=v.N; st.S=s; return v; }
/* ---------- Leinwand ---------- */
var cv=document.createElement("canvas"),cx=cv.getContext("2d",{alpha:false}),G=176,BX=-140,BW=840,BH=272,VW=640,VH=256;
cv.id="szene"; cv.style.visibility="hidden"; cv.setAttribute("aria-hidden","true"); document.body.insertBefore(cv,document.body.firstChild);
var bim,F,F2,BG,hell,himmelAb=0,B=null,V=null,K=null,HOLZ,KAND=null,GLAS,ART=null,atlas=null,geladen="",tcv=document.getElementById("titel"),titel=tcv?Titel(tcv):null,tz=0;
var handy=false,cx0=0,cy0=0,cxd=0,cxv=0,X0=0;
function sm(a,b,x){ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }
function mi(a,b,t){ return a+(b-a)*t; }
/* Rasterschwellen 4 x 4 wie im Bestand, 22 Stufen je Farbkanal */
var DI=[]; (function(){ function b2(x,y){ var v=(x&1)/2+(y&1)*.75; return v-Math.floor(v); } for(var y=0;y<4;y++) for(var x=0;x<4;x++) DI.push(b2(x>>1,y>>1)*.25+b2(x,y)+.03); })();
function farbe(x,y,r,g,b){ var d=DI[(y&3)*4+(x&3)],k=11.5909; r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; return (255<<24|Math.min(255,(b*22+d|0)*k)<<16|Math.min(255,(g*22+d|0)*k)<<8|Math.min(255,(r*22+d|0)*k))>>>0; }
/* Rauschen aus einer kleinen Tabelle */
var RT=new Float32Array(256),PT=new Uint8Array(512); (function(){ var i,s=11; function z(){ s=(s*16807)%2147483647; return s/2147483647; } for(i=0;i<256;i++){ RT[i]=z(); PT[i]=i; } for(i=255;i>0;i--){ var j=z()*(i+1)|0,t=PT[i]; PT[i]=PT[j]; PT[j]=t; } for(i=0;i<256;i++) PT[i+256]=PT[i]; })();
function ns(x,y){ var i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=PT[i&255],b=PT[(i+1)&255],q=j&255,w=(j+1)&255; f=f*f*(3-2*f); g=g*g*(3-2*g); var o=RT[PT[a+q]],u=RT[PT[a+w]]; o+=(RT[PT[b+q]]-o)*f; u+=(RT[PT[b+w]]-u)*f; return o+(u-o)*g; }
function wolke(x,y){ return ns(x,y)*.55+ns(x*2.1+7,y*2.1+7)*.3+ns(x*4.3+3,y*4.3+3)*.15; }

/* ---------- Himmel: eine Zeile; je Bild werden nur wenige Zeilen erneuert ---------- */
var strahl=new Float32Array(1400),wn=new Float32Array(260);
function himmel(y){ var v=st.v,j=y-cy0; if(j<0||j>=ch||y>=G) return; var s0=v.s0,s1=v.s1,s2=v.s2,N=v.N,Su=v.Su,am=v.am,sc=v.sc,ne=v.neon,x,i,o=j*BW,bz=B&&y>=0?y*BW:-1,
    t0=Math.max(0,Math.min(1,(y+150)/(G+120))),q=sm(0,1,(150-y)/160),g0=sm(.15,.9,v.L)*.48,ys=sm(260,20,y),wy=y*.032,wt=T*.012,vz=.42*q+.1,vz2=.6*q+.1,w,k,d,t,r,g,b,cl=[mi(s2[0],1,.45+.3*Su),mi(s2[1],1,.45+.3*Su),mi(s2[2],1,.45+.3*Su)];
  for(i=0;i<=BW/4;i++) wn[i]=wolke((BX+i*4)*.011+wt,wy);
  for(i=links;i<rechts;i++){ if(bz>=0&&B[bz+i]>>>24>127) continue; x=BX+i; d=DI[(y&3)*4+(x&3)]; t=Math.floor(t0*14+d)/14;
    if(t<.55){ t/=.55; r=mi(s0[0],s1[0],t); g=mi(s0[1],s1[1],t); b=mi(s0[2],s1[2],t); } else { t=(t-.55)/.45; r=mi(s1[0],s2[0],t); g=mi(s1[1],s2[1],t); b=mi(s1[2],s2[2],t); }
    w=wn[i>>2]; w+=(wn[(i>>2)+1]-w)*(i&3)/4; k=w+.1*(d-.5);
    if(k>.56){ r=mi(r,cl[0],vz); g=mi(g,cl[1],vz); b=mi(b,cl[2],vz); if(k>.63){ r=mi(r,mi(cl[0],1,.4),vz2); g=mi(g,mi(cl[1],1,.4),vz2); b=mi(b,mi(cl[2],1,.4),vz2); } }
    if(N>.35){ if(k<.6&&y<130&&RT[PT[PT[x&255]+(y&255)]]>.9961&&PT[(x*7+y*13)&255]>70){ w=N*(.45+.55*Math.sin(T*1.6+x*7+y*3)); r+=w*.9; g+=w*.95; b+=w; }
      if(N>.5){ var mx=x-438,my=y-18,m=Math.sqrt(mx*mx+my*my); if(m<90){ w=.22*N*Math.exp(-m*.045); r+=.55*w; g+=.62*w; b+=.8*w; if(m<7&&(mx-3)*(mx-3)+(my+2)*(my+2)>36){ r=.98; g=.96; b=.86; } } } }
    if(g0>0){ var ax=Math.max(0,Math.abs(x-294)-104),ay=Math.max(0,Math.abs(y-159)-16),e=Math.sqrt(ax*ax+ay*ay),ex=Math.max(0,Math.abs(x-358)-26),ey=Math.max(0,Math.abs(y-98)-36),f=Math.sqrt(ex*ex+ey*ey); if(e<80||f<80){ w=(Math.exp(-e*.055)*.5+Math.exp(-f*.06)*.38)*g0*(.875+.25*d); r+=w*(ne?.86:1); g+=w*(ne?.3:.7); b+=w*(ne?.92:.34); } }
    if(Su>0&&N<1){ w=Math.floor(strahl[(x*.55+y+400)|0]*Su*(1-N)*ys*5+d)*.034; r+=sc[0]*w; g+=sc[1]*w; b+=sc[2]*w; }
    BG[o+i]=farbe(x,y,r,g,b); } }
var links=0,rechts=BW;
function kulisse(){ if(!B) return; for(var j=0;j<ch;j++){ var y=cy0+j,q=y<0?-1:y<BH?y:240+(y-BH)%32,o=j*BW; if(q<0) continue; BG.set(B.subarray(q*BW,q*BW+BW),o); }
  for(var i=0;i<1400;i++){ var ry=i-400; strahl[i]=sm(.55,.85,ns(ry*.045,2.4)*.7+ns(ry*.11,3)*.3); }
  links=Math.max(0,(handy?150:X0)-BX-2); rechts=Math.min(BW,(handy?612:X0+cw)-BX+2); for(var y1=cy0;y1<Math.min(G,cy0+ch);y1++) himmel(y1); himmelAb=0; }

/* ---------- Bild ---------- */
/* Einfärbung der Figuren hinter Glas: Halle (1), Treppenhaus (2) */
function innenfarbe(kl,x,c,q){ var v=st.v,on=kl===1?sm(.12,.6,v.L):sm(.2,.7,v.L)*.93,kr=kl===1?mi(.3,.12,Math.max(on,v.N*.8)):mi(.3,.14,Math.max(on,v.N*.8)),W=[1.32,1.05,.74],Z=[.42,.3,.12],i,a,tn=kl===1?(x<290?[1,.3,.7]:[.25,.85,1]):[.72,.26,.86];
  for(i=0;i<3;i++){ a=c[i]*mi(v.am[i]*.62,W[i],on); if(kl===2) a=mi(a,c[i]*1.1+Z[i],on*.6); a=mi(a,(v.s1[i]+v.s2[i])/2*mi(1,v.am[i],.4),kr); if(v.neon) a=mi(a*.7,c[i]*mi(.9,tn[i],.35),on*.92); q[i]=a; } }
var q3=[0,0,0],c3=[0,0,0];
function figurSchicht(L,ly){ var am=st.v.am,Lh=st.v.L*.5; L.forEach(function(p){ if(Math.floor(p[3]/2)!==ly) return; var sx=Math.floor(p[2]/16)*20,sy=(p[2]%16)*26,sp=p[3]%2>.5;
  for(var b=0;b<26;b++){ var y=p[1]+b,j=y-cy0; if(j<0||j>=ch||ly===5&&y>=170||ly===3&&y>=134) continue; for(var a=0;a<20;a++){ var x=p[0]+a,i=x-X0; if(i<0||i>=cw) continue; var k=((sy+b)*atlas.w+sx+(sp?19-a:a))*4,d=atlas.d; if(!d[k+3]) continue;
    c3[0]=d[k]/255; c3[1]=d[k+1]/255; c3[2]=d[k+2]/255;
    if(ly===1){ var gk=x>=0&&x<VW&&y>=0&&y<VH?GLAS[y*VW+x]:0; if(gk!==1&&gk!==2) continue; innenfarbe(gk,x,c3,q3); F[j*cw+i]=farbe(x,y,q3[0],q3[1],q3[2]); continue; }
    var h=ly===2&&x>=190&&x<=398?Math.exp(-Math.max(y-G,0)*.05)*Lh:0; F[j*cw+i]=farbe(x,y,c3[0]*(am[0]*.86+.14+h),c3[1]*(am[1]*.86+.14+.7*h),c3[2]*(am[2]*.86+.14+.4*h)); } } }); }
function schatten(L){ L.forEach(function(p){ if(Math.floor(p[3]/2)!==2) return; for(var y=p[1]+23;y<=p[1]+26;y++) for(var x=p[0]+5;x<p[0]+16;x++){ var j=y-cy0,i=x-X0; if(j<0||j>=ch||i<0||i>=cw||y<G-1) continue; var c=F[j*cw+i]; F[j*cw+i]=(255<<24|((c>>16&255)*.7)<<16|((c>>8&255)*.7)<<8|((c&255)*.7))>>>0; } }); }
/* Lichtstreif auf den Scheiben, nur bei Tag */
function glanz(){ var v=st.v; if(v.N>=1) return; var a=.2*(.35+v.Su)*(1-v.N)*.62,j0=Math.max(56,cy0),j1=Math.min(G,cy0+ch); for(var y=j0;y<j1;y++) for(var x=Math.max(52,X0);x<Math.min(600,X0+cw);x++){ var k=GLAS[y*VW+x]; if(!k) continue; var t=(x+y*.7)/150-T*.018; t-=Math.floor(t); if(t>=.1&&(t<.128||t>.152)) continue; var i=(y-cy0)*cw+x-X0,c=F[i],w=a*(k===3?1:.55)*255; F[i]=(255<<24|Math.min(255,(c>>16&255)+w)<<16|Math.min(255,(c>>8&255)+w)<<8|Math.min(255,(c&255)+w))>>>0; } }
/* Bäume vorn: Wind verschiebt ganze Bildpunkte */
var wa=new Float32Array(90),wb=new Float32Array(90);
function baeume(){ var y0=Math.max(0,cy0),y1=Math.min(VH,cy0+ch),i,x; if(!KAND){ for(y=y0;y<y1;y++) for(x=Math.max(0,X0);x<Math.min(VW,X0+cw);x++){ i=V[y*BW+x]; if(i>>>24>127) F[(y-cy0)*cw+x-X0]=i; } return; } for(var y=y0;y<y1;y++){ var n0=KAND.z[y],n1=KAND.z[y+1]; if(n0===n1) continue; for(i=0;i<82;i++){ wa[i]=(ns(i*.16-T*.55,y*.03+5)-.5)*7; wb[i]=(ns(T*.9+i*.4,y*.05)-.5)*2.4; }
    for(var n=n0;n<n1;n++){ x=KAND.x[n]; i=x-X0; if(i<0||i>=cw) continue; var p=y*VW+x,a=V[y*BW+x],am=a>>>24>127?K[p]:.5,u=x>>3,f=(x&7)/8,dx=Math.floor((wa[u]+(wa[u+1]-wa[u])*f)*am+.5),dy=Math.floor((wb[u]+(wb[u+1]-wb[u])*f)*am+.5),xx=x+dx,yy=y+dy,b=0,z=0;
      if(xx>=0&&xx<VW&&yy>=0&&yy<VH){ z=yy*VW+xx; b=V[yy*BW+xx]; } if((b>>>24<128||HOLZ[z])&&a>>>24>127&&HOLZ[p]) b=a; if(b>>>24>127) F[(y-cy0)*cw+i]=b; } } }
/* Schnee, Blätter, Blütenstaub: je Zelle höchstens ein Teilchen */
function wetter(){ var v=st.v,S=v.S,am=v.am,i,z; for(var f=0;f<3;f++){ z=26-f*6; var vx=S>2?-2-f:S>1?-9-f*4:-4-f,vy=S>2?6+f*3:S>1?11+f*4:2.5,oy=vy*T-f*31,ox=vx*T,c0=Math.floor((cy0-oy)/z)-1,c1=Math.floor((cy0+ch-oy)/z)+1,g=S>2?1+(f===2):S>1?2:1;
    for(var cy=c0;cy<=c1;cy++){ for(var b0=Math.floor((X0-ox-6)/z)-1,b1=Math.floor((X0+cw-ox+6)/z)+1,cq=b0;cq<=b1;cq++){ var r=RT[PT[PT[(cq+f*17)&255]+(cy&255)]]; if(r<(S>2?.82:S>1?.86:.88)) continue; var r2=RT[PT[PT[(cq+91)&255]+(cy+f&255)]],r3=RT[PT[PT[(cq+33)&255]+(cy+57+f&255)]],y=Math.floor(cy*z+1+Math.floor(r3*(z-4))+oy),x=Math.floor(cq*z+1+Math.floor(r2*(z-4))+ox-Math.sin(T*.8+f*2+y*.03)*5),br=g,ho=g,c,a=.9;
        if(S>2) c=[mi(1,am[0],.5)*.97,mi(1,am[1],.5)*.98,mi(1,am[2],.5)]; else if(S>1){ var ph=(T*1.4+r*7)%1>.5; br=ph?3:2; ho=ph?1:2; var l3=v.laub[3],l5=v.laub[5]; a=1; c=[0,1,2].map(function(k){ return mi(l3[k],l5[k],r2)/255*mi(1,am[k],.8); }); } else { a=(.35+.5*v.Su)*(.5+.5*Math.sin(T*2+r*50)); c=S<1?[1,.9,.94]:[1,.97,.75]; }
        for(var q=0;q<ho;q++) for(var w=0;w<br;w++){ var X=x+w-X0,Y=y+q-cy0; if(X<0||Y<0||X>=cw||Y>=ch) continue; i=Y*cw+X; var o=F[i]; F[i]=(255<<24|mi(o>>16&255,c[2]*255,a)<<16|mi(o>>8&255,c[1]*255,a)<<8|mi(o&255,c[0]*255,a))>>>0; } } } } }
/* Titelband, Schalter, Karten: vergrößern und dämpfen die Szene hinter sich. Die Zuordnung wird je Größe einmal berechnet. */
var LK={};
function lupe(x0,y0,w,h){ var s=w+"x"+h,m=LK[s],i,j; if(!m){ m=LK[s]={x:new Int16Array(w*h),y:new Int16Array(w*h),l:new Float32Array(w*h)}; var hx2=w/2,hy=h/2,ro=Math.min(hy,5); for(j=0;j<h;j++) for(i=0;i<w;i++){ var ex=i+.5-hx2,ey=j+.5-hy,qx=Math.abs(ex)-hx2+ro,qy=Math.abs(ey)-hy+ro,k=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-ro,n=j*w+i; if(k>=0){ m.l[n]=-1; continue; } var bi=sm(-6,0,k),g=mi(1.7,1.05,bi*bi); m.x[n]=Math.floor(hx2+ex/g); m.y[n]=Math.floor(hy+ey/g); m.l[n]=(k>-1.05?(ey<0?1:.55):k>-2.05&&ey<0?.22:0)*.85; } }
  var ne=st.neon,dr=(ne?.07:.05)*127.5,dg=(ne?.02:.09)*127.5,db=(ne?.18:.17)*127.5,rr=ne?92:255,rg=ne?230:255;
  for(j=0;j<h;j++){ var Y=y0+j; if(Y<0||Y>=ch) continue; for(i=0;i<w;i++){ var X=x0+i; if(X<0||X>=cw) continue; var u=j*w+i,l=m.l[u]; if(l<0) continue; var sx=x0+m.x[u],sy=y0+m.y[u]; sx=sx<0?0:sx>=cw?cw-1:sx; sy=sy<0?0:sy>=ch?ch-1:sy; var c=F2[sy*cw+sx],r=c&255,gg=c>>8&255,b=c>>16&255,a=(r*.3+gg*.55+b*.15)*-.075;
      r=a+r*.575+dr; gg=a+gg*.575+dg; b=a+b*.575+db; if(l>0){ r+=(rr-r)*l; gg+=(rg-gg)*l; b+=(255-b)*l; } r=r<0?0:r>255?255:r; gg=gg<0?0:gg>255?255:gg; b=b<0?0:b>255?255:b; F[Y*cw+X]=(255<<24|b<<16|gg<<8|r)>>>0; } } }
function lupen(){ var L=document.querySelectorAll(handy?".lupe,.subject-card":".lupe"),i,f=0; for(i=0;i<L.length;i++){ var b=L[i].getBoundingClientRect(); if(!b.width||b.bottom<=0||b.top>=window.innerHeight) continue; if(!f++) F2.set(F); lupe(Math.round(b.left/ps),Math.round(b.top/ps),Math.round(b.width/ps),Math.round(b.height/ps)); } }
function bild(){ if(!B) return; X0=Math.round(cx0+cxd-cw/2); var a=X0-BX; for(var j=0;j<ch;j++) F.set(BG.subarray(j*BW+a,j*BW+a+cw),j*cw);
  var L=atlas?figuren():[]; if(GLAS){ figurSchicht(L,1); glanz(); } figurSchicht(L,5); figurSchicht(L,3); schatten(L); figurSchicht(L,2); baeume(); figurSchicht(L,4); wetter(); lupen(); cx.putImageData(bim,0,0); if(titel&&(tz++%2===0||dirty)) titel(T,st.v); }

/* ---------- Kulisse laden ---------- */
function punkte(im,h){ var c=document.createElement("canvas"); c.width=BW; c.height=h; var g=c.getContext("2d",{willReadFrequently:true}); g.drawImage(im,0,0); return new Uint32Array(g.getImageData(0,0,BW,h).data.buffer); }
/* Zuerst nur die Bildpunkte: Die Szene steht nach einem Schritt. Wind, Glas und Figuren folgen danach in eigenen Schritten. */
function lies(im){ var D=punkte(im,BH+VH); B=D.subarray(0,BW*BH); V=D.subarray(BW*BH); KAND=null; }
function karte(im){ var D=punkte(im,VH),n=VW*VH,i,q; ART=new Uint8Array(n); K=new Float32Array(n); GLAS=new Uint8Array(n); for(var y=0;y<VH;y++) for(var x=0;x<VW;x++){ i=y*VW+x; q=D[y*BW+x]; var s=Math.round((q&255)/32); K[i]=s?(s-.5)*28/255:.5; GLAS[i]=Math.round((q>>8&255)/64); ART[i]=Math.round((q>>16&255)/64); } }
/* Bildpunkte, die der Wind erreichen kann: Laub und Äste samt Rand von 4 x 1 */
function rand(){ var n=VW*VH,a=new Uint8Array(n),X=new Int16Array(n),Z=[0],k=0,w=st.S===3?2:3,x,y,i,l; HOLZ=new Uint8Array(n);
  for(y=0;y<VH;y++){ for(l=-9,x=0;x<VW;x++){ i=y*VW+x; if(ART[i]>=w) HOLZ[i]=1; if(V[y*BW+x]>>>24>127) l=x; if(x-l<5) a[i]=1; } for(l=VW+9,x=VW-1;x>=0;x--){ if(V[y*BW+x]>>>24>127) l=x; if(l-x<5) a[y*VW+x]=1; } }
  for(y=0;y<VH;y++){ for(x=0;x<VW;x++){ i=y*VW+x; if(a[i]||y&&a[i-VW]||y<VH-1&&a[i+VW]) X[k++]=x; } Z.push(k); } KAND={x:X.slice(0,k),z:Z}; }
function verlauf(v){ var f=function(c){ return "rgb("+c.map(function(q){ return Math.round(q*255); })+")"; }; WUR.style.background="linear-gradient("+f(v.s0)+","+f(v.s1)+" 38%,"+f(v.s2)+" 70%)"; }
function light(){ var v=werte(),n=v.S+"-"+(st.neon?"n":st.h); WUR.classList.toggle("neon",st.neon); if(n===geladen) return;
  geladen=n; if(!B) verlauf(v); var im=new Image(); im.onload=function(){ if(geladen!==n) return; lies(im); verlauf(v); size(); bild(); cv.style.visibility=""; st.leute=besetzung();
    setTimeout(function(){ atlas=figurenAtlas(st.leute,v.S===3); dirty=true; setTimeout(wind,0); },20); }; im.src=QUELLE+n+".webp"; }
function wind(){ if(ART){ rand(); dirty=true; return; } var im=new Image(); im.onload=function(){ if(!ART) karte(im); setTimeout(function(){ rand(); dirty=true; },0); }; im.src=QUELLE+"karte.webp"; }
function size(){ var vw=WUR.clientWidth,vh=window.innerHeight,start=document.body.classList.contains("home"),fx,el=document.getElementById("horizont"),pk=document.querySelector(".pagehead"); handy=start&&vw<=600;
  ps=handy?el.getBoundingClientRect().bottom>=400?3:2:vw<700?2:Math.max(3,Math.ceil(Math.max(vw/600,vh/420))); var w=Math.ceil(vw/ps),h=Math.ceil(vh/ps);
  if(w!==cw||h!==ch){ cw=w; ch=h; cv.width=cw; cv.height=ch; bim=cx.createImageData(cw,ch); F=new Uint32Array(bim.data.buffer); F2=new Uint32Array(cw*ch); BG=new Uint32Array(BW*ch); LK={}; } cv.style.width=cw*ps+"px"; cv.style.height=ch*ps+"px";
  var y=el?el.getBoundingClientRect().bottom+(window.scrollY||0):vw<1000&&pk?pk.getBoundingClientRect().bottom+(window.scrollY||0)+vh*.235:vh*.66; if(start) fx=vw<700?338:vw<1100?372:392; else fx=vw<1000?330:330-(vw*.76-vw/2)/ps; if(handy) fx=322;
  cx0=Math.max(BX+cw/2+1,Math.min(BX+BW-cw/2-1,fx)); cy0=G-Math.round(Math.min(handy?y-37*ps:y,vh*.86)/ps); schwenk(0); X0=Math.round(cx0+cxd-cw/2); kulisse(); dirty=true; }
/* Handy: Die Szene ist breiter als der Bildschirm und lässt sich mit dem Finger verschieben */
function schwenk(d){ cxd+=d; if(!handy) cxd=0; else cxd=Math.max(150+cw/2-cx0,Math.min(612-cw/2-cx0,cxd)); }
function draw(ts){ requestAnimationFrame(draw); if(document.hidden||ts-last<31) return; var dt=Math.min(.1,(ts-last)/1000),mv=st.run&&!RM.matches; last=ts; if(!B||!mv&&!dirty) return;
  if(mv){ T+=dt; var n=Math.min(G,cy0+ch)-cy0; for(var i=0;i<Math.ceil(n/36);i++){ himmel(cy0+himmelAb%n); himmelAb=(himmelAb+1)%n; } }
  if(handy&&Math.abs(cxv)>.05){ schwenk(cxv); cxv*=.9; } bild(); dirty=false; }
light(); if(titel) titel(T,st.v);
window.addEventListener("resize",size); requestAnimationFrame(draw); setTimeout(function(){ if(B) size(); },300);
window.addEventListener("scroll",function(){ dirty=true; },{passive:true});
(function(){ var x0=null,weit=0; window.addEventListener("touchstart",function(e){ x0=handy&&e.touches.length===1?e.touches[0].clientX:null; weit=0; cxv=0; },{passive:true}); window.addEventListener("touchmove",function(e){ if(x0==null) return; var x=e.touches[0].clientX,d=(x0-x)/ps; weit+=Math.abs(d); x0=x; cxv=RM.matches?0:d; schwenk(d); dirty=true; },{passive:true}); window.addEventListener("touchend",function(){ x0=null; }); window.addEventListener("click",function(e){ if(weit>6){ e.preventDefault(); e.stopPropagation(); } weit=0; },true); })();
var lei=document.createElement("div"); lei.className="schalter"; lei.innerHTML='<button type="button" class="lupe" id="neon"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="mond" d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/><g class="sonne"><circle cx="12" cy="12" r="4.4"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/></g></svg></button><button type="button" class="lupe" id="pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="halt" d="M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z"/><path class="los" d="M7.5 4.2v15.6L20 12z"/></svg></button>'; document.body.appendChild(lei);
var nb=document.getElementById("neon"),pb=document.getElementById("pause"); function namen(){ nb.setAttribute("aria-pressed",String(st.neon)); nb.setAttribute("aria-label","Dunkles Design"); nb.title=st.neon?"Helles Design":"Dunkles Design"; pb.setAttribute("aria-label",st.run?"Bewegung anhalten":"Bewegung starten"); pb.title=pb.getAttribute("aria-label"); pb.classList.toggle("aus",!st.run); } namen(); if(RM.matches) pb.hidden=true;
nb.onclick=function(){ st.neon=!st.neon; namen(); merk(); light(); };
pb.onclick=function(){ st.run=!st.run; namen(); dirty=true; };

["pointerover","focusin"].forEach(function(t){ nb.addEventListener(t,function(){ if(nb.dataset.vor) return; nb.dataset.vor=1; new Image().src=QUELLE+st.v.S+"-"+(st.neon?st.h:"n")+".webp"; }); });
window.__halle={st:st,neu:light,zeit:function(t){ T=t; dirty=true; },mass:size,frame:function(t){ T=t; bild(); return cv.toDataURL("image/png"); }};
})();
/* Seite schon beim Zeigen, Berühren oder Ansteuern einer Karte vorladen, Übersichten sofort: der Klick öffnet dann ohne Wartezeit auf den Server */
(function(){ function vor(a){ if(!a||a.origin!==location.origin||a.pathname===location.pathname||a.dataset.vor) return; a.dataset.vor=1;
  var l=document.createElement("link"); l.rel="prefetch"; l.href=a.href; document.head.appendChild(l); }
["pointerover","touchstart","focusin"].forEach(function(t){ addEventListener(t,function(e){ vor(e.target.closest&&e.target.closest('a[href$=".html"]')); },{passive:true}); });
addEventListener("load",function(){ setTimeout(function(){ document.querySelectorAll('a[href$="index.html"]').forEach(vor); },300); }); })();
