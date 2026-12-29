// node werkzeuge/quest-szene/kulisse.cjs <quest.html>  gibt die Zeile für ARC_PX.lauf aus
const fs=require('fs'),vm=require('vm'),h=fs.readFileSync(process.argv[2],'utf8');
const a=h.indexOf('PXR=function(){'),b=h.indexOf('AVP5=function',a),k=h.indexOf('ARC_PX={'),e=h.indexOf(',PXA=function',k);
const c={document:{documentElement:{lang:'en'}},window:{}};vm.createContext(c);
vm.runInContext('var '+h.slice(a,b).replace(/(,|;?\s*var|;)\s*$/,'')+';var '+h.slice(k,e)+';',c);
const enc=s=>{const r=c.PXR.ras(s,2,0,160,72,2),C=[],m={},n=[];let z='',i=0;
for(let j=0;j<46080;j++){const q=r[j];if(!q){n.push(0);continue}if(!(q in m)){C.push(q.slice(1));m[q]=C.length}n.push(m[q])}
if(C.length>50)throw new Error('zu viele Farben: '+C.length);
while(i<46080){let j=i;while(j<46080&&n[j]===n[i])j++;let l=j-i,t='';if(l>1)while(l){t=String.fromCharCode(93+l%32)+t;l=l>>5}z+=String.fromCharCode(40+n[i])+t;i=j}
return C.join()+'|'+z};
console.log('lauf:'+JSON.stringify([enc(c.ARC_PX.far),enc(c.ARC_PX.mid)]).replace(/<\//g,'<\\/')+',');
