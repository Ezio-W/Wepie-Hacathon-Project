'use strict';

// Near edge of the sliding door, in front of the potted plant. Both exits
// use this side of the frame before the reverse angle in the ward.
function meetingExit(open){
  const edge=74-round(58*open);
  rect('#233249',0,117,80,194);rect('#708698',0,120,77,188);
  rect('#2e455a',0,124,73,181);
  if(open){
    c.drawImage(art.ward,146,83,70,180,0,124,70,180);
    rect('#ffde9455',0,124,70,180);
    pool(53,301,85,22,'rgba(255,241,188,'+(.52*open)+')');
  }
  rect('#344b5f',0,124,edge,181);rect('#90a8b6',0,126,edge-3,177);
  rect('#bed3d6',0,129,edge-6,170);rect('#829eab',0,224,edge-6,4);
  rect('#61788a',edge-14,206,6,37);rect('#f5edce',edge-13,207,3,34);
  rect('#263a51',0,306,81,4);rect('#b6c6cf',0,306,80,1);
}

// Her answer is still undecided. She makes the invitation herself, before
// leaving. The chair, photo and coat stay in place across the reverse shot.
function saturdayFarewell({play,photo,drawVisitor}){
  const text=saturdayText,off=now;
  let rising=null,held=null,worn=null,zip=null,door=null,alone=null;
  const progress=(at,duration)=>at===null?0:easeInOut((now-at)/duration);
  roomTone.play('fabric');
  later(1.24,()=>{
    rising=now;roomTone.play('chair');
    walk(lin,372,261,()=>{
      orient(lin,0,-1);lin.pose=2;lin.reach=held=now;roomTone.play('fabric');
      later(.8,()=>{
        face(lin,you);
        play(text.told,()=>{
          worn=now;roomTone.play('fabric');orient(lin,0,1);
          later(1.12,()=>{
            face(lin,you);
            play(text.thought,()=>{
              zip=now;roomTone.play('fabric');
              later(.84,()=>{
                lin.grin=now+3.6;
                play(text.zipper,go);
              });
            });
          });
        });
      });
    },40);
  });
  function go(){
    walk(lin,348,295,()=>walk(lin,102,295,()=>{
      face(lin,you);
      play(text.askCat(game.name),()=>{
        door=now;roomTone.play('slide');
        later(.64,()=>play([['薇π',text.form,3.4]],()=>{
          walk(lin,-18,296,()=>{
            roomTone.play('slide');alone=leaveMeeting({photo,drawVisitor});
          },74);
        }));
      });
    },80),64);
    later(1.99,()=>face(you,{x:90}));
  }
  function camera(){
    if(alone)return alone.camera();
    return {x:clamp((lin.x+244)/2,166,303),y:195,zoom:1.46,minWidth:248};
  }
  function draw(t){
    if(alone){alone.draw(t);return}
    const shift=round(10*progress(rising,.55)),take=progress(held,.62);
    const x=round(lin.x),y=round(lin.y);
    meetingChairs(0,shift,true);visitorCoat(223,174);
    meetingDesk(t,photo,false,1,0,1);
    drawVisitor(you,t);
    const lower=progress(off,.84);
    if(lower<1){
      const u=245+round(12*lower),v=181+round(24*lower);
      rect('#405370',u,v,7,10);rect('#cee7eb',u+1,v+1,5,5);
    }
    const gap=progress(door,.55);
    meetingExit(gap);
    c.save();c.beginPath();c.rect(74-round(58*gap),0,640,360);c.clip();
    drawVisitor(lin,t);
    const wear=progress(worn,.85),z=progress(zip,.71);
    const left=round(356+shift+(x-27-356-shift)*take+(lin.heading===3?20:9)*wear);
    const top=round(173+(y-223)*take-6*wear-10*sin(Math.PI*wear));
    if(wear<1)c.drawImage(art.chair,84,96,36,40,left,top,25,41);
    if(wear>0){
      c.globalAlpha*=wear;
      const bob=lin.move?round(sin(lin.walk*1.57)*2):0;
      const edge=x+lin.dir*10;
      c.drawImage(art.chair,84,99,36,37,x-17,y-55+bob,34,35);
      rect('#633c43',edge,y-52+bob,2,30);
      rect('#ffcb8b',edge,y-24+bob-25*z,3,4);
      if(zip!==null&&now-zip<1.5)stageCue('zip');
    }
    c.restore();
    if(lower<1)rect('rgba(173,208,221,'+(.48*(1-lower))+')',0,0,640,360);
  }
  return {camera,draw};
}

