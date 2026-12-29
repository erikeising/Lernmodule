const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1366,height:768}});p.on('pageerror',e=>console.log(e.message));p.on('console',m=>console.log(m.text()));
await p.goto('file://'+__dirname+'/szene.html');await p.waitForFunction(()=>window.__bk,null,{timeout:30000});
const S=[[4,0],[7,1],[10,2],[1,3]],P=process.argv[2]?process.argv[2].split(','):[7,9,12.5,16,18.4,19.7,22.5,'n'];
const w=(n,u)=>fs.writeFileSync(__dirname+'/bilder/'+n+'.png',Buffer.from(u.split(',')[1],'base64'));
w('map',await p.evaluate(()=>__bk(7,9,3,0,0,640,256)));
for(const[m,s]of S)for(const h of P){const t=h==='n'?h:+h;w(s+'-'+h+'b',await p.evaluate(([m,t])=>__bk(m,t,1,-140,0,840,300),[m,t]));w(s+'-'+h+'f',await p.evaluate(([m,t])=>__bk(m,t,2,0,0,640,256),[m,t]))}await b.close()})()
