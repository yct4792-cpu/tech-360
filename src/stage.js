import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {STATIONS} from './kit.js';
const V=a=>new THREE.Vector3(...a);
const dark=()=>document.documentElement.classList.contains('dark');

function geom(s){const a=s.a;switch(s.g){
 case 'box':return new THREE.BoxGeometry(...a);
 case 'cyl':return new THREE.CylinderGeometry(a[0],a[1],a[2],32,1,!!s.o.open);
 case 'sph':return new THREE.SphereGeometry(a[0],28,20);
 case 'dome':return new THREE.SphereGeometry(a[0],28,14,0,Math.PI*2,0,Math.PI/2);
 case 'tor':return new THREE.TorusGeometry(a[0],a[1],12,48);
 case 'cone':return new THREE.ConeGeometry(a[0],a[1],32);
 case 'dish':{const [r,d]=a,pts=[];for(let i=0;i<=10;i++){const x=r*i/10;pts.push(new THREE.Vector2(x||.001,d*(i/10)**2-d/2));}return new THREE.LatheGeometry(pts,32);}
 case 'tube':{const pts=a[0].map(V);const path=new THREE.CurvePath();if(pts.length>8){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.min(400,pts.length*3),a[1],8);}
  for(let i=1;i<pts.length;i++)path.add(new THREE.LineCurve3(pts[i-1],pts[i]));return new THREE.TubeGeometry(path,pts.length*24,a[1],8);}
}}
function mesh(s){const o=s.o,op=o.op??1;
 const m=new THREE.MeshStandardMaterial({color:s.c,roughness:.55,metalness:.08,transparent:op<1,opacity:op,depthWrite:op>=.7,side:(o.open||s.g==='dish'||s.g==='dome')?THREE.DoubleSide:THREE.FrontSide});
 if(o.glow){m.emissive.set(s.c);m.emissiveIntensity=.65;}
 const k=new THREE.Mesh(geom(s),m);k.position.set(...s.p);k.rotation.set(o.rx||0,o.ry||0,o.rz||0);
 k.userData={op,dw:m.depthWrite,glow:o.glow?.65:0,blink:o.blink};return k;}
export function group(shapes){const g=new THREE.Group();shapes.forEach(s=>g.add(mesh(s)));return g;}
function lights(sc){sc.add(new THREE.HemisphereLight(0xffffff,0x8a93a5,1.7));const d=new THREE.DirectionalLight(0xffffff,1.7);d.position.set(4,8,6);sc.add(d);
 const e=new THREE.DirectionalLight(0xdfe9ff,.5);e.position.set(-6,2,-5);sc.add(e);}
function freeGroup(g){g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});}

let R=null;
function renderer(){if(!R){R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));}return R;}
export function webglOk(){try{renderer();return true;}catch(e){return false;}}

// Particles that run along a path.
function along(p){const at=[0];for(let i=1;i<p.length;i++)at.push(at[i-1]+p[i].distanceTo(p[i-1]));const len=at[at.length-1];
 return {len,get(u,out){const d=u*len;let i=1;while(i<p.length-1&&at[i]<d)i++;return out.lerpVectors(p[i-1],p[i],(d-at[i-1])/((at[i]-at[i-1])||1));}};}
function flowObj([color,label,pts]){const g=new THREE.Group(),p=pts.map(V),path=along(p);
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(p),new THREE.LineBasicMaterial({color,transparent:true,opacity:.45,depthTest:false}));line.renderOrder=5;g.add(line);
 const n=Math.max(4,Math.round(path.len*1.3)),dots=[];
 for(let i=0;i<n;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),new THREE.MeshBasicMaterial({color,depthTest:false,transparent:true}));d.renderOrder=6;g.add(d);dots.push(d);}
 g.userData.tick=t=>{dots.forEach((d,i)=>path.get(((t*1.6/path.len)+i/n)%1,d.position));};
 return g;}