// 05.5 · The interview ends here. Reverse the walk through the same door
// before Xu speaks. The coat left on the other chair has already gone.
function leaveMeeting({lines,doctor,photo,drawVisitor}){
  const closedAt=now;
  let hall=null,stood=null,taken=null;
  const lift=at=>at===null?0:easeInOut((now-at)/.55);
  later(1.1,()=>{
    stood=now;roomTone.play('chair');
    walk(you,212,273,()=>{
      orient(you,0,-1);you.pose=2;you.reach=taken=now;roomTone.play('fabric');
      later(.55,()=>{
        if(game.saturday)later(.94,()=>roomTone.play('slide'));
        walk(you,game.saturday?48:99,288,cross,80);
      });
    },53);
  });
  function cross(){
    blendShot(.45);hall=now;$('clock').textContent=reunionText.ward;
    cam.x=510;cam.y=180;cam.zoom=1.41;
    you.x=561;you.y=211;you.autumn=true;
    walk(you,561,264,()=>walk(you,461,279,()=>face(you,{x:90}),90),70);
    later(1.16,()=>roomTone.play('slide'));
    later(2.26,()=>{
      if(game.saturday){blendShot(.6);startInvitation();return}
      roomTone.play('click');
      lines([[doctor,reunionText.passOn,3.2],[you,reunionText.yes,1.9],
        [doctor,reunionText.seeCat,4.4]],startInvitation);
    });
  }
  function camera(){
    if(hall!==null)return {x:510,y:180,zoom:1.41};
    const p=clamp((244-you.x)/145,0,1);
    if(game.saturday)return {x:166,y:195,zoom:1.46,minWidth:248};
    return {x:293-131*p,y:184,zoom:1.56,minWidth:252};
  }
  function draw(t){
    if(hall!==null){
      const gap=round(42*(1-easeInOut((now-hall-1.16)/.86)));
      c.drawImage(art.ward,0,0);
      if(gap){
        c.drawImage(art.meeting,277,53,85,160,519,50,85,160);
        if(gap<42){
          c.drawImage(art.ward,519+gap,50,42-gap,160,519,50,42-gap,160);
          c.drawImage(art.ward,561,50,43-gap,160,561+gap,50,43-gap,160);
        }
        pool(561,212,gap+14,19,'#fff8ca66');
      }
      drawVisitor(you,t);
      return;
    }
    const shift=round(10*lift(stood));
    if(game.saturday)meetingExit(1-lift(closedAt)+lift(taken===null?null:taken+1.49));
    meetingChairs(shift,game.saturday?10:0,true);
    meetingDesk(t,photo,false,game.saturday?1:0,0,game.saturday?1:0);
    if(taken===null)visitorCoat(223-shift,174);
    drawVisitor(you,t);
    if(taken!==null){
      const p=lift(taken);
      visitorCoat(213+(you.x-13-213)*p,174+(you.y-218)*p);
    }
  }
  return {camera,draw};
}

