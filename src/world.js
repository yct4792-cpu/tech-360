// A turnable globe: signals and flights between two cities.
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {feature} from 'topojson-client';
import land from 'world-atlas/land-110m.json';
export const CITIES=[['Penang|槟城',5.4,100.3],['Kuala Lumpur|吉隆坡',3.1,101.7],['Beijing|北京',39.9,116.4],['Tokyo|东京',35.7,139.7],['Sydney|悉尼',-33.9,151.2],['Dubai|迪拜',25.2,55.3],['London|伦敦',51.5,-.1],['Cape Town|开普敦',-33.9,18.4],['New York|纽约',40.7,-74],['San Francisco|旧金山',37.8,-122.4],['São Paulo|圣保罗',-23.5,-46.6]];
const R=3,D=Math.PI/180;
const vec=(lat,lon,r=R)=>new THREE.Vector3(r*Math.cos(lat*D)*Math.cos(lon*D),r*Math.sin(lat*D),-r*Math.cos(lat*D)*Math.sin(lon*D));
export const km=(a,b)=>6371*vec(a[1],a[2],1).angleTo(vec(b[1],b[2],1));
function mapTexture(){const c=document.createElement('canvas');c.width=1440;c.height=720;const g=c.getContext('2d');g.fillStyle='#4d9fe0';g.fillRect(0,0,1440,720);
 g.strokeStyle='#ffffff33';g.lineWidth=1;for(let x=0;x<=1440;x+=120){g.beginPath();g.moveTo(x,0);g.lineTo(x,720);g.stroke();}for(let y=0;y<=720;y+=120){g.beginPath();g.moveTo(0,y);g.lineTo(1440,y);g.stroke();}
 const fc=feature(land,land.objects.land),polys=fc.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates);
 g.fillStyle='#74bd68';g.strokeStyle='#3f8a45';g.lineWidth=1.5;
 // outlines that cross the date line are unwrapped, then drawn at all three positions
 const unwrap=ring=>{const o=[ring[0].slice()];for(let i=1;i<ring.length;i++){let x=ring[i][0];const prev=o[i-1][0];while(x-prev>180)x-=360;while(prev-x>180)x+=360;o.push([x,ring[i][1]]);}
  const first=o[0][0],last=o[o.length-1][0];if(Math.abs(last-first)>180)o.push([last,-90],[first,-90]);return o;};
 for(const p of polys){const rings=p.map(unwrap);for(const shift of[-360,0,360]){g.beginPath();for(const ring of rings){ring.forEach(([lon,lat],i)=>g[i?'lineTo':'moveTo']((lon+shift+180)*4,(90-lat)*4));g.closePath();}g.fill('evenodd');g.stroke();}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function arc(a,b,lift,n=80){const va=vec(a[1],a[2],1),vb=vec(b[1],b[2],1),ang=va.angleTo(vb),out=[];
 const q=new THREE.Quaternion().setFromUnitVectors(va,vb),id=new THREE.Quaternion();
 for(let i=0;i<=n;i++){const u=i/n,v=va.clone().applyQuaternion(id.clone().slerp(q,u));out.push(v.multiplyScalar(R*1.012+Math.sin(u*Math.PI)*lift*ang));}return out;}
const straight=(a,b,n=30)=>Array.from({length:n+1},(_,i)=>a.clone().lerp(b,i/n));
function satModel(){const g=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5});
 g.add(new THREE.Mesh(new THREE.BoxGeometry(.28,.28,.28),m('#d9a93a')));for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.55,.03,.24),m('#2b57a5'));p.position.x=s*.45;g.add(p);}return g;}
const mid=(a,b,r)=>vec(a[1],a[2],1).add(vec(b[1],b[2],1)).normalize().multiplyScalar(r);

// Simplified sea routes: points at sea that cables pass, joined into a network.
const SEA={mal:[5.8,97],sg:[1.2,104],cey:[5,80],ara:[14,60],aden:[12.3,45],red:[20,38.5],suez:[30,32.5],med1:[33.5,28],med2:[37,12],gib:[36,-6],bis:[45,-11],chan:[49.8,-4],
 scs:[9,110],hk:[20,116],ecs:[29,125],bohai:[38.5,119],jp:[32,137],pac:[40,180],jav:[-6,111],tim:[-10,126],torr:[-10.5,142],cor:[-22,155],fij:[-18,178],haw:[21,-157],
 oman:[24,60],sind:[-30,45],scape:[-36,21],waf:[-2,5],wafw:[12,-19],brz:[-8,-30],car:[25,-65],atl:[45,-40],us:[39,-98]};
