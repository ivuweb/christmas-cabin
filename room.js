'use strict';
const $ = id => document.getElementById(id);
const W=1672,H=941,room=$('room'),view=$('viewport'),root=document.documentElement;
const fire=createFire(), snowfall=createSnow();
let boosted=-20, sparkle=-20, petted=-20, burst=false, amount=3;
let treeBright=false, treeLevel=0;
let t=0, last=0, selected='.566', portrait=false;
function layer(name,x,y,w,h) {
  const el=$(name);
  el.style.cssText='left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%';
  el.width=w;el.height=h;
  const c=el.getContext('2d');
  c.translate(-x,-y);
  return () => {c.clearRect(x,y,w,h);return c};
}
const sky=layer('weather',510,130,860,420);
const hearth=layer('hearth',0,350,685,591);
const lamps=layer('lights',330,0,1342,814);
function fit(animate=false) {
  const vw=view.clientWidth,vh=view.clientHeight;
  portrait=vw/vh<1.17;
  document.body.classList.toggle('portrait',portrait);
  let scale=Math.min(vw/W,vh/H);
  if(portrait) {
    if(selected!=='all') scale=vh/H;
  } else {
    scale=Math.min(Math.max(vw/W,vh/H),vw*1.115/W,vh*1.05/H);
  }
  room.style.width=W*scale+'px';
  room.style.height=H*scale+'px';
  const x=portrait && selected!=='all'?Number(selected):.5;
  view.scrollTo({left:Math.max(0,x*room.offsetWidth-vw/2),behavior:animate?'smooth':'instant'});
  markView();
}
function markView() {
  if(!portrait)return;
  let pos=(view.scrollLeft+view.clientWidth/2)/room.offsetWidth;
  let key=selected==='all'?'all':pos<.395?'0':pos>.69?'1':'.566';
  for(const b of $('views').children) b.setAttribute('aria-current',String(key===b.dataset.x));
}
view.addEventListener('scroll',markView);
for(const b of $('views').children) b.onclick=()=>{selected=b.dataset.x;fit(true);wake()};
window.addEventListener('resize',()=>fit());
fit();

function glow(c,x,y,r,rgb,strength,squash=1) {
  c.save();
  c.translate(x,y); c.scale(1,squash);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  for(const [d,v] of [[0,1],[.22,.62],[.5,.23],[1,0]])g.addColorStop(d,'rgba('+rgb+','+v*strength+')');
  c.fillStyle=g; c.fillRect(-r,-r,r*2,r*2);c.restore();
}
const lampsXY = [[1395,210],[1437,197],[1433,235],[1491,272],[1432,285],[1473,304],[1397,330],[1350,340],[1373,388],[1347,408],[1522,428],[1550,483],[1496,503],[1377,494],[1336,481],[1312,553],
  [1418,262],[1534,315],[1468,383],[1408,418],[1436,470],[1342,513],[1305,587],[1433,540],[1513,548],[1586,461],[1398,571],[1420,602],[1479,234],[1448,164],[1448,124],[1502,179],[1560,405],[1555,515],[1436,338],[1355,566]];
