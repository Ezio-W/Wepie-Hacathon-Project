'use strict';

// The same towels are still on the cabinet in the view from inside 402.
function drawFoyerTowel(blue,x=blue?453:406,y=blue?163:165){
  c.drawImage(art.foyer,(blue?17:16)*64,0,35,57,round(x),round(y),35,57);
}
function foldedUmbrella(x,y,tilt,blue=false){
  c.save();c.translate(round(x),round(y));c.rotate(tilt);
  rect('#2a1b32',-2,-107,5,109);rect('#ffab78',0,-99,1,76);
  rect('#26192f',-13,-110,14,5);rect('#26192f',-15,-108,5,12);
  for(let i=0;i<76;i++){
    const w=round(3+i*.12);
    rect(blue?'#19304b':'#481934',-w,-7-i,w*2,1);rect(blue?'#235476':'#b02749',-w+2,-7-i,w,1);
    rect(blue?'#68b3c0':'#ec4d58',-w+3,-7-i,2,1);
  }
  rect(blue?'#19304b':'#63213e',-9,-56,18,6);rect('#ed9970',-5,-55,4,3);
  c.restore();
}
function foyer(gap,sign){
  const fresh=session.arrival,mopX=218;
  const pace=fresh&&relaxedPacing()?1.35:1;
  keys.clear();pointer=mouse=null;hide();
  chapter(homeText.foyer,doorClock);
  $('clock').querySelector('span').textContent=doorClock;
  game.knockGap=gap;game.readSign=sign;
  roomTone.place('room');if(!fresh)roomTone.play('door');
  $('roomTip').hidden=true;
  $('controls').textContent=homeText.controls;
  canvas.setAttribute('aria-label',$('controls').textContent);
  const started=now;
  let crossAt=null,cleanAt=null,handAt=null;
  let scene='',since=now,duration=0,next=null,choice=-1,dried=false;
  const age=()=>now-since;
  function set(name,seconds=Infinity,fn=null){
    hide();scene=name;since=now;duration=seconds;next=fn;
    pointer=null;
  }
  function exchange(beat,turns,done){
    let i=0;
    function play(){
      if(i===turns.length)return done();
      const [role,text,seconds]=turns[i];
      set(typeof beat==='function'?beat(i):beat,seconds+.18,play);
      i++;
      say(role,text,seconds);
      setLineAdvance(play);
    }
    play();
  }
  function offer(){
    set('towels');choice=-1;
    if(!fresh)announce(homeText.offer,Infinity);
  }
  function take(blue){
    roomTone.play('fabric');
    if(blue){
      if(fresh&&game.blueTowel){set('shake',.65,offer);return}
      handAt=now;
      game.blueTowel=true;
      const towel=i=>i===homeText.blueTalk.length-1?'downstairs':'dog';
      set('blue',fresh?.92*pace:.6,()=>exchange(towel,homeText.blueTalk,offer));
    }else{
      handAt=now;
      game.whiteTowel=true;
      set('white',fresh?(pace===1?1.36:1.38*pace):1,()=>{
        dried=true;
        exchange(i=>i?'hurry':'wrap',homeText.whiteTalk,()=>{
          set('question');
          choose(lin,homeText.howLong,[
            [homeText.notLong,()=>reply(false)],[homeText.long,()=>reply(true)]
          ]);
          // The question must already be readable when its two replies appear.
          typewriter.finish(voice);
        });
      });
    }
  }
  function reply(long){
    game.waitAnswer=long?homeText.long:homeText.notLong;
    exchange('reply',long?homeText.louder:homeText.relieved,()=>{
      roomTone.play('walk');
      crossAt=now;
      set('turn',fresh?1.8:.95,()=>exchange('careful',homeText.wet,()=>{
        set('mop');if(!fresh)announce(homeText.mop,Infinity);
      }));
    });
  }
  // Only old saved input needs the intermediate pickup step.
  function liftForReplay(){
    roomTone.play('fabric');set('wipe');
    announce(homeText.mop,Infinity);
  }
  function sweep(){
    roomTone.play('fabric');
    cleanAt=now;
    set('sweep',fresh?1.65*pace:1.15,()=>exchange('today',homeText.today,()=>{
      if(!fresh){roomTone.play('cat');set('cat',1.15,()=>enterRoom(gap,sign));return}
      roomTone.play('mew');
      set('listen',1.4,()=>exchange('heard',homeText.heard,()=>{
        set('stepIn',.78*pace,()=>{
          enterRoom(gap,sign,true);
          blendShot(.48);
        });
      }));
      announce(homeText.faint,1.4);
    }));
  }
  const mopping=()=>scene==='mop'||scene==='wipe';
  function target(x,y,oldInput=false){
    if(scene==='towels'&&x>=395&&x<=503&&y>=143&&y<=240)return x<448?'white':'blue';
    if(oldInput&&scene==='wipe')return y>=250&&y<=378?'wipe':undefined;
    // Existing saves may still click the mop at its former spot by the cabinet.
    const onMop=x>=181&&x<=280||session.restoring&&revisedHome()&&abs(x-558)<42;
    if(mopping()&&onMop&&y>=111&&y<=345)return 'sweep';
  }
  function tap(x,y,_dx,oldInput){
    const item=target(x,y,oldInput);
    if(!item)return;
    if(scene==='towels')take(item==='blue');
    else if(oldInput&&scene==='mop')liftForReplay();
    else sweep();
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
    else if(mopping())sweep();
  }
  function tick(){
    if(next&&age()>=duration)next();
    if(fresh&&age()>=4&&hint.hidden&&(scene==='towels'||mopping())){
      announce(mopping()?homeText.mop:homeText.offer,Infinity);
    }
  }

  function girl(t){
    const off=crossAt!==null&&scene!=='turn';
    const going=scene==='turn';
    const step=off?1:going?easeInOut(age()/duration):0;
    const x=330+round(37*step),y=312-round(4*step);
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
  function guest(t,cleanStep){
    const enter=easeInOut((now-started-.18*pace)/(.62*pace));
    const cross=crossAt===null?0:easeInOut((now-crossAt-.12)/1.6);
    const leave=scene==='stepIn'?easeInOut(age()/duration):0;
    const handAge=handAt===null?Infinity:(now-handAt)/pace;
    const pass=easeInOut(handAge/.78)-easeInOut((handAge-1.05)/.76);
    const x=round(578-52*enter-66*cross-86*leave-69*pass+cleanStep),y=316;
    foldedUmbrella(602,311,.17);
    pool(x,y,37,7,'#291328bf');
    const walking=(enter>0&&enter<1)||(cross>0&&cross<1)||leave>0;
    const frame=walking?Math.floor((now-started)*8/pace)%8:
      pass>.15||scene==='sweep'?17:t%4<.17?10:8;
    c.save();c.translate(x,y);
    c.drawImage(art.friday,frame*64,64,64,64,-96,-186,192,192);
    c.restore();
  }
  function towels(){
    if(scene==='white'){
      const f=easeInOut(clamp(age()/duration*2,0,1));
      const lift=easeInOut((age()/duration-.5)*2);
      drawFoyerTowel(false,406-49*f-66*lift,165+63*f-55*lift);
    }else if(!dried)drawFoyerTowel(false);
    const blue=scene==='blue'?easeInOut(age()/duration):scene==='dog'?1:
      scene==='downstairs'?1-easeInOut(age()/.8):0;
    drawFoyerTowel(true,453-96*blue,163+65*blue-sin(blue*Math.PI)*12);
    if(scene==='blue'||scene==='white')stageCue(scene);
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
    const edge=267+progress*126;
    for(const [x,y,w] of [[300,321,4],[315,329,8],[339,323,5],[354,331,3]]){
      if(x<edge)continue;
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
    const phase=age()/duration;
    const u=scene==='sweep'?clamp((phase-.2)/.57,0,1):cleanAt!==null?1:0;
    const progress=u*u*(3-2*u);
    c.drawImage(art.inside,0,0);
    wet(t,progress);girl(t);
    const sweepReach=scene==='sweep'?easeInOut(phase/.2)*(1-easeInOut((phase-.79)/.21)):0;
    const sweepTarget=mopX+124+61*progress;
    const mopXNow=mopX+(sweepTarget-mopX)*sweepReach;
    if(fresh)guest(t,(sweepTarget+42-460)*sweepReach);
    towels();
    if(scene==='towels'){
      for(const [i,x] of [423,470].entries())if(choice===-1||choice===i)marker(x,149,t);
    }
    if(mopping())marker(237,146,t);
    if(scene==='sweep')stageCue('mop');
    mop(mopXNow,317+12*sweepReach,(1-sweepReach)*19+(12-36*progress)*sweepReach);
    if(scene==='cat')rect('rgba(20,14,30,'+easeInOut(age()-.12)+')',0,0,640,360);
    present();
    const p=mouse&&!pointer?project(mouse.x,mouse.y):null;
    const item=p&&target(p.x,p.y);
    hover.hidden=!item;canvas.style.cursor=item?'pointer':'default';
    if(item){hover.textContent=homeText[item];position(hover,p.x,p.y-14)}
  }
  if(fresh)set('enter',.94*pace,()=>exchange('ask',[['你',doorQuestion,2.25],...homeText.shampoo],offer));
  else exchange('ask',homeText.shampoo,offer);
  return {tap,tick,key,render,mopping,
    get blocked(){return fresh&&(scene==='towels'||mopping())},
    get speaking(){return fresh&&!talk()&&canSkipLine()}};
}
