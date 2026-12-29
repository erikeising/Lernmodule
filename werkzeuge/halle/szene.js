/* Gemeinsamer Hintergrund der Übersichtsseiten: Pixelbild als Textur, Licht, Spiegelung, Wind und Wetter im Shader. Keine Bilder. */
/* Zustand (Tageszeit, Neon) sofort festlegen und ein kleines Standbild derselben Szene zeigen.
   Das Übersetzen des Shaders dauert je nach Grafikkarte bis zu zwei Sekunden; so lange steht das Bild schon da.
   Maße wie in size(); Standbilder: assets/stand/<Jahreszeit>-<Tageszeit>.webp, Weltausschnitt ab x 16, y -200, 680 x 460. */
var VOR=(function(){ var P=[7,9,12.5,16,18.4,19.7,22.5],alt={},innen=false,h,w=document.documentElement,m=new Date().getMonth()+1,S=m===12||m<=2?3:m<=5?0:m<=8?1:2;
  try{ alt=JSON.parse(sessionStorage.getItem("glashalle"))||{}; }catch(e){}
  try{ innen=!!document.referrer&&new URL(document.referrer).origin===location.origin&&(performance.getEntriesByType("navigation")[0]||{}).type!=="reload"; }catch(e){}
  if(innen&&alt.h!=null) h=alt.h; else do h=P[Math.floor(Math.random()*P.length)]; while(h===alt.h);
  w.classList.toggle("neon",!!alt.neon);
  var src=(document.currentScript||{}).src||"",b=document.createElement("div"),z=b.style;
  function lage(){ var vw=w.clientWidth,vh=window.innerHeight,start=document.body.classList.contains("home"),hd=start&&vw<=600,o=window.scrollY||0,el=document.getElementById("horizont"),pk=document.querySelector(".pagehead");
    var ps=hd?el.getBoundingClientRect().bottom>=400?3:2:vw<700?2:Math.max(3,Math.ceil(Math.max(vw/600,vh/420))),cw=Math.ceil(vw/ps);
    var y=el?el.getBoundingClientRect().bottom+o:vw<1000&&pk?pk.getBoundingClientRect().bottom+o+vh*.235:vh*.66,fx=hd?322:start?vw<700?338:vw<1100?372:392:vw<1000?330:330-(vw*.76-vw/2)/ps;
    var cx=Math.round((hd?Math.max(150+cw/2,Math.min(612-cw/2,fx)):fx)-cw/2),cy=176-Math.round((hd?Math.min(y-37*ps,vh*.86):Math.min(y,vh*.86))/ps);
    z.backgroundSize=680*ps+"px "+460*ps+"px"; z.backgroundPosition=(16-cx)*ps+"px "+(-200-cy)*ps+"px"; }
  b.id="standbild"; b.setAttribute("aria-hidden","true"); z.backgroundColor=alt.neon?"#140b33":S===3?"#5c6070":"#4d5346"; z.backgroundImage='url("'+src.replace(/[^\/]*$/,"")+"stand/"+S+"-"+(alt.neon?"n":h)+'.webp")'; lage(); document.body.insertBefore(b,document.body.firstChild); window.addEventListener("resize",lage);
  return {h:h,neon:!!alt.neon,weg:function(){ window.removeEventListener("resize",lage); b.remove(); }}; })();
function* halle(){
"use strict";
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
var cv=document.createElement("canvas"); cv.id="szene"; cv.style.visibility="hidden"; cv.setAttribute("aria-hidden","true"); document.body.insertBefore(cv,document.body.firstChild);
var W=640,H=256,G=176;
var RM=matchMedia("(prefers-reduced-motion: reduce)");
function hash(a,b){ var v=Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); }
function hx(h){ return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]; }
/* ---------- Pixelpuffer ---------- */
function Buf(){ this.d=new Uint8Array(W*H*4); }
Buf.prototype.p=function(x,y,r,g,b,a){ x|=0; y|=0; if(x<0||y<0||x>=W||y>=H) return; var i=(y*W+x)*4,d=this.d; d[i]=r; d[i+1]=g; d[i+2]=b; d[i+3]=a==null?255:a; };
Buf.prototype.r=function(x,y,w,h,c){ var j,i; if(typeof c==="string") c=hx(c); for(j=y;j<y+h;j++) for(i=x;i<x+w;i++) this.p(i,j,c[0],c[1],c[2],c[3]); };
var A=new Buf(),M=new Buf(),TB=new Buf(),TF=new Buf();   /* Farbe · Material (R Art, G Fenster-Nr., B Zusatz) · Bäume hinten · vorn */
var GLASS=1,WALL=2,GRASS=3,ROAD=4,ROOF=5,DARK=6;
function neon(x,y,w,h,k){ for(var j=y;j<y+h;j++) for(var i=x;i<x+w;i++) M.d[(j*W+i)*4+2]=k*40; }
function box(x,y,w,h,c,m,id,b){ A.r(x,y,w,h,c); M.r(x,y,w,h,[m*32,id||0,b||0]); }
function win(x,y,w,h,id,c){ box(x,y,w,h,c||"#5b6470",GLASS,id); }

/* Boden */
(function(){ for(var y=G;y<H;y++) for(var x=0;x<W;x++){ var t=Math.max(0,(y-216)/(H-216)),l=246-Math.pow(t,.8)*300,r=344+Math.pow(t,1.3)*150,n=hash(x>>1,y),road=y>216+Math.max(0,Math.abs(x-295)-44)*.10&&x>l&&x<r;
  var c=road?(n>.93?"#7c7f86":n<.06?"#5c5f67":"#6a6d75"):(n>.82?"#7fa14c":n<.25?"#4f7436":"#638a3f"); if(!road&&hash(x,y+9)>.985) c="#c9d27a"; if((x>l-2&&x<=l)||(x>=r&&x<r+2)) c="#b9b4a6"; A.r(x,y,1,1,c); M.r(x,y,1,1,[(road?ROAD:GRASS)*32,0,0]); } })();
/* linker Flügel, zwei Geschosse */
(function(){ var x,i; box(52,110,138,66,"#d9c9bd",WALL); box(48,107,146,3,"#4d4038",ROOF); box(48,110,142,1,"#8e7f74",WALL);
  for(x=52;x<190;x++) if(hash(x,3)>.8) box(x,112+hash(x,5)*26|0,1,1,"#cbb9ac",WALL);
  for(i=0;i<5;i++){ x=60+i*27; box(x-1,117,13,16,"#f4f1ea",WALL); win(x,118,5,14,30+i); win(x+6,118,5,14,30+i); box(x-1,133,13,1,"#a99a8e",WALL); }
  box(52,140,138,36,"#e9e4da",WALL); box(52,140,138,1,"#b7aca0",WALL); for(i=0;i<13;i++){ x=54+i*10+(i/3|0)*2; if(x>180) break; box(x,144,8,26,"#ffffff",WALL); win(x+1,145,6,8,36+(i/3|0)); win(x+1,154,6,15,36+(i/3|0)); } box(52,171,138,5,"#a9a49b",WALL); })();
