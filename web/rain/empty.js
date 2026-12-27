'use strict';

// 02.3. This home has its own timeline: no first-night errands, dialogue
// timers or ambient AI. All motion and choices advance on the journal clock.
function emptyHome(preview=false){
  const night=game.returnNight,text=roomText.empty;
  const start=now,late=session.returnRevision>=3;
  let rest=null,rabbitAt=null,putAt=null,phoneAt=null,curledAt=null,coverAt=null;
  const recalled=new Set();
  function recall(key,seconds){
    if(!late||!revisedHome()||recalled.has(key))return;
    recalled.add(key);say('我',text.memories[key],seconds);
  }
  let scene='entry',beat='arrive',since=now,due=Infinity,next=null;
  let goal=null,looked=false,pawAt=null,feedAt=null,liftFrom=0;
  let nextBeep=Infinity,beeps=0,leap=null,kneading=null;
  const age=()=>now-since;
  const free=()=>beat==='free';
  const phone=late?appointmentPhone(night,free):null;
  const lift=()=>beat==='lift';
  const bagHit=(x,y)=>x>=203&&x<=281&&y>=172&&y<=290;
  function set(name,seconds=Infinity,done=null){
    beat=name;since=now;due=now+seconds;next=done;
    hide();keys.clear();pointer=mouse=null;cam.manual=0;
  }
  function release(){set('free');goal=null}
  function settle(seat){
    release();rest=seat;
    if(night.fed&&late&&night.phoneSeat!==seat){night.phoneSeat=seat;phoneAt=now}
    recall(seat,2.4);
  }
  function remind(){
    if(!late||night.reminded)return;
    $('clock').querySelector('span').textContent='22:49';
    phone.notify();
  }
  function label(name,clock){
    chapter(name,clock);$('clock').querySelector('span').textContent=clock;
    $('controls').textContent=text.controls;canvas.setAttribute('aria-label',name+'。'+text.controls);
    $('roomTip').hidden=true;
  }
  roomTone.place('room');
  game.solo=false;game.light=true;game.sleeping=false;game.train=-10;game.fridge=false;
  game.bedroomOpened=game.bedroomClosing=game.bedroomShut=null;
  you=actor(549,316,1);cat=actor(402,211,-1);actors=[you,cat];
  you.autumn=true;
  label(text.entry,'22:46');
  if(preview||simplifiedStaging())room();
  else{
    you.pose=2;you.reach=now;
    set('umbrella',.87,()=>{
      roomTone.play('tap');
      set('cross');
      walk(you,235,318,()=>{
        orient(you,-1,0);you.pose=2;you.reach=now;roomTone.play('fabric');
        set('coat',1.32,()=>{
          you.autumn=false;you.pose=0;roomTone.play('tap');
          set('hang',.64,()=>{
            set('leave');walk(you,103,341,room,111);
          });
        });
      },123);
    });
  }
  function room(){
    if(!preview)blendShot(.62);
    scene='room';night.coatHung=true;
    label(text.room,'22:47');
    Object.assign(you,actor(97,259,1),{autumn:false});
    set('enter',.48,()=>{
      set('run');
      roomTone.play('paws');
      walk(cat,420,233,()=>walk(cat,350,260,()=>{
        walk(cat,185,265,()=>{
          face(cat,you);face(you,cat);
          set('wait',.47,()=>{
            set('hello',3.2,brush);
            say(you,text.home(game.name),3.2);setLineAdvance(brush);
          });
        },revisedHome()?94:159);
      },revisedHome()?86:143),revisedHome()?73:91);
      walk(you,137,262,null,67);
    });
    if(preview==='quiet-room'||preview==='appointment'){
      Object.assign(night,{fed:true,greeted:true,onSofa:true});
      Object.assign(you,actor(203,280,1));
      Object.assign(cat,actor(329,198,-1));
      release();
      if(preview==='appointment')sit();
    }else if(preview){
      Object.assign(you,actor(137,262,1));
      Object.assign(cat,actor(185,265,-1));brush();
    }
  }
  function brush(){
    night.greeted=true;
    release();roomTone.play('fabric');
    walk(cat,127,269,()=>{
      walk(cat,201,283,()=>{
        orient(cat,1,0);looked=true;
      },revisedHome()?67:85);
    },revisedHome()?62:76);
  }
  function askForFood(){
    if(night.fed||!free()||cat.move)return;
    looked=false;night.inBed=false;kneading=null;
    walk(cat,280,270,()=>{
      face(cat,{x:241});pawAt=now;
      roomTone.play('fabric');
    },92);
  }
  function feed(){
    if(night.inBed){night.inBed=false;kneading=null}
    goal=null;you.move=null;posture(you,0);looked=false;pawAt=null;
    set('fetch');
    walk(you,203,280,()=>{
      orient(you,1,0);posture(you,6);
      set('reach',.46,()=>{
        roomTone.play('fabric');
        set('crowd');
        walk(cat,307,283,()=>{
          orient(cat,-1,0);set('lift');
        },revisedHome()?98:177);
      });
    },131);
    // The cat knows the sound. Meet the hand just before the bag rises.
    walk(cat,267,275,()=>orient(cat,-1,0),revisedHome()?94:125);
  }
  function pour(fraction){
    liftFrom=fraction;
    walk(cat,331,283,()=>orient(cat,-1,0),104);
    set('raise',.59*(1-fraction)+.14,()=>{
      roomTone.play('kibble');feedAt=now;
      set('pour',1.12,()=>{
        night.fed=true;
        walk(cat,310,283,()=>orient(cat,-1,0),83);
        set('lower',.61,()=>{
          roomTone.play('fabric');
          set('eat',2.6,()=>{
            posture(you,0);face(you,cat);
            set('bound');
            walk(cat,357,248,()=>jumpTo(true),84);
          });
          recall('eat',2.6);
          if(!voice.hidden)waitForLine(()=>beat==='eat');
        });
      });
    });
  }
  function sit(){
    goal=null;looked=false;pawAt=null;set('sit');
    walk(you,287,218,()=>{
      orient(you,1,0);posture(you,7);roomTone.play('fabric');
      set('moveOver',.9,()=>{
        you.x=266;
        if(!night.fed){
          release();
          night.inBed=false;kneading=null;
          walk(cat,316,284,()=>{
            orient(cat,-1,0);cat.grin=now+.72;roomTone.play('cat');
          },95);
        }else if(!night.onSofa){
          set('follow');
          night.inBed=false;kneading=null;
          walk(cat,362,245,()=>jumpTo(true),89);
        }else settle('sofa');
      });
    },106);
  }
  function jumpTo(sofa){
    leap={at:now,x:sofa?329:407,y:sofa?198:242};
    orient(cat,sofa?-1:1,0);
    set('hop',.54,()=>{
      cat.x=leap.x;cat.y=leap.y;leap=null;
      roomTone.play('fabric');release();night.onSofa=sofa;
      curledAt=now+.64;
      if(!sofa)knead();
      else if(you.pose===7)settle('sofa');
    });
  }
  function knead(){
    night.inBed=true;night.usedBed=true;looked=false;pawAt=null;
    orient(cat,-1,0);kneading=now;curledAt=now+1.3;roomTone.play('fabric');
  }
  function bed(){
    goal=null;set('bed');
    walk(you,363,253,()=>{
      face(you,{x:408});posture(you,6);roomTone.play('fabric');
      if(night.onSofa)jumpTo(false);
      else walk(cat,407,242,()=>{release();knead()},104);
    },123);
  }
  function fridge(){
    goal=null;set('fridge');
    walk(you,524,233,()=>{
      orient(you,0,-1);you.pose=2;you.reach=now;
      set('pull',.21,()=>{
        game.fridge=!game.fridge;
        roomTone.play('door');night.openedFridge=true;
        // Leave the first Friday's "冰箱。" beat empty.
        nextBeep=game.fridge?now+4.75:Infinity;beeps=0;
        release();
      });
    },125);
  }
  function windowSeat(){
    const direct=simplifiedStaging();
    goal=null;set('window');
    walk(you,158,228,()=>{
      orient(you,1,0);roomTone.play('fabric');
      if(direct){
        you.pose=7;you.bend=null;night.window=true;
        settle('window');return;
      }
      posture(you,7);
      night.window=true;set('lean',.68,()=>settle('window'));
    },113);
  }
  function record(){
    const needleOnly=simplifiedStaging();
    goal=null;set('record');
    walk(you,465,235,()=>{
      orient(you,-1,-1);you.pose=2;you.reach=now;
      set('needle',.28,()=>{
        night.silentAt=null;game.record=!game.record;game.needleAt=now;
        roomTone.play('click');roomTone.music(game.record);
        if(game.record&&!night.sleeve&&!needleOnly){
          night.sleeve=true;rabbitAt=now;game.sleeveAt=now;
          roomTone.play('page');
          set('paper',1.45,()=>{
            release();announce(text.rabbit,4);
          });
        }else set('spin',.58,release);
      });
    },123);
  }
  function paper(){
    goal=null;set('paper');
    walk(you,509,257,()=>{
      orient(you,0,1);posture(you,6);roomTone.play('page');
      if(night.tucked){night.tucked=false;rabbitAt=now;putAt=null}
      else{night.tucked=true;putAt=now}
      set('paper',1.1,()=>{
        posture(you,0);release();
        if(night.tucked){
          recall('paper',3);
          if(!voice.hidden)coverAt=now;
        }
      });
    },126);
  }
  function switchLight(){
    if(!night.fed){askForFood();announce(text.hungry,4);return}
    goal=null;set('switch');
    walk(you,564,228,()=>{
      orient(you,1,0);you.pose=2;you.reach=now;
      set('click',.36,()=>{
        if(late&&!night.confirmed){
          release();remind();announce(text.beforeOff,4);return;
        }
        roomTone.play('click');game.light=game.fridge=false;nextBeep=Infinity;night.lightOff=true;
        if(late){
          if(game.record)restNeedle();
          $('clock').hidden=true;
          if(earlyAct(3,()=>{home=instituteArrival()}))return;
          set('dark',1.65,()=>{home=instituteArrival()});
          return;
        }
        // Older journals walked straight into the observation room.
        set('dark',1.5,()=>{actors=[you,lin,cat];resumeOldVisit()});
      });
    },119);
  }
  function phonePosition(){
    if(night.phoneSeat==='sofa')return revisedHome()?{x:221,y:175}:{x:222,y:168};
    if(night.phoneSeat==='window')return revisedHome()?{x:136,y:176}:{x:181,y:182};
    return {x:455,y:288};
  }
  function targets(){
    const food={id:'feed',x:251,y:273,label:text.feed,run:feed};
    return [
      ...(!night.fed?[food,{...food,x:cat.x,y:cat.y}]:[]),
      ...(late?[
        {id:'chair',x:158,y:228,label:text.chair,run:windowSeat},
        {id:'record',x:439,y:212,label:game.record?roomText.stopRecord:roomText.record,run:record},
        {id:'phone',...phonePosition(),label:text.phone,run:phone.open},
        ...(night.sleeve?[{id:'paper',x:512,y:282,label:night.tucked?text.sleeve:text.rabbit,run:paper}]:[])
      ]:[]),
      {id:'seat',x:275,y:218,label:roomText.sitDown,run:sit},
      {id:'bed',x:410,y:241,label:text.bed,run:bed},
      {id:'light',x:586,y:204,label:roomText.bedtime.switch,run:switchLight},
      {id:'fridge',x:527,y:211,label:game.fridge?roomText.closeFridge:roomText.fridge,run:fridge}
    ];
  }
  function target(x,y){
    const items=targets();
    if(!night.fed&&((x>=218&&x<=308&&y>221&&y<305)||
       (abs(x-cat.x)<39&&y>cat.y-53&&y<=cat.y+8)))return items[0];
    if(late){
      if(night.sleeve&&x>=486&&x<=564&&y>=266&&y<=315)return items.find(o=>o.id==='paper');
      const handset=items.find(o=>o.id==='phone');
      if(abs(x-handset.x)<22&&abs(y-handset.y)<16)return handset;
      if(x>=400&&x<=467&&y>=121&&y<=183)return items.find(o=>o.id==='record');
      if((x>=110&&x<=205&&y>=145&&y<237)||(x>=181&&x<452&&y<136&&y>0))return items.find(o=>o.id==='chair');
    }
    if(x>=215&&x<398&&y>=138&&y<=222)return items.find(o=>o.id==='seat');
    if(x>=370&&x<=455&&y>=217&&y<=264)return items.find(o=>o.id==='bed');
    if(x>=498&&x<(game.fridge&&y<145?606:571)&&y>=45&&y<=216)return items.find(o=>o.id==='fridge');
    if(x>=558&&x<=626&&y>=145&&y<212)return items.find(o=>o.id==='light');
  }
  function nearestThing(){
    if(!night.fed&&you.x<220&&(!late||you.x<120||you.x>190||you.y>243))return targets()[0];
    if(late&&you.x>555)return targets().find(o=>o.id==='light');
    if(late&&you.x>=407&&you.x<480&&you.y<250)return targets().find(o=>o.id==='record');
    return targets().filter(o=>o.id!=='phone'||!night.phoneSeat)
      .sort((a,b)=>nearby(a,you)-nearby(b,you))[0];
  }
  function tap(x,y,drag){
    if(lift()){if(bagHit(x,y))pour(clamp(drag,0,1));return}
    if(!free())return;
    const o=target(x,y);
    if(o){if(o.id!=='phone')rest=null;else goal=null;o.run();return}
    if(y<177)return;
    rest=null;
    hide();keys.clear();cam.manual=0;goal='floor';since=now;
    x=clamp(x,28,610);
    walk(you,x,freeY(x,y),()=>{goal=null},131);
  }
  function key(code){
    if(lift()){if(!directions.includes(code))pour(0);return}
    if(!free())return;
    if(directions.includes(code)){
      rest=null;hint.hidden=true;since=now;cam.manual=0;goal=null;you.move=null;posture(you,0);keys.add(code);
    }else if(you.pose===7&&!night.fed){rest=null;feed()}
    else if(late&&rest){if(night.fed&&!night.reminded)remind();phone.open()}
    else nearestThing().run();
  }
  function tick(dt){
    if(next&&now>=due)next();
    if(!home||home.tick!==tick)return;
    if(free()&&keys.size&&!phone?.active){
      const down=(a,b)=>Number(keys.has(a)||keys.has(b));
      const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
      const dy=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
      if(dx||dy){
        const v=dt*124/Math.hypot(dx,dy);
        you.x=clamp(you.x+dx*v,27,610);you.y=freeY(you.x,you.y+dy*v);
        orient(you,dx,dy);stride(you,dt*124);
      }
    }
    updateActor(you,dt);updateActor(cat,dt);
    if(now>=nextBeep){
      roomTone.play('alarm');night.heardAlarm=true;
      if(!beeps)announce(text.alarm,1.95);
      nextBeep=++beeps===3?Infinity:now+.52;
    }
    if(beat==='coat'&&age()>=.47)you.autumn=false;
    if(beat==='eat'&&Math.floor(age()*2.7)!==Math.floor((age()-dt)*2.7))roomTone.play('crunch');
    if(lift()&&age()>=2&&hint.hidden)announce(text.lift,Infinity);
    if(late)$('phoneAlert').disabled=!free();
    if(late&&game.record&&night.silentAt!=null&&now-night.silentAt>=12)restNeedle();
    if(!free()||goal||keys.size||phone?.active)return;
    if(late&&rest&&night.fed&&!night.reminded&&age()>=2.5)remind();
    if(!night.fed){
      if(age()>4&&pawAt===null&&!cat.move)askForFood();
      if(age()>8&&hint.hidden)announce(text.hungry,Infinity);
    }else if(age()>6&&hint.hidden){
      if(late&&!night.confirmed)announce(night.reminded?text.reminder:text.alone,Infinity);
      else announce(session.narrow?roomText.bedtime.narrow:roomText.bedtime.hint,Infinity);
    }
  }
  function render(dt){
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
    const entry=scene==='entry';
    const feeding=['reach','crowd','lift','raise','pour','lower','eat'].includes(beat);
    const zoom=late&&beat==='paper'?1.52:late&&rest?1.15:feeding?1.55:beat==='hello'||beat==='wait'?1.25:1;
    const k=decreased.matches?1:1-Math.exp(-dt*6);
    cam.zoom+=(zoom-cam.zoom)*k;
    cam.w=clamp(360*ratio,entry?378:226,640)/cam.zoom;cam.h=cam.w/ratio;
    const focus=beat==='paper'?504:rest==='window'?Math.min(222,cam.w/2+92):entry?clamp(you.x-42,210,431):feeding?262:
      beat==='hop'||beat==='bed'?380:
      beat==='run'?(you.x+cat.x)/2:free()&&you.x<230?you.x+57:you.x;
    const center=clamp(focus,cam.w/2,640-cam.w/2);
    if(!free()||now>=cam.manual)cam.x+=(center-cam.x)*k;
    cam.x=clamp(cam.x,cam.w/2,640-cam.w/2);
    const cy=beat==='paper'?247:rest==='window'?143:feeding?210:180;
    cam.y+=(clamp(cy,Math.min(180,cam.h/2),Math.max(180,360-cam.h/2))-cam.y)*k;
    const t=decreased.matches?1:now;
    if(entry)drawEntrance(t);
    else drawRoom(t);
    present();
    let active=null;
    if(mouse&&!pointer){
      const p=project(mouse.x,mouse.y);
      if(free())active=target(p.x,p.y)?.label;
      if(lift()&&bagHit(p.x,p.y))active=text.feed;
      if(active){hover.textContent=active;position(hover,p.x,p.y-10)}
    }
    if(free()&&keys.size&&nearby(you,nearestThing())<67){
      active=nearestThing().label;hover.textContent='E　'+active;position(hover,you.x,you.y+31);
    }
    hover.hidden=!active;canvas.style.cursor=active?'pointer':'default';
  }
  function drawEntrance(t){
    c.drawImage(art.entryWall,0,0);
    drawFoyerTowel(false);
    const f=easeInOut((now-start)/.8);
    foldedUmbrella(577+24*f,285+26*f,.02+.15*f);
    // The coat hangs from the brass hook beside the umbrella stand.
    rect('#442337',196,177,10,6);rect('#f8bf79',197,177,7,3);
    if(beat==='hang'||beat==='leave')drawCoat(200,180);
    pool(you.x,you.y,37,7,'#291328bf');
    c.save();c.translate(round(you.x),round(you.y));c.scale(1.5,1.5);
    c.translate(-round(you.x),-round(you.y));drawPerson(you,t);c.restore();
    if(beat==='coat'){
      const u=easeInOut((age()-.25)/.88);
      if(u>0)drawCoat(204-4*u,231-51*u-8*sin(u*Math.PI),.72+.28*u);
    }
  }
  function drawRoom(t){
    city(t,true);
    if(late)lateWindow(t);
    c.drawImage(art.room,0,0);drawBedroom(t);
    if(late){
      foldingChair();
      if(game.needleAt!=null)drawNeedle(t);
      if(night.confirmed&&game.light)pool(586,177,22,21,'#ffbd6866');
    }
    pool(202,122,73,51,'#ffb83829');
    if(game.fridge){
      c.drawImage(art.cold,503,49);
      pool(540,167,100,126,'#9eddff35');pool(534,235,81,26,'#bdeaff51');
      if(beeps&&now-nextBeep<-.31)rect('#fff1b8',511,75,4,2);
    }
    oldCushion(game.bed);
    const jump=leap?clamp((now-leap.at)/.54,0,1):0;
    const x=leap?cat.x+(leap.x-cat.x)*jump:cat.x;
    const y=leap?cat.y+(leap.y-cat.y)*jump-(decreased.matches?0:16*sin(Math.PI*jump)):cat.y;
    const behind=beat==='enter'||beat==='run'&&cat.x>399&&cat.y<229;
    if(beat!=='enter'){
      pool(x,leap?242:y,30,5,'#1a0e24ae');
      if(behind){
        c.save();c.beginPath();c.rect(398,0,242,360);c.clip();
      }
      let frame=cat.move?[0,1,2,3][Math.floor(cat.walk)%4]:t%4<.15?5:sin(t*3)>.45?11:1;
      if(now<cat.grin)frame=9;
      else if(beat==='wait'||beat==='hello')frame=4;
      else if(beat==='eat')frame=6+Math.floor(t*5.4)%2;
      else if(leap)frame=2;
      else if(kneading!==null&&now-kneading<1.2&&sin((now-kneading)*10.47)>0)frame=8;
      else if(looked&&!cat.move)frame=10;
      else if(free()&&pawAt!==null&&now-pawAt<1.25&&sin((now-pawAt)*10)>0)frame=8;
      const tucked=!leap&&!cat.move&&(night.onSofa||night.inBed)&&(curledAt===null||now>=curledAt);
      const breath=!decreased.matches&&sin(t*1.7)>.16;
      drawAdult(x,y,cat.dir,tucked?31+Number(breath):19+frame);
      if(behind)c.restore();
    }
    const shift=beat==='moveOver'?round(21*easeInOut((age()-.25)/.65)):0;
    const seated=you.pose===7&&(!you.bend||now-you.bend.at>=.4);
    const byWindow=seated&&night.window&&you.y===228;
    if(seated){
      const x=you.x-shift,y=byWindow?you.y-4:you.y+4;
      pool(x,y-28,27,5,'#1e162ccb');pool(x+30,y-1,21,4,'#1e162cb8');
      c.drawImage(art.seated,t%4<.17?64:0,0,64,64,x-64,y-124,128,128);
      silverTemple(x,y,14);
      if(byWindow)chairArm();
    }else{
      pool(you.x-shift,you.y,32,6,'#24102aa8');
      c.save();c.translate(-shift,0);drawPerson(you,t);c.restore();
    }
    const fill=feedAt===null?0:clamp((now-feedAt-.21)/.8,0,1);
    const eaten=beat==='eat'?age()/2.6:night.fed&&beat!=='lower'?1:0;
    foodBowl(284,284,fill-eaten);
    const rise=lift()?pointer?.lift||0:beat==='raise'?liftFrom+(1-liftFrom)*easeInOut(age()/.59/(1-liftFrom||1)):
      beat==='pour'?1:beat==='lower'?1-easeInOut(age()/.61):0;
    const tilt=beat==='pour'?1:beat==='raise'?easeInOut((age()-.59*(1-liftFrom))/.14):
      beat==='lower'?1-easeInOut(age()/.37):0;
    const nudge=pawAt===null||now-pawAt>1.25||decreased.matches?0:Math.max(0,sin((now-pawAt)*10));
    // Tip the bag around the heel of his palm, keeping the lower corner
    // in contact with the same hand throughout the pour.
    pool(240,284,27,6,rise>.5?'#21102655':'#211026c9');
    foodBag(240+6*rise-3*nudge,262-19*rise,tilt);
    if(feedAt!==null&&now-feedAt<1.5)fallingFood(now-feedAt);
    c.drawImage(art.near,0,0);
    if(late){
      if(night.sleeve){
        drawPaperRabbit(now-rabbitAt,putAt==null?null:now-putAt);
        drawSleeve();
      }
      const handset=phonePosition();
      const pulse=night.reminded&&!night.confirmed;
      const elapsed=now-night.reminded;
      const nudge=pulse&&!decreased.matches&&elapsed<.65?round(2*sin(elapsed*52)):0;
      const placing=phoneAt==null||decreased.matches?0:1-easeInOut((now-phoneAt)/.4);
      const x=handset.x+nudge+round(19*placing),y=handset.y-round(9*placing);
      pool(x,y+4,14,3,'#1c1428cf');
      rect('#1b172d',x-9,y-3,18,8);rect('#43344a',x-8,y+3,16,1);
      rect('#ada1a0',x-8,y-4,16,1);rect('#212038',x-9,y-3,18,6);
      rect(pulse?'#a3d5f3':'#46465d',x-7,y-3,13,5);
      rect('#8c94a4',x+7,y-1,1,2);
      if(pulse){
        rect('#e7fcff',x-6,y-2,9,2);rect('#4d869c',x-5,y+1,6,1);
        pool(x,y,20,12,'#96dfff65');
      }
    }
    if(!voice.hidden&&free())drawCoverDetail(coverAt);
    if(beat==='dark')rect('rgba(12,11,25,'+clamp(.52+age()*.48,0,1)+')',0,0,640,360);
  }
  return {tick,render,key,tap,phone,
    canLift:(x,y)=>lift()&&bagHit(x,y),
    get blocked(){return free()||lift()},
    get speaking(){return beat==='hello'||canSkipLine()}
  };
}

