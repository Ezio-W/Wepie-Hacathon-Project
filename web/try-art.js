'use strict';
// All positions, including hit areas, share a 360 by 202 grid.
const film = (() => {
  const ctx=document.querySelector('#art').getContext('2d');
  const round=Math.round;
  const r=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))};
  function line(c,x,y,u,v,w=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
    for(let i=0;i<=n;i++)r(c,x+(u-x)*i/n,y+(v-y)*i/n,w,w);
  }
  function p(c,...a){
    const yy=a.filter((_,i)=>i%2);
    for(let y=Math.floor(Math.min(...yy));y<Math.max(...yy);y++){
      const cross=[];
      for(let i=0;i<a.length;i+=2){
        const j=(i+2)%a.length;
        if((a[i+1]>y)!==(a[j+1]>y))cross.push(a[i]+(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1]));
      }
      cross.sort((a,b)=>a-b);
      for(let i=1;i<cross.length;i+=2)r(c,cross[i-1],y,cross[i]-cross[i-1],1);
    }
  }
  function fade(x,y,u,v,colors){
    const grad=ctx.createLinearGradient(x,y,u,v);
    colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s));
    r(grad,0,0,360,202);
  }
  function glow(x,y,radius,from,end='#00000000'){
    const g=ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,from);g.addColorStop(1,end);
    r(g,x-radius,y-radius,2*radius,2*radius);
  }
  let seed;
  const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)};
  function skyline(dawn,t){
    seed=336;
    fade(0,8,0,122,dawn?['#283960','#725e82','#e89583','#ffda90']:['#101e3b','#244779','#6489ac','#dba796']);
    for(let i=0;i<140;i++)r('#e6fcff8c',rand(360),rand(65),1,1);
    for(let i=0;i<65;i++)r('#ffe3c018',rand(360),rand(58)+34,rand(47),1+rand(2));
    const moon=dawn?'#fff1be':'#ffeeda';
    glow(253,48,46,'#ffd6bb63');
    for(let k=-9;k<=9;k++){
      const u=round(Math.sqrt(82-k*k)); r(moon,253-u,48+k,2*u,1);
    }
    r('#a1acc3',239,52,20,1);r('#b5b8cb',228,53,20,1);
    for(let layer=0;layer<3;layer++){
      const base=102+layer*16;
      for(let x=-5;x<360;){
        const w=6+rand(9)+layer*3,y=base-7-rand(27+layer*4);
        const color=(dawn?['#936482','#614f74','#2e3554']:['#48668a','#304d73','#162d50'])[layer];
        r(color,x,y,w,145-y);r('#0c152633',x,y,3,145-y);
        if(rand(2))r(color,x+2,y-3,w*.5,4);
        if(!rand(4)){r(color,x+3,y-8,1,9);r('#ffab96',x+3,y-9,1,1)}
        for(let i=x+2;i<x+w-1;i+=4)for(let j=y+3;j<140;j+=5)
          if(rand(4)===1)r(rand(4)?'#95cedfa6':'#ffd48f',i,j,rand(2)+1,2);
        x+=w+rand(3);
      }
    }
    r('#16273c',0,105,360,3);
    for(let i=10;i<360;i+=33)r('#16273c',i,108,3,28);
    const train=round(t*12%550)-130;
    for(let i=0;i<5;i++){
      r('#aec2ce',train+18*i,100,17,5);
      for(let a=1;a<16;a+=4)r('#ffdfac',train+18*i+a,101,3,2);
    }
  }
  function plant(x,y,size){
    seed=42;
    for(let i=0;i<16;i++){
      let a=x+rand(size)-size/2,b=y-rand(size)-4;
      line('#233743',x,y,a,b);
      p(i%3?'#132a38':'#34505a',a,b,a+5,b-5,a+10,b-6,a+6,b-2);
      p('#162d39',a,b+2,a-4,b-3,a-10,b-2,a-5,b+1);
    }
    p('#172132',x-10,y,x+10,y,x+8,y+15,x-8,y+15);
    r('#435569',x-11,y,22,2);
  }
  function chair(x,y,flip){
    ctx.save();ctx.translate(x,y);ctx.scale(flip,1);
    const metal='#60728b';
    for(const a of [-14,10]){
      line('#0a1423',a,0,a-2,28,3);line(metal,a,0,a-2,28);
      line('#152036',a+7,-5,a+12,21,2);
    }
    p('#19263b',-17,-3,6,-8,21,-3,21,1,-2,6,-17,2);
    p('#688398',-17,-5,6,-10,21,-4,-3,1);
    r('#31465b',-16,-27,3,25);r('#6388a4',-14,-30,1,25);
    p('#192b42',-20,-28,-17,-31,3,-35,5,-18,-18,-13);
    p('#344b64',-19,-28,1,-33,2,-21,-18,-16);
    line('#97b6cb',-18,-31,2,-35);
    ctx.restore();
  }
  function clinic(t,cover,dawn){
    skyline(dawn,t);
    const s=cover?50:0;
    r('#101c31',0,0,70+s,155);r('#15253a',320+s,0,80,155);
    for(const x of [70,115,178,236,294,319]){
      r('#112338',x+s,0,4,136);r('#526780',x+s-1,0,1,136);
    }
    for(const y of [21,88,122]){r('#152842',68+s,y,255,3);r('#637f96',68+s,y,251,1)}
    for(let i=0;i<6;i++)r('#0f2034',67+s,4+i*4,253,2);
    for(let i=0;i<95;i++){
      const x=74+s+rand(240),y=(rand(117)+t*(3+i%6))%119;
      r('#ceddec40',x,y,1,rand(5)+1);
    }
    r('#162538',64+s,126,264,22);r('#6f8497',62+s,124,266,2);
    r('#0e192a',0,147,360,57);
    for(let x=68+s;x<315+s;x+=57){
      p('#1c3049',x,147,x+47,147,x+25,201,x-32,201);
      for(let i=0;i<25;i++)r('#6388a025',x+rand(28)-7,149+rand(48),rand(15),1);
    }
    plant(89+s,111,58);
    chair(143+s,143,1);chair(233+s,143,-1);
    r('#4f6276',186+s,134,3,30);r('#111927',171+s,162,36,3);
    p('#53687e',164+s,133,180+s,127,205+s,127,213+s,133,195+s,137,166+s,136);
    r('#112339',166+s,136,34,3);
    r('#a6b7c7',191+s,123,7,9);r('#e1d8cc',191+s,123,7,1);
    for(let i=0;i<3;i++)r('#fbe2c878',194+s+Math.sin(t*2+i),119-i*3,1,2);
    const x=158+s;
    r('#0d1a2e',x,0,1,55);
    p('#26354a',x-3,53,x+3,53,x+12,63,x-12,63);
    r('#ffdc9e',x-11,63,23,2);r('#fff2cf',x-4,65,9,2);
    glow(x,66,47,'#ffba654d');
    if(cover)glow(247,132,49,'#ffcb9221');
  }
  // One recurring face, down to the tiny mole below her left eye.
  function girl(x,y,k,t,smile=false,towel=false){
    ctx.save();ctx.translate(round(x),round(y));ctx.scale(k,k);
    const hair='#302131',silk='#483145',skin='#ffd1aa',shadow='#cc826e';
    p(hair,-17,-12,-11,-21,-3,-24,9,-22,17,-14,19,9,23,21,8,26,-21,19);
    p('#703f48',-26,43,-23,23,-9,15,10,15,22,22,28,43);
    p('#a75e52',-23,42,-21,24,-9,16,3,18,16,21,18,42);
    p(shadow,-5,9,6,9,7,17,2,21,-6,17);
    p('#e89771',-12,16,-3,19,4,19,10,16,8,20,0,23,-10,20);
    p(skin,-14,-7,-4,-16,12,-10,14,3,10,10,3,15,-3,15,-12,9);
    p(shadow,12,-8,15,-6,13,6,9,11,3,15,-3,15,5,12,10,7);
    p(hair,-16,-10,-10,-18,6,-20,16,-12,17,20,12,25,13,1,5,-10,4,-4,-3,-2,0,-8,-10,-2,-13,-2,-12,15,-16,21,-19,19);
    p(silk,-17,-9,-12,-19,0,-22,11,-18,14,-13,5,-16,-7,-13,-13,-8);
    line('#87514d',-15,-11,-9,-16);line('#a46052',-9,-17,-3,-18);
    r('#ffbc77',-15,-6,5,1);r('#ffd496',-15,-4,4,1);
    for(let u of [-8,5]){
      r('#734041',u-1,-2,5,1);
      r('#482637',u,2,4,1);
      if(!smile&&t%4>.15){r('#442737',u+1,3,2,3);r('#fff4d1',u+1,3,1,1)}
      else r('#482637',u+1,1,2,1);
      r('#f5a589',u-1,7,5,1);
    }
    r('#84494d',9,6,1,1);r('#964d46',-2,10,4,1);
    if(smile){r('#964d46',-3,9,1,1);r('#964d46',2,9,1,1)}
    if(towel){
      p('#dfb6a5',-20,-6,-21,-22,-11,-30,3,-29,17,-24,20,-14,17,-6,4,-16,-10,-13);
      p('#fff3d7',-20,-9,-17,-22,-4,-29,10,-26,16,-20,0,-21,-11,-17);
      line('#ae8b86',1,-17,14,-22);
    }
    ctx.restore();
  }
  function meet(t,smile,dawn){
    clinic(t,false,dawn);
    r('#1a1d3755',0,0,360,202);
    girl(180,82+Math.sin(t*2)*.6,1.56,t,smile);
    p('#3c3846',82,121,278,121,353,202,7,202);
    p('#5a5360',90,122,270,122,313,187,28,187);
    line('#978277',98,123,260,123);
    r('#302f40',176,120,8,58);
    r('#b48e76',177,121,1,50);
    for(const x of [156,195]){
      r('#683944',x-5,115,18,11);r('#c27d6b',x-4,115,15,2);
      r('#f6bd97',x,123,10,6);r('#b87767',x+1,129,9,1);
    }
    glow(173,99,72,'#ffe6a31d');
  }
  function door(inside,open,flash,t,wet){
    ctx.save();
    if(inside){ctx.translate(360,0);ctx.scale(-1,1)}
    const warm=inside?'#a86b48':'#4d3a40';
    r(warm,0,0,360,202);
    r('#291d2a',0,144,360,58);
    for(let i=0;i<18;i++)line('#47313a',180+(i-9)*26,144,180+(i-9)*42,202);
    for(const x of [0,274]){
      r('#352a34',x,0,86,154);r('#211b26',x+12,26,62,130);
      r('#44323a',x+15,32,55,118);
    }
    seed=41;
    for(let i=0;i<220;i++)r('#ffe3b418',rand(360),rand(142),rand(5),1);
    r('#30212c',136,9,88,137);r('#92614e',139,11,82,135);
    r('#452731',142,15,76,131);
    const light=inside?'#aed5f3':'#ffd59b';
    glow(180,138,75,inside?'#93cee849':'#ffac5b75');
    r(light,145,18,70,126);
    p(inside?'#8bc4f04f':'#ffac5b72',145,144,215,144,254,202,92,202);
    if(open&&wet)girl(202,81,1.24,t,false,true);
    const edge=215-round(open*41);
    p('#613a37',145,18,edge,18+open*9,edge,142-open*6,145,142);
    for(const y of [26,94]){
      const h=y===26?59:39;
      r('#96604b',150,y,edge-155,h);r('#442630',151,y,edge-155,h-2);
      r('#6b4038',153,y+3,edge-159,h-6);
    }
    r('#2e2230',edge-11,82,8,16);r('#ffce86',edge-10,84,6,3);
    r('#af7749',edge-19,85,13,3);
    if(!inside&&!open){r('#ffda91',edge-8,92,2,11);r('#cba465',edge-10,100,7,6);r('#453341',edge-9,101,5,3)}
    if(open&&wet)r('#ffd8aa',edge-3,77,9,6);
    if(!inside){r('#291c29',226,63,11,13);r('#f3ca86',228,66,7,2)}
    else{
      r('#562e32',110,99,30,53);r('#ffdabc',113,95,21,7);
      r('#e8c2a6',122,97,10,17);
      r('#362334',144,146,11,6);r('#362334',158,146,11,6);
    }
    r('#211a28',178,0,3,9);r('#ffedb8',164,8,31,2);
    glow(180,13,120,inside?'#ffb05584':'#ffa35453');
    if(flash)glow(180,70,65,'#ffdf8d84');
    ctx.restore();
  }
  function bed(v,t){
    skyline(true,t);r('#37273f5e',0,0,360,202);
    r('#382d47',0,0,169,143);r('#241f32',258,0,104,148);
    r('#583950',165,0,7,145);r('#392e43',211,0,3,112);
    for(let i=0;i<9;i++)r('#29203992',168,4+i*6,91,2);
    r('#4d3546',0,103,360,99);
    plant(238,92,30);
    r('#261e30',107,69,28,53);r('#a06252',107,70,26,2);
    r('#251e32',114,59,13,11);r('#ffd17c',116,61,9,5);
    glow(116,61,32,'#ffb96b48');
    p('#87595b',65,142,132,99,237,99,325,153,70,180);
    p('#e1ae99',114,102,134,87,186,94,183,121,128,128);
    p('#efc7b1',122,97,132,88,173,93,153,109);
    const x=195-35*v,y=54+34*v;
    if(v<.65){
      const knee=round(120+10*v);
      p('#5b4352',179,92,213,89,229,knee,231,157,215,157,210,125,179,118);
    }
    girl(x,y,1.16,t,v>=.98);
    p('#b87572',90,158,128,120,166,113-v*12,216,102,288,151,231,191,109,182);
    p('#d48e7e',96,161,149,120,177,112-v*12,219,105,180,132,196,142);
    for(let i=0;i<6;i++)line('#f2b39a',152+i*6,122-i*2,182+i*4,151);
    const a=128+54*v,b=100-20*v;
    r('#211c31',a,b,10,17);r(v>.5?'#95d7e6':'#504461',a+1,b+1,8,14);
    glow(a,b,44,'rgba(127,231,252,'+v*.45+')');
    if(v>.55){
      const fx=a+9+11*v,fy=b+21;
      line('#f6dfce',a+4,b+15,fx-3,fy+7);
      line('#f6dfce',fx-3,fy+7,fx,fy);
      r('#ffe3bd',fx-3,fy+4,8,5);r('#fffcef',fx,fy,3,6);r('#fffcef',fx-1,fy,5,3);
    }
    glow(215,62,91,'#ffbe9336');
  }
  function linen(v,t,fold){
    skyline(true,t);
    r('#2f364a',0,100,360,4);
    for(let x=0;x<360;x+=16)r('#353348',x,102,2,50);
    for(let x of [77,268]){
      r('#4b3544',x,0,14,156);
      plant(x+14,117,65);
    }
    line('#473344',53,18,317,34);
    for(let i=0;i<5;i++)r('#cda477',128+i*19,20+i,3,8);
    r('#7b4947',0,152,360,50);
    chair(150-round(v*54),131,1);
    const x=200-v*20;
    girl(x,67+fold*3,1.08,t,fold>.6);
    const l=141+v*8+fold*12,u=220-v*9-fold*12;
    const bottom=94+v*(42-38*fold);
    const wind=Math.sin(t*2)*3;
    if(v>.45){
      p('#70424a',172,91,l,84,l-3,89,171,104);
      p('#70424a',190,90,u,84,u+4,89,190,104);
    }
    p('#bc96a0',l,87,u,86,u+6,bottom+6,174,bottom+10,l-10,bottom+5);
    p('#ffe2c4',l,86,180,89+wind,u,86,u+6,bottom,173,bottom+7,l-10,bottom);
    p('#eac2b2',l+6,89,176,bottom+4,l+18,bottom);
    p('#fff0d4',u-3,89,u+3,bottom,179,bottom+4);
    for(const a of [l,u])r('#f8bd94',a-4,84,9,6);
    if(v>.94){
      for(const a of [l-6,u+3]){
        r('#f0af89',a-5,bottom-3,10,14);r('#754744',a-6,bottom+7,13,74);
      }
    }
    glow(241,43,126,'#ffab403d');
  }
  function render(state,t){
    const {name,v=0,fold=0,open=0,flash,smile}=state;
    if(name==='outside'||name==='inside')door(name==='inside',open,flash,t,name==='outside');
    else if(name==='bed')bed(v,t);
    else if(name==='linen')linen(v,t,fold);
    else if(name==='meet'||name==='morning')meet(t,smile,name==='morning');
    else clinic(t,name==='cover',name==='end');
    if(flash)glow(180,122,39,'#ffd99c63');
  }
  return render;
})();
