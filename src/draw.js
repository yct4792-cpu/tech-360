// A small cartoon drawing kit on a 360 x 270 board. Scenes are functions (d, t).
const P2=Math.PI*2;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,u)=>a+(b-a)*u;
export const ease=u=>{u=clamp(u);return u*u*(3-2*u);};
export const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x);};
export function makeDraw(c,lang){
 const two=s=>{const [e,z]=String(s).split('|');return lang()==='en'?e:(z??e);};
 const d={c};
 d.bg=(a='#eef7ff',b=a)=>{const g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-400,-100,1160,470);};
 d.sky=()=>{d.bg('#bfe3ff','#eef8ff');d.box(-400,225,1160,200,'#9bd07a');};
 d.lab=()=>d.bg('#f4f8fd','#dde9f6');
 d.micro=()=>d.bg('#17233d','#243a63');
 d.box=(x,y,w,h,f,r=0,s,sw=2)=>{c.beginPath();r?c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2))):c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=sw;c.stroke();}};
 d.circ=(x,y,r,f,s,sw=2)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,P2);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=sw;c.stroke();}};
 d.ell=(x,y,rx,ry,f,s,sw=2,rot=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,P2);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=sw;c.stroke();}};
 d.poly=(p,f,s,w=2,close=true)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke();}};
 d.line=(x1,y1,x2,y2,s='#456',w=2)=>d.poly([[x1,y1],[x2,y2]],null,s,w,false);
 d.path=(p,s,w=2)=>d.poly(p,null,s,w,false);
 d.dash=(p,s,w=2)=>{c.setLineDash([5,5]);d.path(p,s,w);c.setLineDash([]);};
 d.text=(s,x,y,size=13,f='#17212e',al='center',bold=true,max=340)=>{c.font=`${bold?700:500} ${size}px system-ui,"Noto Sans SC",sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=f;c.fillText(two(s),x,y,Math.max(1,max));};
 d.label=(s,x,y,bg='#fff',fg='#17212e',size=12)=>{c.font=`700 ${size}px system-ui,"Noto Sans SC",sans-serif`;const w=Math.min(c.measureText(two(s)).width+14,230);x=clamp(x,w/2+3,357-w/2);d.box(x-w/2,y-size/2-5,w,size+10,bg,9,'#0002',1);d.text(s,x,y+.5,size,fg,'center',true,w-10);};
 d.arrow=(x1,y1,x2,y2,f='#e8694a',w=4)=>{const a=Math.atan2(y2-y1,x2-x1),h=w*2.6;d.line(x1,y1,x2-Math.cos(a)*h*.7,y2-Math.sin(a)*h*.7,f,w);d.poly([[x2,y2],[x2-Math.cos(a-.5)*h,y2-Math.sin(a-.5)*h],[x2-Math.cos(a+.5)*h,y2-Math.sin(a+.5)*h]],f);};
 const along=(p,u)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const s=u*L[L.length-1];let i=1;while(i<p.length-1&&L[i]<s)i++;const k=(s-L[i-1])/((L[i]-L[i-1])||1);return [lerp(p[i-1][0],p[i][0],k),lerp(p[i-1][1],p[i][1],k)];};
 d.along=along;
 const frac=v=>((v%1)+1)%1;
 d.flow=(p,t,f='#e8694a',n=6,sp=.3,r=4)=>{for(let i=0;i<n;i++){const [x,y]=along(p,frac(t*sp+i/n));d.circ(x,y,r,f);}};
 d.wave=(x1,y,x2,amp,len,t,f='#1b9be0',w=3,speed=60)=>{const p=[];const dir=x2>x1?1:-1;for(let x=0;x<=Math.abs(x2-x1);x+=3)p.push([x1+dir*x,y+Math.sin((x-t*speed)/len*P2)*amp]);d.path(p,f,w);};
 d.ripple=(x,y,t,f='#1b9be0',a0=0,a1=P2,max=70)=>{const g=c.globalAlpha;for(let i=0;i<4;i++){const u=frac(t*.6+i/4);c.globalAlpha=g*(1-u);c.beginPath();c.arc(x,y,8+u*max,a0,a1);c.strokeStyle=f;c.lineWidth=3;c.stroke();}c.globalAlpha=g;};
 d.alpha=(a,fn)=>{c.save();c.globalAlpha*=clamp(a);fn();c.restore();};
 d.at=(x,y,s,fn,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fn();c.restore();};
 d.bits=(p,t,f='#1667b7',n=9,sp=.25,size=14)=>{for(let i=0;i<n;i++){const [x,y]=along(p,frac(t*sp+i/n));d.text(rnd(i+3)>.5?'1':'0',x,y,size,f);}};
 // everyday things (x,y = centre of base unless noted)
 d.person=(x,y,s=1,f='#e8694a')=>d.at(x,y,s,()=>{d.line(-7,0,-4,-26,'#39465a',7);d.line(7,0,4,-26,'#39465a',7);d.box(-12,-58,24,34,f,10);d.circ(0,-70,12,'#f2c39b');d.poly([[-12,-72],[-8,-83],[8,-83],[12,-72]],'#4a2f20');d.circ(-4,-70,1.6,'#222');d.circ(4,-70,1.6,'#222');d.path([[-4,-64],[0,-62],[4,-64]],'#a5503c',1.6);});
 d.house=(x,y,s=1)=>d.at(x,y,s,()=>{d.box(-28,-34,56,34,'#f3d9a4');d.poly([[-36,-34],[0,-62],[36,-34]],'#c8501e');d.box(-7,-22,14,22,'#7a4a2b');d.box(-23,-26,11,11,'#8fd0ff');d.box(12,-26,11,11,'#8fd0ff');});
 d.tree=(x,y,s=1)=>d.at(x,y,s,()=>{d.box(-4,-22,8,22,'#8a5a33');d.circ(0,-34,18,'#3f9c55');d.circ(-12,-26,11,'#4aae5f');d.circ(12,-26,11,'#4aae5f');});
 d.sun=(x,y,r=18,t=0)=>{for(let i=0;i<8;i++){const a=i/8*P2+t*.4;d.line(x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*1.3,x+Math.cos(a)*r*1.8,y+Math.sin(a)*r*1.8,'#ffbf1f',3);}d.circ(x,y,r,'#ffd02e');};
 d.cloud=(x,y,s=1,f='#fff')=>d.at(x,y,s,()=>{d.circ(0,0,20,f);d.circ(-20,6,14,f);d.circ(20,5,16,f);d.box(-32,5,62,15,f,7);});
 d.tower=(x,y,s=1)=>d.at(x,y,s,()=>{d.path([[-18,0],[0,-90],[18,0]],'#66758a',4);for(let i=1;i<4;i++){const w=18*(1-i*.22);d.line(-w,-i*20,w,-i*20,'#66758a',2);}d.box(-12,-96,7,18,'#e8694a',2);d.box(5,-96,7,18,'#e8694a',2);d.circ(0,-98,4,'#d6453d');});
 d.phone=(x,y,s=1,screen='#63c5ff')=>d.at(x,y,s,()=>{d.box(-18,-66,36,66,'#263140',7);d.box(-15,-60,30,52,screen,3);d.circ(0,-4,2,'#aaa');});
 d.sat=(x,y,s=1)=>d.at(x,y,s,()=>{d.box(-52,-7,32,14,'#2b57a5',0,'#cfd6de',1);d.box(20,-7,32,14,'#2b57a5',0,'#cfd6de',1);d.line(-20,0,20,0,'#999',3);d.box(-13,-13,26,26,'#d9a93a',3);d.poly([[-12,24],[0,13],[12,24]],'#e9edf2','#889',1);});
 d.dish=(x,y,s=1,a=-.5)=>d.at(x,y,s,()=>{d.line(0,0,0,-22,'#66758a',5);d.at(0,-26,1,()=>{c.beginPath();c.arc(0,-8,22,.15,Math.PI-.15);c.closePath();c.fillStyle='#e9edf2';c.fill();c.strokeStyle='#66758a';c.lineWidth=2;c.stroke();d.line(0,-8,0,-24,'#66758a',2);d.circ(0,-24,3,'#d6453d');},a);});
 d.earth=(x,y,r)=>{d.circ(x,y,r,'#3f8fd8');c.save();c.beginPath();c.arc(x,y,r,0,P2);c.clip();d.ell(x-r*.35,y-r*.25,r*.4,r*.28,'#5cae62',null,0,.4);d.ell(x+r*.35,y+r*.15,r*.3,r*.45,'#5cae62',null,0,-.3);d.ell(x+r*.05,y-r*.75,r*.45,r*.18,'#5cae62');c.restore();};
 d.server=(x,y,s=1,t=0)=>d.at(x,y,s,()=>{d.box(-20,-64,40,64,'#2f3a48',4);for(let i=0;i<5;i++){d.box(-15,-58+i*11,30,7,'#66707d',2);d.circ(10,-55+i*11,2,Math.sin(t*5+i*2)>0?'#35d07f':'#1d5b3b');}});
 d.router=(x,y,s=1,t=0)=>d.at(x,y,s,()=>{d.box(-26,-16,52,16,'#2f3a48',4);d.line(-18,-16,-24,-38,'#2f3a48',4);d.line(18,-16,24,-38,'#2f3a48',4);for(let i=0;i<4;i++)d.circ(-12+i*8,-8,2,Math.sin(t*6+i)>0?'#35d07f':'#1d5b3b');});
 d.car=(x,y,s=1,f='#d6453d')=>d.at(x,y,s,()=>{d.box(-32,-24,64,16,f,6);d.poly([[-18,-24],[-9,-38],[14,-38],[22,-24]],'#8fd0ff',f,3);d.circ(-18,-7,8,'#222c38');d.circ(18,-7,8,'#222c38');d.circ(-18,-7,3,'#aaa');d.circ(18,-7,3,'#aaa');});
 d.plane=(x,y,s=1,a=0)=>d.at(x,y,s,()=>{d.poly([[-6,-4],[-20,-32],[-8,-32],[14,-4]],'#8ea3bd');d.poly([[-6,4],[-20,32],[-8,32],[14,4]],'#8ea3bd');d.poly([[-34,-4],[-44,-20],[-36,-20],[-24,-4]],'#d6453d');d.ell(0,0,38,8,'#e9edf2','#66758a',1.5);d.circ(26,-2,2.5,'#1b6fb0');},a);
 d.rocket=(x,y,s=1,t=0,fire=true)=>d.at(x,y,s,()=>{if(fire){d.poly([[-9,0],[0,30+Math.sin(t*30)*6],[9,0]],'#ffb020');d.poly([[-5,0],[0,18+Math.sin(t*37)*4],[5,0]],'#ffe27a');}d.box(-12,-62,24,62,'#f4f7fa',3,'#66758a',1.5);d.poly([[-12,-62],[0,-86],[12,-62]],'#d6453d');d.poly([[-12,-20],[-24,2],[-12,0]],'#d6453d');d.poly([[12,-20],[24,2],[12,0]],'#d6453d');d.circ(0,-44,6,'#63c5ff','#66758a');});
 d.building=(x,y,s=1)=>d.at(x,y,s,()=>{d.box(-24,-72,48,72,'#b9c6d6',3);for(let j=0;j<5;j++)for(let i=0;i<3;i++)d.box(-18+i*14,-66+j*13,8,8,'#4f9fe0');});
 // bits of machines
 d.gear=(x,y,r,a,f='#8b97a5',n=10)=>d.at(x,y,1,()=>{const p=[];for(let i=0;i<n;i++){const k=i/n*P2,s=P2/n;[[0,r],[s*.2,r*1.2],[s*.45,r*1.2],[s*.65,r]].forEach(([q,v])=>p.push([Math.cos(k+q)*v,Math.sin(k+q)*v]));}d.poly(p,f);d.circ(0,0,r*.35,'#eef3f8');},a);
 d.fan=(x,y,r,a,f='#55606e',n=5)=>{for(let i=0;i<n;i++){const k=a+i/n*P2;d.ell(x+Math.cos(k)*r*.52,y+Math.sin(k)*r*.52,r*.48,r*.2,f,null,0,k+.35);}d.circ(x,y,r*.2,'#222c38');};
 d.coil=(x,y,w,h,n=7,f='#d98324')=>{for(let i=0;i<n;i++)d.ell(x+i*w/n+w/n/2,y+h/2,w/n*.62,h/2,null,f,3);};
 d.chip=(x,y,s=1,f='#222c38')=>d.at(x,y,s,()=>{for(let i=-2;i<=2;i++){d.box(i*9-2,-34,4,10,'#c9a24a');d.box(i*9-2,24,4,10,'#c9a24a');d.box(-34,i*9-2,10,4,'#c9a24a');d.box(24,i*9-2,10,4,'#c9a24a');}d.box(-26,-26,52,52,f,5);d.box(-13,-13,26,26,'#e2b64a',3);});
 d.battery=(x,y,w,h,lv)=>{d.box(x,y,w,h,'#fff',5,'#44505f',3);d.box(x+w,y+h*.3,6,h*.4,'#44505f',1);d.box(x+4,y+4,(w-8)*clamp(lv),h-8,lv>.25?'#35b56a':'#d6453d',2);};
 d.bulb=(x,y,r,on=1)=>{if(on>0){const g=c.globalAlpha;c.globalAlpha=g*on*.35;d.circ(x,y,r*1.9,'#ffe27a');c.globalAlpha=g;}d.circ(x,y,r,on>.5?'#ffe27a':'#e8edf3','#8a94a3');d.box(x-r*.45,y+r*.85,r*.9,r*.7,'#aab4bf',3);};
 d.flame=(x,y,s,t)=>d.at(x,y,s,()=>{const k=Math.sin(t*14)*3;d.poly([[-14,0],[-8,-20],[-3,-12],[k,-34],[6,-14],[12,-22],[14,0]],'#ff8a00');d.poly([[-7,0],[-2,-13],[2,-8],[5,-18-k],[8,0]],'#ffd21f');});
 d.drop=(x,y,r=5,f='#3f9bdc')=>{d.poly([[x-r*.9,y],[x,y-r*2],[x+r*.9,y]],f);d.circ(x,y,r,f);};
 d.heat=(x,y,t,f='#e8694a',n=3)=>{for(let i=0;i<n;i++){const u=frac(t*.6+i*.33),p=[];for(let k=0;k<=8;k++)p.push([x+i*14-(n-1)*7+Math.sin(k*1.2+t*4)*4,y-u*26-k*3]);d.alpha(1-u,()=>d.path(p,f,3));}};
 d.electron=(x,y,r=6)=>{d.circ(x,y,r,'#3fb6ff');d.line(x-r*.5,y,x+r*.5,y,'#fff',2);};
 d.water=(x,y,a,s=1)=>d.at(x,y,s,()=>{d.circ(-9,7,6,'#eef3f8','#778');d.circ(9,7,6,'#eef3f8','#778');d.circ(0,0,9,'#e0564b');d.text('−|−',0,-1,10,'#fff');},a);
 d.atom=(x,y,r,t,f='#e2b64a')=>{d.circ(x,y,r*.28,f);for(let i=0;i<3;i++){d.ell(x,y,r,r*.36,null,'#7f93b8',1.2,i*1.05);const a=t*3+i*2.1,ca=Math.cos(i*1.05),sa=Math.sin(i*1.05),px=Math.cos(a)*r,py=Math.sin(a)*r*.36;d.circ(x+px*ca-py*sa,y+px*sa+py*ca,3.2,'#3fb6ff');}};
 // the little picture that cameras and screens use
 const art=g=>{const k=makeDraw(g,lang);k.box(0,0,160,120,'#aee0ff');k.sun(128,24,11);k.box(0,86,160,34,'#79c25f');k.house(48,96,.85);k.tree(112,98,.95);k.person(140,112,.55);};
 let pc=null,small=null;
 d.pic=(x,y,w,h,o={})=>{if(!pc){pc=document.createElement('canvas');pc.width=160;pc.height=120;art(pc.getContext('2d'));small=document.createElement('canvas');}
  c.save();c.translate(x,y);if(o.flip){c.translate(w,h);c.scale(-1,-1);}
  if(o.px){const nx=Math.max(2,o.px),ny=Math.round(nx*.75);small.width=nx;small.height=ny;const g=small.getContext('2d',{willReadFrequently:true});g.drawImage(pc,0,0,nx,ny);const im=g.getImageData(0,0,nx,ny).data;
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const n=(j*nx+i)*4;let [r,gr,b]=[im[n],im[n+1],im[n+2]];if(o.ch==='r'){gr=b=0;}if(o.ch==='g'){r=b=0;}if(o.ch==='b'){r=gr=0;}
    if(o.shown!=null&&(j*nx+i)/(nx*ny)>o.shown){r=gr=b=40;}c.fillStyle=`rgb(${r},${gr},${b})`;c.fillRect(i*w/nx,j*h/ny,w/nx-(o.gap??.6),h/ny-(o.gap??.6));}}
  else c.drawImage(pc,0,0,w,h);
  c.restore();};
 return d;
}