function base(host){
 const r=renderer(),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,400);lights(sc);
 host.prepend(r.domElement);r.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
 const ctl=new OrbitControls(cam,r.domElement);ctl.enableDamping=true;ctl.enablePan=false;
 const tags=document.createElement('div');tags.className='tags';host.append(tags);
 let raf=0,w=0,h=0,last=performance.now();
 const size=()=>{const W=host.clientWidth,H=host.clientHeight;if(W&&H&&(W!==w||H!==h)){w=W;h=H;r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();return true;}return false;};
 const place=(el,v)=>{const p=v.clone().project(cam);if(p.z>1||Math.abs(p.x)>.97||Math.abs(p.y)>.97){el.style.display='none';return;}el.style.display='';el.style.transform=`translate(-50%,-50%) translate(${Math.max(16,Math.min(w-16,(p.x+1)/2*w))}px,${Math.max(12,Math.min(h-12,(1-p.y)/2*h))}px)`;};
 const loop=(fn,onSize)=>{const f=now=>{raf=requestAnimationFrame(f);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;if(size())onSize?.();fn(dt);ctl.update();r.render(sc,cam);};raf=requestAnimationFrame(f);};
 const stop=()=>{cancelAnimationFrame(raf);ctl.dispose();freeGroup(sc);r.domElement.remove();tags.remove();};
 return {r,sc,cam,ctl,tags,loop,stop,place,size,dims:()=>[w,h]};
}
// Camera distance that fits a sphere of radius rad.
const fit=(cam,rad)=>{const v=cam.fov*Math.PI/360,hz=Math.atan(Math.tan(v)*cam.aspect);return rad/Math.sin(Math.min(v,hz));};

function buildModel(tech){
 const root=new THREE.Group();
 const parts=tech.parts.map(([key,name,desc,shapes,o={}],i)=>{
  const g=group(shapes),box=new THREE.Box3().setFromObject(g),c=box.getCenter(new THREE.Vector3());
  let holder=g,pivot=null;
  if(o.spin){const at=V(o.spin[1]);pivot=new THREE.Group();pivot.position.copy(at);g.position.copy(at).negate();pivot.add(g);holder=pivot;}
  const wrap=new THREE.Group();wrap.add(holder);root.add(wrap);
  if(o.shell)g.children.slice().forEach(k=>{const e=new THREE.LineSegments(new THREE.EdgesGeometry(k.geometry,30),new THREE.LineBasicMaterial({color:'#1b78d0',transparent:true,opacity:.8}));e.position.copy(k.position);e.rotation.copy(k.rotation);e.visible=false;e.userData.edge=1;g.add(e);});
  const anchor=pivot?c:new THREE.Box3().setFromObject(g.children[0]).getCenter(new THREE.Vector3());
  return {key,name,desc,o,i,g,wrap,pivot,center:c,anchor};
 });
 const box=new THREE.Box3().setFromObject(root),mid=box.getCenter(new THREE.Vector3());
 parts.forEach(p=>{if(p.o.ex)p.ex=V(p.o.ex);else{p.ex=p.center.clone().sub(mid).multiplyScalar(.75);if(p.ex.length()<.3)p.ex.set(0,0,0);}});
 return {root,parts,box,mid};
}

