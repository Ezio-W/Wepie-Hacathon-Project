'use strict';

// Stable, independent drops: rebuilding a scene from a save gives the same
// weather without consuming the story's random numbers.
const weatherNoise=(i,s)=>{
  let n=Math.imul(i+1,0x1f123bb5)^Math.imul(s+1,0x5f356495);
  n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/4294967296;
};
const weatherWrap=(n,size)=>((n%size)+size)%size;
const weatherDrops=Array.from({length:240},(_,i)=>
  Array.from({length:7},(_,j)=>weatherNoise(i,j)));

function fallingRain(ctx,t,x,y,w,h,{count=150,wind=-.13,light=1}={}){
  if(w<=0||h<=0)return;
  if(decreased.matches)t=1;
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let layer=0;layer<3;layer++){
    const speed=[110,195,315][layer],width=[.55,.8,1.1][layer];
    const slant=wind*[.8,1,1.12][layer];
    for(let part=0;part<2;part++){
      ctx.lineWidth=width;
      ctx.strokeStyle='rgba(191,220,249,'+([.14,.23,.31][layer]*light*(part?1:.46))+')';
      ctx.beginPath();
      for(let i=layer;i<count;i+=3){
        const [seed,phase,rate,len]=weatherDrops[i];
        const dy=weatherWrap(phase*(h+44)+t*speed*(.7+rate*.6),h+44)-22;
        const dx=weatherWrap(seed*(w+44)+dy*slant,w+44)-22;
        const length=(4+layer*4)*(1+len);
        const start=part?length*.52:length,end=part?0:length*.52;
        ctx.moveTo(x+dx-start*slant,y+dy-start);
        ctx.lineTo(x+dx-end*slant,y+dy-end);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function pavementRain(ctx,t,top,{count=38,x=0,w=640,bottom=360}={}){
  if(decreased.matches)t=1;
  ctx.save();ctx.lineWidth=.65;
  for(let i=0;i<count;i++){
    const [u,v,phase,speed,size]=weatherDrops[i+137];
    const age=weatherWrap(phase+t*(.82+speed*.64),1);
    if(age>.51)continue;
    const f=age/.51,scale=.38+.62*v,dx=x+u*w,dy=top+(bottom-top)*v;
    ctx.strokeStyle='rgba(170,210,235,'+(.26*(1-f)*scale)+')';
    ctx.beginPath();ctx.ellipse(dx,dy,(1+f*(5+size*6))*scale,(.55+2.4*f)*scale,0,0,Math.PI*2);ctx.stroke();
    if(f<.28){
      const jump=sin(Math.PI*f/.28)*2.6*scale;
      ctx.fillStyle='rgba(205,232,246,'+(.52*(1-f/.28))+')';
      ctx.fillRect(round(dx),round(dy-jump),1,1);
      ctx.fillRect(round(dx-1-f*9),round(dy-jump*.6),1,1);
    }
  }
  ctx.restore();
}

function windowRain(ctx,t,x,y,w,h,count=38){
  if(decreased.matches)t=1;
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let i=0;i<count;i++){
    const [u,v,phase,rate,size,track,bend]=weatherDrops[i+69];
    const run=track>.72?Math.max(0,weatherWrap(phase+t*(.13+.13*rate),1)-.45)/.55:0;
    const dx=x+round(u*w+bend*run*2),dy=y+round(weatherWrap(v+run*run*.36,1)*h);
    const tail=run*(4+size*16);
    const strength=(.64+.36*size)*(run>.94?(1-run)/.06:1);
    if(tail>1){
      ctx.strokeStyle='rgba(163,205,235,'+(.22*strength)+')';ctx.lineWidth=.65;
      ctx.beginPath();ctx.moveTo(dx-bend,dy-tail);ctx.quadraticCurveTo(dx-1,dy-tail*.38,dx,dy);ctx.stroke();
    }
    ctx.fillStyle='rgba(26,47,74,'+(.5*strength)+')';
    ctx.fillRect(dx,dy,1+(size>.5),2+(tail>3));
    ctx.fillStyle='rgba(207,237,250,'+(.44*strength)+')';
    ctx.fillRect(dx,dy,1,1+(tail>2));
  }
  ctx.restore();
}