/* Glashalle: flacher Bau, dünnes Dach, schlanke Stützen, raumhohes Glas */
(function(){ var x,i; box(190,141,208,35,"#6b5a4e",GLASS,1);
  /* Innenraum: Rückwand, Aushang, rote Möbel, helle Tiefe */
  for(x=190;x<398;x++) for(i=141;i<176;i++){ var n=(i>168)?"#8d7a68":(i<147?"#c9b59a":"#a58f78"); if(((x*3+i)|0)%29===0) n="#b7a088"; A.r(x,i,1,1,n); }
  [[198,152,10,7,"#d6d9d2"],[214,150,7,10,"#c0453f"],[352,151,12,8,"#e0d9c4"],[368,150,6,10,"#3c74b8"],[226,151,8,8,"#e3b54a"]].forEach(function(a){ A.r(a[0],a[1],a[2],a[3],a[4]); });
  [[202,165,16],[340,165,14],[362,165,18]].forEach(function(a){ A.r(a[0],a[1],a[2],3,"#b13a36"); A.r(a[0],a[1]+3,a[2],4,"#7c2724"); A.r(a[0]+1,a[1]+7,1,4,"#3b322c"); A.r(a[0]+a[2]-2,a[1]+7,1,4,"#3b322c"); });
  A.r(236,144,1,31,"#7e6b59"); A.r(334,144,1,31,"#7e6b59");
  for(x=190;x<=397;x+=13) box(x,141,1,35,"#f7f6f1",WALL); box(190,150,208,1,"#f7f6f1",WALL); box(190,174,208,2,"#8f8a82",WALL);
  /* Türen */ box(279,150,2,26,"#f7f6f1",WALL); box(292,150,1,26,"#f7f6f1",WALL); box(305,150,2,26,"#f7f6f1",WALL); box(290,162,1,4,"#d9a62e",WALL); box(294,162,1,4,"#d9a62e",WALL);
  /* Dach mit Wellblechkante */ box(184,134,218,2,"#8f8c88",ROOF); box(184,136,218,4,"#5a5551",ROOF); for(x=184;x<402;x+=2) box(x,136,1,3,"#77716b",ROOF); box(184,140,218,1,"#3c3835",DARK);
  /* Vordach */ box(256,143,76,2,"#c7c3bb",ROOF); box(256,145,76,2,"#6f6a64",ROOF); box(256,147,76,1,"#3c3835",DARK);  })();
/* Podest aus Natursteinplatten, zwei Stufen, Rampe links, heller Vorplatz */
(function(){ var x,y,P=["#cfc3aa","#bfb39c","#d8cdb6","#b3a893","#c7baa4"];
  function plate(x,y,s,z){ var a=9,b=9,id=0,i,j,cx=Math.floor(x/s),cy=Math.floor(y*z/s); for(j=-1;j<2;j++) for(i=-1;i<2;i++){ var u=(cx+i+.2+hash(cx+i,cy+j)*.6)*s,v=(cy+j+.2+hash(cx+i+9,cy+j)*.6)*s,d=Math.hypot(u-x,v-y*z); if(d<a){ b=a; a=d; id=hash(cx+i,cy+j+5); } else if(d<b) b=d; } return b-a<1.1?"#93897a":P[id*5|0]; }
  function gr(x,y,c){ A.r(x,y,1,1,c); M.r(x,y,1,1,[ROAD*32,0,0]); }
  for(y=201;y<217;y++) for(x=236-(y-201);x<352+(y-201);x++) gr(x,y,(x+(y>>2)*5)%12===0||(y-201)%5===4?"#a39c90":hash(x>>2,y)>.85?"#bdb6a9":"#b4ada0");
  for(y=G;y<192;y++) for(x=216-Math.round((y-G)*.6);x<374+Math.round((y-G)*.6);x++) gr(x,y,plate(x,y,11,1.7));
  for(y=192;y<201;y++) for(x=207;x<384;x++) box(x,y,1,1,y===192?"#e4dac4":(x*3+y*7)%31<2?"#857b6d":"#9c9182",WALL);
  for(y=192;y<201;y++) for(x=232;x<356;x++){ if(y<195||y>197) box(x,y,1,1,y===192||y===198?"#efe6d2":y===194||y===200?"#7d7365":"#a0957f",WALL); else gr(x,y,plate(x,y+40,13,1.5)); }
  for(x=170;x<207;x++){ var h=Math.round((x-170)/37*9); for(y=200-h;y<201;y++) box(x,y,1,1,y===200-h?"#d8cdb6":"#988d7e",WALL); for(y=0;y<3;y++) box(x,200-h-y-1,1,1,"#c7baa4",WALL); if((x-170)%9===0) box(x,186-h+(0),1,14,"#8f9aa4",WALL); box(x,186-h,1,1,"#c3ccd4",WALL); }
  [258,328].forEach(function(p){ box(p,148,2,38,"#2f7452",WALL); box(p,148,1,38,"#4b9a70",WALL); box(p-2,185,6,1,"#e4dac4",WALL); box(p-2,186,6,3,"#c7baa4",WALL); box(p-2,188,6,1,"#93897a",WALL); });
  box(313,179,9,7,"#3b3f48",WALL); box(312,178,11,2,"#555b66",WALL); for(x=0;x<11;x++) for(y=0;y<5;y++) if(hash(x,y+70)>.3) box(312+x,173+y,1,1,hash(x+3,y+71)>.62?"#d0393b":hash(x,y)>.5?"#3f7a3a":"#2f5d33",WALL); })();
/* Treppenhaus: Glasraster zwischen Wandscheiben */
(function(){ var x,y,r,c,i; box(318,60,80,74,"#b7836d",WALL); for(y=60;y<134;y++) for(x=318;x<398;x++) if(hash(x>>1,y>>1)>.86) box(x,y,1,1,"#c69480",WALL); box(384,60,14,74,"#c8937d",WALL); box(330,60,1,74,"#96654f",WALL);
  for(x=314;x<402;x++){ y=57-Math.round((x-314)*.045); box(x,y,1,3,"#4a352c",ROOF); box(x,y+3,1,60-y-3>0?60-y-3:1,"#8a5c49",WALL); }
  A.r(332,62,52,72,"#7d8892"); M.r(332,62,52,72,[GLASS*32,2,0]);
  for(y=62;y<134;y++) for(x=332;x<384;x++) A.r(x,y,1,1,hash(x>>1,y)>.8?"#8f9aa4":(x<358?"#87929c":"#93a0aa"));
  for(i=0;i<3;i++){ var y0=134-i*24,k,e; A.r(332,y0-25,52,2,"#b3aca0"); A.r(332,y0-23,52,1,"#6b737c");
    for(k=0;k<6;k++){ e=Math.round(k*.7); A.r(360+e,y0-14-k*2,22-2*e,1,"#ebe5d8"); A.r(360+e,y0-13-k*2,22-2*e,1,"#a59c8f"); A.r(334+e,y0-10+k*2,22-2*e,1,["#9c9488","#918a7f","#867f75","#7b756c","#716b63","#67625b"][k]); A.r(334+e,y0-9+k*2,22-2*e,1,"#565a60"); }
    A.r(357,y0-24,2,24,"#6f7882"); A.r(357,y0-24,1,24,"#a9b2ba"); A.r(332,y0-12,52,2,"#f3eee2"); A.r(332,y0-10,52,1,"#7f7a72"); for(x=334;x<384;x+=4) A.r(x,y0-18,1,6,"#59616b"); A.r(332,y0-19,52,1,"#c0453f"); }
  for(c=0;c<=5;c++) box(332+Math.round(c*10.2),62,1,72,"#fbfaf6",WALL); for(r=0;r<=6;r++) box(332,62+r*12,52,1,"#fbfaf6",WALL); for(r=0;r<6;r++) for(c=0;c<5;c++) for(i=0;i<9;i++) for(y=0;y<11;y++){ var q=((63+r*12+y)*W+(333+Math.round(c*10.2)+i)); if(M.d[q*4]===GLASS*32) M.d[q*4+1]=2+r; } })();
