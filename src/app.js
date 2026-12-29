import {viewer,journey,thumb,webglOk} from './stage.js';
import talk from '../data/talk.js';import device from '../data/device.js';import home from '../data/home.js';import power from '../data/power.js';import move from '../data/move.js';
import IDEAS from './ideas.js';
const ALL=[...talk,...device,...home,...power,...move];
window.TECH=ALL;
const CATS={talk:['📡','Connect|通讯'],device:['🖥️','Gadgets|电子产品'],home:['🏡','At home|家里'],energy:['⚡','Energy|能源'],move:['🚀','Flight & health|飞行与医疗']};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('tech360.'+k))??d;}catch(e){return d;}},set(k,v){try{localStorage.setItem('tech360.'+k,JSON.stringify(v));}catch(e){}}};
let lang=store.get('lang','both'),stars=store.get('stars',{}),cat='all',query='',live=null,tab='in';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const two=s=>{const [en,zh]=s.split('|');return [en,zh??en];};
// one-line text
const t1=s=>{const [e,z]=two(s);return esc(lang==='en'?e:lang==='zh'?z:e===z?e:z+' '+e);};
// block text: Chinese above English when both
const tb=s=>{const [e,z]=two(s);return lang==='en'?esc(e):lang==='zh'?esc(z):`<span class="zh">${esc(z)}</span><span class="en">${esc(e)}</span>`;};
const view=$('#view');
function stopLive(){live?.stop();live=null;try{speechSynthesis.cancel();}catch(e){}}
function say(s){try{speechSynthesis.cancel();const [e,z]=two(s);[[z,'zh-CN'],[e,'en-US']].filter(x=>lang==='both'||(lang==='zh')===(x[1]==='zh-CN')).forEach(([x,l])=>{const u=new SpeechSynthesisUtterance(x);u.lang=l;u.rate=.92;speechSynthesis.speak(u);});}catch(e){}}

const thumbs={};let queue=[],busy=false;
function pump(){if(busy)return;const id=queue.shift();if(!id)return;busy=true;setTimeout(()=>{const tech=ALL.find(x=>x.id===id);try{thumbs[id]??=thumb(tech);const im=$(`img[data-th="${id}"]`);if(im){im.src=thumbs[id];im.hidden=false;im.nextElementSibling.hidden=true;}}catch(e){}busy=false;pump();},16);}

