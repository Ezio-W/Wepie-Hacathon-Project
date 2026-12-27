'use strict';

// The phone and the folded note use the same local coordinates for fingers
// and ink. Only progress, never viewport-dependent pixels, enters the save.
function detailScale(){
  return Math.min(canvas.width*.89/240,canvas.height*.51/142);
}
function fridayDetail(draw,opacity=1){
  if(opacity<=0)return;
  const w=canvas.width,h=canvas.height,s=detailScale();
  g.save();g.globalAlpha=opacity;
  g.fillStyle='#110d1bcc';g.fillRect(0,0,w,h);
  g.translate(w/2,h*.41);g.scale(s,s);
  draw();g.restore();
}
function detailPoint(clientX,clientY){
  const r=canvas.getBoundingClientRect(),s=detailScale();
  return [(clientX-r.left-r.width/2)/s,(clientY-r.top-r.height*.41)/s];
}

// A silent close-up of a brass wheel. The raised jewel is visible on top
// until the tweezers turn it over. Scrubbing runs the same movement backwards.
function repairFilm(f,waiting,opacity){
  fridayDetail(()=>{
    function box(color,x,y,w,h){g.fillStyle=color;g.fillRect(round(x),round(y),w,h)}
    function disc(color,x,y,r){
      g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
    }
    function wheel(x,y,r,angle,gold=true){
      g.save();g.translate(x,y);g.rotate(angle);
      for(let i=0;i<16;i++){
        g.rotate(Math.PI/8);box(gold?'#eec36c':'#91aab0',-1,-r-1,2,4);
      }
      disc('#382531',0,0,r);disc(gold?'#e4ad51':'#8597a1',0,0,r-1);
      disc('#322634',0,0,r-3);
      for(let i=0;i<5;i++){
        g.rotate(Math.PI*.4);box(gold?'#f8d680':'#adc5cb',-1,-r+2,2,r-1);
      }
      disc('#e3ae67',0,0,3);disc('#332334',0,0,1.4);g.restore();
    }
    box('#100f1a',-120,-69,240,138);box('#6a667a',-118,-67,236,134);
    box('#151725',-117,-66,234,132);box('#344550',-113,-62,226,110);
    g.save();g.beginPath();g.rect(-113,-62,226,110);g.clip();
    for(let i=0;i<72;i++)box('#5e72784a',-112+i*43%209,-61+i*71%109,16,1);
    for(const [r,col] of [[69,'#1c1828'],[66,'#c48b57'],[63,'#ffdb95'],[60,'#624941'],[56,'#dbb278'],[52,'#48404a']])
      disc(col,-21,7,r);
    for(let i=0;i<48;i++){
      const a=Math.PI*i/24;
      box('#6d4e47',-21+58*sin(a),7+58*Math.cos(a),2,2);
    }
    wheel(-42,7,23,.7);wheel(-64,-8,9,.1,false);wheel(-30,33,9,.5,false);
    wheel(13,20,16,.4,false);
    box('#bd976c',-47,-33,40,9);box('#f4d39a',-47,-33,40,2);
    for(const [x,y] of [[-43,-29],[-12,-29],[-35,10],[13,19],[21,-18]]){
      disc('#2a2230',x,y,4);disc('#a5afad',x,y,3);box('#4e4252',x-2,y,5,1);
    }
    disc('#221d27',-3,-3,14);disc('#a66d53',-3,-3,3);
    const lift=easeInOut(f/.28),travel=easeInOut((f-.17)/.57);
    const flip=easeInOut((f-.48)/.26),release=easeInOut((f-.8)/.2);
    const x=69-72*travel,y=20-23*travel-30*(lift-easeInOut((f-.66)/.16));
    g.save();g.translate(x,y);g.scale(Math.max(.13,abs(Math.cos(flip*Math.PI))),1);
    wheel(0,0,12,.4+flip*.6);
    if(flip<.5){disc('#f5ce95',0,0,5);disc('#9a2550',0,0,3.5);box('#fff2da',-2,-2,2,2)}
    else{disc('#6b4840',0,0,4);disc('#342533',0,0,2)}
    g.restore();
    for(const d of [-1,1]){
      g.save();g.translate(x+d*(12+6*release)+52*release,y-61*release);g.rotate(.57);
      box('#172033',-2,-112,6,111);box('#a3b9c5',-1,-112,4,109);
      box('#eff6e7',-1,-111,1,102);box('#dde5df',0,-7,2,9);g.restore();
    }
    g.restore();
    box('#546070',-101,55,202,2);box('#f5bd71',-101,55,round(202*f),2);
    disc('#ffdf98',-101+202*f,56,waiting?4:2.3);
    if(waiting){
      box('#141021be',-113,-62,226,17);g.fillStyle='#ffe3ae';g.textAlign='center';
      g.font='9px "PingFang SC",sans-serif';g.fillText(visitText.rewindHint,0,-50);
    }
  },opacity);
}

