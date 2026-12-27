'use strict';

// Leave the stool and coat in the same place when the player takes over.
function entryCoat(carry){
  const x=round(167-42*carry),y=round(160-73*carry-12*sin(Math.PI*carry));
  for(const u of [150,174]){
    rect('#402336',u,165,5,58);rect('#ba6844',u+1,166,2,56);
  }
  rect('#613137',147,160,36,6);rect('#e89a63',148,160,34,2);
  rect('#512634',144,201,40,8);rect('#b2593e',145,202,38,4);
  c.save();c.translate(x,y);c.scale(.5,.67+.22*carry);
  drawCoat(0,0);c.restore();
  rect('#87a1aa',x-9,y+19,1,8);rect('#87a1aa',x-6,y+31,1,4);
}

// Keep control of the room until the kitten gets out. The ordinary evening
// (including autonomous chores, naming and bedding) starts only at release.
function kittenArrival(){
  const reply=game.phoneReply;
  const pace=relaxedPacing()?1.25:1;
  let beat='',since=now,due=Infinity,next=null,peekAt=null,leapAt=null,coatAt=null;
  let propAt=null;
  Object.assign(you,actor(182,264,1));
  Object.assign(lin,actor(101,231,1));
  Object.assign(cat,actor(box.x,box.y-4,-1));
  $('roomTip').hidden=true;
  $('controls').textContent=roomText.checkBox;
  canvas.setAttribute('aria-label',roomText.checkBox);
  const atBox=(x,y)=>x>=348&&x<=441&&y>=183&&y<=286;
  function set(name,seconds=Infinity,fn=null){
    hide();beat=name;since=now;due=now+seconds;next=fn;pointer=null;
  }
  function lines(turns,done){
    let i=0;
    function speak(){
      if(i===turns.length){done();return}
      const [who,text,seconds]=turns[i++];
      set('talk',seconds+.15,speak);
      say(who,text,seconds);setLineAdvance(speak);
    }
    speak();
  }
  function release(){
    blendShot(.48);
    hide();home=null;game.intro=false;game.metKitten=true;
    game.lastAction=now;game.nextTrain=now+4;
    $('controls').textContent=roomText.controls;
    canvas.setAttribute('aria-label',roomText.room+roomText.controls);
    $('roomTip').hidden=false;
    announce(session.narrow?roomText.mobile:roomText.explore,6);
    life.interrupt();
  }
  function stay(){
    propAt=null;
    face(lin,cat);lin.grin=now+1.3;
    lines([[lin,roomText.oneNight,4.4]],release);
  }
  function callback(){
    if(!roomText.callback[reply]){stay();return}
    if(reply==='depends'){lines(roomText.callback[reply],stay);return}
    roomTone.play(reply==='money'?'page':'tap');
    propAt=now;lin.pose=2;lin.reach=now;
    set('show',1.15,()=>lines(roomText.callback[reply],stay));
  }
  function coat(){
    set('coat',1.55,()=>{
      walk(lin,188,249,()=>face(lin,you),81);
      lines(roomText.sixKm.slice(3),callback);
    });
    coatAt=now;
    walk(lin,147,236,()=>{
      lin.pose=2;lin.reach=now;roomTone.play('fabric');
      walk(lin,112,228,()=>{face(lin,you);lin.pose=2;lin.reach=now},78);
    },92);
  }
  function explain(){
    face(you,lin);face(lin,you);
    lines([[lin,roomText.followed,3.75]],()=>{
      roomTone.play('cat');cat.grin=now+.8;
      lines([[cat,roomText.meow,1.35],[you,roomText.witness,2.7],...roomText.sixKm.slice(0,3)],coat);
    });
  }
  function inspect(){
    if(beat!=='box')return;
    set('approach');
    walk(you,338,272,()=>{
      posture(you,6);
      set('reach',.48*pace,()=>{
        leapAt=now;roomTone.play('fabric');
        set('jump',1.2*pace,explain);
        walk(lin,76,231,()=>{face(lin,cat);roomTone.play('door')},82);
      });
    },105);
  }
  function tick(dt){
    if(next&&now>=due)next();
    if(!home)return;
    updateActor(you,dt);updateActor(lin,dt);
    if(beat==='jump'){
      const f=clamp((now-leapAt)/(.96*pace),0,1);
      // Slip past his outstretched hand, along the front of the rug.
      cat.x=box.x-155*easeInOut((f-.13)/.87);
      cat.y=248-8*f+52*sin(Math.PI*f)-(decreased.matches?0:14*sin(Math.PI*clamp(f*4,0,1)));
      cat.walk=f*17;
      if(f>=.45)face(you,cat);
      if(f===1)face(cat,you);
    }
    if(beat==='box'&&now-since>=4&&hint.hidden)announce(roomText.checkBox,Infinity);
  }
  function drawCarton(t){
    const f=peekAt===null?0:easeInOut((now-peekAt)/.54);
    const lift=decreased.matches?0:Math.max(0,1-now/1.65)*abs(sin(now*7))*9;
    sprite(38,box.x,box.y);
    const x=box.x,y=box.y;
    // A folded lid bobs twice; clip the kitten below the front edge.
    c.save();c.beginPath();c.rect(x-32,y-84,64,65);c.clip();
    if(f){
      const top=y-19-round(21*f)+(sin(t*3)>.7?1:0);
      c.drawImage(art.marmalade,(t%3.4<.16?192:32)+10,77,13,13,x-13,top,26,26);
    }
    c.restore();
    for(const side of [-1,1]){
      c.save();c.translate(x+side*26,y-28);
      c.rotate(side*(lift*.033+f*2.12));
      rect('#5a2a31',side>0?-26:-2,-4,28,5);
      rect('#e39b59',side>0?-25:-1,-4,26,3);
      rect('#ffd085',side>0?-25:-1,-4,26,1);
      c.restore();
    }
    if(beat==='box'&&now-since>2){
      const tip=y-58+round(sin(t*4)*2);
      for(let j=0;j<5;j++)rect('#fff2b6',x-5+j,tip+j,11-2*j,2);
    }
  }
  function drawEntry(){
    const close=leapAt===null?0:easeInOut((now-leapAt-.21)/.39);
    const gap=round(12*(1-close));
    if(gap){
      rect('#2b2740',24,41,gap,162);rect('#605779',24,98,gap,104);
      rect('#a298ad',24,97,gap,2);
      c.drawImage(art.room,24,41,76,162,24+gap,41,76-gap,162);
      pool(32,208,52,10,'#8cbbff48');
    }
    // A wet coat on a low stool, then on the hook beside the door.
    entryCoat(coatAt===null?0:easeInOut((now-coatAt-.48)/.69));
  }
  function render(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    cam.w=clamp(360*w/h,430,640);cam.h=cam.w*h/w;cam.y=180;
    cam.x=clamp(238,cam.w/2,640-cam.w/2);
    draw();
    const p=mouse&&!pointer?project(mouse.x,mouse.y):null;
    const over=beat==='box'&&p&&atBox(p.x,p.y);
    hover.hidden=!over;canvas.style.cursor=over?'pointer':'default';
    if(over){hover.textContent=roomText.box;position(hover,p.x,p.y-16)}
    if(propAt!==null&&now-propAt<2.85)stageCue(reply==='money'?'receipt':'screenshot');
  }
  if(!['names','nest','evening','bedtime','switch'].includes(session.debugScene))roomTone.play('cat');
  set('rustle',1.45,()=>lines([[lin,roomText.thinWalls,2.5]],()=>{
    set('peek',.85,()=>lines([[lin,roomText.closeDoor,2.9]],()=>set('box')));
    peekAt=now;roomTone.play('fabric');
    walk(you,243,269,null,78);
  }));
  announce(roomText.rustle,1.45);
  return {tick,render,drawEntry,drawCarton,
    releaseForPreview(){
      Object.assign(you,actor(338,272,-1),{pose:6});
      Object.assign(lin,actor(188,249,1));
      Object.assign(cat,actor(239,240,1));
      release();
    },
    tap(x,y){if(atBox(x,y))inspect()},
    key(code){if(!directions.includes(code))inspect()},
    get inBox(){return leapAt===null},
    get scampering(){return beat==='jump'&&now-leapAt<.96*pace},
    get blocked(){return beat==='box'},
    get speaking(){return canSkipLine()}
  };
}