function lightRoom(c) {
  const delta=t-sparkle, twinkle=Math.exp(-delta*.6);
  glow(c,1450,391,246,'240,114,34',.058+.064*treeLevel+.07*twinkle,1.35);
  lampsXY.forEach(([x,y],i)=>{
    const pulse=.5+.25*Math.sin(t*(1.1+i*.044)+i*3.81)+.25*Math.cos(t*2.4+i*5.5);
    const wave=Math.exp(-(((610-y)-delta*334)**2)/10000);
    const k=(i<16?.68:.48)+pulse*(i<16?.35:.52)+wave*.45+.28*treeLevel;
    glow(c,x,y,25*k,'255,132,36',Math.min(.69,.29*k));
    glow(c,x,y,6*k,'255,164,63',.87);
    c.beginPath();c.arc(x,y,1.6*k,0,6.29);
    c.fillStyle='#fff1bd';c.fill();
  });
  for(const [x,y] of [[422,130],[477,163]]) {
    const flicker=.5+.2*Math.sin(t*7+x)+.16*Math.cos(t*11.2)+.1*Math.sin(t*17+x);
    glow(c,x,y,79,'255,143,53',.13+flicker*.09);
    glow(c,x+Math.sin(7*t+x)*1.6,y,7,'255,187,60',.8,1.45+flicker);
  }
  // Narrow, gently rotating ribbons of steam over the cup.
  c.save();
  c.lineWidth=2.7;c.lineCap='round';
  for(let n=0;n<3;n++) {
    let px=1184+n*11,py=775;
    for(let i=1;i<=36;i++) {
      const u=i/36, a=t*1.55-u*6+n*2.4;
      const x=1184+n*11+u*(14*Math.sin(a)+9*Math.cos(a*.54)+8);
      const y=775-i*2.55;
      c.beginPath();c.moveTo(px,py);c.lineTo(x,y);
      c.strokeStyle='rgba(228,218,196,'+(.055*Math.sin(Math.PI*u)*(.65+.35*Math.cos(a*1.4)))+')';
      c.stroke();px=x;py=y;
    }
  }
  c.restore();
}
function animate(now) {
  const dt=Math.min(.05,(now-last)*.001);
  if(dt<.015) {requestAnimationFrame(animate);return}
  last=now;t+=dt;
  snowfall(sky(),t,dt,amount);
  const c=hearth(),extra=Math.exp(-(t-boosted)*.59);
  const intensity=.56+.10*Math.sin(t*5)+.075*Math.sin(t*8.96)+.08*Math.cos(t*2.06)+.05*Math.sin(t*15)+.24*extra;
  glow(c,271,627,330,'255,101,22',intensity*.48,1.05);
  glow(c,267,622,155,'255,102,18',intensity*.48);
  glow(c,255,704,260,'255,116,33',intensity*.35,.33);
  glow(c,370,832,314,'248,127,39',intensity*.16,.3);
  glow(c,210,825,158,'255,123,44',.07+.25*Math.exp(-(t-petted)*.81),.62);
  fire(c,t,dt,extra,burst);burst=false;
  treeLevel+=(Number(treeBright)-treeLevel)*(1-Math.exp(-dt*5));
  lightRoom(lamps());
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

let idle,toastId;
function wake() {
  document.body.classList.remove('quiet');
  clearTimeout(idle);
  idle=setTimeout(()=>document.body.classList.add('quiet'),4400);
}
function say(msg) {
  $('status').textContent=msg;
  $('status').classList.add('show');
  clearTimeout(toastId);
  toastId=setTimeout(()=>$('status').classList.remove('show'),1550);
  wake();
}
let wakeTap=false;
document.addEventListener('pointerdown',e=>{
  wakeTap=e.pointerType==='touch' && document.body.classList.contains('quiet');
  wake();
},{capture:true});
document.addEventListener('click',e=>{
  if(wakeTap && e.detail && !e.target.closest('#tree,#stockings,dialog')) e.stopPropagation();
  wakeTap=false;
},true);
for(const type of ['pointermove','keydown','focusin'])document.addEventListener(type,wake,{passive:true});
document.addEventListener('pointerup',e=>{if(e.target.closest('button'))e.target.closest('button').blur()});
wake();
$('logs').onclick=()=>{boosted=t;burst=true};
$('tree').onclick=()=>{
  treeBright=!treeBright;
  $('tree').setAttribute('aria-pressed',String(treeBright));
  sparkle=treeBright?t:-20;
  if(treeBright)cabinSound.chime();
};
$('cat').onclick=()=>{petted=t;say('嘘，小猫睡着了…')};
for(const [button,id] of [['gifts','card'],['stockings','note']]) {
  const dialog=$(id);
  $(button).onclick=()=>{dialog.showModal();cabinSound.chime()};
  dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
}
$('glass').onclick=$('snow').onclick=()=>{
  amount=(amount+3)%4;
  const name=['停雪','小雪','中雪','大雪'][amount];
  $('snow').dataset.tip=name+' · 点击切换';
  $('snow').style.opacity=amount===0?.5:1;
  say(name);
};
function audioButton(id,fn,onTip,offTip) {
  const b=$(id);
  b.onclick=async()=>{
    try {
      await cabinSound.start();
      const on=b.getAttribute('aria-pressed')!=='true';
      fn(on);
      b.setAttribute('aria-pressed',String(on));
      b.dataset.tip=on?onTip:offTip;
      say((id==='audio'?'炉火声':'八音盒')+(on?'已开启':'已关闭'));
    } catch(err) {say('声音未能开启'); console.error(err)}
  };
}
audioButton('audio',cabinSound.toggleFire,'关闭炉火声','开启炉火声');
audioButton('music',cabinSound.toggleMusic,'暂停八音盒','播放八音盒');
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try {if(document.fullscreenElement) await document.exitFullscreen();else await root.requestFullscreen()}
  catch{say('当前窗口不支持全屏')}
};
document.addEventListener('fullscreenchange',()=>{
  $('full').setAttribute('aria-pressed',String(!!document.fullscreenElement));
  $('full').dataset.tip=document.fullscreenElement?'退出全屏':'全屏';
  wake();fit();
});
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const id={KeyF:'full',KeyM:'audio',KeyS:'snow',KeyB:'music'}[e.code];
  if(id)$(id).click();
});