function drawAdult(x,y,dir,frame){
  // The same low, cream-tipped tail on both Friday nights. Reaching for
  // the shopping bag has its own two low-tail frames after the curled pair.
  if(game.visit&&frame<14)frame+=frame<12?19:21;
  c.drawImage(art.adult,frame*40,dir<0?40:0,40,40,round(x)-40,round(y)-72,80,80);
}
function drawCoat(x,y,scale=1){
  c.save();c.translate(round(x),round(y));c.scale(scale,scale);
  for(let j=0;j<85;j++){
    const w=Math.min(23,5+Math.floor(j*.9),18+Math.floor((85-j)/2));
    rect('#322135',-w,j,w*2,1);
    if(j>1&&j<82){
      rect('#765045',2-w,j,w*2-4,1);
      rect('#9e6a4b',4-w,j,w-5,1);
      rect('#b98357',4-w,j,3,1);
    }
  }
  for(const side of [-1,1]){
    rect('#482936',side*12,26,3,52);rect('#5c3840',side*14,38,2,21);
    for(let j=0;j<14;j++)rect('#e0ab6b',side*(12-j*.75)-2,10+j,5,2);
  }
  for(let j=0;j<4;j++)rect('#f3bc73',1,31+j*13,3,3);
  c.restore();
}
function oldCushion(material){
  pool(411,249,45,7,'#22132cc7');
  for(const [col,w,h,y] of [['#291832',38,12,242],['#734444',36,11,241],['#e59766',36,10,237],['#824346',31,7,237],['#b75e50',29,5,238]]){
    c.fillStyle=col;c.beginPath();c.ellipse(411,y,w,h,0,0,Math.PI*2);c.fill();
  }
  rect('#ffb782',394,246,33,2);
  if(material==='围巾'){
    rect('#36726e',387,236,16,15);rect('#6da789',387,237,14,13);
    for(let i=0;i<7;i++)rect('#b1c392',387+2*i,250,1,2+i*5%4);
    for(const y of [244,247])rect('#ffe694',387,y,15,1);
  }else{
    rect('#a53739',395,237,28,12);rect('#e58462',403,239,12,9);
    for(let i=0;i<4;i++)rect('#ffdaa2',404+i*3,240,2,1);
  }
}
function foodBag(x,y,tilt){
  c.save();c.translate(round(x),round(y));c.rotate(tilt*1.38);
  // Sealed crinkled top, folded side gussets and a broad, flat foot.
  for(let j=0;j<42;j++){
    const w=j<3?13:j<9?11+Math.floor((j-3)/2):j<29?14:15;
    rect('#452237',-w,j-20,2*w,1);
    rect('#b65a3e',2-w,j-20,2*w-4,1);
    rect('#e8924c',3-w,j-20,2*w-9,1);
    rect('#ffd477',4-w,j-20,2,1);
  }
  rect('#6c3034',-12,-19,24,3);rect('#f9af5d',-11,-19,22,1);
  rect('#924039',-14,16,28,4);rect('#632f32',-12,20,24,1);
  rect('#ec9455',-11,16,17,1);rect('#fecc75',-10,14,7,1);
  rect('#ffeaa2',-12,-9,24,19);rect('#e57e43',-12,8,25,2);
  rect('#5d3834',-6,-3,12,8);rect('#5d3834',-6,-6,3,4);rect('#5d3834',3,-6,3,4);
  for(const u of [-4,2])rect('#ffda77',u,0,2,2);
  rect('#ee8258',-1,2,2,1);c.restore();
}
function foodBowl(x,y,fill){
  pool(x,y,29,6,'#200e22dd');
  for(let i=0;i<12;i++){
    const w=16+Math.floor(i*.4);
    rect('#27223a',x-w,y-12+i,w*2,1);
    if(i<10){
      rect('#355569',x-w+2,y-12+i,w*2-4,1);
      rect('#528b90',x-w+3,y-12+i,w+7,1);
    }
  }
  rect('#a7ded1',x-16,y-14,32,5);rect('#463144',x-14,y-14,28,3);
  rect('#c6eee1',x-12,y-9,10,1);rect('#fef7c4',x-13,y-7,4,3);
  for(let j=0;j<Math.floor(27*fill);j++){
    rect(j%3?'#b66936':'#efa550',x-13+j*7%24,y-12-Math.floor(j/7)*2,4,2);
  }
}
function fallingFood(age){
  for(let j=0;j<36;j++){
    const f=(age-j*.029)/.32;
    if(f<0||f>1)continue;
    const x=266+(11+j*7%13)*f,y=247+22*f*f;
    rect('#5e302c',x,y,4,4);rect('#ffbb65',x,y,3,2);
  }
}

