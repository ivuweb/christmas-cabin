function createSnow() {
  // Trace the visible glass. Narrow gaps on the right follow the spruce branches.
  const panes = new Path2D(`
    M518 136 L683 139 L683 543 L518 543 V339 L533 333 V282 L518 275 Z
    M709 139 L1205 148 L1206 541 L709 543 Z
    M1233 148 L1364 151 V185 L1307 167 L1355 193 L1308 207 L1355 207 L1356 257
    L1306 249 L1350 267 L1354 291 L1312 292 L1348 305 L1356 331
    L1328 339 L1270 282 L1265 287 L1295 308 L1282 305 L1281 311 L1305 318
    L1313 329 L1277 334 L1314 335 L1326 344 L1292 359 L1287 372 L1313 365
    L1323 391 L1300 398 L1312 408 L1252 394 L1252 399 L1291 415 L1300 427
    L1251 428 L1296 434 L1277 452 L1298 451 L1294 471 L1261 481 L1234 476 Z
    M1234 488 L1278 490 L1244 505 L1284 498 L1304 509 L1279 529 L1268 540 L1234 540 Z`);
  const flakes=[];
  function sprite(soft) {
    const s = document.createElement('canvas');
    s.width=s.height=32;
    const c=s.getContext('2d'), g=c.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0,'#f1f7ff');
    g.addColorStop(soft?.28:.62,soft?'#f0f6ffad':'#f1f8ffea');
    g.addColorStop(1,'#c3dcff00');
    c.fillStyle=g;c.fillRect(0,0,32,32);return s;
  }
  const distant=sprite(false), near=sprite(true);
  const random=Math.random;
  for(let i=0;i<1810;i++) {
    const depth=random()**2.3;
    flakes.push({x:random()*940+470,y:random()*450+115,z:depth,phase:random()*6.28,
      size:(1.57+depth*5.9)*(.67+.6*random()),opacity:(.48+.45*depth)*(.62+.38*random()),
      speed:(32+depth*111)*(.8+.4*random()),freq:.8+random()*1.4});
  }
  let count=flakes.length;
  return function(c,t,dt,amount) {
    count+=([0,235,740,flakes.length][amount]-count)*(1-Math.exp(-dt*2.2));
    if(count<.5) return;
    c.save();
    c.clip(panes);
    const wind=15+Math.sin(t*.64)*8+Math.sin(t*.23)*13;
    for(let i=0;i<Math.round(count);i++) {
      const f=flakes[i], a=t*f.freq+f.phase;
      f.x+=dt*(wind+Math.cos(a)*18+Math.sin(t*1.05+f.y*.009)*8)*(.42+1.6*f.z);
      f.y+=dt*(f.speed+Math.sin(a*.65)*8);
      if(f.y>565){f.y-=450;f.x=random()*940+470}
      if(f.x>1410)f.x-=940;
      if(f.x<470)f.x+=940;
      const w=f.size*(.86+.14*Math.sin(a*2));
      c.globalAlpha=f.opacity*(.86+.14*Math.cos(a*1.6));
      c.drawImage(f.z>.67?near:distant, f.x,f.y,w,w*1.25);
    }
    c.restore();
  }
}