const CITY_LINKS={0:['mal','sg'],1:['sg','mal'],2:['bohai'],3:['jp','pac'],4:['cor'],5:['oman'],6:['chan'],7:['scape'],8:['atl','car','us'],9:['pac','haw','us'],10:['brz']};
const LINKS=['mal-sg','mal-cey','cey-ara','ara-aden','aden-red','red-suez','suez-med1','med1-med2','med2-gib','gib-bis','bis-chan','ara-oman','sg-scs','scs-hk','hk-ecs','ecs-bohai','ecs-jp','jp-pac','sg-jav','jav-tim','tim-torr','torr-cor','cor-fij','fij-haw','cey-sind','sind-scape','scape-waf','waf-wafw','wafw-bis','wafw-brz','brz-car','chan-atl','atl-car','waf-brz'];
export function seaRoute(a,b){
 const ia=CITIES.indexOf(a),ib=CITIES.indexOf(b),pt=k=>k==='A'?a:k==='B'?b:['',...SEA[k]],G={};
 const join=(x,y)=>{const w=km(pt(x),pt(y));(G[x]??=[]).push([y,w]);(G[y]??=[]).push([x,w]);};
 LINKS.forEach(l=>join(...l.split('-')));CITY_LINKS[ia].forEach(k=>join('A',k));CITY_LINKS[ib].forEach(k=>join(k,'B'));
 if(Math.min(ia,ib)===0&&Math.max(ia,ib)===1)join('A','B');
 const best={A:0},from={},todo=new Set(['A',...Object.keys(G)]);
 while(todo.size){let u=null;for(const k of todo)if(k in best&&(u===null||best[k]<best[u]))u=k;if(u===null||u==='B')break;todo.delete(u);
  for(const [v,w] of G[u]||[])if(!(v in best)||best[u]+w<best[v]){best[v]=best[u]+w;from[v]=u;}}
 const keys=['B'];while(keys[0]!=='A')keys.unshift(from[keys[0]]);
 return {points:keys.map(pt),km:best.B};
}