export function viewer(host,tech,cb){
 const b=base(host),{sc,cam,ctl}=b,M=buildModel(tech);sc.add(M.root);
 const flows=(tech.flows||[]).map(flowObj);flows.forEach(f=>sc.add(f));
 const st={mode:'xray',flow:true,play:true,spin:false,sel:null,speed:1};
 let t=0,anim=0,ex=0;
 const rad=M.box.getSize(new THREE.Vector3()).length()/2;
 const dir=V(tech.cam||[3,2,10]).normalize();
 const home=()=>{b.size();const d=fit(cam,rad*(st.mode==='explode'?1.45:.98));ctl.target.copy(M.mid);cam.position.copy(M.mid).addScaledVector(dir,d);ctl.minDistance=d*.3;ctl.maxDistance=d*2.2;};
 const look=()=>{M.parts.forEach(p=>{const sel=st.sel===p.key,x=st.mode==='xray',shell=p.o.shell&&st.mode!=='outside';
   p.g.children.forEach(k=>{if(k.userData.edge){k.visible=shell&&!sel;return;}const m=k.material,u=k.userData;
    let op=u.op;if(st.mode==='outside'&&p.o.shell)op=1;if(shell)op=x?.07:.16;if(st.sel&&!sel)op=Math.min(op,shell?.05:.18);if(sel)op=Math.max(u.op,.9);
    const tr=op<1;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true;}m.opacity=op;m.depthWrite=tr?op>=.7:true;
    m.emissive.set(sel?'#ff8a00':k.userData.glow?m.color:'#000');m.emissiveIntensity=sel?.55:u.glow;k.renderOrder=shell?2:0;});});
  flows.forEach(f=>f.visible=st.flow&&st.mode!=='outside'&&st.mode!=='explode');};
 const chips=M.parts.map(p=>{const el=document.createElement('button');el.className='tag';el.textContent=p.i+1;el.onclick=()=>cb.pick(p.key);b.tags.append(el);return el;});
 const ray=new THREE.Raycaster();let down=null;
 b.r.domElement.onpointerdown=e=>down=[e.clientX,e.clientY];
 b.r.domElement.onpointerup=e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;const q=b.r.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-q.left)/q.width*2-1,-(e.clientY-q.top)/q.height*2+1),cam);
  const hits=ray.intersectObjects(M.root.children,true).filter(h=>h.object.isMesh);
  const find=o=>M.parts.find(p=>{for(;o;o=o.parent)if(o===p.g)return true;return false;});
  let h=hits.find(h=>st.mode==='outside'||!find(h.object).o.shell)||hits[0];cb.pick(h?find(h.object).key:null);};
 let first=true;
 b.loop(dt=>{if(st.play){t+=dt*st.speed;anim+=dt*st.speed;}
  ex+=((st.mode==='explode'?1:0)-ex)*Math.min(1,dt*5);
  M.parts.forEach(p=>{p.wrap.position.copy(p.ex).multiplyScalar(ex);
   if(p.pivot)p.pivot.rotation[p.o.spin[0]]=anim*p.o.spin[2];
   if(p.o.osc){const [ax,amp,f]=p.o.osc;p.wrap.position[ax]+=Math.sin(anim*f)*amp;}
   p.g.children.forEach(k=>{if(k.userData.blink&&st.sel!==p.key)k.material.emissiveIntensity=(Math.sin(t*4+k.userData.blink*1.7)>0)?1:.1,k.userData.blink&&k.material.emissive.copy(k.material.color);});});
  flows.forEach(f=>f.userData.tick(t));ctl.autoRotate=st.spin;ctl.autoRotateSpeed=1.6;
  const [w,h]=b.dims(),used=[];
  M.parts.forEach((p,i)=>{const v=p.anchor.clone().add(p.wrap.position);chips[i].classList.toggle('on',st.sel===p.key);
   chips[i].hidden=st.mode==='outside';b.place(chips[i],v);
   const q=v.project(cam),x0=(q.x+1)/2*w,y0=(1-q.y)/2*h;let x=x0,y=y0;
   search:for(let ring=0;ring<4;ring++)for(const [dx,dy] of ring?[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]:[[0,0]]){x=x0+dx*ring*23;y=y0+dy*ring*23;if(!used.some(u=>Math.abs(u[0]-x)<22&&Math.abs(u[1]-y)<22))break search;}used.push([x,y]);
   x=Math.max(14,Math.min(w-14,x));y=Math.max(14,Math.min(h-14,y));chips[i].style.transform=`translate(-50%,-50%) translate(${x}px,${y}px)`;});
 },()=>{if(first){first=false;}home();});
 home();look();
 return {st,parts:M.parts,flows:tech.flows||[],set(o){const m=st.mode;Object.assign(st,o);if(m!==st.mode)home();look();},reset:home,stop:b.stop};
}