/* Klassenflügel: drei Geschosse = drei Sprachen, sieben Achsen = Klassen 7–12 und WPF */
(function(){ var s,b,k,x,y; box(398,66,200,110,"#e8e4db",WALL); box(394,62,210,4,"#554b44",ROOF); box(394,61,210,1,"#8c8179",ROOF);
  for(s=0;s<3;s++){ y=67+s*36; box(398,y,200,1,"#a8a297",WALL); box(398,y+22,200,13,"#f1eee6",WALL); box(398,y+34,200,1,"#bdb6a9",WALL); for(x=400;x<598;x+=2) if(hash(x,s)>.7) box(x,y+25+(hash(x,s+4)*8|0),1,1,"#ddd8cc",WALL);
    for(b=0;b<7;b++){ var id=100+s*8+b; x=401+b*28; for(k=0;k<3;k++){ box(x+k*9,y+2,8,19,"#fdfcf8",WALL); win(x+k*9+1,y+3,7,5,id); win(x+k*9+1,y+9,7,11,id); if(hash(b*3+k,s+20)>.8){ A.r(x+k*9+1,y+3,7,9,"#aeb3b5"); for(var z=0;z<9;z+=2) A.r(x+k*9+1,y+3+z,7,1,"#92989b"); M.r(x+k*9+1,y+3,7,9,[GLASS*32,id,0]); } } } }
  for(b=0;b<=7;b++){ x=398+b*28; box(x,66,2,110,"#cfc8bb",WALL); box(x,66,1,110,"#ded8cc",WALL); } })();
/* Leuchtröhren für den Neon-Modus */
neon(184,134,218,2,1); neon(256,143,76,2,2); neon(258,148,2,38,5); neon(328,148,2,38,5); neon(232,192,124,1,1); neon(232,198,124,1,2); neon(48,107,146,2,3);
neon(331,61,2,73,2); neon(383,61,2,73,2); neon(332,61,52,1,2); [74,86,98,110,122].forEach(function(y){ neon(333,y,50,1,3); });
neon(394,62,210,2,1); neon(398,88,200,1,2); neon(398,124,200,1,4); neon(398,160,200,1,1); neon(594,66,2,110,3);
/* Fahrräder */
for(var q=126;q<182;q+=14){ [[0,-6],[0,-5],[0,-4],[0,-3],[1,-7],[2,-7],[3,-6],[3,-5],[3,-4],[3,-3]].forEach(function(o){ box(q+o[0],189+o[1],1,1,"#8f9aa4",WALL); }); }
[[130,"#c0453f"],[145,"#2f6fd8"],[160,"#2f7452"]].forEach(function(b){ var x=b[0],a; function p(i,j,c){ A.r(x+i,j,1,1,c); M.r(x+i,j,1,1,[WALL*32,0,0]); }
  [3,12].forEach(function(o){ for(a=0;a<26;a++) p(Math.round(o+Math.cos(a/26*6.283)*3.4),Math.round(180+Math.sin(a/26*6.283)*3.4),"#23262f"); p(o,180,"#c9ced6"); });
  [[3,180],[4,178],[5,176],[6,177],[7,179],[8,180],[8,179],[9,178],[10,176],[6,175],[7,175],[8,175],[9,175],[10,175],[11,178],[12,180],[10,174],[10,173]].forEach(function(q){ p(q[0],q[1],b[1]); }); p(4,174,"#23262f"); p(5,174,"#23262f"); p(11,172,"#c9ced6"); p(10,172,"#c9ced6"); });
/* Kleinteile vorn */
(function(){ var x; for(x=36;x<112;x+=22) box(x,187,2,7,"#6b4a30",WALL); for(x=36;x<104;x++) box(x,188+(hash(x,1)>.9?1:0),1,2,x%7?"#8a6240":"#6b4a30",WALL);
  for(x=430;x<474;x++){ box(x,196,1,6,(x*5)%9<2?"#5b3f2a":"#7d5a3c",WALL); box(x,196,1,1,"#a07a55",WALL); } box(428,197,3,5,"#c69a6b",WALL); })();

/* ---------- Bäume: R Helligkeitsstufe 0–5, G Schwingweite, B 1 Blatt / 2 Holz ---------- */
function leaf(B,cx,cy,rx,ry,amp,seed){ var n,h0; for(var y=-ry-1;y<=ry+1;y++,h0=null) for(var x=-rx-1;x<=rx+1;x++){ var X=cx+x|0,Y=cy+y|0,e=(x*x)/(rx*rx)+(y*y)/(ry*ry); if(e>1.02) continue; if(h0!==X>>1) n=hash((h0=X>>1)+seed,(Y>>1)+seed*3); if(e>1.02-n*.42) continue; var n2=hash(X+seed*7,Y); if(e<.7&&n2>.975) continue;
  var l=2.9-(x/rx)*1.1-(y/ry)*1.9+(n-.5)*1.7+(n2-.5)*.7; if(e>.72&&y>0) l-=.6; l=Math.max(0,Math.min(5,Math.round(l))); var o=B.d[((Y|0)*W+(X|0))*4+2]; B.p(X,Y,l*40,amp,(X>=0&&X<W&&(o===160||o===120))?120:80,255); } }