// kind: satellite | cable | phone | gps | jet. Returns the path, stops and numbers for two cities.
export function plan(kind,a,b){
 const A=vec(a[1],a[2],R*1.02),B=vec(b[1],b[2],R*1.02),d=km(a,b),n=x=>Math.round(x).toLocaleString('en');
 if(kind==='satellite'){const two=vec(a[1],a[2],1).angleTo(vec(b[1],b[2],1))>125*D;const H=R*2.15;
  const sats=two?[vec(a[1]*.2,a[2]+((((b[2]-a[2])%360)+540)%360-180)*.2,H),vec(b[1]*.2,b[2]-((((b[2]-a[2])%360)+540)%360-180)*.2,H)]:[mid([0,0,a[2]],[0,0,b[2]],H)];
  const pts=[A,...sats,B];const path=[];for(let i=1;i<pts.length;i++)path.push(...straight(pts[i-1],pts[i]));
  const dist=two?36000*2+45000:74000;
  return {path,sats,cam:mid(a,b,1),info:[`${n(dist)} km via space|经太空约 ${n(dist)} 公里`,`about ${(dist/300000).toFixed(2)} s at light speed|光速约 ${(dist/300000).toFixed(2)} 秒`],
   steps:[[0,`A ground dish in ${a[0].split('|')[0]} fires the signal up.|${a[0].split('|')[1]}的地面天线把信号射上天。`],[.3,two?'The first satellite passes it to a second satellite, because the Earth is in the way.|地球挡住了，第一颗卫星转给第二颗卫星。':'The satellite, 36,000 km up, boosts it and turns it back down.|3.6 万公里高的卫星放大信号，转向地面。'],[.72,`A dish in ${b[0].split('|')[0]} catches it. You hear each other!|${b[0].split('|')[1]}的天线接收到，两边通话啦！`]]};}
 if(kind==='gps'){const sats=[[25,-35],[55,20],[5,45],[-30,-10]].map(([dl,dn])=>vec(Math.max(-70,Math.min(70,a[1]+dl)),a[2]+dn,R*1.9));
  return {multi:sats.map(s=>straight(s,A)),sats,cam:vec(a[1],a[2],1),info:['4 satellites, about 20,200 km up|4 颗卫星，高约 20,200 公里','each signal takes about 0.07 s|每个信号约走 0.07 秒'],
   steps:[[0,`Four satellites above ${a[0].split('|')[0]} send their time.|${a[0].split('|')[1]}上空四颗卫星广播时间。`],[.4,'The phone measures how long each one took.|手机量出每个信号走了多久。'],[.75,'Where the four distances meet: that is you.|四个距离交会的那一点，就是你。']]};}
 if(kind==='jet'){const h=d/850+.5;
  return {path:arc(a,b,.22),plane:true,cam:mid(a,b,1),info:[`${n(d)} km|约 ${n(d)} 公里`,`about ${h.toFixed(0)} hours flying|飞行约 ${h.toFixed(0)} 小时`],
   steps:[[0,`Take off from ${a[0].split('|')[0]}. The engines push hard.|从${a[0].split('|')[1]}起飞，发动机全力推。`],[.2,'Cruise about 10–12 km up, where the air is thin.|在约 10–12 公里高空巡航，空气稀薄。'],[.8,`Slow down and land in ${b[0].split('|')[0]}.|减速降落在${b[0].split('|')[1]}。`]]};}
 const route=seaRoute(a,b),ms=route.km/200000*1000+20,path=[];
 for(let i=1;i<route.points.length;i++)path.push(...arc(route.points[i-1],route.points[i],kind==='cable'?0:.015,30));
 const half=path[Math.floor(path.length/2)].clone().normalize();
 return {path,towers:kind==='phone',cam:half,info:[`about ${n(route.km)} km of cable|光缆约 ${n(route.km)} 公里`,`about ${n(ms)} thousandths of a second|约 ${n(ms)} 毫秒`],
  steps:kind==='cable'?[[0,`From ${a[0].split('|')[0]} to the landing station on the coast.|从${a[0].split('|')[1]}到海边登陆站。`],[.2,'Flashes of light run along the sea floor, boosted on the way.|闪光沿海底飞奔，沿途放大。'],[.85,`Up the beach and on to ${b[0].split('|')[0]}.|上岸，送到${b[0].split('|')[1]}。`]]
  :[[0,`Your phone in ${a[0].split('|')[0]} talks to a nearby tower.|${a[0].split('|')[1]}的手机连上附近基站。`],[.15,'Then the call travels as light through cables, mostly under the sea.|通话变成光，走光缆，大多经过海底。'],[.85,`A tower in ${b[0].split('|')[0]} rings your friend.|${b[0].split('|')[1]}的基站让朋友的手机响起。`]]};
}