function pageHome(){
 const got=Object.values(stars).reduce((a,b)=>a+b,0);
 view.innerHTML=`<div class="page"><section class="hero"><h1>${t1('How does it work?|它是怎么运作的？')}</h1><p>${tb('Look inside 24 everyday technologies in 3D, then follow how each one reaches you.|用 3D 透视 24 种身边的科技，再看它怎样一路来到你手上。')}</p><p class="stars">⭐ ${got} / ${ALL.length*3}</p></section>
 <input id="q" type="search" placeholder="${lang==='en'?'Search…':'搜索 Search…'}" value="${esc(query)}" aria-label="Search">
 <div class="chips" id="cats"><button data-c="all">${t1('All|全部')}</button>${Object.entries(CATS).map(([k,[e,n]])=>`<button data-c="${k}">${e} ${t1(n)}</button>`).join('')}</div>
 <div class="grid" id="grid"></div></div>`;
 const fill=()=>{const q=query.trim().toLowerCase();const list=ALL.filter(x=>(cat==='all'||x.cat===cat)&&(!q||(x.n+x.t).toLowerCase().includes(q)));
  $('#grid').innerHTML=list.map(x=>`<a class="card" href="#t-${x.id}"><div class="pic"><img data-th="${x.id}" alt="" ${thumbs[x.id]?`src="${thumbs[x.id]}"`:'hidden'}><span ${thumbs[x.id]?'hidden':''}>${x.e}</span></div><div class="cbody"><b>${tb(x.n)}</b><small>${tb(x.t)}</small>${stars[x.id]?`<i>${'⭐'.repeat(stars[x.id])}</i>`:''}</div></a>`).join('')||`<p class="muted">${t1('Nothing found.|没有找到。')}</p>`;
  $$('#cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));
  if(webglOk()){queue=list.filter(x=>!thumbs[x.id]).map(x=>x.id);pump();}};
 $('#q').oninput=e=>{query=e.target.value;fill();};
 $$('#cats button').forEach(b=>b.onclick=()=>{cat=b.dataset.c;fill();});
 fill();
}

function pageTech(x){
 const i=ALL.indexOf(x),prev=ALL[(i+ALL.length-1)%ALL.length],next=ALL[(i+1)%ALL.length];
 view.innerHTML=`<div class="page tech"><div class="thead"><a href="#home" class="round" aria-label="Back">←</a><div><h1>${x.e} ${t1(x.n)}</h1><small class="muted">${t1(x.t)}</small></div></div>
 <div class="seg" role="tablist"><button data-t="in">🔍 ${t1('Inside|内部')}</button><button data-t="go">🚚 ${t1('To you|到你手上')}</button><button data-t="learn">📖 ${t1('Learn|知识')}</button></div>
 <div id="body"></div>
 <div class="pn"><a href="#t-${prev.id}">‹ ${prev.e} ${t1(prev.n)}</a><a href="#t-${next.id}">${next.e} ${t1(next.n)} ›</a></div></div>`;
 $$('.seg button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;show();});
 const show=()=>{stopLive();$$('.seg button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));
  const body=$('#body');if(tab==='learn')return learn(x,body);
  if(!webglOk()){body.innerHTML=`<p class="box">${tb('This browser cannot draw 3D. Please open in Chrome or Safari.|这个浏览器画不出 3D，请用 Chrome 或 Safari 打开。')}</p>`;return;}
  (tab==='go'?going:inside)(x,body);};
 show();
}

function inside(x,body){
 body.innerHTML=`<div class="two"><div class="col"><div class="stage" id="stage"><div class="hint">${t1('Drag to turn · pinch to zoom · tap a part|拖动旋转 · 两指缩放 · 点零件')}</div></div>
 <div class="box" id="info"></div>
 <div class="bar" id="modes"><button data-m="outside">📦 ${t1('Outside|外观')}</button><button data-m="xray">🩻 ${t1('X-ray|透视')}</button><button data-m="explode">💥 ${t1('Take apart|拆解')}</button></div>
 <div class="bar small"><button id="flow">✨ ${t1('Flow|流动')}</button><button id="play">⏸ ${t1('Pause|暂停')}</button><button id="spin">🔄 ${t1('Spin|旋转')}</button><button id="reset">🎯 ${t1('Reset|复位')}</button></div></div>
 <div class="col"><h2 class="sec">${t1('Parts inside|里面的零件')}</h2><div class="plist" id="plist"></div><div class="legend" id="legend"></div></div></div>`;
 let step=-1;
 const info=$('#info');
 const intro=()=>{step=-1;info.innerHTML=`<button class="big" id="tour">▶ ${t1('How it works|它怎么运作')}</button><p class="muted tip">${t1('Or tap a number on the model.|或点模型上的号码。')}</p>`;$('#tour').onclick=()=>goStep(0);};
 const mark=k=>$$('#plist button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
 const sync=()=>{const s=live.st;$$('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===s.mode));$('#flow').setAttribute('aria-pressed',s.flow);$('#spin').setAttribute('aria-pressed',s.spin);$('#play').innerHTML=s.play?`⏸ ${t1('Pause|暂停')}`:`▶ ${t1('Play|播放')}`;};
 const pick=k=>{if(!k){live.set({sel:null});mark(null);intro();sync();return;}step=-1;const p=live.parts.find(q=>q.key===k);
  live.set({sel:k,mode:live.st.mode==='outside'?'xray':live.st.mode});mark(k);
  info.innerHTML=`<h3>${p.i+1}. ${t1(p.name)}</h3><p>${tb(p.desc)}</p><div class="bar small"><button id="say">🔊 ${t1('Read|朗读')}</button><button id="clear">✕ ${t1('Show all|看全部')}</button></div>`;
  $('#say').onclick=()=>say(p.desc);$('#clear').onclick=()=>pick(null);sync();};
 const goStep=n=>{step=n;$('#stage').scrollIntoView({block:'start',behavior:'smooth'});const [k,s]=x.tour[n],p=live.parts.find(q=>q.key===k);live.set({sel:k,mode:live.st.mode==='explode'?'explode':'xray',play:true});mark(k);
  info.innerHTML=`<div class="stepn">${t1('Step|第几步')} ${n+1} / ${x.tour.length} · ${t1(p.name)}</div><p class="cap">${tb(s)}</p><div class="bar small"><button id="tp" ${n?'':'disabled'}>‹ ${t1('Back|上一步')}</button><button id="say">🔊</button><button id="tn" class="go">${n<x.tour.length-1?t1('Next|下一步')+' ›':'✓ '+t1('Done|完成')}</button></div>`;
  $('#tp').onclick=()=>goStep(n-1);$('#say').onclick=()=>say(s);$('#tn').onclick=()=>n<x.tour.length-1?goStep(n+1):pick(null);sync();};
 live=viewer($('#stage'),x,{pick});
 $('#plist').innerHTML=live.parts.map(p=>`<button data-k="${p.key}"><b>${p.i+1}</b><span>${t1(p.name)}</span></button>`).join('');
 $$('#plist button').forEach(b=>b.onclick=()=>{pick(b.dataset.k);$('#stage').scrollIntoView({block:'start',behavior:'smooth'});});
 const seen=new Set();$('#legend').innerHTML=live.flows.filter(f=>!seen.has(f[1])&&seen.add(f[1])).map(f=>`<span><i style="background:${f[0]}"></i>${t1(f[1])}</span>`).join('');
 $$('#modes button').forEach(b=>b.onclick=()=>{live.set({mode:b.dataset.m,sel:b.dataset.m==='outside'?null:live.st.sel});if(b.dataset.m==='outside'){mark(null);intro();}sync();});
 $('#flow').onclick=()=>{live.set({flow:!live.st.flow,mode:'xray'});sync();};
 $('#play').onclick=()=>{live.set({play:!live.st.play});sync();};
 $('#spin').onclick=()=>{live.set({spin:!live.st.spin});sync();};
 $('#reset').onclick=()=>{pick(null);live.reset();};
 intro();sync();
}

function going(x,body){
 body.innerHTML=`<div class="two"><div class="col"><div class="stage" id="stage"><div class="hint">${t1('Follow the orange dot|跟着橙色光点走')}</div></div>
 <div class="box" id="info"></div>
 <div class="bar"><button id="jp">‹</button><button id="jplay" class="go">▶ ${t1('Play|播放')}</button><button id="jn">›</button><button id="jall">🗺 ${t1('Whole trip|全程')}</button></div></div>
 <div class="col"><ol class="steps" id="steps">${x.chain.map(([k,s],i)=>`<li><button data-i="${i}">${tb(s)}</button></li>`).join('')}</ol></div></div>`;
 const step=i=>{const s=x.chain[i][1];$('#info').innerHTML=`<div class="stepn">${t1('Stop|第几站')} ${i+1} / ${x.chain.length}</div><p class="cap">${tb(s)}</p><button class="mini" id="say">🔊 ${t1('Read|朗读')}</button>`;$('#say').onclick=()=>say(s);
  $$('#steps button').forEach(b=>b.setAttribute('aria-current',+b.dataset.i===i));if(live)btn();};
 const btn=()=>{$('#jplay').innerHTML=live.st.play?`⏸ ${t1('Pause|暂停')}`:`▶ ${t1('Play|播放')}`;};
 live=journey($('#stage'),x,{step});btn();
 const up=()=>$('#stage').scrollIntoView({block:'start',behavior:'smooth'});
 $('#jp').onclick=()=>{live.play(false);live.prev();btn();};$('#jn').onclick=()=>{live.play(false);live.next();btn();};
 $('#jplay').onclick=()=>{live.play(!live.st.play);btn();up();};$('#jall').onclick=()=>{live.overview();btn();};
 $$('#steps button').forEach(b=>b.onclick=()=>{live.play(false);live.go(+b.dataset.i);btn();$('#stage').scrollIntoView({block:'start',behavior:'smooth'});});
}

function quizCard(q,head,done){
 const [qs,opts,ans]=q;const el=document.createElement('div');el.className='box quiz';
 el.innerHTML=`${head?`<div class="stepn">${head}</div>`:''}<p class="cap">${tb(qs)}</p><div class="opts">${opts.map((o,i)=>`<button data-i="${i}">${tb(o)}</button>`).join('')}</div><p class="res" aria-live="polite"></p>`;
 $$('.opts button',el).forEach(b=>b.onclick=()=>{if(el.dataset.done)return;const ok=+b.dataset.i===ans;b.classList.add(ok?'right':'wrong');
  if(ok){el.dataset.done=1;$('.res',el).innerHTML='🎉 '+t1('Correct!|答对了！');done(!el.dataset.miss);}else{el.dataset.miss=1;$('.res',el).innerHTML='🤔 '+t1('Try again.|再想一想。');}});
 return el;}

function learn(x,body){
 body.innerHTML=`<h2 class="sec">💡 ${t1('Did you know?|你知道吗？')}</h2><ul class="facts">${x.facts.map(f=>`<li>${tb(f)}</li>`).join('')}</ul><h2 class="sec">❓ ${t1('Quick quiz|小测验')}</h2><div id="qz"></div>`;
 let right=0,answered=0;
 x.quiz.forEach((q,i)=>$('#qz').append(quizCard(q,`${i+1} / ${x.quiz.length}`,first=>{answered++;if(first)right++;if(answered===x.quiz.length){if(right>(stars[x.id]||0)){stars[x.id]=right;store.set('stars',stars);}const p=document.createElement('p');p.className='box cap';p.innerHTML=`${'⭐'.repeat(right)||'👍'} ${t1('You finished! Stars count first tries.|完成了！第一次就答对才算星星。')}`;$('#qz').append(p);}})));
}

function pageQuiz(){
 const pool=ALL.flatMap(x=>x.quiz.map(q=>({x,q}))).sort(()=>Math.random()-.5).slice(0,10);let n=0,right=0;
 view.innerHTML=`<div class="page"><h1>❓ ${t1('Mixed quiz|综合测验')}</h1><p class="muted">${t1('10 questions from all topics|从所有主题抽 10 题')}</p><div id="qz"></div></div>`;
 const show=()=>{const box=$('#qz');box.innerHTML='';
  if(n===pool.length){box.innerHTML=`<div class="box"><p class="score">${right} / ${pool.length}</p><p>${tb(right>7?'Super engineer!|超级小工程师！':'Good try — explore inside and play again!|不错哦，进去看看再玩一次！')}</p><button class="big" id="again">${t1('Play again|再玩一次')}</button></div>`;$('#again').onclick=pageQuiz;return;}
  const {x,q}=pool[n];box.append(quizCard(q,`${n+1} / ${pool.length} · ${x.e} ${t1(x.n)}`,first=>{if(first)right++;const b=document.createElement('button');b.className='big';b.textContent=(lang==='en'?'Next':'下一题')+' ›';b.onclick=()=>{n++;show();};box.append(b);}));};
 show();
}

function pageIdeas(){
 view.innerHTML=`<div class="page"><h1>✨ ${t1('More worlds to build|还可以做的主题')}</h1><p class="muted">${tb('Ideas for more 3D discovery apps like this one. Tell Claude which one you want next.|同类 3D 探索应用的点子，告诉 Claude 下一个想做哪个。')}</p>
 <div class="ideas">${IDEAS.map(([e,n,d])=>`<div class="box idea"><span>${e}</span><div><h3>${t1(n)}</h3><p>${tb(d)}</p></div></div>`).join('')}</div></div>`;
}
function pageAbout(){
 view.innerHTML=`<div class="page"><h1>ℹ️ ${t1('For grown-ups|给大人')}</h1>
 <div class="box"><p>${tb('Inside: drag to turn, pinch to zoom, tap a part, or play the tour. To you: follow the technology from where it is made or sent to the person using it.|“内部”：拖动旋转、两指缩放、点零件或播放导览。“到你手上”：看科技从制造或发出的地方到使用者的全过程。')}</p></div>
 <div class="box"><h3>${t1('Install on your phone|安装到手机')}</h3><p>${tb('This works once the app is on its own web address: in Chrome on Android tap ⋮ then “Install app”; on iPhone use Share then “Add to Home Screen”.|应用放到自己的网址后即可安装：安卓 Chrome 点 ⋮ →“安装应用”；iPhone 点分享 →“添加到主屏幕”。')}</p></div>
 <div class="box"><h3>${t1('Please note|请留意')}</h3><p>${tb('The 3D models and animations are simplified drawings for learning, not engineering designs. The text was written by AI from general knowledge and has not been checked line by line.|3D 模型和动画是为学习做的简化示意图，不是工程设计图。文字由 AI 根据常识撰写，未逐条核对。')}</p></div></div>`;
}

function route(){
 stopLive();queue=[];const h=location.hash.slice(1)||'home';
 const x=h.startsWith('t-')&&ALL.find(a=>a.id===h.slice(2));
 if(x){tab='in';pageTech(x);}else if(h==='quiz')pageQuiz();else if(h==='ideas')pageIdeas();else if(h==='about')pageAbout();else pageHome();
 view.scrollTop=0;
 $$('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+(x?'home':h)));
}
const LABELS={home:'Explore|图鉴',quiz:'Quiz|测验',ideas:'More|更多',about:'About|说明'};
function chrome(){$$('#nav a').forEach(a=>$('span',a).textContent=two(LABELS[a.hash.slice(1)])[lang==='en'?0:1]);
 $$('#langs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));document.documentElement.lang=lang==='en'?'en':'zh';}
$$('#langs button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;store.set('lang',lang);chrome();const y=view.scrollTop;route();view.scrollTop=y;});
if(store.get('dark',false))document.documentElement.classList.add('dark');
$('#theme').onclick=()=>{store.set('dark',document.documentElement.classList.toggle('dark'));route();};
addEventListener('hashchange',route);chrome();route();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