function wood(B,x0,y0,x1,y1,w,amp){ var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1); for(var i=0;i<=n;i++){ var x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,k=Math.max(1,Math.round(w)); for(var j=0;j<k;j++) B.p(Math.round(x-k/2)+j,Math.round(y),(j===0?4:j===k-1&&k>1?1:2+(hash(x|0,y|0)>.7?1:0))*40,amp,160,255); } }
function branch(B,x,y,a,l,w,d,s,amp,T){ var x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l; wood(B,x,y,x1,y1,w,amp); if(d===2&&hash(s,9)>.35||d===1) T.push([x1,y1]); if(d<=0||l<2.5) return; var k=2+(hash(s,d)>.62?1:0); for(var i=0;i<k;i++) branch(B,x1,y1,a+(i-(k-1)/2)*(.62+hash(s+i,d+3)*.42)+(hash(s,i+d)-.5)*.35,l*(.66+hash(s+i*3,d)*.16),w*.62,d-1,s*1.7+i+1,Math.min(255,amp+34),T); }
function oak(B,x,base,h,seed,dens){ var T=[]; branch(B,x,base,-Math.PI/2+(hash(seed,1)-.5)*.16,h*.34,Math.max(2,h/19),6,seed,14,T); T.sort(function(a,b){ return b[1]-a[1]; }); T.forEach(function(t,i){ if(hash(i,seed+2)<dens*.62){ var r=h*(.075+hash(i,seed)*.055); leaf(B,t[0],t[1],r*1.35,r,110+(hash(i,4)*60|0),seed+i); } }); }
{ let i,x; for(i=0;i<17;i++){ x=8+i*39+(hash(i,8)-.5)*22; oak(TB,x,G,118+hash(i,2)*48-(i>9?22:0),i+3,.95); yield; } for(i=0;i<60;i++) leaf(TB,i*11,G-10-hash(i,7)*10,9,9,40,i+90);
  yield; oak(TF,112,190,186,41,.8); oak(TF,634,192,190,57,.85); oak(TF,-6,196,170,66,.9);
  for(i=0;i<9;i++) leaf(TF,404+i*9,172-hash(i,6)*5,8,7+hash(i,3)*4,46,i+200); for(i=0;i<6;i++) leaf(TF,386+i*8,184+(i%2)*4-hash(i,6)*5,8,6+hash(i,3)*4,46,i+320); /*immergrün*/ for(i=0;i<5;i++) leaf(TF,494+i*12,174,9,6,40,i+230);  for(i=0;i<4;i++) leaf(TF,66+i*17,178,10,6,40,i+280); }

