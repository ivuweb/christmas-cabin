// Turbulent flame field, sampled in hearth coordinates, behind the front log.
function createFire() {
  const surface = document.createElement("canvas");
  const w = surface.width = 231, h = surface.height = 264;
  const ctx = surface.getContext("2d"), pixels = ctx.createImageData(w,h);
  const field = Float32Array.from({length:256*256}, () => Math.random() * 2 - 1);
  function noise(x,y) {
    let X = Math.floor(x), Y = Math.floor(y);
    x -= X; y -= Y;
    x *= x*(3-2*x); y *= y*(3-2*y);
    const a=X&255, b=(X+1)&255, c=(Y&255)<<8, d=((Y+1)&255)<<8;
    return (1-y) * (field[c+a]*(1-x)+field[c+b]*x) + y * (field[d+a]*(1-x)+field[d+b]*x);
  }
  const color = Array.from({length:1024},(_,i) => {
    const v = i/1023;
    return [255*Math.min(1, v*1.86)**1.45, 239*v**1.26, 166*v**3.2];
  });
  function flame(time, extra) {
    const data = pixels.data;
    const speed = time*3.55;
    for(let j=0;j<h;j++) {
      const y=h-j, row=j*w;
      const decay=y/(146+extra*44);
      const sway=noise(y*.017+9,speed*.72)*y*.12;
      for(let i=0;i<w;i++) {
        const index=(row+i)*4;
        const x=i-115;
        const base=y-22-x*.22;
        const edge=Math.min(1,(h-j)/8,(w-i)/20,i/20,j/36,base/7,
          (152+.72*x-y)/29+Math.min(1,Math.max(0,(x+31)/18))*6);
        if(edge<=0) { data[index+3]=0;continue }
        const dy=y*.022-speed, dx=x*.035;
        const n=noise(dx*.66,dy);
        const turbulence=noise(dx*1.8+1.1*n,dy*1.65)+.42*noise(dx*4.7,dy*3.8+n)+.16*noise(dx*9,dy*6.1);
        const curl=x+sway+(9+decay*20)*n+8*turbulence;
        const central=1-Math.abs(curl+6)*.027;
        const left=.65-Math.abs(curl+45)*.034;
        const right=.88-Math.abs(curl-33)*.031;
        const fuel=Math.max(central,left,right) - decay + .29*n + .22*turbulence;
        const f = Math.max(0, Math.min(1, fuel*1.76+.11));
        const c=color[f*1023|0];
        data[index]=c[0]; data[index+1]=c[1]; data[index+2]=c[2];
        data[index+3]=255*edge;
      }
    }
    ctx.putImageData(pixels,0,0);
  }
  const sparks=[];
  function spark(burst) {
    sparks.push({x:206+Math.random()*111,y:638+Math.random()*16,age:0,
      vx:Math.random()*38-19,vy:60+Math.random()*95+(burst?50:0),
      life:.32+Math.random()*(burst?1.08:.8),r:.35+Math.random()*.92});
  }
  let last=-1;
  return function(c,t,dt,extra,burst) {
    if(t-last>1/38) {flame(t,extra);last=t}
    c.save();
    c.beginPath();
    c.moveTo(157,516);c.lineTo(237,486);c.lineTo(237,418);c.lineTo(405,418);
    c.lineTo(399,680);c.lineTo(325,680);c.lineTo(320,646);c.lineTo(308,636);
    c.lineTo(175,673);c.lineTo(157,675);c.closePath();c.clip();
    c.drawImage(surface,148,414,231,264);
    if(Math.random()<dt*9) spark(false);
    if(burst) for(let i=0;i<25;i++) spark(true);
    for(let k=sparks.length-1;k>=0;k--) {
      const p=sparks[k];
      p.age+=dt;
      if(p.age>=p.life) {sparks.splice(k,1);continue}
      p.x+=dt*(p.vx+Math.sin(10*p.age+k)*23);
      p.y-=p.vy*dt;
      c.globalAlpha=(1-p.age/p.life)**.7;
      c.fillStyle='#ffac49';
      c.fillRect(p.x,p.y,p.r,p.r*2.6);
    }
    c.restore();
  }
}