const bakeryPath=[[-43,34],[16,34],[16,10],[48,10],[48,2],[70,2]];
function routePosition(progress){
  const n=bakeryPath.length-1,i=Math.min(n-1,Math.floor(n*progress));
  const a=bakeryPath[i],b=bakeryPath[i+1];
  return a.map((k,j)=>k+(b[j]-k)*(n*progress-i));
}
function routeNear(x,y){
  let distance=14,nearest=null;
  for(let i=0;i<=100;i++){
    const [a,b]=routePosition(i/100),d=Math.hypot(a-x,b-y);
    if(d<distance){nearest=i;distance=d}
  }
  return nearest;
}
function routeCard(progress,mode,opacity){
  fridayDetail(()=>{
    const line=(points,color='#465879',width=1.45)=>{
      g.beginPath();g.lineWidth=width;g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';
      for(const p of points)g.lineTo(...p);
      g.stroke();
    };
    g.fillStyle='#331e2f';g.fillRect(-115,-64,232,135);
    g.fillStyle='#dfad78';g.fillRect(-117,-68,233,137);
    g.fillStyle='#fff0c9';g.fillRect(-116,-67,231,134);
    for(let i=-3;i<=3;i++)line([[-115,18*i+6],[114,18*i+6]],'#947f8c33',.65);
    line([[-1,-66],[-1,66]],'#a3784b2d',3);line([[1,-66],[1,66]],'#fffce6',1);
    line([[-115,6],[114,6]],'#cfa47942',2);
    g.fillStyle='#3b3756';g.font='bold 14px "Kaiti SC","STKaiti",serif';g.textAlign='center';
    g.fillText(visitText.address,0,-45);g.font='11px "Kaiti SC","STKaiti",serif';g.fillText(visitText.floor,0,-30);
    line([[-99,34],[-90,25],[-79,34],[-82,34],[-82,43],[-97,43],[-97,34],[-99,34]]);
    line([[-81,35],[-43,34],[-42,1],[-19,0]]);
    for(let i=0;i<5;i++)line([[-12+i*5,-3],[-13+i*5,5]],'#7f8491',2.5);
    line([[13,0],[37,-1],[37,-10],[60,-10],[55,-14],[60,-10],[56,-6]]);
    line([[72,15],[72,-5],[96,-5],[96,15],[72,15]]);
    line([[67,-5],[73,-14],[95,-14],[100,-5],[67,-5]],'#ad5643',2);
    for(let i=0;i<4;i++)line([[75+i*6,-12],[74+i*6,-6]],'#bc674c',2);
    line([[77,7],[79,3],[85,2],[90,5],[90,9],[77,9],[77,7]],'#a4573f');
    line([[65,18],[70,20],[93,21],[102,16]],'#af4a45');
    for(const [x,y,r] of [[-41,21,14],[70,-5,10],[16,6,6]]){
      const stain=g.createRadialGradient(x,y,0,x,y,r);
      stain.addColorStop(0,'#52679940');stain.addColorStop(1,'#53649300');
      g.fillStyle=stain;g.fillRect(x-r,y-r,2*r,2*r);
    }
    if(mode==='read')return;
    line([[-51,16],[-34,27]],'#a53636',2);line([[-51,27],[-34,15]],'#a53636',2);
    if(mode==='wrong')return;
    g.setLineDash([3,4]);line(bakeryPath,'#c88562',1.5);g.setLineDash([]);
    const tip=routePosition(progress);
    line([...bakeryPath.slice(0,1+Math.floor(progress*5)),tip],'#9e353f',2.1);
    if(progress>=.36){
      line([[6,24],[6,12],[12,12],[12,18],[6,18]],'#963b43',1.5);
      line([[7,15],[11,15]],'#963b43',1);
    }
    if(mode==='trace'){
      g.fillStyle='#8e3533';g.font='9px "PingFang SC",sans-serif';g.fillText(visitText.drawHint,0,57);
      g.save();g.translate(...tip);g.rotate(.68);
      drawRoutePencil(g);
      g.restore();
    }
  },opacity);
}

// Draw along the pencil axis, with the graphite point at the origin.
function drawRoutePencil(ctx){
  function shape(color,...points){
    ctx.fillStyle=color;ctx.beginPath();
    ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();ctx.fill();
  }
  shape('#3f2d3b',-2.7,-37,-1.9,-38,1.9,-38,2.7,-37,2.7,-7,0,.4,-2.7,-7);
  shape('#d5944b',-2,-29,2,-29,2,-7,-2,-7);
  shape('#ffd078',-2,-29,-.7,-29,-.7,-7,-2,-7);
  shape('#ad603d',1,-29,2,-29,2,-7,1,-7);
  shape('#e8bc8a',-2,-7,2,-7,.65,-1.7,-.65,-1.7);
  shape('#f9d8a0',-2,-7,-.65,-7,0,-1.7,-.65,-1.7);
  shape('#393344',-.72,-2.1,.72,-2.1,0,0);
  shape('#d69891',-1.9,-37,1.9,-37,1.9,-33,-1.9,-33);
  shape('#f2b9ab',-1.9,-37,-.7,-37,-.7,-33,-1.9,-33);
  shape('#969198',-2,-33,2,-33,2,-29,-2,-29);
  shape('#dbd0bd',-2,-32,2,-32,2,-31,-2,-31);
}