/* Eiche vor dem Klassenflügel mit Astloch */
yield; oak(TF,526,208,168,23,.82); (function(){ for(var y=-4;y<=4;y++) for(var x=-3;x<=3;x++){ var e=x*x/9+y*y/16; if(e<=1.05) TF.p(526+x,166+y,e>.6?40:0,0,160,255); } })();
/* Sträucher vor dem Klassenflügel sind immergrün */
(function(){ for(var y=150;y<196;y++) for(var x=376;x<570;x++){ var i=(y*W+x)*4; if(TF.d[i+3]&&(TF.d[i+2]===80||TF.d[i+2]===120)) TF.d[i+2]=60; } })();
/* ---------- Shader ---------- */
var VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
var FS=[
"precision highp float;",
"uniform vec2 R,C,P;uniform float T,L,S,N,Su,Rx,Ne;uniform float Bk;uniform vec4 Q[14],Z4[7];uniform vec2 At;uniform vec3 s0,s1,s2,Am,Sc;uniform vec3 F0,F1,F2,F3,F4,F5;uniform sampler2D tA,tM,tB,tF,tP;",
"const vec2 Z=vec2(640.,256.);const float Gd=176.;",
"float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}",
"float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
"float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}",
"float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float by(vec2 p){return b2(.5*p)*.25+b2(p)+.03;}",
"vec4 tx(sampler2D t,vec2 p){if(p.x<0.||p.y<0.||p.x>=Z.x||p.y>=Z.y)return vec4(0.);return texture2D(t,(floor(p)+.5)/Z);}",
"vec3 fol(float l){return l<.5?F0:l<1.5?F1:l<2.5?F2:l<3.5?F3:l<4.5?F4:F5;}",
"vec3 sky(vec2 p,float d){float t=clamp((p.y+150.)/(Gd+120.),0.,1.);t=floor(t*14.+d)/14.;vec3 c=t<.55?mix(s0,s1,t/.55):mix(s1,s2,(t-.55)/.45);",
" float w=fb(vec2(p.x*.011+T*.012,p.y*.032));float q=smoothstep(.0,1.,(150.-p.y)/160.);float k=w+.10*(d-.5);vec3 cl=mix(s2,vec3(1.),.45+.3*Su);if(k>.56)c=mix(c,cl,.42*q+.1);if(k>.63)c=mix(c,mix(cl,vec3(1.),.4),.6*q+.1);",
" if(N>.35&&k<.6){float st=h(floor(p)+3.);if(st>.9965&&p.y<130.)c+=N*(.45+.55*sin(T*1.6+st*4000.))*vec3(.9,.95,1.);}",
" vec2 m=p-vec2(438.,18.);float r=length(m);if(N>.5){c+=vec3(.55,.62,.8)*.22*N*exp(-r*.045);if(r<7.&&length(m-vec2(3.,-2.))>6.)c=vec3(.98,.96,.86);}return c;}",
/* Laub mit Wind: verschiebt ganze Pixel, nie Bruchteile */
"bool wd(vec4 b){return b.b>(S>2.5?.4:.5);}vec4 tree(sampler2D t,vec2 p,float k){float g=ns(vec2(p.x*.02-T*.55,p.y*.03+k))-.5;if(p.y<3.+(ns(vec2(p.x*.028,k))*.75+ns(vec2(p.x*.11,k))*.25)*30.)return vec4(0.);vec4 a=tx(t,p);float am=a.a>0.?a.g:.5;vec2 o=vec2(floor(g*am*7.*Rx+.5),floor((ns(vec2(T*.9+p.x*.05,p.y*.05))-.5)*am*2.4*Rx+.5));vec4 b=tx(t,p+o);if(b.a<.5||wd(b))b=a.a>.5&&wd(a)?a:b;",
" if(b.a>.5&&!wd(b)&&b.b>.28&&S>2.5){if(h(floor(p/2.)+k)<.994)b=wd(a)?a:vec4(0.);}return b;}",
"vec3 shade(vec4 b,float d){float l=floor(b.r*255./40.+.5);if(wd(b)){if(b.b<.5)l=1.;return mix(vec3(.17,.12,.11),vec3(.50,.40,.33),l/4.);}if(b.b<.28&&Ne<.5)return l<1.5?vec3(.10,.22,.15):l<2.5?vec3(.15,.31,.19):l<3.5?vec3(.21,.41,.23):l<4.5?vec3(.30,.52,.28):vec3(.44,.64,.36);return fol(l);}",
"float dap(vec2 p){float n=ns(p*vec2(.09,.16)+vec2(T*.10*Rx,T*.05*Rx))*.6+ns(p*vec2(.21,.33)-vec2(T*.13*Rx,0.))*.4;return smoothstep(.46,.58,n);}",
"vec4 fig(vec2 p,float ly){vec4 o=vec4(0.);for(int i=0;i<14;i++){vec4 q=Q[i];if(floor(q.w/2.)!=ly)continue;vec2 e=p-q.xy;if(e.x<0.||e.y<0.||e.x>=20.||e.y>=26.)continue;if(mod(q.w,2.)>.5)e.x=19.-e.x;vec4 c=texture2D(tP,(vec2(floor(q.z/16.)*20.,mod(q.z,16.)*26.)+floor(e)+.5)/At);if(c.a>.5)o=c;}return o;}",
"vec3 nc(float k){return k<.5?vec3(0.):k<1.5?vec3(.20,.92,1.):k<2.5?vec3(1.,.26,.66):k<3.5?vec3(.60,.34,1.):k<4.5?vec3(1.,.80,.26):vec3(.30,1.,.62);}",
"float nk(vec2 p){return floor(tx(tM,p).b*255./40.+.5);}",
"void main(){float hi=1.;vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float lu=0.,lr=0.;for(int i=0;i<7;i++){vec4 z=Z4[i];if(z.z<1.)continue;vec2 hf=z.zw*.5,m=z.xy+hf,e=f-m;float ro=min(hf.y,5.);vec2 q=abs(e)-hf+ro;float k=length(max(q,0.))+min(max(q.x,q.y),0.)-ro;if(k<0.){lu=1.;float bi=smoothstep(-6.,0.,k);f=floor(m+e/mix(1.7,1.05,bi*bi))+.5;lr=k>-1.05?(e.y<0.?1.:.55):k>-2.05&&e.y<0.?.22:0.;break;}}vec2 p=floor(f)+C;float d=by(p);vec3 c=sky(p,d);float em=0.;",
" vec4 b=tree(tB,p,1.);if(b.a>.5){hi=0.;vec3 q=shade(b,d)*mix(vec3(1.),Am,.85);c=mix(q,s2*.9,.30+.12*N);}",
" vec2 g=p;if(p.y>=Z.y)g.y=Z.y-1.-mod(p.y,7.);g.x=clamp(p.x,0.,Z.x-1.);vec4 a=tx(tA,g),m=tx(tM,g);float mt=floor(m.r*255./32.+.5),id=floor(m.g*255.+.5);",
" if(p.x<0.||p.x>=Z.x){if(p.y>=Gd){a=vec4(.36,.52,.24,1.);mt=3.;}else a.a=0.;}",
" if(a.a>.5){hi=0.;vec3 q=a.rgb;vec3 lit=q*Am;",
"  if(mt==1.){",/* Glas */
"   vec2 rp=vec2(p.x*.92+60.-(P.x-.5)*26.,p.y*.9+18.);vec3 rf=sky(vec2(p.x*1.3+90.-(P.x-.5)*40.,p.y-40.),d);vec4 rt=tree(tB,rp,2.);if(rt.a>.5)rf=mix(shade(rt,d)*Am,rf,.35);",
"   float gl=fract((p.x+p.y*.7)/150.-T*.018*Rx);float gs=step(gl,.10)*.22+step(abs(gl-.14),.012)*.22;",
"   float on;if(id==1.)on=smoothstep(.12,.6,L);else if(id<10.)on=smoothstep(.2,.7,L)*(.72+.28*step(.3,h(vec2(id,4.))));else on=step(h(vec2(id,9.)),.18+.5*step(.05,L)*step(L,.97)+.35*Ne)*smoothstep(.25,.6,L);",
"   vec4 fg=fig(p,1.);if(fg.a>.5)q=fg.rgb;",
"   vec3 inn=q*mix(Am*.62,vec3(1.32,1.05,.74),on);",
"   if(id>=100.)inn=mix(inn,vec3(1.,.83,.47)*(.86+.14*step(.5,fract(p.y/5.))),on*.72);if(id>=2.&&id<10.)inn=mix(inn,q*1.1+vec3(.42,.30,.12),on*.6);",
"   float kr=mix(id<10.&&id>1.?.30:.62,.14,max(on,N*.8));if(id==1.)kr=mix(.30,.12,max(on,N*.8));lit=mix(inn,rf*mix(vec3(1.),Am,.4),kr);em=on;",
"   if(Ne>.5){vec3 tn=id==1.?mix(vec3(1.,.30,.70),vec3(.25,.85,1.),smoothstep(190.,398.,p.x+sin(T*.4)*20.)):id<10.?mix(vec3(.45,.22,1.),vec3(1.,.30,.72),fract(p.y/72.)):nc(1.+floor(h(vec2(id,2.))*3.99));float lu=dot(q,vec3(.35,.5,.15));lit=mix(lit*.7,fg.a>.5?q*mix(vec3(.9),tn,.35):tn*(.25+lu*1.15),on*.92);}",
"  }else{float sh=dap(p+vec2(p.y*.7,0.));",
"   if(mt==3.||mt==4.){float dp=sh;if(p.y<Gd+5.)dp*=.35;lit=q*Am*mix(mt==4.?vec3(.78,.80,.88):vec3(.66,.70,.80),mt==4.?vec3(1.04,1.01,.95):vec3(1.10,1.05,.94),dp*Su+(1.-Su)*.55);if(mt==3.&&S>2.5)lit=mix(lit,vec3(.90,.92,.95)*(Am*.85+.08),step(.30,ns(p*.16)+.2*h(p)));if(mt==3.&&S>1.5&&S<2.5&&h(floor(p/vec2(2.,1.)))>.80)lit=mix(F3,F5,h(p))*Am;",
"    if(mt==4.&&S>2.5){float sn=ns(p*vec2(.16,.30))*.8+h(floor(p*vec2(.5,1.)))*.2;lit=mix(lit,vec3(.88,.91,.95)*(Am*.9+.05),step(p.y<201.?.78:.60,sn)*.42);}",
/* nasser Asphalt spiegelt die Lichter */
"    if(p.y<Gd+60.){float pl=mt==4.&&p.y<201.?1.:0.,sx=smoothstep(176.,214.,p.x)*(1.-smoothstep(372.,412.,p.x)),v=.72+.36*h(floor(vec2(p.x/11.,p.y*1.7/11.))+7.);vec3 lc=Ne>.5?mix(vec3(1.,.30,.70),vec3(.25,.85,1.),smoothstep(190.,398.,p.x)):vec3(1.,.72,.40);float fd=exp(-(p.y-Gd)*mix(.055,.030,pl));lit+=q*lc*v*sx*fd*L*mix(.45,1.05,pl);vec2 rp=vec2(floor(p.x/4.)*4.+2.,Gd-4.-(p.y-Gd)*.55);vec4 ra=tx(tA,rp);lit+=ra.rgb*mix(Am*.5,lc,L)*pl*sx*fd*(.06+.12*L)*v;}",
"   }else if(mt==2.){lit=q*Am*mix(vec3(.84,.86,.95),vec3(1.09,1.04,.95),(sh*.75+.25)*Su+(1.-Su)*.5);}",
"   else if(mt==5.||mt==6.)lit=q*Am;",
"   if(S>2.5&&mt!=3.&&mt!=4.){vec4 up=tx(tA,g-vec2(0.,1.)),u2=tx(tA,g-vec2(0.,2.));if(up.a<.5||(u2.a<.5&&h(vec2(g.x,3.))>.35))lit=vec3(.93,.96,1.)*mix(vec3(1.),Am,.8);}",
"  }c=lit;}",
" if(p.y<170.){vec4 sa=fig(p,5.);if(sa.a>.5)c=sa.rgb*(Am*.86+.14);} if(p.y<134.){vec4 da=fig(p,3.);if(da.a>.5)c=da.rgb*(Am*.86+.14);}vec4 ou=fig(p,2.);if(ou.a>.5){float hl=exp(-max(p.y-Gd,0.)*.05)*L*.5*step(190.,p.x)*step(p.x,398.);c=ou.rgb*(Am*.86+.14)+ou.rgb*vec3(1.,.7,.4)*hl;}else if(p.y>=Gd-1.){float sf=0.;for(int i=0;i<14;i++){vec4 q=Q[i];if(floor(q.w/2.)==2.&&abs(p.x-q.x-10.)<6.&&abs(p.y-q.y-24.5)<1.6)sf=1.;}c*=1.-.30*sf;}",
" if(Ne>.5){float k=nk(p);if(k>.5&&ou.a<.5)c=mix(nc(k),vec3(1.),.42);else{vec3 g2=vec3(0.);for(int i=0;i<12;i++){float a1=float(i)*2.399,r1=1.+float(i)*.95;vec2 o=floor(vec2(cos(a1),sin(a1))*r1+.5);float k2=nk(p+o);if(k2>.5)g2+=nc(k2)*exp(-r1*.24);}c+=g2*.17;if(dot(g2,vec3(1.))>.9)hi=0.;}}",
" vec4 t=tree(tF,p,5.);if(Bk<1.5)t.a=0.;if(Bk>2.5){float g3=mt==1.&&a.a>.5?(id<1.5?1.:id<10.?2.:3.):0.;gl_FragColor=vec4(floor(tx(tF,p).a>.5?1.+min(6.,floor(tx(tF,p).g*255./28.)):0.)/8.,g3/4.,(tx(tF,p).a>.5?(tx(tF,p).b>.55?3.:tx(tF,p).b>.4?2.:1.):0.)/4.,1.);return;}if(Bk>1.5&&t.a<.5){gl_FragColor=vec4(1.,0.,1.,1.);return;}if(t.a>.5){vec3 q=shade(t,d)*Am;q*=1.+.16*Su*(dap(p*1.3)-.4);if(S>2.5&&wd(t)){vec4 u=tx(tF,p-vec2(0.,1.));if(u.a<.5&&h(p)>.25)q=vec3(.90,.94,1.)*mix(vec3(1.),Am,.8);}c=q;em=0.;}{vec4 ei=fig(p,4.);if(ei.a>.5)c=ei.rgb*(Am*.86+.14);}",
/* Lichtschein der Halle */
" vec2 e1=max(abs(p-vec2(294.,159.))-vec2(104.,16.),0.),e2=max(abs(p-vec2(358.,98.))-vec2(26.,36.),0.);float gw=exp(-length(e1)*.055)*.5+exp(-length(e2)*.06)*.38;c+=mix(vec3(1.,.70,.34),vec3(.86,.30,.92),Ne)*gw*smoothstep(.15,.9,L)*(.42+.12*d)*(1.-em*.7);",
/* Sonnenstrahlen durch die Kronen */
" float ry=p.x*.55+p.y;float rn=ns(vec2(ry*.045,T*.06*Rx))*.7+ns(vec2(ry*.11,3.))*.3;float ra=smoothstep(.55,.85,rn)*Su*(1.-N)*smoothstep(260.,20.,p.y);c+=Sc*floor(ra*5.+d)/5.*.17;",
/* Blätter, Schnee, Blütenstaub */
" if(Bk<.5)for(int i=0;i<3;i++){float fi=float(i),z=26.-fi*6.;vec2 v=S>2.5?vec2(-2.-fi,6.+fi*3.):S>1.5?vec2(-9.-fi*4.,11.+fi*4.):vec2(-4.-fi,2.5);vec2 q=p-v*T*Rx+vec2(sin(T*.8*Rx+fi*2.+p.y*.03)*5.,fi*31.);vec2 ce=floor(q/z);float r=h(ce+fi*17.);vec2 o=floor(vec2(h(ce+2.),h(ce+5.))*(z-4.))+1.;vec2 l=floor(q-ce*z)-o;",
"  if(S>2.5){if(r>.82&&l.x>=0.&&l.y>=0.&&l.x<1.+step(1.5,fi)&&l.y<1.+step(1.5,fi))c=mix(c,vec3(.97,.98,1.)*mix(vec3(1.),Am,.5),.9);}",
"  else if(S>1.5){float ph=step(.5,fract(T*1.4*Rx+r*7.));if(r>.86&&l.x>=0.&&l.y>=0.&&l.x<2.+ph&&l.y<2.-ph+.01)c=mix(F3,F5,h(ce+9.))*mix(vec3(1.),Am,.8);}",
"  else if(r>.88&&l.x==0.&&l.y==0.)c=mix(c,S<.5?vec3(1.,.90,.94):vec3(1.,.97,.75),(.35+.5*Su)*(.5+.5*sin(T*2.+r*50.)));}",
" if(Bk<1.5&&Bk>.5&&hi>.5){gl_FragColor=vec4(1.,0.,1.,1.);return;}c=clamp(c,0.,1.);float q=22.;c=floor(c*q+d)/q;if(lu>.5){float g=dot(c,vec3(.3,.55,.15));c=mix(vec3(g),c,1.15);c=mix(c,Ne>.5?vec3(.07,.02,.18):vec3(.05,.09,.17),.50);c=mix(c,Ne>.5?vec3(.36,.90,1.):vec3(1.),lr*.85);}gl_FragColor=vec4(clamp(c,0.,1.),1.);}"].join("\n");

