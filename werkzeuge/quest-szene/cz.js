/* Turmszene ohne Shader: Himmel und Stadt werden behalten, der Turm achtmal je Sekunde erneuert, Figuren und Schnee je Bild. */
function CZ(cv){
var g=cv.getContext("2d",{alpha:false}),im,F,H,Z,w=0,h=0,key="",tk="",RT=new Float32Array(256),PT=new Uint8Array(512),DI=[],i,j,ST=[],WN;
var z=11;function zuf(){z=z*16807%2147483647;return z/2147483647}for(i=0;i<256;i++){RT[i]=zuf();PT[i]=i}for(i=255;i>0;i--){j=zuf()*(i+1)|0;var t0=PT[i];PT[i]=PT[j];PT[j]=t0}for(i=0;i<256;i++)PT[i+256]=PT[i];
function b2(x,y){var v=(x&1)/2+(y&1)*.75;return v-Math.floor(v)}for(j=0;j<4;j++)for(i=0;i<4;i++)DI.push(b2(i>>1,j>>1)*.25+b2(i,j)+.03);
function hs(x,y){return RT[PT[PT[x&255]+(y&255)]]}
function ns(x,y){var i=Math.floor(x),j=Math.floor(y),f=x-i,k=y-j,a=PT[i&255],b=PT[i+1&255],q=j&255,s=j+1&255;f=f*f*(3-2*f);k=k*k*(3-2*k);var o=RT[PT[a+q]],u=RT[PT[a+s]];o+=(RT[PT[b+q]]-o)*f;u+=(RT[PT[b+s]]-u)*f;return o+(u-o)*k}
function fb(x,y){return ns(x,y)*.55+ns(x*2.1+7,y*2.1+7)*.3+ns(x*4.3+3,y*4.3+3)*.15}
function mi(a,b,t){return a+(b-a)*t}function mv(a,b,t){return[mi(a[0],b[0],t),mi(a[1],b[1],t),mi(a[2],b[2],t)]}function mo(a,b){return a-b*Math.floor(a/b)}function sm(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function pk(r,g,b){r=r<0?0:r>1?1:r;g=g<0?0:g>1?1:g;b=b<0?0:b>1?1:b;return(4278190080|(b*255+.5|0)<<16|(g*255+.5|0)<<8|(r*255+.5|0))>>>0}
var NC=[[1,.28,.66],[.22,.9,1],[.62,.36,1],[1,.8,.28]],E1=[1,1,1];

function ml(a,b){return[a[0]*b[0],a[1]*b[1],a[2]*b[2]]}function mc(c,f){return[c[0]*f,c[1]*f,c[2]*f]}function p3(c){return pk(c[0],c[1],c[2])}
function plus(c,r,q,b){r+=c&255;q+=c>>8&255;b+=c>>16&255;return(4278190080|(b>255?255:b)<<16|(q>255?255:q)<<8|(r>255?255:r))>>>0}
/* Himmel: 17 Stufen mal 4 Wolkenstärken */
var HF=[],HP=new Uint32Array(80);
function himmel(P){var cl=mv(P.s2,E1,.55+.35*P.Su),c2=mv(cl,E1,.5*P.Su);for(var n=0;n<18;n++){var t=n/16,c=t<.55?mv(P.s0,P.s1,t/.55):mv(P.s1,P.s2,Math.min(1,(t-.55)/.45));for(var k=0;k<4;k++){HF[n*4+k]=c;HP[n*4+k]=p3(c);c=k===0?mv(c,cl,.2):k===1?mv(c,cl,.32):mv(c,c2,.6)}}}
function stufe(v){return v>.52?v>.555?v>.63?3:2:1:0}
/* Häuserreihe: je Bildspalte Farben und Fensterraster */
function reihe(off,B,hi,sd,far,P){var K=new Int32Array(w),I=new Int32Array(w),Y=new Int32Array(w),C=[],lk=null,last=null,wa=ml([.2,.29,.45],mv(E1,P.Am,.7));wa=mv(wa,P.s1,.3);var wl=mv(wa,[1,.8,.46],Math.min(1,P.L*1.2));wa=p3(mv(P.s2,wa,.8));wl=p3(mv(P.s2,wl,.8));
 for(var x=0;x<w;x++){var X=x+off,k=Math.floor(X/B),e=X-k*B,r=hs(k,sd),q=Math.floor(hi*(.45+r*.75)/6)*6,n0=Math.floor(hs(k,sd+2)*4),b;K[x]=k;Y[x]=e<n0?-9999:q;I[x]=e-n0;var zo=far?(e>14?1:0):(e>22?2:e<6?1:0),id=k+"/"+zo;if(id!==lk){lk=id;if(far){b=mv(P.s2,ml(mv([.38,.47,.66],[.52,.56,.7],r*.8>=.5?1:0),mv(E1,P.Am,.8)),.52);if(zo)b=mc(b,.93);last=[p3(b),p3(b),p3(b),p3(mc(b,.92)),p3(mv(mc(b,.92),[1,.82,.5],P.L*.75))]}else{var u=r*.8*7.3;u-=Math.floor(u);b=ml(u<.27?[.8,.5,.4]:u<.52?[.95,.89,.77]:u<.76?[.45,.56,.76]:[.42,.68,.7],P.Am);b=mc(b,zo===2?.8:zo?1.05:1);var f=function(c){return p3(mv(P.s2,c,.8))};last=[f(b),f(mc(b,.92)),f(mv(b,E1,.4)),wa,wl]}}C[x]=last}
 return{K:K,I:I,Y:Y,C:C,sd:sd}}
function haus(o,x,yy,gr){var H0=o.Y[x];if(yy>H0)return 0;var c=o.C[x],ex=o.I[x]%5,gy=Math.floor(yy/6),ey=yy-gy*6;if(ex>=1&&ex<=3&&ey>=2&&ey<=4&&gy*6+6<=H0)return hs(Math.floor(o.I[x]/5)+o.K[x]*7,gy*3+o.sd)>=gr?c[4]:c[3];return yy+2>H0?c[2]:ey===0?c[1]:c[0]}
function stadt(P){var cx=P.cx,cy=P.cy,rx=cx+w*.5,ry=cy+h*.62,ax=Math.floor(rx*.78),ay=Math.floor(ry*.88),bx=Math.floor(rx*.55),by=Math.floor(ry*.66),far=reihe(cx-ax+400,21,132,1,1,P),nah=reihe(cx-bx+913,31,86,7,0,P),gr=1-.42*P.L,zug=Math.floor(P.T*3.3),wy=Math.floor(cy*.5),x,y,o=0,c,k,Am=P.Am,A8=mv(E1,Am,.8),A9=mv(E1,Am,.9);
 var nb=mv(P.s2,ml([.4,.47,.62],A8),.55),nr=ml([.85,.35,.28],Am),bo=[],GH=new Int32Array(w),GR=[[.17,.34,.24],[.32,.52,.28],[.55,.7,.36]].map(function(c){return p3(ml(c,A9))}),wl=new Float32Array(w),gx=new Float32Array(w);
 var b0=[.66,.66,.68],b1=[.6,.61,.64];
 for(x=0;x<w;x++){var X=x+cx;GH[x]=X<0||X>196?Math.floor(ns(Math.floor(X/2)*.22,1)*10)+7:0;wl[x]=X>=-6&&X<=196?.7+.3*ns(X*.2,P.T*.2):0;gx[x]=Math.max(0,Math.abs(X-98)-98)}
 for(var n=0;n<ST.length;n++)ST[n].o=-1;var si=0;
 for(y=0;y<h;y++){var py=y+cy,qa=-(py-ay-14),qb=-(py-by-8),ey=Math.max(0,Math.abs(py+24)-24),v0=0,v1=0,xs=0,cw=cx+zug,yw=(y+wy)*.018,t0=y/h*16;
  if(py<0){var x0=-mo(cw,4),nx=Math.ceil((w-x0)/4)+1;for(n=0;n<=nx;n++)WN[n]=fb((x0+cw+n*4)*.006+105,yw+72)}
  for(x=0;x<w;x++,o++){var px=x+cx;c=0;
   if(py>=0){k=px>98?-1:1;var pl=(mo(px+py*.6*k,40)<=1?1:0)+(py%7===0?1:0),f=(.97+.05*hs(px,py))*(1-Math.min(.28,Math.floor(py/7)*.03)),u=pl?b1:b0,r=u[0]*Am[0]*f,q=u[1]*Am[1]*f,b=u[2]*Am[2]*f;if(py<2){r=.86*Am[0];q=.86*Am[1];b=.86*Am[2]}if(wl[x]){f=Math.exp(-py*.05)*(.1+.38*P.L)*wl[x];r+=f;q+=f*.72;b+=f*.38}c=pk(r,q,b)}
   else{if(py>-20&&-py<GH[x]){k=ns(px*.35,py*.35)-py/GH[x]*.6;c=GR[k>.95?2:k>.6?1:0]}
    if(!c)c=haus(nah,x,qb,gr);if(!c)c=haus(far,x,qa,gr);
    if(!c){var vx=px-ax-74,vy=py-ay-14;if(vx>-7&&vx<10){k=vy>-150?2.5+Math.max(0,(vy+150)*.022):1;if(Math.abs(vx)<k&&vy>-206||vx*vx+(vy+150)*(vy+150)<81){var z=nb;if(vx>1)z=mc(z,.9);if(vy<-160&&mo(vy,10)<5)z=mv(z,nr,.6);if((vx+3)*(vx+3)+(vy+153)*(vy+153)<9)z=mv(z,E1,.45*P.Su+.1);c=p3(z)}}}
    if(!c){n=(x-x0)/4;k=n|0;k=stufe(WN[k]+(WN[k+1]-WN[k])*(n-k));c=HP[Math.min(17,Math.floor(t0+DI[(y&3)*4+(x&3)]))*4+k];while(si<ST.length&&ST[si].p<o)si++;if(si<ST.length&&ST[si].p===o&&k<3)ST[si].o=o}}
   if(P.L>.02&&(px>196||py>0)&&gx[x]<95&&ey<95){k=Math.exp(-Math.sqrt(gx[x]*gx[x]+ey*ey)*.05)*71*P.L;c=plus(c,k,k*.72,k*.38)}
   H[o]=c}}}
/* Der Turm mit Büros, Eingang, Aufzugschacht und Mast */
function turm(P){Z.set(H);var cx=P.cx,cy=P.cy,T=P.T,L=P.L,Am=P.Am,Ne=P.Ne>.5,Tp=P.Tp,y0=Math.max(0,-Tp-66-cy),y1=Math.min(h,-cy),x0=Math.max(0,-cx),x1=Math.min(w,196-cx),A7=mv(E1,Am,.7),A6=mv(E1,Am,.6),un=ml([.16,.24,.38],A6),blau=p3(ml([.18,.29,.49],Am)),zug=Math.floor(T*3.3);
 var FR=[ml([.95,.95,.93],Am),ml([.8,.82,.86],Am)],BA=[ml([.18,.29,.49],A7),ml([.14,.22,.38],A7)],OR=ml([.94,.5,.1],A6),glas=ml(mv([.62,.76,.9],P.s1,.4),A6),su=.3+P.Su,WL=mi(1.05,1.12,L),LE=[0,1,2,3].map(function(i){var v=i%2<1?1:-1,X=mo(i*41+v*T*(5+i),160)-10;return{v:v,X:Math.floor(X),s:mo(T*1.6+i*.3,1)>=.5,c:mv([.2,.19,.3],[.38,.22,.24],i%2)}});
 for(var y=y0;y<y1;y++){var py=y+cy,yo=-py,fl=Math.floor(yo/24-.0001),ly=mo(yo-1,24),bk=Math.floor((fl-2)/5),fi=mo(fl-2,5),ry=Math.floor(py*1.1),hz=y*.8/h*16+.5,ti=Math.min(17,Math.floor(hz)),imT=yo<=Tp,aw=imT&&yo<=2*Tp;
  for(var x=x0;x<x1;x++){var px=x+cx,o=y*w+x,c=null,k;
   if(imT&&px<140){var xx=px-3,co=Math.floor(xx/15),lx=mo(xx,15),in0=xx>=0&&xx<135,gl=fl<2?in0&&lx>=1&&!(fl<1&&ly<3)&&!(fl>0&&ly>19):in0&&lx>=1&&lx<14&&ly>=5&&ly<22;
    if(yo>Tp-7){Z[o]=blau;continue}
    if(gl){var S=HF[ti*4+stufe(fb((Math.floor(px*1.4+120)+zug)*.006+105,ry*.018+72))],sw=mo((px+py*.8)/170-T*.03,1),f=((sw<=.08?.2:0)+(Math.abs(sw-.12)<=.01?.2:0))*su,r=S[0]+f,q=S[1]+f,b=S[2]+f,an=fl<2||(P.B[bk]||0)>=(fi*9+co+.5)/45;
     if(!an){Z[o]=pk(mi(un[0],r,.52),mi(un[1],q,.52),mi(un[2],b,.52));continue}
     var wa;if(fl>=2){var s=hs(co+3,fl);k=ly/22;wa=[1,mi(.8,.9,k),mi(.44,.62,k)];if(ly<9&&s<.45&&lx>2&&lx<10)wa=ly>=8?[.75,.5,.32]:[.55,.34,.24];else if(!(ly<9&&s<.45)&&s<.3&&ly<14&&lx>4&&lx<9)wa=[.22,.3,.46];else if(s>.72&&lx>9&&ly<13-Math.abs(lx-11)*2)wa=[.26,.48,.32];
      if(s>.45&&s<.66){var ex=lx-Math.floor(mo(T*(2+s*3)+s*90,26)-6),e2=ly-5;if(Math.abs(ex)<1.5&&e2<8||ex*ex+(e2-9.5)*(e2-9.5)<3.24)wa=[.3,.22,.34]}if(ly>20)wa=mc(wa,1.12)}
     else{k=mo(yo/24,1);wa=[mi(.98,1,k),mi(.76,.9,k),mi(.46,.68,k)];if(py>-13&&px>50&&px<92)wa=py>-11?[.18,.29,.49]:[.95,.95,.92];if(py>-24&&(Math.abs(px-24)<4||Math.abs(px-118)<4)&&hs(px>>1,py>>1)>.3)wa=[.27,.5,.32];
      for(k=0;k<4;k++){var l=LE[k],a=(px-l.X)*l.v,d=yo-1,ab=Math.abs(a);if(ab<2&&d>4&&d<12||a*a+(d-14)*(d-14)<4||d<=4&&(l.s?ab<1:Math.abs(ab-1.5)<.8))wa=l.c}}
     r=mi(wa[0]*WL,r,.1);q=mi(wa[1]*WL,q,.1);b=mi(wa[2]*WL,b,.1);if(fl>=2&&bk===P.Cu){r+=.16*P.Gl;q+=.11*P.Gl;b+=.03*P.Gl}
     if(Ne){var N=NC[mo(bk+1,4)],m=.35+.75*(wa[0]*.35+wa[1]*.5+wa[2]*.15),n=fl<2?.55:.72;r=mi(r,N[0]*m,n);q=mi(q,N[1]*m,n);b=mi(b,N[2]*m,n)}Z[o]=pk(r,q,b);continue}
    c=FR[ly>=3?1:0];if(ly<3&&fl>=2)c=BA[ly>=1.5?1:0];if(fl>=2&&fi===0&&ly<4)c=OR;if(lx>=14||xx<0)c=mc(c,.93);if(Ne&&fl>=2&&ly<3)c=fi===0?mv(NC[mo(bk,4)],E1,.35):mv(c,NC[mo(bk,4)],.22);Z[o]=p3(c);continue}
   if(px>=140&&yo<=Tp+10){var sx=px-140,m2=mo(yo,48);c=H[o];if(sx<2||sx>=54)c=Ne?[.55,.96,1]:ml([.93,.94,.95],Am);else{var gl2=mo((px-py*.6)/90+T*.02,1)<=.07?.09:0;c=[mi((c&255)/255,glas[0],.34)+gl2,mi((c>>8&255)/255,glas[1],.34)+gl2,mi((c>>16&255)/255,glas[2],.34)+gl2];if(m2<2)c=mv(ml([.8,.83,.88],Am),c,.2);else if(Math.abs(sx-28)<1)c=mc(c,.72)}}
   if(!imT){if(px>=20&&px<74&&yo<=Tp+14+(px>=40&&px<=60?6:0))c=mc(ml([.7,.72,.76],Am),px%6<1?.88:1);if(px===50&&yo<Tp+60)c=mo(py,12)<6?mc(Am,.95):ml([.86,.3,.22],A6);if((px-50)*(px-50)+(yo-Tp-62)*(yo-Tp-62)<6.25)c=mo(T*.6,1)>=.5?[1,.25,.2]:[.5,.1,.1]}
   if(c)Z[o]=p3(c)}}}
function flocken(P){var T=P.T;for(var i=0;i<3;i++){var z=22-i*5,ox=Math.floor((-2-i)*T),oy=Math.floor((6+i*3)*T),s=i>1?2:1;for(var b=Math.floor(-oy/z)-1;b*z+oy<h;b++)for(var a=Math.floor(-ox/z)-1;a*z+ox<w;a++){var r=hs(a+i*17,b+i*17);if(r<.55)continue;var X=a*z+ox+Math.floor(hs(a+2,b+2)*(z-7)+2+2*Math.sin(T*.5+r*40)),Y=b*z+oy+Math.floor(hs(a+5,b+5)*(z-4));for(var y=Y;y<Y+s;y++)for(var x=X;x<X+s;x++)if(x>=0&&y>=0&&x<w&&y<h){var o=y*w+x,c=F[o],m=.5+.2*i;F[o]=pk(mi((c&255)/255,.97,m),mi((c>>8&255)/255,.98,m),mi((c>>16&255)/255,1,m))}}}}
return{groesse:function(a,b){if(a===w&&b===h)return;w=a;h=b;cv.width=w;cv.height=h;im=g.createImageData(w,h);F=new Uint32Array(im.data.buffer);H=new Uint32Array(w*h);Z=new Uint32Array(w*h);WN=new Float32Array((w>>2)+4);key=tk="";ST=[];for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(hs(x,y)>.9&&hs(x+131,y+77)>.965)ST.push({p:y*w+x,o:-1,r:hs(x+7,y+3)})},
bild:function(P,qc){var rd=function(q){return Math.round(q*60)},k=[P.s0.map(rd),P.s1.map(rd),P.s2.map(rd),P.Am.map(rd),rd(P.L),rd(P.Su),P.Ne].join(),kk=k+"/"+P.cx+"/"+P.cy+"/"+Math.floor(P.T*3.3),i,o,c,a;
 if(kk!==key){if(k!==this.k){this.k=k;himmel(P)}key=kk;stadt(P);tk=""}
 kk=[Math.floor(P.T*8),P.Tp,P.Cu,rd(P.Gl),P.B.map(function(q){return Math.round(q*300)})].join();if(kk!==tk){tk=kk;turm(P)}
 F.set(Z);
 if(P.N>.3)for(i=0;i<ST.length;i++){o=ST[i].o;if(o>=0&&Z[o]===H[o]){a=P.N*(.45+.55*Math.sin(P.T*1.6+ST[i].r*40))*255;if(a>0)F[o]=plus(F[o],a,a,a)}}
 var D=qc.getImageData(0,0,w,h).data,t0=mi(1,P.Am[0],.45),t1=mi(1,P.Am[1],.45),t2=mi(1,P.Am[2],.45),n=w*h;for(o=0,i=0;o<n;o++,i+=4)if(D[i+3]>127)F[o]=(4278190080|D[i+2]*t2<<16|D[i+1]*t1<<8|D[i]*t0)>>>0;
 if(P.Sn>.5)flocken(P);g.putImageData(im,0,0)}}}
/* Ende Pixelszene */