// At the old address the blue sign is gone; the bracket is still there.
function lateWindow(t){
  rect('#30304f',352,65,37,33);rect('#4b4a67',354,67,33,29);
  for(const x of [357,371]){
    rect('#24263e',x,69,13,16);rect('#535975',x+1,70,10,13);
  }
  rect('#242337',350,87,42,3);rect('#83889c',350,86,42,1);
  rect('#a3adb8',365,75,21,11);rect('#686e86',367,77,8,7);
  for(let j=0;j<5;j++)rect('#555475',377+j*2,77,1,7);
  const drop=(t*.61)%1;
  rect('#b2d4e7',384,90+drop*drop*36,1,2);
  fallingRain(c,t,351,62,40,47,{count:13,light:.54});
}
function foldingChair(){
  pool(160,224,51,8,'#25132a98');
  for(const [x,sign] of [[129,1],[190,-1]]){
    for(let j=0;j<30;j++){
      const u=x+sign*j*2;
      rect('#251c31',u,194+j,5,2);rect('#ac8268',u+1,194+j,2,1);
    }
  }
  for(let j=0;j<46;j++){
    const x=round(109+j*.47);
    rect('#251933',x,152+j,50,1);
    if(j>0&&j<45){
      rect('#395764',x+2,152+j,46,1);
      for(let i=0;i<5;i++)rect('#537781',x+5+8*i,152+j,6,1);
      rect('#c69771',x+1,152+j,2,1);rect('#e1ae7d',x+46,152+j,2,1);
    }
  }
  rect('#2c293c',130,197,65,8);rect('#75948a',132,197,61,5);
  rect('#a8b39a',133,197,59,2);
  rect('#50333c',157,207,7,6);rect('#ffcf93',159,209,3,2);
  chairArm();
}
function chairArm(){
  rect('#422937',153,182,5,17);rect('#a67154',154,182,2,16);
  rect('#422937',121,175,42,9);rect('#925444',122,176,40,7);
  rect('#d8935d',122,176,40,4);rect('#ffcb88',123,179,38,1);
  for(const x of [126,133,141,143,151])rect('#ffe1b5',x,176+x%3,3,1);
}
function drawPaperRabbit(since,returned){
  const slide=returned==null?easeInOut((since-.16)/.78):1-easeInOut(returned/.62);
  if(!slide)return;
  const x=round(507+30*slide),y=round(293+6*slide);
  c.save();c.translate(x,y);
  pool(2,5,15,5,'#21152ed1');
  const fold=(color,...points)=>{
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  };
  fold('#ad7870',-10,5,-4,-6,8,-2,10,6);
  fold('#ffe6b1',-10,4,-4,-6,4,4);
  fold('#d7a884',-4,-6,5,-3,8,4,4,4);
  fold('#ffedc4',4,3,1,-16,7,-7,11,-4);
  fold('#cea087',7,-7,10,-12,9,-6);
  rect('#644044',7,-5,1,1);rect('#fff2c6',-10,-1,3,3);
  c.restore();
}