export function journey(host,tech,cb){
 const b=base(host),{sc,cam,ctl}=b;const n=tech.chain.length;
 const high={satellite:4.2,plane:3.6,cloud:2,wind:.8};
 const pos=tech.chain.map(([k],i)=>V([i*4.6,high[k]||0,i%2?-2.2:2.2]));
 tech.chain.forEach(([k],i)=>{const g=group(STATIONS[k]||STATIONS.house);g.position.copy(pos[i]);sc.add(g);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.75,.18,40),new THREE.MeshStandardMaterial({color:dark()?'#2a3a4c':'#d3e3f2'}));pad.position.set(pos[i].x,-.1,pos[i].z);sc.add(pad);
  if(pos[i].y>0){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V([pos[i].x,0,pos[i].z]),pos[i]]),new THREE.LineDashedMaterial({color:'#8aa0b8',dashSize:.2,gapSize:.15}));l.computeLineDistances();sc.add(l);}});
 const legs=[];for(let i=1;i<n;i++){const a=pos[i-1].clone().setY(pos[i-1].y+1.2),c=pos[i].clone().setY(pos[i].y+1.2),m=a.clone().lerp(c,.5);m.y=Math.max(a.y,c.y)+2.2;
  const curve=new THREE.QuadraticBezierCurve3(a,m,c);legs.push(curve);
  const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)),new THREE.LineDashedMaterial({color:'#e8694a',dashSize:.25,gapSize:.18}));l.computeLineDistances();sc.add(l);}
 const pk=new THREE.Group();pk.add(new THREE.Mesh(new THREE.SphereGeometry(.16,20,14),new THREE.MeshBasicMaterial({color:'#ff7a00'})),new THREE.Mesh(new THREE.SphereGeometry(.28,20,14),new THREE.MeshBasicMaterial({color:'#ff9d3c',transparent:true,opacity:.35})));sc.add(pk);
 const tags=pos.map((p,i)=>{const el=document.createElement('button');el.className='tag';el.textContent=i+1;el.onclick=()=>go(i);b.tags.append(el);return el;});
 const st={i:0,from:0,u:1,play:false,wait:0,all:false};let t=0;
 const view=()=>V([2.2,4.6,11.5]);
 const aim=i=>pos[i].clone().setY(pos[i].y+1.1);
 function go(i){i=(i+n)%n;st.from=st.i;st.i=i;st.u=st.from===i?1:0;st.wait=0;st.all=false;cb.step(i);}
 let target=aim(0);
 const snap=()=>{const k=Math.max(1,fit(cam,3.1)/view().length());ctl.target.copy(target);cam.position.copy(target).addScaledVector(view(),k);};
 b.loop(dt=>{t+=dt;
  if(st.u<1)st.u=Math.min(1,st.u+dt/1.5);
  else if(st.play){st.wait+=dt;if(st.wait>3.6){if(st.i<n-1)go(st.i+1);else{st.play=false;cb.step(st.i);}}}
  const e=st.u*st.u*(3-2*st.u);let p;
  if(st.u<1&&Math.abs(st.i-st.from)===1){const leg=legs[Math.min(st.i,st.from)];p=leg.getPoint(st.i>st.from?e:1-e);}else{p=pos[st.i].clone();p.y+=2.9+Math.sin(t*3)*.12;if(st.u<1){const q=pos[st.from].clone();q.y+=2.9;p=q.lerp(p,e);}}
  pk.position.copy(p);pk.children[1].scale.setScalar(1+Math.sin(t*6)*.15);
  const want=st.all?V([(n-1)*2.3,1,0]):aim(st.i);const move=want.clone().sub(target).multiplyScalar(Math.min(1,dt*3.2));target.add(move);ctl.target.add(move);cam.position.add(move);
  pos.forEach((q,i)=>{const el=tags[i];el.classList.toggle('on',i===st.i);b.place(el,q.clone().setY(q.y-.45).setZ(q.z+1.6));});
 },snap);
 b.size();snap();cb.step(0);
 return {st,go,next:()=>go(st.i+1),prev:()=>go(st.i-1),play(v){st.play=v;st.wait=2.6;if(v&&st.i===n-1)go(0);},
  overview(){st.all=true;st.play=false;const d=fit(cam,(n-1)*2.3+2.5),to=V([(n-1)*2.3,1,0]);target.copy(to);ctl.target.copy(to);cam.position.copy(to).add(V([.1,.55,1]).normalize().multiplyScalar(d));},stop:b.stop};
}

// Small still pictures for the library cards.
let T=null;
export function thumb(tech){
 if(!T){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(320,240,false);T={r,cam:new THREE.PerspectiveCamera(34,4/3,.1,200)};}
 const sc=new THREE.Scene();lights(sc);const M=buildModel(tech);sc.add(M.root);
 M.parts.forEach(p=>{if(p.o.shell)p.g.children.forEach(k=>{if(k.userData.edge){k.visible=true;}else{k.material.transparent=true;k.material.opacity=.2;k.material.depthWrite=false;k.renderOrder=2;}});});
 const rad=M.box.getSize(new THREE.Vector3()).length()/2,d=fit(T.cam,rad*.86);
 T.cam.position.copy(M.mid).addScaledVector(V(tech.cam||[3,2,10]).normalize(),d);T.cam.lookAt(M.mid);T.r.render(sc,T.cam);
 const url=T.r.domElement.toDataURL('image/png');freeGroup(sc);return url;
}