var gl=cv.getContext("webgl",{alpha:false,antialias:false,depth:false,powerPreference:"low-power"}); if(!gl){ cv.hidden=true; return; }
function sh(t,s){ var o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); return o; }
var U={},pg;
function baue(){ pg=gl.createProgram(); gl.attachShader(pg,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pg); }
function init(){ gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); var a=gl.getAttribLocation(pg,"a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  [["tA",A],["tM",M],["tB",TB],["tF",TF]].forEach(function(t,i){ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,t[1].d); [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST); }); [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE); }); gl.uniform1i(gl.getUniformLocation(pg,t[0]),i); });
  ["R","C","P","T","L","S","N","Su","Rx","Ne","At","s0","s1","s2","Am","Sc","F0","F1","F2","F3","F4","F5"].forEach(function(n){ U[n]=gl.getUniformLocation(pg,n); }); U.Q=gl.getUniformLocation(pg,"Q[0]"); U.Z4=gl.getUniformLocation(pg,"Z4[0]"); figTex(); }

function figTex(){ if(!atlas) return; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,atlas.w,atlas.h,0,gl.RGBA,gl.UNSIGNED_BYTE,atlas.d); [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST); }); [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE); }); gl.uniform1i(gl.getUniformLocation(pg,"tP"),4); gl.uniform2f(U.At,atlas.w,atlas.h); }
var atlas=null,kx; baue(); kx=gl.getExtension("KHR_parallel_shader_compile");