function visitConversation(){
  const copy=reunionText.visit;
  function calendar(options){
    const panel=$('phonePanel'),thread=$('phoneThread');
    game.visit.confirmed=true;
    game.place=copy.title;
    panel.dataset.calendar='';
    $('phoneName').textContent=copy.calendar;
    const icon=panel.querySelector('canvas').getContext('2d');
    icon.fillStyle='#fff5db';icon.fillRect(0,0,26,26);
    icon.fillStyle='#a44347';icon.fillRect(0,0,26,6);
    for(const x of [5,17]){icon.fillStyle='#19283b';icon.fillRect(x,0,3,4)}
    icon.fillStyle='#354359';
    icon.fillRect(7,10,2,11);icon.fillRect(5,11,2,2);
    icon.fillRect(17,10,2,11);icon.fillRect(12,10,2,7);icon.fillRect(14,15,7,2);
    const date=document.createElement('time'),event=document.createElement('div');
    date.dateTime='2098-11-14T18:20';date.textContent=copy.when;
    const hour=document.createElement('strong');hour.textContent=copy.time;
    event.append(hour,copy.title);
    thread.replaceChildren(date,event);
    options('close',[['close',copy.close]]);
    thread.scrollTop=0;roomTone.play('page');
  }
  return {
    time:'09:33',
    open({message,send,options}){
      if(game.saturday){
        message(saturdayText.fish);
        options('fish',[['picky',copy.picky],['same',copy.same]]);
        return;
      }
      message(copy.first);
      send(null,[copy.fish(game.name)],1.3,()=>options('fish',[['picky',copy.picky],['same',copy.same]]));
    },
    answer(phase,id,{send,options}){
      const ask=reply=>send(reply,[copy.friday],1.25,()=>options('friday',[['wait',copy.wait]]));
      if(phase==='fish'){
        game.visit.picky=id==='picky';
        if(game.visit.picky)send(copy.picky,[copy.blue],1.28,()=>options('blue',[['right',copy.right]]));
        else ask(copy.same);
      }else if(phase==='blue')ask(copy.right);
      else if(phase==='friday')send(copy.wait,[],1.5,()=>calendar(options));
    }
  };
}