export function world(host,cb){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';host.prepend(r.domElement);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,200);sc.add(new THREE.HemisphereLight(0xffffff,0x93a0b8,2.3));const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(5,4,6);sc.add(sun);
 const tex=mapTexture();sc.add(new THREE.Mesh(new THREE.SphereGeometry(R,64,48),new THREE.MeshStandardMaterial({map:tex,roughness:.9})));
 const ctl=new OrbitControls(cam,r.domElement);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=4.5;ctl.maxDistance=34;
 const tags=document.createElement('div');tags.className='tags';host.append(tags);
 let layer=new THREE.Group(),P=null,dots=[],paths=[],u=0,playing=true,raf=0,w=0,h=0,last=performance.now(),step=-1,marks=[],plane=null,follow=null;sc.add(layer);
 const size=()=>{const W=host.clientWidth,H=host.clientHeight;if(W&&H&&(W!==w||H!==h)){w=W;h=H;r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();return true;}return false;};
 const at=(p,x,out)=>{const f=Math.max(0,Math.min(.9999,x))*(p.length-1),i=Math.floor(f);return out.lerpVectors(p[i],p[i+1],f-i);};
 function clear(){layer.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});sc.remove(layer);layer=new THREE.Group();sc.add(layer);tags.textContent='';marks=[];dots=[];plane=null;}
 const dot=(color,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s,16,12),new THREE.MeshBasicMaterial({color}));layer.add(m);return m;};
 const tag=(txt,pos)=>{const el=document.createElement('span');el.className='wtag';el.textContent=txt;tags.append(el);marks.push([el,pos]);};
 function set(kind,a,b,label){clear();P=plan(kind,a,b);u=0;step=-1;playing=true;paths=P.multi||[P.path];
  const ends=kind==='gps'?[a]:[a,b];ends.forEach((c,i)=>{const p=vec(c[1],c[2],R*1.015);const m=dot(i?'#1f9d57':'#e0452f',.09);m.position.copy(p);tag(label(c[0]),p);});
  paths.forEach(p=>{layer.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p),new THREE.LineBasicMaterial({color:'#ffb000'})));for(let i=0;i<(P.plane?0:5);i++)dots.push({p,o:i/5,m:dot('#ff7a00',.07)});});
  (P.sats||[]).forEach((s,i)=>{const m=satModel();m.position.copy(s);m.lookAt(0,0,0);layer.add(m);tag('🛰️'+(P.sats.length>1?' '+(i+1):''),s.clone().multiplyScalar(1.09));});
  if(P.towers)ends.forEach(c=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.08,.4,8),new THREE.MeshStandardMaterial({color:'#55606e'}));const p=vec(c[1],c[2],R+.2);m.position.copy(p);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p.clone().normalize());layer.add(m);});
  if(P.plane){plane=new THREE.Group();const m=c=>new THREE.MeshStandardMaterial({color:c});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.36,4,10),m('#ffffff'));body.rotation.x=Math.PI/2;plane.add(body,new THREE.Mesh(new THREE.BoxGeometry(.56,.02,.12),m('#d6453d')));const tail=new THREE.Mesh(new THREE.BoxGeometry(.02,.16,.08),m('#d6453d'));tail.position.set(0,.08,-.2);plane.add(tail);layer.add(plane);}
  size();const far=P.sats?(kind==='gps'?20:19.5):11.5;cam.position.copy(P.cam.clone().normalize().add(new THREE.Vector3(0,.25,0)).normalize().multiplyScalar(far*Math.max(1,.95/cam.aspect)));ctl.target.set(0,0,0);ctl.update();
  cb({info:P.info,step:P.steps[0][1],n:0,count:P.steps.length});}
 const v=new THREE.Vector3();
 const loop=now=>{raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;size();if(!P)return;
  if(playing)u=(u+dt/(P.plane?11:9))%1;
  dots.forEach(d=>{const x=(u*3+d.o)%1;at(d.p,x,d.m.position);});
  if(P.plane){at(P.path,u,plane.position);plane.up.copy(plane.position).normalize();plane.lookAt(at(P.path,u+.015,v));if(playing&&follow){v.copy(plane.position).normalize().multiplyScalar(cam.position.length());cam.position.lerp(v,dt*1.5);}}
  let k=0;P.steps.forEach((s,i)=>{if(u>=s[0])k=i;});if(k!==step){step=k;cb({info:P.info,step:P.steps[k][1],n:k,count:P.steps.length});}
  ctl.update();r.render(sc,cam);
  const eye=cam.position;marks.forEach(([el,p])=>{const hidden=p.length()<R*1.3&&p.clone().normalize().dot(eye.clone().sub(p).normalize())<.05;const q=p.clone().project(cam);el.style.display=hidden||q.z>1||Math.abs(q.x)>1.05||Math.abs(q.y)>1.05?'none':'';el.style.transform=`translate(-50%,-135%) translate(${(q.x+1)/2*w}px,${(1-q.y)/2*h}px)`;});};
 raf=requestAnimationFrame(loop);follow=true;
 r.domElement.addEventListener('pointerdown',()=>follow=false);
 return {set,toggle(){playing=!playing;return playing;},get playing(){return playing;},stop(){cancelAnimationFrame(raf);ctl.dispose();clear();tex.dispose();r.dispose();r.forceContextLoss();r.domElement.remove();tags.remove();}};
}