/* ---------- Figuren ---------- */
yield;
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
    else f=Math.floor(T*.8+i*2.3)%6; o.set([Math.round(x)-10,p.y-24,i+16*f,2*p.e+(re?1:0)],k*4); k++; }); L.sort(function(a,b){ return a[1]-b[1]; }); var q=new Float32Array(56); L.forEach(function(v,i){ q.set(v,i*4); }); gl.uniform4fv(U.Q,q); }

/* ---------- Tageszeit und Jahreszeit ---------- */
/* Stunde: Himmel oben/Mitte/Horizont · Umgebungslicht · Sonnenfarbe · Licht an · Nacht · Sonne */
var TAG=[[0,"#070b22","#131a3e","#27305c","#4a5590","#000000",.9,1,0],[5.5,"#0d1433","#2a2a58","#5a4470","#565c94","#000000",.8,.9,0],[7,"#3c5590","#c98f9b","#ffd0a0","#c9a8a8","#ffc890",.55,.1,.35],[8.5,"#4f93d6","#9cc9ea","#f3ead2","#f2ead8","#ffe6b0",.18,0,.9],[13,"#3a86d2","#86c0ea","#d8edf2","#ffffff","#fff2c8",.05,0,1],[16.5,"#4a8ad0","#a8cbe6","#f7e2bd","#fbead0","#ffe0a0",.12,0,.9],[18.5,"#3a4d90","#d07f7c","#ffbf78","#cda093","#ffb070",.6,.12,.35],[20,"#141c4a","#46407c","#a35f7c","#6d6a9e","#000000",1,.75,0],[22,"#080d28","#161e46","#2b3262","#4c5792","#000000",.95,1,0],[24,"#070b22","#131a3e","#27305c","#4a5590","#000000",.9,1,0]];
var LAUB=[["#1f3a22","#2f5a2c","#4a7d36","#6fa044","#9cc25a","#d3e28e"],["#16301f","#1f4428","#2d5c2f","#43783a","#649648","#97bb60"],["#3a1d18","#6a2f1c","#98491f","#c26b24","#df9634","#f4c95c"],["#2c2a2e","#3b3638","#4d4646","#63595a","#7d7272","#9a8f8c"]];
var NEON=["#06031c","#1d0a4a","#6a1674","#6f62b4"],NLAUB=["#070a22","#0d1738","#132a56","#1a4672","#2a7490","#56c8c6"];
function V3(n,c){ gl.uniform3f(U[n],c[0],c[1],c[2]); }
function f3(h){ return hx(h).map(function(v){ return v/255; }); }
function merk(){ try{ sessionStorage.setItem("glashalle",JSON.stringify({h:st.h,neon:st.neon})); }catch(e){} }
/* Beim Betreten eine zufällige Phase; auf dem Weg durch die Untermenüs bleibt sie */
var PHASEN=[7,9,12.5,16,18.4,19.7,22.5];
function wuerfeln(){ var i; do i=Math.floor(Math.random()*PHASEN.length); while(PHASEN[i]===st.h); return PHASEN[i]; }
var st={h:VOR.h,m:null,neon:VOR.neon,run:true,px:.5,tx:.5,zufall:Math.random(),gast:[Math.random()<SELTEN,Math.random()<SELTEN],N:0,S:0}; merk();
var ps=3,cw,ch,T=40,last=0,dirty=true;
function werte(){ var m=st.m||new Date().getMonth()+1,s=m===12||m<=2?3:m<=5?0:m<=8?1:2,i=0,h=st.h,v; while(i<TAG.length-2&&TAG[i+1][0]<=h) i++; var a=TAG[i],b=TAG[i+1],t=(h-a[0])/(b[0]-a[0]);
  function c(k){ var x=f3(a[k]),y=f3(b[k]); return x.map(function(q,j){ return q+(y[j]-q)*t; }); } function f(k){ return a[k]+(b[k]-a[k])*t; }
  v=st.neon?{s0:f3(NEON[0]),s1:f3(NEON[1]),s2:f3(NEON[2]),am:f3(NEON[3]),sc:[0,0,0],L:1,N:1,Su:0}:{s0:c(1),s1:c(2),s2:c(3),am:c(4),sc:c(5),L:f(6),N:f(7),Su:f(8)*(s===3?.6:1)}; v.S=s; v.std=st.neon?22:h; v.neon=st.neon; v.laub=(st.neon?NLAUB:LAUB[s]).map(hx); st.v=v; st.N=v.N; st.S=s; return v; }
function light(){ var v=werte(),s=v.S;
  V3("s0",v.s0); V3("s1",v.s1); V3("s2",v.s2); V3("Am",v.am); V3("Sc",v.sc); gl.uniform1f(U.L,v.L); gl.uniform1f(U.N,v.N); gl.uniform1f(U.Su,v.Su); gl.uniform1f(U.S,s); gl.uniform1f(U.Ne,st.neon?1:0); (st.neon?NLAUB:LAUB[s]).forEach(function(q,j){ V3("F"+j,f3(q)); });
  st.leute=besetzung(); atlas=figurenAtlas(st.leute,s===3); figTex(); document.documentElement.classList.toggle("neon",st.neon); dirty=true; }
var tcv=document.getElementById("titel"),titel=tcv?Titel(tcv):null,tz=0;
function size(){ var vw=document.documentElement.clientWidth,vh=window.innerHeight,start=document.body.classList.contains("home"),fx; handy=start&&vw<=600; ps=handy?document.getElementById("horizont").getBoundingClientRect().bottom>=400?3:2:vw<700?2:Math.max(3,Math.ceil(Math.max(vw/600,vh/420))); cw=Math.ceil(vw/ps); ch=Math.ceil(vh/ps); cv.width=cw; cv.height=ch; cv.style.width=cw*ps+"px"; cv.style.height=ch*ps+"px"; gl.viewport(0,0,cw,ch); gl.uniform2f(U.R,cw,ch);
  var el=document.getElementById("horizont"),pk=document.querySelector(".pagehead"),y=el?el.getBoundingClientRect().bottom+(window.scrollY||0):vw<1000&&pk?pk.getBoundingClientRect().bottom+(window.scrollY||0)+vh*.235:vh*.66; if(start) fx=vw<700?338:vw<1100?372:392; else fx=vw<1000?330:330-(vw*.76-vw/2)/ps; if(handy) fx=322; cx0=fx; cy0=G-Math.round(Math.min(handy?y-37*ps:y,vh*.86)/ps); schwenk(0); dirty=true; }
