'use strict';

// One clock for the fade, the voice terminal and the door. Reading the file
// freezes it; nothing advances until the player puts the page down.
function morningVisit(entry=null){
  const file=$('file'),doctor={name:'许医生',role:'doctor'};
  const started=now,visit=session.visitRevision;
  let coatAt=null,pullAt=null,welcomed=false;
  let phase='wake',since=now,read=false,visited=false,goal=null,meeting=null;
  let sittingAt=null;
  let lookingAtDoor=false,terminalOffAt=null;
  let promptAt=now+12,trainAt=now+4,interrupted=false;
  const idle=()=>phase==='ward';
  const greeting=()=>phase==='meeting';
  const anchor={x:240,y:244};
  const chair={x:312,y:244};
  const spots=[
    {id:'desk',label:clinicText.desk,rect:[361,149,129,93],x:424,y:264},
    {id:'chair',label:clinicText.emptyChair,rect:[282,168,62,81],x:267,y:268},
    {id:'seat',label:clinicText.sit,rect:[210,168,60,81],...anchor},
    {id:'screen',label:clinicText.talk,rect:[34,110,111,110],x:146,y:257},
    {id:'door',label:clinicText.meeting,rect:[494,41,124,180],x:560,y:236},
    {id:'window',label:clinicText.window,rect:[145,15,343,154],x:177,y:226}
  ];
  function setPhase(next){
    phase=next;since=now;keys.clear();pointer=null;mouse=null;goal=null;
    // The six-years-later caption spans both sides of the scene change.
    hide({keepLine:next==='wake'});cam.manual=0;you.move=null;
  }
  function setClock(name){
    if(phase==='wake'){
      const time=document.createElement('time');
      time.dateTime='2098-11-08T09:00';
      time.textContent='2098.11.08　09:00';
      $('clock').replaceChildren(name,time);
    }else $('clock').textContent=name+'　09:00';
    $('pauseTitle').textContent=name;
  }
  function guidance(){
    const text=read?clinicText.right:clinicText.folder;
    announce(text+(canvas.clientWidth<canvas.clientHeight?clinicText.swipe:''),5);
  }
  function xu(text,secs=4.3){
    say(doctor,text,secs);
  }
  function ask(text,options){
    choose(doctor,text,options);
  }
  function chooseResponse(){
    ask(clinicText.feel,[
      [clinicText.longer,()=>xu(clinicText.lastTime)],
      [clinicText.dawn,()=>xu(clinicText.time)],
      [clinicText.nothing,()=>xu(clinicText.here)]
    ]);
  }
  function openFile(){
    hide();keys.clear();pointer=null;mouse=null;
    roomTone.play('page');file.showModal();
    file.scrollTop=0;
  }
  $('putBack').onclick=()=>closePage(file);
  file.finish=()=>{
    canvas.focus({preventScroll:true});roomTone.play('page');
    if(read)return;
    setPhase('briefing');
    face(you,{x:90});
    // Old journals already have movement and door choices on the old clock.
    if(file.returnValue==='legacy')return briefing([
      [doctor,clinicText.oldVisits,4.6],
      [doctor,clinicText.oldChange,3,2],
      [doctor,clinicText.oldRebuild,5],
      [you,clinicText.oldMeet,3.2],
      [doctor,clinicText.oldDoor,2.8],
      [doctor,clinicText.oldQuestion,3.8]
    ]);
    if(visit&&session.wardRevision)return wardConversation();
    if(visit)return briefing([
      [you,clinicText.sixYears,3],
      [you,clinicText.video,5],
      [doctor,clinicText.nextDoor,4.5],
      [doctor,clinicText.consent,5],
      [you,clinicText.sixApart,4]
    ],()=>ask(clinicText.knowsAlready,[
      [clinicText.recognize,()=>explain(true)],
      [clinicText.knows,()=>explain(false)]
    ]));
    const morning=game.dinner==='赖床'
      ?clinicText.stay
      :game.dinner==='包子'?clinicText.buns
      :game.readSign?clinicText.noodles
      :clinicText.dumplings;
    briefing([
      [you,morning,5],
      [you,clinicText.sixYears,4.8],
      [doctor,clinicText.anniversary,5.6],
      [you,clinicText.firstVisit,5.5],
      [doctor,clinicText.waiting,4],
      [you,clinicText.video,4],
      [doctor,clinicText.nextDoor,4.5],
      [doctor,clinicText.consent,6]
    ],()=>ask(clinicText.aware,[
      [clinicText.recognize,()=>explain(true)],
      [clinicText.knows,()=>explain(false)]
    ]));
  };
  function wardConversation(){
    const script=clinicText.wardTalk;
    const turns=lines=>lines.map(([who,text,duration])=>[who==='许'?doctor:you,text,duration]);
    function answer(reply){
      briefing(turns([...reply,...script.tomorrow]),()=>{
        terminalOffAt=now;
        face(you,spots[4]);
        finishBriefing();
      });
    }
    function questions(){
      ask(script.askHim,[
        [clinicText.recognize,()=>answer(script.cat(game.name))],
        [script.cameAlone,()=>answer(script.elevator)]
      ]);
    }
    briefing(turns(script.video),()=>{
      lookingAtDoor=true;face(you,spots[4]);
      briefing(turns(script.atDoor),()=>{
        hide();
        later(.65,()=>{
          lookingAtDoor=false;face(you,spots[3]);
          briefing(turns(script.sixYears),questions);
        });
      });
    });
  }
  function explain(recognizes){
    const answer=recognizes?[
      [doctor,clinicText.recognized(game.name),5.5],
      [doctor,clinicText.cat,5]
    ]:[
      [doctor,clinicText.explained,5.5],
      [you,clinicText.stairs,5],
      [doctor,clinicText.repair,2.8]
    ];
    if(visit)return briefing([
      ...(recognizes?answer.slice(0,1):answer),
      [you,clinicText.breakfast,3.2],
      [you,clinicText.remembers,2.6],
      [doctor,clinicText.newMemory,4.4],
      [doctor,clinicText.separately,4.2],
      [you,clinicText.willing,2.8],
      [doctor,clinicText.threeTimes,4]
    ]);
    briefing([...answer,
      [you,clinicText.tomorrow,5],
      [doctor,clinicText.newMemory,5.6],
      [you,clinicText.afterMeeting,4.6],
      [doctor,clinicText.decision,5],
      [doctor,clinicText.together,4],
      [you,clinicText.willing,3],
      [doctor,clinicText.asked,4],
      [doctor,clinicText.arrived,3.4]
    ]);
  }
  function briefing(lines,done=finishBriefing){
    function next(){
      if(phase!=='briefing')return;
      if(!lines.length){done();return}
      const [who,text,seconds,pause]=lines.shift();
      if(who===doctor)xu(text,seconds);
      else say(you,text,seconds);
      afterLine(seconds,()=>pause?later(pause,next):next());
      if(pause)waitForLine(()=>phase==='briefing');
    }
    next();
  }
  function arrive(){
    setPhase('briefing');interrupted=true;
    $('dark').hidden=true;$('clock').hidden=$('tools').hidden=false;
    you.x=142;you.y=297;you.pose=0;cam.x=174;cam.zoom=1.08;
    walk(you,383,266,()=>face(you,{x:90}),92);
    xu(clinicText.welcome,3.4);
    // Seeking this first line must finish the walk, not strand him halfway.
    timedLine(3.4,()=>briefing([
      [doctor,clinicText.alreadyHere,2.5],
      [you,clinicText.howLong,2.5],
      [doctor,clinicText.early,2.6],
      [you,clinicText.alsoWaited,3.6]
    ],()=>{
      setPhase('ward');face(you,spots[0]);guidance();promptAt=now+18;
    }));
  }
  function finishBriefing(){
    setPhase('ward');read=true;promptAt=now+5;
  }
  // Old saves recorded a reply immediately after closing the file.
  function restoreWardReply(index){
    if(phase!=='briefing'&&!(idle()&&read))return false;
    finishBriefing();
    if(index===1)approachSpot(spots.find(s=>s.id==='seat'));
    return true;
  }
  function inspect(spot){
    goal=null;
    if(spot.id==='seat'){
      face(you,chair);posture(you,7);
      if(read)say(you,clinicText.coldChair);
      return;
    }
    orient(you,0,-1);
    switch(spot.id){
      case 'desk':openFile();break;
      case 'chair':
        face(you,chair);
        if(game.dinner==='沙县小吃'){
          say(you,game.readSign?clinicText.bite:clinicText.wontForget,5);
        }else if(game.dinner==='包子')say(you,clinicText.filling,5);
        else say(you,clinicText.sleepIn,5);
        break;
      case 'window':
        trainAt=now+.4;
        say(you,life.memory.windows?clinicText.firstTrain:clinicText.stopped,4);
        break;
      case 'screen':
        face(you,{x:90});
        if(read)xu(clinicText.readyLater);
        else chooseResponse();
        break;
      case 'door':
        if(!read){xu(clinicText.readFirst);return}
        ask(clinicText.ready,[
          [clinicText.push,openDoor],
          [clinicText.wait,()=>{
            if(visit)walk(you,547,254,()=>orient(you,0,-1),46);
            xu(clinicText.okay,2);
          }]
        ]);
        break;
    }
  }
  function hitSpot(x,y){
    return spots.find(({rect:[u,v,w,h]})=>x>=u&&x<=u+w&&y>=v&&y<=v+h);
  }
  function nearestSpot(){
    return spots.reduce((best,s)=>nearby(you,s)<nearby(you,best)?s:best);
  }
  function approachSpot(spot){
    keys.clear();cam.manual=0;goal=spot;interrupted=true;promptAt=now+11;
    const tx=spot.x,ty=spot.y;
    walk(you,tx,ty,()=>inspect(spot),105);
  }
  function openDoor(){
    setPhase('opening');roomTone.play('slide');
    later(.48,()=>walk(you,561,192,null,53));
  }
  function meet(){
    if(visited)return;
    visited=true;hide();
    // Old journals may already have an answer just .55 s after tapping.
    if(session.shortApproach){
      walk(you,244,247,seat,62);return;
    }
    if(simplifiedStaging()){
      walk(you,244,247,()=>{
        face(you,lin);you.bend=null;
        seat();
      },78);
      return;
    }
    if(visit){
      walk(you,214,254,()=>{
        face(you,lin);you.pose=2;you.reach=pullAt=now;
        later(.2,()=>roomTone.play('fabric'));
        later(.55,()=>walk(you,244,254,()=>{
          orient(you,0,1);
          later(.17,()=>{
            face(you,lin);sittingAt=now;posture(you,7);
            roomTone.play('fabric');later(.55,seat);
          });
        },68));
      },78);
      return;
    }
    walk(you,244,254,()=>{
      face(you,lin);
      sittingAt=now;
      later(.16,()=>{roomTone.play('fabric');posture(you,7)});
      later(.65,seat);
    },86);
  }
  function seat(checkpoint=null){
    you.pose=7;face(you,lin);
    meeting=firstMeeting({xu,ask,doctor,drawVisitor,drawCoat,checkpoint,atTable(photo,lines,playTake,editAgain,start){
      const first=meeting;
      first.dispose();
      meeting=secondMeeting({xu,ask,doctor,drawVisitor,photo,lines,playTake,start,
        train(){trainAt=now;roomTone.play('train')},
        revise(){meeting=first;editAgain()}});
    }});
    if(checkpoint)meeting.jump(checkpoint);
  }
  function enterMeeting(skipEntrance=false){
    setPhase('meeting');setClock(clinicText.meeting);chapter(clinicText.meeting,'09:00');promptAt=now+7.6;
    canvas.setAttribute('aria-label',clinicText.meetHint);
    // Reset the camera under the doorway light. Otherwise on a phone the
    // whole entrance happens offscreen while it pans back from the ward.
    you.x=session.shortApproach?174:106;you.y=session.shortApproach?273:283;
    you.pose=0;you.bend=null;orient(you,1,0);
    cam.x=canvas.clientWidth<canvas.clientHeight?178:243;cam.y=192;cam.zoom=1.17;
    lin.x=355;lin.y=247;lin.pose=7;lin.dir=-1;lin.move=null;lin.grin=0;
    lin.bend=null;
    if(visit){
      lin.drowsy=!skipEntrance;lin.tucked=false;
      if(!skipEntrance){
        later(.82,()=>{lin.drowsy=false});
        if(session.meetingRevision){
          let turn=0;
          function greet(){
            if(turn===meetingText.doorway.length)return collectCoat();
            const [who,text,duration,pause,cue]=meetingText.doorway[turn++];
            if(cue==='笑')lin.grin=now+duration;
            say(who,turn===1?callPlayer(text):text,duration);
            if(pause)timedLine(duration+pause,greet);
            else afterLine(duration+.22,greet);
          }
          later(1.05,()=>{face(lin,you);posture(lin,0);roomTone.play('fabric')});
          later(1.78,greet);
        }else later(1.18,collectCoat);
        function collectCoat(){
          walk(lin,288,248,()=>{
            lin.pose=2;lin.reach=now;
            later(.18,()=>{coatAt=now;roomTone.play('fabric')});
            later(.48,()=>{
              walk(lin,355,247,()=>{
                face(lin,you);posture(lin,7);
                later(.55,()=>{
                  welcomed=true;promptAt=now+6.5;
                  if(session.meetingRevision)say(lin,meetingText.seat,2.4);
                });
              },87);
              face(lin,you);
            });
          },75);
        }
      }
    }
    if(skipEntrance)return;
    if(session.shortApproach)walk(you,222,271,()=>face(you,lin),48);
    else later(.22,()=>walk(you,181,278,()=>face(you,lin),55));
  }
  function readyToSit(){return visit?welcomed:now-since>1.95}
  function canSit(x,y){
    return !visited&&readyToSit()&&y>138&&y<267&&
      (abs(x-lin.x)<43||(abs(x-244)<36&&y>170));
  }
  function wake(){
    setPhase('ward');
    $('dark').hidden=true;$('clock').hidden=$('tools').hidden=false;
    xu(clinicText.welcome,3.3);
    waitForLine(()=>idle()&&!interrupted);
  }
  function tap(x,y){
    if(talk()&&!meeting?.touchable)return;
    if(meeting){meeting.tap(x,y);return}
    if(y<0||y>360)return;
    if(greeting()){
      if(canSit(x,y))meet();
      return;
    }
    if(!idle())return;
    const spot=hitSpot(x,y);
    if(spot)approachSpot(spot);
    else if(y>178){
      keys.clear();cam.manual=0;goal=null;
      walk(you,clamp(x,67,578),clamp(y,255,317),null,116);
    }
  }
  function key(code){
    if(meeting){meeting.key(code);return}
    if(talk()){answers.querySelector('button')?.focus();return}
    if(greeting()){
      if(!directions.includes(code)&&readyToSit())meet();
      return;
    }
    if(!idle())return;
    if(directions.includes(code)){
      keys.add(code);goal=null;you.move=null;posture(you,0);cam.manual=0;
    }else approachSpot(nearestSpot());
  }
  function move(dt){
    if(!keys.size||talk())return;
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const dy=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    if(!dx&&!dy)return;
    const step=dt*114/Math.hypot(dx,dy);
    orient(you,dx,dy);
    const x=clamp(you.x+step*dx,67,578);
    const y=clamp(you.y+step*dy,(x>145&&x<207)||x>506?225:255,317);
    stride(you,Math.hypot(x-you.x,y-you.y));you.x=x;you.y=y;
  }
  function update(dt){
    const age=now-since;
    if(phase==='wake'&&age>=1.65){
      wake();
    }else if(phase==='briefing'&&visit){
      updateActor(you,dt);
    }else if(idle()){
      move(dt);updateActor(you,dt);
      if(!interrupted&&age>3.4){
        interrupted=true;
        xu(clinicText.memory,5.6);
      }
      if(!goal&&!talk()&&voice.hidden&&now>promptAt){
        guidance();promptAt=now+26;
      }
    }else if(phase==='opening'){
      updateActor(you,dt);
      if(age>1.55)enterMeeting();
    }else if(greeting()){
      updateActor(you,dt);
      if(sittingAt!==null&&!meeting)you.y=254-7*easeInOut((now-sittingAt)/.32);
      if(meeting||visit)updateActor(lin,dt);
      if(!session.meetingRevision&&!visited&&readyToSit()&&speaker!==lin){
        say(lin,clinicText.greeting,5.5);
        waitForLine(()=>!visited&&now<expires);
      }
      if(!visited&&readyToSit()&&age>7.6&&now>promptAt){
        announce(clinicText.sitHint,5);promptAt=now+20;
      }
    }
  }
  function camera(dt){
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
    const ease=decreased.matches?1:1-Math.exp(-dt*4);
    const shot=meeting?.camera();
    const entrance=easeInOut((now-since-.15)/1.65);
    const zoom=greeting()?(shot?.zoom??(visited?1.54:1.17+.17*entrance)):
      phase==='opening'?1.15+.34*easeInOut((now-since)/1.55):1+.35*clamp(1-(now-started)/5,0,1);
    cam.zoom+=(zoom-cam.zoom)*ease;
    const framing=greeting()&&!meeting?clamp((244-you.x)/63,0,1):0;
    cam.w=Math.max(shot?.minWidth??(226+22*framing),Math.min(640,360*ratio)/cam.zoom);cam.h=cam.w/ratio;
    let center=you.x+(you.x>260&&you.x<315?58:40);
    if(greeting()){
      const start=ratio<1?178:243;
      center=shot?.x??(visited?294-26*framing:start+(268-start)*entrance);
    }
    else if(phase==='opening')center=560;
    else if(lookingAtDoor)center=(you.x+spots[4].x)/2;
    else if(goal)center=(goal.x+you.x)/2;
    else if(you.x>510)center=you.x;
    if(cam.manual<now||goal||you.move||!idle())cam.x+=(center-cam.x)*ease;
    cam.x=clamp(cam.x,cam.w/2,640-cam.w/2);
    const focus=cam.h>360?180:phase==='opening'?154:greeting()&&!visited?192:180;
    cam.y+=((shot?.y??focus)-cam.y)*ease;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
  }
  function drawWard(t){
    c.drawImage(greeting()?art.meeting:art.ward,0,0);
    if(greeting()&&session.meetingRevision){
      if(game.clinicRain!=null){
        c.save();c.beginPath();
        for(const x of [117,157,243,329,415,501])c.rect(x,29,x===117?34:x===501?45:80,139);
        c.clip();c.globalAlpha=easeInOut((now-game.clinicRain)/1.8);
        rect('#344c7355',117,29,430,139);
        fallingRain(c,t,117,29,430,139,{count:111,wind:-.12,light:.78});
        windowRain(c,t,117,29,430,139,48);
        c.restore();
      }
      // Both visits take place on the same morning.
      rect('#698296',388,168,16,2);
      rect('#4b687c',388,153,16,14);rect('#4b687c',390,151,12,18);
      rect('#e4eff1',390,154,12,12);rect('#e4eff1',392,153,8,14);
      rect('#445266',395,game.reunionStarted?160:155,1,6);rect('#445266',392,160,5,1);
      rect('#db875b',395,159,2,2);
    }
    if(!greeting()){
      const speaking=speaker===doctor&&!voice.hidden;
      for(let i=0;i<17;i++){
        const v=speaking?round(2+6*abs(sin(i*7+t*3)*sin(t*7+i))):1;
        rect('#94e3f1',58+i*4,154-v,2,v*2);
      }
      if(terminalOffAt!==null&&!speaking){
        c.save();
        c.globalAlpha=decreased.matches?1:easeInOut((now-terminalOffAt)/.45);
        rect('#14293cef',47,120,88,54);
        c.restore();
      }
      if(!read&&phase!=='briefing')pool(429,181,32,19,'rgba(255,213,130,'+(.34+.14*sin(t*2))+')');
      rect(read?'#84ffe1':'#e1ab75',497,137,6,4);
      if(read)pool(501,140,14,15,'#62fddc64');
      if(phase==='opening'){
        const shift=round(43*easeInOut((now-since)/.85));
        rect('#e3f6ff',519,50,85,160);
        if(shift<42){
          c.drawImage(art.ward,519+shift,50,42-shift,160,519,50,42-shift,160);
          c.drawImage(art.ward,561,50,43-shift,160,561+shift,50,43-shift,160);
        }
        if(shift){
          c.save();c.beginPath();c.moveTo(561-shift,210);c.lineTo(561+shift,210);
          c.lineTo(561+shift*1.8,360);c.lineTo(561-shift*3.5,360);
          const beam=c.createLinearGradient(0,210,0,360);
          beam.addColorStop(0,'#fffdeac9');beam.addColorStop(1,'#fffdea00');
          c.fillStyle=beam;c.fill();c.restore();
          pool(562,146,shift*2,135,'#ecfbffd4');
        }
      }
    }
    for(let i=0;i<32;i++){
      const v=(t*4+i*11)%132;
      rect('#fffcdb99',163+(i*83)%288+sin(i+t*.38)*9,33+v,1,1);
    }
    const progress=(now-trainAt)/4;
    if(!decreased.matches&&progress>=0&&progress<=1){
      c.save();c.beginPath();c.rect(146,127,337,15);c.clip();
      const head=round(495-progress*525);
      for(let i=0;i<4;i++){
        const x=head+i*43;
        rect('#526987',x,132,42,10);rect('#ebd8c7',x+1,132,41,2);
        for(let j=3;j<39;j+=7)rect('#ffe4b8',x+j,135,5,3);
      }
      for(let x=greeting()?151:219;x<480;x+=86)c.drawImage(greeting()?art.meeting:art.ward,x,127,6,15,x,127,6,15);
      c.restore();
    }
    if(greeting()&&visit&&!meeting){
      // Each chair has its own patch of sunlit floor on the atlas.
      if(pullAt!==null){
        const age=now-pullAt;
        const shift=round(9*(easeInOut((age-.12)/.4)-easeInOut((age-.65)/.48)));
        if(shift){
          // Keep the graded wall and floor around the chair intact.
          c.drawImage(art.chair,44,96,40,76,235,174,40,76);
          c.drawImage(art.chair,51,172,30,18,242,250,30,18);
          c.drawImage(art.chair,84,0,84,95,191-shift,174,84,95);
        }
      }
      if(coatAt===null)drawCoat(false);
    }
    if(meeting)meeting.draw(t);
    else for(const person of greeting()?[lin,you]:[you])drawVisitor(person,t);
    if(greeting()&&visit&&!meeting&&coatAt!==null)drawCoat(true);
    const age=now-since;
    if(phase==='opening'||(greeting()&&!visited)){
      const alpha=greeting()?1-easeInOut(age/.66):easeInOut((age-.94)/.59);
      if(alpha>0)rect('rgba(227,246,255,'+alpha+')',0,0,640,360);
    }
    present();
  }
  function drawCoat(held=true,leaving=false){
    if(!visit)return;
    if(!held){
      c.drawImage(art.chair,84,96,36,40,234,173,36,40);
      return;
    }
    const lifted=coatAt===null?1:easeInOut((now-coatAt)/.35);
    const bend=lin.bend;
    let fold=held&&lin.pose===7?1:0;
    if(held&&bend?.chair){
      const seated=easeInOut((now-bend.at)/(bend.duration??.4));
      fold=bend.rising?1-seated:seated;
    }
    const side=leaving?27:-27;
    const x=round(252+(lin.x+side*(1-fold)-6*fold-252)*lifted);
    const y=round(193+(lin.y-26-4*fold-193)*lifted-6*sin(Math.PI*lifted));
    // The hanging coat belongs to the chair. When carried, show a folded
    // bundle at her side, then settle the same silhouette across her lap.
    const w=round(36+(25+17*fold-36)*lifted);
    const h=round(40+(29-10*fold-40)*lifted);
    c.save();
    c.translate(x,y);
    c.rotate((leaving?.13:-.13)*lifted*(1-fold));
    c.globalAlpha=1-lifted;
    c.drawImage(art.chair,84,96,36,40,-w/2,-h/2,w,h);
    c.globalAlpha=lifted;
    c.drawImage(art.chair,120,96,44,24,-w/2,-h/2,w,h);
    c.restore();
  }
  function drawVisitor(person,t){
    if(person.pose!==7)pool(person.x,person.y,28,7,'#1e3349bb');
    // The seated sprites don't change direction with the walk cycle.
    const turned=game.saturday&&person===you&&person.pose===7&&person.dir<0;
    if(turned){c.save();c.translate(2*person.x,0);c.scale(-1,1)}
    drawPerson(person,t);
    if(turned)c.restore();
  }
  function overlay(){
    if(now>=expires)voice.hidden=true;
    if(now>=showHintUntil)hint.hidden=true;
    let active=null;
    if((!talk()||meeting?.touchable)&&mouse&&!pointer){
      const {x,y}=project(mouse.x,mouse.y);
      if(idle())active=hitSpot(x,y);
      else if(meeting)active=meeting.target(x,y);
      else if(greeting()&&canSit(x,y))active={label:clinicText.sit};
      if(active)position(hover,x,y-12);
    }
    if(!active&&idle()&&keys.size){
      const s=nearestSpot();
      if(nearby(you,s)<51){active={label:'E　'+s.label};position(hover,you.x,you.y+32)}
    }
    hover.hidden=!active?.label;
    if(active)hover.textContent=active.label;
    canvas.style.cursor=active?'pointer':'crosshair';
  }
  function tick(dt){
    update(dt);
  }
  function render(dt){
    camera(dt);drawWard(decreased.matches?1:now);overlay();
  }

  setPhase('wake');chapter(clinicText.ward,'09:00');
  game.ending=false;events=[];cam.x=280;cam.zoom=1.35;
  you.x=anchor.x;you.y=anchor.y;you.pose=7;you.dir=1;you.bend=null;
  $('night').classList.add('dawn');
  setClock(clinicText.ward);
  $('roomTip').hidden=true;
  $('controls').textContent=clinicText.controls;
  canvas.setAttribute('aria-label',clinicText.morning+$('controls').textContent);
  if(visit&&(!entry||entry==='ward'))arrive();
  else if(entry==='ward')wake();
  else if(entry==='meeting'){
    // Preview the actual doorway and walk-in, not the already seated pair.
    read=true;you.x=560;you.y=236;you.pose=0;orient(you,0,-1);
    openDoor();
  }else if(entry){
    enterMeeting(true);
    visited=true;you.x=244;you.y=247;
    seat(entry);
  }
  return {tick,render,tap,key,restoreWardReply,dispose:()=>meeting?.dispose(),
    get blocked(){return (session.meetingRevision&&greeting()&&!visited&&welcomed)||meeting?.blocked},
    get finale(){return phase==='briefing'||(greeting()&&visited)}};
}
