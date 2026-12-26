'use strict';

// The same towels are still on the cabinet in the view from inside 402.
function drawFoyerTowel(blue,x=blue?453:406,y=blue?163:165){
  c.drawImage(art.foyer,(blue?17:16)*64,0,35,57,round(x),round(y),35,57);
}
function foyer(gap,sign){
  keys.clear();pointer=mouse=null;hide();
  chapter(homeText.foyer,doorClock);
  $('clock').querySelector('span').textContent=doorClock;
  game.knockGap=gap;game.readSign=sign;
  roomTone.place('room');roomTone.play('door');
  $('roomTip').hidden=true;
  $('controls').textContent=homeText.controls;
  canvas.setAttribute('aria-label',$('controls').textContent);
  const start=now;
  let scene='',since=now,duration=0,next=null,choice=-1,dried=false,direction=1;
  const age=()=>now-since;
  function set(name,seconds=Infinity,fn=null){
    hide();scene=name;since=now;duration=seconds;next=fn;
    pointer=null;
  }
  function line(name,who,text,seconds,fn){
    set(name,seconds+.18,fn);say(who,text,seconds);
    setLineAdvance(fn);
  }
  function offer(){
    set('towels');choice=-1;
    announce(homeText.offer,Infinity);
  }
  function take(blue){
    roomTone.play('fabric');
    if(blue){
      game.blueTowel=true;
      set('blue',.6,()=>line('dog',lin,homeText.dog,2.35,()=>
        line('what',you,homeText.whatDog,2.4,()=>
          line('downstairs',lin,homeText.downstairs,3.35,offer))));
    }else{
      set('white',1,()=>{
        dried=true;
        line('wrap',lin,homeText.unlock,3.1,()=>
          line('hurry',you,homeText.hurry,2.2,()=>{
            set('question');
            choose(lin,homeText.howLong,[
              [homeText.notLong,()=>reply(false)],[homeText.long,()=>reply(true)]
            ]);
          }));
      });
    }
  }
  function reply(long){
    game.waitAnswer=long?homeText.long:homeText.notLong;
    line('reply',lin,long?homeText.louder:homeText.relieved,long?4.6:3.6,()=>{
      roomTone.play('walk');
      set('turn',.95,()=>line('careful',lin,homeText.wet,3.8,()=>{
        set('mop');announce(homeText.mop,Infinity);
      }));
    });
  }
  // Only old saved input needs the intermediate pickup step.
  function liftForReplay(){
    roomTone.play('fabric');set('wipe');
    announce(homeText.mop,Infinity);
  }
  function sweep(dx){
    direction=dx<0?-1:1;roomTone.play('fabric');
    set('sweep',1.15,()=>line('today',lin,homeText.today,3,()=>{
      roomTone.play('cat');set('cat',1.15,()=>enterRoom(gap,sign));
    }));
  }
  const mopping=()=>scene==='mop'||scene==='wipe';
  function target(x,y,oldInput=false){
    if(scene==='towels'&&x>=395&&x<=503&&y>=143&&y<=240)return x<448?'white':'blue';
    if(oldInput&&scene==='wipe')return y>=250&&y<=378?'wipe':undefined;
    if(mopping()&&x>=181&&x<=280&&y>=111&&y<=345)return 'sweep';
  }
  function tap(x,y,dx,oldInput){
    const item=target(x,y,oldInput);
    if(!item)return;
    if(scene==='towels')take(item==='blue');
    else if(oldInput&&scene==='mop')liftForReplay();
    else sweep(dx);
  }
  function key(code,oldInput){
    if(talk()){answers.querySelector('button')?.focus();return}
    if(directions.includes(code)){
      if(scene==='towels'){
        choice=Number(['ArrowRight','KeyD','ArrowDown','KeyS'].includes(code));
        announce((choice?homeText.blue:homeText.white)+homeText.handOver,Infinity);
      }
      return;
    }
    if(scene==='towels')take(choice===1);
    else if(oldInput&&scene==='mop')liftForReplay();
    else if(mopping())sweep(1);
  }
  function tick(){
    if(next&&age()>=duration)next();
  }

  function girl(t){
    const off=['careful','mop','wipe','sweep','today','cat'].includes(scene);
    const going=scene==='turn';
    const x=330+(off?37:going?round(37*age()/.95):0);
    const y=312-(off?4:going?round(4*age()/.95):0);
    pool(x,y,40,7,'#291328bf');
    let frame;
    if(going)frame=Math.floor(age()*8)%8;
    else if(!dried)frame=scene==='downstairs'?15:12;
    else if(scene==='wrap'&&age()<1.55)frame=13+(decreased.matches?0:Math.floor(age()*4)%2);
    else if(scene==='reply'&&age()<1.6)frame=11;
    else frame=t%4<.17?10:sin(t*2)>.55?9:8;
    c.drawImage(art.foyer,frame*64,0,64,64,x-96,y-186,192,192);
    if(!dried&&!decreased.matches){
      const fall=(t%3.8)*1.6;
      if(fall<1){
        rect('#94c3cf',x-30,y-74+87*fall*fall,2,4);
        rect('#fff8e5',x-30,y-73+87*fall*fall,1,2);
      }
    }
  }
  function towels(){
    if(scene==='white'){
      // The cloth goes to her outstretched hand, then up to her temple.
      const f=clamp(age()/.48,0,1),lift=clamp((age()-.48)/.52,0,1);
      drawFoyerTowel(false,406-49*f-66*lift,165+63*f-55*lift);
    }else if(!dried)drawFoyerTowel(false);
    const f=scene==='blue'?age()/.6:['dog','what'].includes(scene)?1:
      scene==='downstairs'?clamp(1-age()*1.7,0,1):0;
    drawFoyerTowel(true,453-96*f,163+65*f-sin(f*Math.PI)*12);
  }
  function mop(x,y,lean){
    pool(x,y,46,9,'#30152ecc');
    for(let i=0;i<143;i++){
      const u=x+lean*i/143;
      rect('#48293b',u-5,y-i-12,10,2);
      rect('#cc7544',u-3,y-i-12,6,2);
      rect('#ffbe73',u-1,y-i-12,3,2);
    }
    rect('#3d364d',x+lean-5,y-159,11,25);rect('#668d91',x+lean-3,y-158,6,21);
    rect('#b3ddd1',x+lean-2,y-157,2,15);
    rect('#342338',x-34,y-16,68,16);rect('#62868b',x-31,y-14,62,9);
    rect('#aad6ca',x-29,y-14,58,2);rect('#46606a',x-9,y-23,18,12);
    rect('#acc7b6',x-6,y-22,12,5);
    for(let j=0;j<22;j++){
      rect(j%3?'#e6ccab':'#ae9291',x-32+j*3,y-6,3,10+j%4);
      rect('#fff0cb',x-32+j*3,y-6,2,4+j%3);
    }
  }
  function wet(t,progress){
    // Keep the wood visible between individual beads of water.
    const edge=direction>0?267+progress*126:393-progress*126;
    for(const [x,y,w] of [[300,321,4],[315,329,8],[339,323,5],[354,331,3]]){
      if((x-edge)*direction<0)continue;
      rect('#51293980',x-w,y,2*w,3);
      rect('#97b5bf70',x-w+1,y-1,2*w-2,3);
      rect('#e8d8b4',x-w+1,y,Math.ceil(w*.7),1);
      if(sin(t*2+x)>.72)rect('#fff5d9',x+1,y-1,2,1);
    }
  }
  function marker(x,y,t){
    pool(x,y+14,27,32,'#ffda7777');
    y+=sin(t*3)*2;
    for(let i=0;i<5;i++)rect('#fff4be',x-6+i,y+i,13-i*2,2);
  }
  function render(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    cam.w=clamp(360*w/h,324,640);cam.h=cam.w*h/w;cam.y=180;
    cam.x=clamp(343,cam.w/2,640-cam.w/2);
    const t=decreased.matches?1:now;
    const u=scene==='sweep'?clamp((age()-.22)/.63,0,1):['today','cat'].includes(scene)?1:0;
    const progress=u*u*(3-2*u);
    c.drawImage(art.inside,0,0);
    wet(t,progress);girl(t);towels();
    if(scene==='towels'){
      for(const [i,x] of [423,470].entries())if(choice===-1||choice===i)marker(x,149,t);
    }
    if(mopping())marker(237,146,t);
    if(scene==='sweep'){
      const take=easeInOut(age()/.22)-easeInOut((age()-.85)/.3);
      const edge=direction>0?267+progress*126:393-progress*126;
      const x=218+(edge-218)*take;
      const y=317+9*take-10*sin(Math.PI*take);
      // A fleeting reflection in the wiped boards, not another puddle.
      if(!decreased.matches&&progress>0&&progress<1){
        c.save();c.globalAlpha=.19*sin(progress*Math.PI);
        c.drawImage(art.table,75,100,466,58,275,312,113,16);c.restore();
      }
      mop(x,y,19-(19+40*direction)*take);
    }else mop(218,317,19);
    if(now-start<.5)rect('rgba(255,230,179,'+(1-easeInOut((now-start)*2))+')',0,0,640,360);
    if(scene==='cat')rect('rgba(20,14,30,'+easeInOut(age()-.12)+')',0,0,640,360);
    present();
    if(!voice.hidden)position(voice,speaker===you?273:scene==='careful'?367:330,128);
    const p=mouse&&!pointer?project(mouse.x,mouse.y):null;
    const item=p&&target(p.x,p.y);
    hover.hidden=!item;canvas.style.cursor=item?'pointer':'default';
    if(item){hover.textContent=homeText[item];position(hover,p.x,p.y-14)}
  }
  line('ask',lin,homeText.shampoo,3.3,offer);
  return {tap,tick,key,render,mopping};
}