/* Handy: Die Szene ist breiter als der Bildschirm und lässt sich mit dem Finger verschieben */
var handy=false,cx0=0,cy0=0,cxd=0,cxv=0;
function schwenk(d){ cxd+=d; if(!handy) cxd=0; else cxd=Math.max(150+cw/2-cx0,Math.min(612-cw/2-cx0,cxd)); gl.uniform2f(U.C,Math.round(cx0+cxd-cw/2),cy0); }
function lupen(){ var o=new Float32Array(28),i=0; document.querySelectorAll(handy?".lupe,.subject-card":".lupe").forEach(function(e){ var b=e.getBoundingClientRect(); if(i<7&&b.width&&b.bottom>0) o.set([Math.round(b.left/ps),Math.round(b.top/ps),Math.round(b.width/ps),Math.round(b.height/ps)],4*i++); }); gl.uniform4fv(U.Z4,o); }
function bild(){ lupen(); gl.uniform1f(U.T,T); gl.uniform1f(U.Rx,1); gl.uniform2f(U.P,st.px,0); figuren(); gl.drawArrays(gl.TRIANGLES,0,3); if(titel&&(tz++%2===0||dirty)) titel(T,st.v); }
function draw(ts){ return; if(document.hidden||ts-last<31) return; var dt=Math.min(.1,(ts-last)/1000),mv=st.run&&!RM.matches; last=ts; if(!mv&&!dirty) return; if(mv) T+=dt; st.px+=(st.tx-st.px)*.08; if(handy&&Math.abs(cxv)>.05){ schwenk(cxv); cxv*=.9; } bild(); dirty=false; }
cv.addEventListener("webglcontextlost",function(e){ e.preventDefault(); }); cv.addEventListener("webglcontextrestored",function(){ baue(); init(); light(); size(); });
/* Titel schon zeichnen, während die Grafikkarte noch übersetzt */
if(titel) titel(T,werte());
while(kx&&!gl.isContextLost()&&!gl.getProgramParameter(pg,kx.COMPLETION_STATUS_KHR)) yield 20;
if(!gl.getProgramParameter(pg,gl.LINK_STATUS)){ cv.hidden=true; return; } init();
light(); size(); bild(); cv.style.visibility=""; VOR.weg(); window.addEventListener("resize",size); requestAnimationFrame(draw); setTimeout(size,300);
window.addEventListener("scroll",function(){ dirty=true; },{passive:true});
window.addEventListener("pointermove",function(e){ st.tx=e.clientX/window.innerWidth; });
(function(){ var x0=null,t0=0,weit=0; window.addEventListener("touchstart",function(e){ x0=handy&&e.touches.length===1?e.touches[0].clientX:null; weit=0; cxv=0; },{passive:true}); window.addEventListener("touchmove",function(e){ if(x0==null) return; var x=e.touches[0].clientX,d=(x0-x)/ps; weit+=Math.abs(d); x0=x; cxv=RM.matches?0:d; schwenk(d); dirty=true; },{passive:true}); window.addEventListener("touchend",function(){ x0=null; }); window.addEventListener("click",function(e){ if(weit>6){ e.preventDefault(); e.stopPropagation(); } weit=0; },true); })();
var lei=document.createElement("div"); lei.className="schalter"; lei.innerHTML='<button type="button" class="lupe" id="neon"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="mond" d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/><g class="sonne"><circle cx="12" cy="12" r="4.4"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/></g></svg></button><button type="button" class="lupe" id="pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="halt" d="M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z"/><path class="los" d="M7.5 4.2v15.6L20 12z"/></svg></button>'; document.body.appendChild(lei);
var nb=document.getElementById("neon"),pb=document.getElementById("pause"); function namen(){ nb.setAttribute("aria-pressed",String(st.neon)); nb.setAttribute("aria-label","Dunkles Design"); nb.title=st.neon?"Helles Design":"Dunkles Design"; pb.setAttribute("aria-label",st.run?"Bewegung anhalten":"Bewegung starten"); pb.title=pb.getAttribute("aria-label"); pb.classList.toggle("aus",!st.run); } namen(); if(RM.matches) pb.hidden=true;
nb.onclick=function(){ st.neon=!st.neon; namen(); merk(); light(); };
pb.onclick=function(){ st.run=!st.run; namen(); dirty=true; };
window.__bk=function(m,t,o,x,y,w,h){ st.m=m; st.neon=t==="n"; if(!st.neon) st.h=t; light(); cv.width=w; cv.height=h; gl.viewport(0,0,w,h); gl.uniform2f(U.R,w,h); gl.uniform2f(U.C,x,y); gl.uniform1f(U.T,40); gl.uniform1f(U.Rx,0); gl.uniform2f(U.P,.5,0); gl.uniform4fv(U.Q,new Float32Array(56)); gl.uniform4fv(U.Z4,new Float32Array(28)); gl.uniform1f(gl.getUniformLocation(pg,"Bk"),o); gl.drawArrays(gl.TRIANGLES,0,3); return cv.toDataURL("image/png"); };
window.__halle={st:st,neu:light,zeit:function(t){ T=t; dirty=true; },wuerfeln:function(){ st.h=wuerfeln(); merk(); light(); },mass:size,frame:function(t){ T=t; bild(); return cv.toDataURL("image/png"); },cam:function(x,y,w,h){ cv.width=w; cv.height=h; gl.viewport(0,0,w,h); gl.uniform2f(U.R,w,h); gl.uniform2f(U.C,x,y); }};
}
/* Seite schon beim Zeigen, Berühren oder Ansteuern einer Karte vorladen, Übersichten sofort: der Klick öffnet dann ohne Wartezeit auf den Server */
(function(){ function vor(a){ if(!a||a.origin!==location.origin||a.pathname===location.pathname||a.dataset.vor) return; a.dataset.vor=1;
  var l=document.createElement("link"); l.rel="prefetch"; l.href=a.href; document.head.appendChild(l); }
["pointerover","touchstart","focusin"].forEach(function(t){ addEventListener(t,function(e){ vor(e.target.closest&&e.target.closest('a[href$=".html"]')); },{passive:true}); });
addEventListener("load",function(){ setTimeout(function(){ document.querySelectorAll('a[href$="index.html"]').forEach(vor); },300); }); })();
/* erst die Seite zeigen, dann das Bild in kleinen Schritten aufbauen: Links bleiben jederzeit bedienbar */
(function(){ var an=0; function los(){ if(an++) return; setTimeout(function weiter(b){ var r=b.next(); if(!r.done) setTimeout(weiter,r.value||0,b); },0,halle()); }
try{ new PerformanceObserver(function(l){ if(l.getEntriesByName("first-contentful-paint").length) los(); }).observe({type:"paint",buffered:true}); }catch(e){}
addEventListener("load",function(){ setTimeout(los,600); }); })();