function startInvitation(){
  clinic?.dispose();clinic=null;events=[];hide();keys.clear();pointer=mouse=null;
  const copy=reunionText.visit,panel=$('phonePanel');
  delete panel.dataset.visit;delete $('phoneAlert').dataset.visit;
  $('clock').textContent=game.saturday?saturdayText.outside:'周六　09:33';
  $('pauseTitle').textContent=copy.place;$('controls').textContent=homeText.phone.controls;
  canvas.setAttribute('aria-label',homeText.phone.controls);
  game.visit={};game.place=copy.place;game.chapterAt=now-4;
  you=actor(461,279,-1);you.autumn=true;actors=[you];
  let closed=null,friday=null,ready=false;
  const arrived=now;
  const phone=streetPhone(()=>{
    delete panel.dataset.calendar;
    closed=now;you.pose=0;roomTone.play('fabric');
    if(!game.saturday)walk(you,374,287,null,86);
  },()=>true,null,visitConversation());
  if(game.saturday){
    game.visit.atDoor=true;you.x=476;you.y=201;orient(you,0,1);
    roomTone.play('slide');roomTone.place('rainGlass');
    walk(you,476,261,()=>{orient(you,-1,0);phone.notify()},42);
  }else phone.notify();
  function startFriday(){
    blendShot(1.06);friday=now;
    roomTone.place('street');roomTone.play('traffic');
    chapter(copy.street,copy.later);
    $('chapter').textContent=copy.later;$('chapter').classList.add('sixDays');
    $('clock').textContent='11 月 14 日　周五　'+copy.time;$('clock').hidden=false;
    $('pauseTitle').textContent=copy.street;
    $('night').classList.remove('dawn');
  }
  function tick(dt){
    if(closed===null){
      if(game.saturday)updateActor(you,dt);
      phone.tick();
      if(phone.active){you.pose=2;you.reach=now-.2}
      return;
    }
    const age=now-closed;
    if(friday===null){
      if(game.saturday){
        if(age>=1.6){$('clock').hidden=true;startAct(6,startFriday)}
        return;
      }
      updateActor(you,dt);
      if(age>=1.1&&!game.visit.atDoor){
        game.visit.atDoor=true;blendShot(.58);
        you.x=476;you.y=201;orient(you,0,1);roomTone.place('garden');
        $('clock').hidden=true;
      }
      if(age>=1.84&&!game.visit.outside){
        game.visit.outside=true;roomTone.play('slide');
        walk(you,476,261,null,49);
      }
      if(age>=3.62)startFriday();
    }else if(now-friday>=3.4&&session.frame>=session.crossingFrame){
      blendShot(.73);home=fridayWalk();
    }else if(!ready&&now-friday>=3.4){
      // Only a journal recorded before the walk was added uses this exit.
      ready=true;
      showAnswers([[copy.legacy,()=>{you.autumn=false;openHistory('bookmark')}]]);
    }
  }
  function render(){
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
    cam.w=Math.max(222,Math.min(640,360*ratio)/1.41);cam.h=cam.w/ratio;
    const age=closed===null?0:now-closed,t=decreased.matches?1:now;
    cam.y=180;
    if(friday!==null){
      const pan=decreased.matches?1:easeInOut((now-friday)/2.8);
      // Both door frames share a centre and a lintel across the dissolve.
      cam.w*=.69+.61*pan;cam.h=cam.w/ratio;
      cam.x=clamp(430-42*pan,cam.w/2,640-cam.w/2);
      c.drawImage(art.street,0,0);c.drawImage(art.lateShop,0,0);
      rect('#ffc379',402,1,35,22);rect('#58394a',418,0,3,24);
      pool(430,206,43,86,'#ffba546b');
      fallingRain(c,t,0,0,640,360,{count:168});
      pavementRain(c,t,252);
    }else if(game.saturday){
      const outside=now-arrived;
      cam.w*=.88;cam.h=cam.w/ratio;cam.x=Math.min(476,640-cam.w/2);
      if(phone.active&&ratio>1)cam.x=you.x-.22*cam.w;
      instituteFacade(1-easeInOut((outside-.95)/.78));
      rect('#324c732d',0,0,640,360);
      c.save();c.globalAlpha=.26*easeInOut((outside-1.4)/.5)*(1-easeInOut(age/1.4));
      c.drawImage(art.autumn,8*64,64,64,64,420,81,112,112);
      c.restore();
      pool(you.x,you.y,32,6,'#35293866');drawPerson(you,t);
      const reread=closed!==null&&age>=.4&&age<1.6&&
        session.frame-Math.round(age/stepSeconds)>=session.sharedEveningFrame;
      if(phone.active||closed!==null&&age<.4||reread){
        const y=you.y-59+(reread?round(12*(1-easeInOut((age-.4)/.24))):round(23*easeInOut(age/.4)));
        rect('#1c2335',you.x-25,y,11,17);rect('#bbddea',you.x-23,y+2,7,12);
      }
      if(reread)stageCue('rereadChat');
      fallingRain(c,t,0,0,640,360,{count:111,wind:-.08,light:.85});
      pavementRain(c,t,278,{count:25});
    }else if(game.visit.atDoor){
      const progress=easeInOut((age-1.84)/.76);
      cam.w*=.88;cam.h=cam.w/ratio;cam.x=Math.min(476,640-cam.w/2);
      instituteFacade(progress);
      if(progress>.1){
        c.save();c.beginPath();c.rect(476-55*progress,75,110*progress,215);c.clip();
        pool(you.x,you.y,32,6,'#35293866');drawPerson(you,t);c.restore();
      }
    }else{
      cam.x=Math.min(510-85*easeInOut(age),640-cam.w/2);
      if(phone.active&&ratio>1)cam.x=you.x-.22*cam.w;
      c.drawImage(art.ward,0,0);pool(you.x,you.y,28,7,'#1e3349bb');drawPerson(you,t);
      if(phone.active){
        rect('#1c2335',you.x-25,you.y-59,11,17);rect('#bbddea',you.x-23,you.y-57,7,12);
      }
    }
    hover.hidden=true;canvas.style.cursor='default';present();
  }
  home={phone,tick,render,tap(){},key(){},get blocked(){return ready}};
}
