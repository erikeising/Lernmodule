/* Pixelszene ohne Shader: rechnet direkt in eine kleine 2D-Leinwand. Stehendes wird behalten und nur zeilenweise erneuert; je Bild kommen Figuren, Spiegelung und Wetter dazu. */
function RZ(cv,ar){
var g=cv.getContext("2d",{alpha:false}),im,F,BG,WO,w=0,h=0,key="",pal="",ab=0,takt=0,RT=new Float32Array(256),PT=new Uint8Array(512),DI=[],i,j,FA=null,MI=null,far,mid,ST=null,SP=0,SH=0,GT=null,GN=-1,oc=new Float32Array(2),gw=new Float32Array(2),sn=gw,voll=new Uint8Array(200),SI=new Float32Array(256),wn=new Float32Array(2);
var z=11;function zuf(){z=z*16807%2147483647;return z/2147483647}for(i=0;i<256;i++){SI[i]=Math.sin(i/128*Math.PI);RT[i]=zuf();PT[i]=i}for(i=255;i>0;i--){j=zuf()*(i+1)|0;var t0=PT[i];PT[i]=PT[j];PT[j]=t0}for(i=0;i<256;i++)PT[i+256]=PT[i];
function b2(x,y){var v=(x&1)/2+(y&1)*.75;return v-Math.floor(v)}for(j=0;j<4;j++)for(i=0;i<4;i++)DI.push(b2(i>>1,j>>1)*.25+b2(i,j)+.03);
function hs(x,y){return RT[PT[PT[x&255]+(y&255)]]}
function ns(x,y){var i=Math.floor(x),j=Math.floor(y),f=x-i,k=y-j,a=PT[i&255],b=PT[i+1&255],q=j&255,s=j+1&255;f=f*f*(3-2*f);k=k*k*(3-2*k);var o=RT[PT[a+q]],u=RT[PT[a+s]];o+=(RT[PT[b+q]]-o)*f;u+=(RT[PT[b+s]]-u)*f;return o+(u-o)*k}
function fb(x,y){return ns(x,y)*.55+ns(x*2.1+7,y*2.1+7)*.3+ns(x*4.3+3,y*4.3+3)*.15}
function mi(a,b,t){return a+(b-a)*t}function mv(a,b,t){return[mi(a[0],b[0],t),mi(a[1],b[1],t),mi(a[2],b[2],t)]}function mo(a,b){return a-b*Math.floor(a/b)}function sm(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function pk(r,g,b){r=r<0?0:r>1?1:r;g=g<0?0:g>1?1:g;b=b<0?0:b>1?1:b;return(4278190080|(b*255+.5|0)<<16|(g*255+.5|0)<<8|(r*255+.5|0))>>>0}
var NC=[[1,.28,.66],[.22,.9,1],[.62,.36,1],[1,.8,.28]],BC=[[1,.84,.42],[1,.62,.36],[1,.92,.7],[.98,.72,.3]],E1=[1,1,1];
/* ungeübt = grau: dieselbe Farbe, entsättigt und dunkler */
function ab1(c,o,bo){var r=c[0]*bo,q=c[1]*bo,b=c[2]*bo;if(o)return pk(r,q,b);var l=r*.3+q*.55+b*.15;return pk(mi(l*.8,r,.42)*.86,mi(l*.86,q,.42)*.86,mi(l,b,.42)*.86)}
function mx(a,b,t){return pk(mi(a&255,b&255,t)/255,mi(a>>8&255,b>>8&255,t)/255,mi(a>>16&255,b>>16&255,t)/255)}
function ab2(c,o,bo){return o>0&&o<1?mx(ab1(c,0,bo),ab1(c,1,bo),o):ab1(c,o,bo)}
function wahl(E,n,o){var a=E[o>.5?1:0][n];return a&&o>0&&o<1?mx(E[0][n],E[1][n],o):a}
/* Kulisse 320 x 144: beim Bauen gerechnet, als Läufe "Farbe Länge" abgelegt */
function feld(a){var t=a.indexOf("|"),t=[a.slice(0,t),a.slice(t+1)],o=new Uint8Array(320*144),C=[null].concat(t[0].split(",").map(function(s){return[0,2,4].map(function(k){return parseInt(s.substr(k,2),16)/255})})),r=t[1],n=0,i=0,z=r.length;while(i<z){var f=r.charCodeAt(i)-40,l=0,c;i++;while(i<z&&(c=r.charCodeAt(i))>=93){l=l*32+c-93;i++}o.fill(f,n,n+=l||1)}return{o:o,C:C}}
function licht(P,f,an,o){var r=f[0],q=f[1],b=f[2],Am=P.Am,cy=q>=.68&&b>=.74&&r<=.72&&b-r>=.12?1:0,ye=r>=.8&&q>=.58&&b<=.48?1:0,c=[r*Am[0],q*Am[1],b*Am[2]];if(cy&&o&&!P.In&&!P.Uw&&!P.Sp&&an)c=mv(c,[mi(1,r,.25),mi(.78,q,.25),mi(.42,b,.25)],P.L);return ye?mv(c,[r*1.08,q*1.08,b*1.08],Math.max(P.L,.2)*.8):c}
function ebenen(P){var n=320*144,bo=P.Bo?.62:1,x,y,i,o,c,M1=[],M2=[],FO=far.o,MO=mid.o;if(!FA){FA=[new Uint32Array(n),new Uint32Array(n)];MI=[new Uint32Array(n),new Uint32Array(n)]}
 for(y=0;y<144;y++)for(x=0;x<320;x++){i=y*320+x;var a=FO[i],k,w0;if(a){k=a*2+(hs(x/26|0,y/22|0)>=.3?1:0);w0=M1[k];if(!w0)w0=M1[k]=[0,1].map(function(o){return ab1(mv(licht(P,far.C[a],k&1,o),P.s1,P.In?.18:.4),o,bo)});FA[0][i]=w0[0];FA[1][i]=w0[1]}
  a=MO[i];var e=0,rg=0;if(P.Ne){var l=MO[y*320+(x+319)%320],u=y?MO[i-320]:0;e=!a!==!l||!a!==!u;if(!e&&a&&(a!==l||a!==u)){var A=mid.C[a],L=mid.C[l],U=mid.C[u];e=Math.hypot(A[0]-L[0],A[1]-L[1],A[2]-L[2])+Math.hypot(A[0]-U[0],A[1]-U[1],A[2]-U[2])>=.3}rg=((x/53|0)+(y/60|0))%4}
  if(!a&&!e){MI[0][i]=MI[1][i]=0;continue}k=(a*2+(hs((x+99)/26|0,(y+99)/22|0)>=.3?1:0))*8+rg*2+(e?1:0);w0=M2[k];if(!w0)w0=M2[k]=[0,1].map(function(o){c=mv(licht(P,mid.C[a]||[0,0,0],k>>3&1,o),P.s1,.06);if(P.Ne){var K=NC[rg],q=.35*c[0]+.5*c[1]+.15*c[2];c=e?[K[0]*.9,K[1]*.9,K[2]*.9]:mv([c[0]*.42,c[1]*.3,c[2]*.72],mv([.1,.04,.26],K,.18+q*.3),.55)}return ab1(c,o,bo)});MI[0][i]=w0[0];MI[1][i]=w0[1]}}
/* Boden, der an der Welt hängt: einmal als Streifen */
function boden(P){var k=P.Gk,x,y,o,c,g0=P.g0,g1=P.g1,g2=P.g2,Am=P.Am,bo=P.Bo?.6:1;SP=k===0?468:k===3?464:k===4?480:476;SH=k===0?9:k===1?0:h;ST=[new Uint32Array(SP*SH),new Uint32Array(SP*SH)];var v=function(a,b){return[a[0]*b[0],a[1]*b[1],a[2]*b[2]]},s=function(a,b){return[a[0]*b,a[1]*b,a[2]*b]};
 for(y=0;y<SH;y++)for(x=0;x<SP;x++){var t,q,r,ex,ey;
  if(k===0){c=y<=3?g1:g0;c=y>=3?g0:g1;if(y<1)c=mv(g0,E1,.4);if((x+3)%26<1&&y>3)c=s(c,.72);if(y>=8)c=s(c,.6);c=v(c,Am)}
  else if(k===2){var pa=11+Math.floor(ns(x*.06,1)*5);if(y<pa){c=ns(x*.45,y*.45)>=.62?g1:mv(g1,[.8,.68,.48],.55);if(y<1)c=mv(c,E1,.3);if(y>pa-2)c=s(c,.82)}else{var tf=ns(x*.5,Math.floor(y/6)*3),st=y/6%1,b=mv(g0,s(g0,.62),Math.min(1,(y-pa)*.01));c=s(b,.92+.16*ns(x*.16,y*.16));if(tf>.55&&st<tf-.35)c=s(b,1.22);if(tf>.75&&st>.7)c=s(b,.72);q=Math.floor(x/17);r=Math.floor(y/13);if(hs(q+9,r+9)>.62){ex=x-q*17-4-hs(q,r)*8;ey=y-r*13-4-hs(q+3,r+3)*5;t=Math.hypot(ex,ey);if(t<1.7)c=t<=.8?[1,.95,.7]:g2}}c=v(c,Am)}
  else if(k===3){t=Math.sin(y*.55+ns(x*.03,y*.05)*9);c=s(mv(g0,g1,Math.min(1,y*.012)),1+(t>=.55?.07:0)-(t<=-.7?.06:0));q=Math.floor(x/29);r=Math.floor(y/15);if(hs(q+5,r+5)>.7){ex=x-q*29-6-hs(q,r)*16;ey=y-r*15-7;if(Math.hypot(ex,ey*1.5)<2.4)c=mv(g2,E1,.35)}if(y<1)c=mv(c,E1,.4);c=v(c,Am)}
  else if(k===4){c=mv([.95,.97,1],[.7,.8,.95],Math.min(1,y*.014));t=ns(x*.035,y*.12);if(t>.62)c=s(c,.95);if(t<.3)c=mv(c,E1,.6);if(hs(x,y)>.992)c=E1;c=v(c,mv(E1,Am,.85))}
  else{r=Math.floor(y/7);t=x+r%2*7;c=s(mv(g0,g1,Math.min(1,.2+y*.012)),.88+.2*hs(Math.floor(t/14)%34,r));if(y%7<1||t%14<1)c=s(c,.72);if(y<1)c=mv(g0,E1,.4);c=v(c,Am)}
  if(P.Ne){t=.35*c[0]+.5*c[1]+.15*c[2];c=mv([.07,.02,.2],[.45,.16,.62],t);if(y<1)c=NC[0]}
  for(o=0;o<2;o++)ST[o][y*SP+x]=ab1(c,o,bo)}}
function ca(x){var t=x/120;t-=Math.floor(t);return Math.floor(-74+t*(1-t)*40)}
/* Schein der Lichterkette: wiederholt sich alle 480 Bildpunkte */
function schein(P){GN=P.Ne;GT=new Float32Array(240*105*3);var L=new Float32Array(9e3),q;for(q=0;q<9e3;q++){var r=Math.sqrt(q);L[q]=Math.exp(-r*.105)*.62+Math.exp(-r*.036)*.13}for(var x=0;x<240;x++)for(var k=Math.floor(x/12)-2,n=k+5;k<n;k++){var X=k*24+12,b=(P.Ne?NC:BC)[(k+20)%4],Y=ca(X)+4,d=(x*2+.5-X)*(x*2+.5-X);for(var y=0;y<105;y++){var e=y*2-149.5-Y,f=d+e*e|0;if(f>=9e3)continue;var v=L[f],o=(y*240+x)*3;GT[o]+=b[0]*v;GT[o+1]+=b[1]*v;GT[o+2]+=b[2]*v}}}
function lamp(P,k){if(k<0)return 0;var b=Math.floor(k/10);return(P.B[b]||0)*10+.01>=k%10+.99?1:0}
function si(a){return SI[a*40.7437&255]}
function spalten(P){for(var x=0;x<w;x++){sn[x]=Math.sin((x+P.cx)*.05)*2;var X=x+P.cx,t=X/240,b=Math.floor(t);oc[x]=X<0?1:sm(-.03,.03,(P.B[b]||0)-(t-b));var u=(X-12)/24,k=Math.floor(u);gw[x]=mi(lamp(P,k),lamp(P,k+1),u-k)}}
var gr=[0,0,0];
function zeile(j,P){var y=j-P.hy,T=P.T,x,o,c,r,q,b,d,l,X,v,A=((.3+.62*P.L)*1.02+(P.Ne?.12:0))*255,gy=y+150,G=gy>=0&&gy<210?(gy>>1)*240:-1,Am=P.Am,bo=P.Bo?(y<0?.62:.6):1,dr=(j&3)*4,z0=j*w;
 if(y<0){var s0=P.s0,s1=P.s1,s2=P.s2,tt=Math.max(0,Math.min(1,(y+h*.66)/(h*.66))),wx=Math.floor(P.cx*.1+T*1.4),cl=mv(s2,E1,.5+.35*P.Su),ch=mv(cl,E1,.5*P.Su),wol=!P.In&&!P.Uw,sx=w*P.Ax,sy=Math.max(26,P.hy-150),fo=Math.floor(P.cx*.25),mw=Math.floor(P.cx*.62),fy=y+144,my=fy;if(P.In&&fy<0)fy=mo(fy,72);var fr=fy>=0?fy*320:-1,mr=my>=0?my*320:-1,sc=Math.floor(P.cx*.05),S=[0,0,0,0,0,0].map(function(){return 0}),k,K=[];
  /* 18 Stufen: höchstens zwei Farben je Zeile */
  for(k=0;k<2;k++){l=(Math.floor(tt*18)+k)/18;K.push(l<.55?mv(s0,s1,l/.55):mv(s1,s2,(l-.55)/.45))}var fr18=tt*18-Math.floor(tt*18);
  if(wol)for(k=0;k<=(w>>2)+1;k++)wn[k]=P.Sp?fb((k*4+sc)*.012,y*.02):fb((k*4+wx)*.013+61.7,y*.04+23);
  for(x=0;x<w;x++){d=DI[dr+(x&3)];o=oc[x];c=0;if(mr>=0)c=wahl(MI,mr+mo(x+mw,320),o);if(!c&&fr>=0)c=wahl(FA,fr+mo(x+fo,320),o);
   if(!c){var Q=K[fr18+d>=1?1:0];r=Q[0];q=Q[1];b=Q[2];if(wol){v=wn[x>>2];v+=(wn[(x>>2)+1]-v)*(x&3)/4;
      if(P.Sp){if(v>.55){r=mi(r,.45,.22);q=mi(q,.25,.22);b=mi(b,.62,.22)}if(v>.66){r=mi(r,.75,.16);q=mi(q,.38,.16);b=mi(b,.7,.16)}}else{if(v>.53){l=v>.565?.44:.2;r=mi(r,cl[0],l);q=mi(q,cl[1],l);b=mi(b,cl[2],l)}if(v>.64){r=mi(r,ch[0],.55);q=mi(q,ch[1],.55);b=mi(b,ch[2],.55)}}
      if(P.N>.3&&hs(x+sc,j)>.9961&&PT[(x+sc)*7+j*13&255]>60){l=P.N*(.55+.4*Math.sin(T*1.6+x*7+j*3));r+=l;q+=l;b+=l}
      if(!P.Sp){var ax=x-sx,ay=j-sy,m=ax*ax+ay*ay;if(m<121){l=P.N>.5&&(ax-4)*(ax-4)+(ay+3)*(ay+3)<81?.62:1;r=mi(1,.93,P.N)*l;q=mi(.93,.94,P.N)*l;b=mi(.72,.9,P.N)*l}else if(m<8e3){l=Math.exp(-(Math.sqrt(m)-11)*.06)*.22*(1-P.N*.6);r+=l;q+=.8*l;b+=.5*l}}}
     else if(P.Uw){l=(x+j*.45);v=Math.sin(l*.05+T*.25)+Math.sin(l*.023-T*.17)-.7;if(v>0){v*=.13*(1-tt*.7);r+=.5*v;q+=.9*v;b+=.85*v}}
     gr[0]=r;gr[1]=q;gr[2]=b;c=ab2(gr,o,bo)}
   WO[z0+x]=c;X=x+P.cx;
   if(y>-76){l=mo(X+1,120);if(l<3)c=l<1?P.pf[0]:P.pf[1];else if(ca(X)===y)c=P.pf[2]}
   BG[z0+x]=c}
  /* Birnen */
  for(k=Math.max(0,Math.floor((P.cx-4)/24)),l=Math.ceil((P.cx+w+4)/24);k<=l;k++){var bx=k*24+12,by=ca(bx)+4,ey=y-by;if(ey<-4||ey>3)continue;var an=lamp(P,k),bf=(P.Ne?NC:BC)[k%4];for(v=-3;v<4;v++){x=bx+v-P.cx;if(x<0||x>=w)continue;var ra=Math.sqrt(v*v+ey*ey);if(ey<-2&&v===0)BG[z0+x]=P.pf[2];else if(ra<3.1)BG[z0+x]=an?(ra<=1.5?pk(mi(bf[0],1,.8),mi(bf[1],1,.8),mi(bf[2],1,.8)):pk(bf[0],bf[1],bf[2])):P.pf[3]}}}
 else{k=P.Gk;var ve=k===0?y-9:y,R=(P.hy-1-Math.floor(k===0?(ve+1)*1.15:ve+1)),hat=(k===0&&ve>=0||k===1),rz=Math.max(0,R)*w,f,W=null;
  if(k===1){var pz=1+y*.035,qy=Math.log2(1+y*.09)*18,li=mo(qy,11)<=.7,ro=Math.floor(qy/11);b=mv(P.g0,P.g1,Math.min(1,.35+y*.012));var B1=[b[0]*Am[0],b[1]*Am[1],b[2]*Am[2]],mix=.34*Math.exp(-y*.012)}
  else if(k===0&&ve>=0){f=.42+Math.min(.3,ve*.004);W=[0,1,2,3].map(function(d){var e=mv(P.w0,P.w1,Math.min(1,Math.floor(ve/9+d/4+.1)*.13));return[e[0]*mi(1,Am[0],.8),e[1]*mi(1,Am[1],.8),e[2]*mi(1,Am[2],.8)]});for(v=0;v<=(w>>2)+1;v++)wn[v]=ns((v*4+P.cx+Math.floor(T*2.4))*.09,ve*.55-T*.22);var gl=mv(P.s2,E1,.5)}
  else if(P.Uw)for(v=0;v<=(w>>2)+1;v++){X=v*4+P.cx;wn[v]=ns(X*.13+T*.16,y*.13+T*.16)+ns(X*.17-T*.13,y*.17-T*.13)}
  var ng=P.Ne&&k>0,nz=1+y*.03,nl=ng&&mo(Math.log2(1+y*.1)*17,12)<=.8;
  for(x=0;x<w;x++){d=DI[dr+(x&3)];o=oc[x];X=x+P.cx;
   if(!hat){c=wahl(ST,(y<SH?y:SH-1)*SP+mo(X,SP),o);if(P.Uw){v=wn[x>>2];v+=(wn[(x>>2)+1]-v)*(x&3)/4;v=Math.abs(v-1);if(v<.06){v=sm(.06,0,v)*.4*bo*(o?1:.6);c=pk((c&255)/255+.35*v,(c>>8&255)/255+.75*v,(c>>16&255)/255+.7*v)}}}
   else{if(k===1){q=(x-w*.2)/pz+P.cx*.8;l=(li||mo(q,34)<=1?.72:1)*(hs(Math.floor(q/34),ro)>.6?.93:1);c=WO[rz+x];if(y<1){gr[0]=mi(P.g0[0],1,.45)*Am[0];gr[1]=mi(P.g0[1],1,.45)*Am[1];gr[2]=mi(P.g0[2],1,.45)*Am[2]}else{gr[0]=mi(B1[0]*l,(c&255)/255,mix);gr[1]=mi(B1[1]*l,(c>>8&255)/255,mix);gr[2]=mi(B1[2]*l,(c>>16&255)/255,mix)}}
     else{l=Math.floor(si(ve*.9-T*1.5+sn[x])*(1+ve*.045)+.5)+x;l=l<0?0:l>=w?w-1:l;c=WO[rz+l];Q=W[d*4|0];gr[0]=mi((c&255)/255,Q[0],f);gr[1]=mi((c>>8&255)/255,Q[1],f);gr[2]=mi((c>>16&255)/255,Q[2],f);v=wn[x>>2];v+=(wn[(x>>2)+1]-v)*(x&3)/4;if(v>.8){gr[0]=mi(gr[0],gl[0],.55);gr[1]=mi(gr[1],gl[1],.55);gr[2]=mi(gr[2],gl[2],.55)}}
     if(P.Ne){v=.35*gr[0]+.5*gr[1]+.15*gr[2];gr[0]=mi(.07,.45,v);gr[1]=mi(.02,.16,v);gr[2]=mi(.2,.62,v);if(y<1){gr[0]=1;gr[1]=.28;gr[2]=.66}}
     c=ab2(gr,o,bo)}
   if(ng&&y>0&&(nl||mo((x-w*.2)/nz+P.cx*.8,30)<=1)){l=o?.42:.2;c=pk(mi((c&255)/255,.22,l),mi((c>>8&255)/255,.9,l),mi((c>>16&255)/255,1,l))}
   BG[z0+x]=c}}
 if(G>=0)for(x=0;x<w;x++){v=gw[x]*A;if(v<=0)continue;i=(G+(mo(x+P.cx,480)>>1))*3;c=BG[z0+x];r=(c&255)+GT[i]*v;q=(c>>8&255)+GT[i+1]*v;b=(c>>16&255)+GT[i+2]*v;BG[z0+x]=(4278190080|(b>255?255:b)<<16|(q>255?255:q)<<8|(r>255?255:r))>>>0}}
function wetter(P){var W=P.Wx;if(!W)return;var T=P.T,Am=P.Am;for(var i=0;i<3;i++){var z=(W===1?21:W<4?46:W===4?52:38)-i*4,vx=W===1?-2-i:W<4?-14-i*5:W===4?0:W===5?3:4*Math.sin(T*.3+i),vy=W===1?6+i*3:W<4?12+i*5:W===4?-16-i*8:W===5?-2-i:2,ox=Math.floor(P.cx*(.5+i*.2)-vx*T),oy=Math.floor(-P.hy*(.5+i*.2)-vy*T),s=W===1?1+(i>1):W===2?3:W===3?2:W===4?5:W===5?1:2;
 for(var cy=Math.floor(oy/z);cy*z<oy+h;cy++)for(var c0=Math.floor(ox/z);c0*z<ox+w;c0++){var r=hs(c0+i*17,cy+i*17);if(r<=(W===1?.82:.45))continue;var X=c0*z+Math.floor(hs(c0+2+i*9,cy+2+i*9)*(z-10)+2+2*Math.sin(T*.9+r*40))-ox,Y=cy*z+Math.floor(hs(c0+5+i*9,cy+5+i*9)*(z-6))-oy,c=null,a=1;
  if(W===1){c=[.97,.98,1];a=.5+.2*i}else if(W===2){c=r>.8?[.86,.34,.16]:r>.62?[.94,.62,.16]:[.7,.44,.18];c=[c[0]*mi(1,Am[0],.7),c[1]*mi(1,Am[1],.7),c[2]*mi(1,Am[2],.7)]}else if(W===3){c=r>=.75?E1:[1,.72,.82];c=[c[0]*mi(1,Am[0],.6),c[1]*mi(1,Am[1],.6),c[2]*mi(1,Am[2],.6)]}else if(W===4){c=[.82,1,.98];a=.75}else if(W===5){a=.5+.5*Math.sin(T+r*40);c=[.3,.26,.16]}else{a=Math.max(0,Math.sin(T*1.7+r*50));c=[.92,1,.45]}
  for(var y=0;y<s;y++)for(var x=0;x<s;x++){var px=X+x,py=Y+y;if(px<0||py<0||px>=w||py>=h)continue;if(W===2&&(y>1||Math.abs(x-y)>=2)||W===3&&x+y>=2.5)continue;if(W===4){var e=Math.hypot(x-2,y-2);if(!(e<2.6&&e>1.4||Math.hypot(x-1,y-1)<.5))continue}if(W===6&&(py>=P.hy||py<=P.hy-70))continue;var n=py*w+px,o=F[n],R=(o&255)/255,G=(o>>8&255)/255,B=(o>>16&255)/255;F[n]=W===5?pk(R+c[0]*a,G+c[1]*a,B+c[2]*a):pk(mi(R,c[0],a),mi(G,c[1],a),mi(B,c[2],a))}}}}
return{groesse:function(a,b){if(a===w&&b===h)return;w=a;h=b;cv.width=w;cv.height=h;im=g.createImageData(w,h);F=new Uint32Array(im.data.buffer);BG=new Uint32Array(w*h);WO=new Uint32Array(w*h);oc=new Float32Array(w);gw=new Float32Array(w);sn=new Float32Array(w);wn=new Float32Array((w>>2)+3);key=pal="";ST=null},
bild:function(P,qc,lauf){var j,x;if(!far){far=feld(ar[0]);mid=feld(ar[1]);ar=null}P.s1=P.s1;
 var p1=[P.s1,P.Am,P.L].map(function(a){return(a.map?a:[a]).map(function(q){return Math.round(q*60)})}).join()+P.Ne+P.Bo;if(p1!==pal){pal=p1;ebenen(P);boden(P);var A6=function(r,q,b){return pk(r*mi(1,P.Am[0],.6),q*mi(1,P.Am[1],.6),b*mi(1,P.Am[2],.6))};P.pf=this.pf=[A6(.42,.38,.46),A6(.24,.21,.3),pk(.16,.13,.22),A6(.34,.32,.42)];key=""}P.pf=this.pf;if(GN!==P.Ne)schein(P);
 var k1=[P.cx,P.hy,P.s0.map(function(q){return Math.round(q*60)}),P.B.map(function(q){return Math.round(q*300)})].join();
 if(k1!==key){key=k1;spalten(P);for(j=0;j<h;j++)zeile(j,P)}else if(lauf){var n=Math.ceil(h/30);while(n--){zeile(ab%h,P);ab=(ab+1)%h}if((P.Gk===0||P.Uw)&&++takt%3===0)for(j=Math.max(0,P.hy);j<h;j++)zeile(j,P)}
 F.set(BG);
 /* Figuren und Aufbauten */
 var y0=Math.max(0,P.hy-176),y1=Math.min(h,P.hy+12),D=qc.getImageData(0,y0,w,Math.max(1,y1-y0)).data,t=P.Ne?.25:.45,t0=mi(1,P.Am[0],t),t1=mi(1,P.Am[1],t),t2=mi(1,P.Am[2],t),i=0,a,c,o,v,l;
 for(j=y0;j<y1;j++){l=j-P.hy+150;l=l>=0&&l<210?(l>>1)*240:-1;voll[j-y0]=0;for(x=0;x<w;x++,i+=4){a=D[i+3];if(a<26)continue;voll[j-y0]=1;o=j*w+x;if(a>127){var r=D[i]*t0,q=D[i+1]*t1,b=D[i+2]*t2;if(l>=0&&gw[x]>0){v=(l+(mo(x+P.cx,480)>>1))*3;c=gw[x]*41;r+=GT[v]*c;q+=GT[v+1]*c;b+=GT[v+2]*c}F[o]=(4278190080|(b>255?255:b)<<16|(q>255?255:q)<<8|(r>255?255:r))>>>0}else{a/=255;c=F[o];F[o]=pk(mi((c&255)/255,D[i]/255/a,a),mi((c>>8&255)/255,D[i+1]/255/a,a),mi((c>>16&255)/255,D[i+2]/255/a,a))}}}
 /* Spiegelung */
 var k=P.Gk;if(k===0||k===1||k===5)for(j=P.hy+(k===0?9:0);j<h;j++){var ve=j-P.hy-(k===0?9:0),m=P.hy-1-Math.floor(k===0?(ve+1)*1.15:k===1?ve+1:ve);if(m<y0)break;if(m>=y1||!voll[m-y0])continue;var st=k===5?.1:.9*(k===1?.34*Math.exp(-ve*.012):.58-Math.min(.3,ve*.004)),e=k===5?1:.45;for(x=0;x<w;x++){v=x;if(k===0){v=x+Math.floor(si(ve*.9-P.T*1.5+sn[x])*(1+ve*.045)+.5);if(v<0||v>=w)continue}i=((m-y0)*w+v)*4;if(D[i+3]<128)continue;o=j*w+x;c=F[o];F[o]=pk(mi((c&255)/255,D[i]/255*mi(1,P.Am[0],e),st),mi((c>>8&255)/255,D[i+1]/255*mi(1,P.Am[1],e),st),mi((c>>16&255)/255,D[i+2]/255*mi(1,P.Am[2],e),st))}}
 wetter(P);g.putImageData(im,0,0)}}}
/* Ende Pixelszene */
