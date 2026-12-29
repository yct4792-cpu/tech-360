const NM=(process.env.NODE_MODULES||require('path').resolve(__dirname,'../node_modules'))+'/';
const {chromium}=require(NM+'playwright');const sc=require(NM+'@sparticuz/chromium');
(async()=>{const b=await chromium.launch({executablePath:await sc.executablePath(),args:sc.args.concat(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']),headless:true});
const pg=await b.newPage({viewport:{width:390,height:780},deviceScaleFactor:1,hasTouch:true});const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const url='file://'+require('path').resolve(__dirname,'../index.html');const S=require('path').join(__dirname,'shots/');
await pg.goto(url);await pg.waitForTimeout(9000);await pg.screenshot({path:S+'home.png'});
const ids=process.argv[2]?process.argv[2].split(','):await pg.evaluate(()=>window.TECH.map(x=>x.id));
for(const id of ids){await pg.goto(url+'#t-'+id);await pg.waitForTimeout(1500);await pg.screenshot({path:S+id+'.png'});
 const bad=await pg.evaluate(id=>{const x=window.TECH.find(a=>a.id===id),k=x.parts.map(p=>p[0]);return x.tour.filter(t=>!k.includes(t[0])).map(t=>t[0])},id);if(bad.length)errs.push(id+' bad tour '+bad);
 if(await pg.$('#tour')){await pg.click('#tour');await pg.click('#tn');await pg.waitForTimeout(300);}else errs.push(id+' no tour button');
 await pg.click('.seg button[data-t=go]');await pg.waitForTimeout(1200);await pg.screenshot({path:S+id+'-go.png'});
 await pg.click('.seg button[data-t=learn]');await pg.waitForTimeout(200);
 const over=await pg.evaluate(()=>document.querySelector('#view').scrollWidth-document.querySelector('#view').clientWidth);if(over>1)errs.push(id+' overflow '+over);}
for(const h of['quiz','ideas','about']){await pg.goto(url+'#'+h);await pg.waitForTimeout(500);await pg.screenshot({path:S+h+'.png'});}
const nav=await pg.evaluate(()=>[...document.querySelectorAll('#nav a')].map(a=>{const r=a.getBoundingClientRect();return [Math.round(r.right),Math.round(r.bottom)]}));
console.log('nav',JSON.stringify(nav));console.log(errs.length?errs.slice(0,20).join('\n'):'no errors',ids.length);await b.close();})();
