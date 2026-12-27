'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false});
const clamp=(n,min,max)=>Math.min(max,Math.max(n,min));
function easeInOut(f){
  const u=clamp(f,0,1);
  return u*u*(3-2*u);
}
const {round,abs,sin}=Math;
const decreased=matchMedia('(prefers-reduced-motion: reduce)');
const art={},cam={x:320,y:180,w:640,h:360,zoom:1,manual:0},keys=new Set();
const pause=$('rest'),voice=$('voice'),answers=$('answers'),hint=$('hint'),hover=$('hover');
const nearby=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const box={x:394,y:266};
let now=0,game,home,clinic,life,you,lin,cat,actors,events=[],speaker,expires=0,showHintUntil=0;
let lineAdvance=null,lineSince=0,lineWait=null,seekingLine=false;
let lineFrame=0,lineDeadline=Infinity,revealedFrame=-Infinity,fastToggle=false;
const clickAdvanceDelay=.25;
const manualDialogue=()=>session.frame>=session.manualDialogueFrame;
const advanceReady=(frame=lineFrame)=>(session.frame-Math.max(frame,revealedFrame))*stepSeconds>=clickAdvanceDelay;
let pointer=null,mouse=null,muted=false,last=0,acc=0;
const talk=()=>!answers.hidden||!$('naming').hidden;
const reading=()=>$('records').open||$('review').open||$('historyFile').open;
const paused=()=>session.title||menuOpen()||$('file').open||reading()||document.hidden;
const nightLabels=['pauseTitle','controls','clock'].map(id=>$(id).innerHTML);
const roomLabel=canvas.getAttribute('aria-label');
function later(delay,fn){
  const event={time:now+delay,fn};
  events.push(event);return event;
}
function setLineAdvance(fn=null){
  lineAdvance=fn;lineWait=null;lineDeadline=Infinity;
}
// Some lines share their duration with movement, cuts or sound cues. Move
// the story clock to the next beat instead of just hiding their speech bubble.
function waitForLine(pending){
  lineWait=pending;lineSince=now;
}
function timedLine(delay,fn){
  const event=later(delay,fn);
  waitForLine(()=>events.includes(event));
  lineDeadline=event.time;
}
function seekLine(pending){
  // The elapsed frames are already part of the journal. Replaying a second
  // skip action would jump twice. Bound this to one short dialogue beat.
  const limit=session.frame+Math.ceil(10/stepSeconds);
  runLog.note('操作',reading()?'推进记录':'推进定时对白');
  seekingLine=true;
  try{
    while(pending()&&session.frame<limit)advance();
  }finally{seekingLine=false}
  if(reading())recordClock?.(0);
  else renderWorld(stepSeconds);
  renderSpeech();
  autoSave();
}
function afterLine(delay,fn){
  const event=later(delay,fn);
  setLineAdvance(()=>{
    const i=events.indexOf(event);
    if(i<0)return;
    events.splice(i,1);fn();
  });
  lineDeadline=event.time;
}
function canSkipLine(){
  if(lineWait?.())return true;
  return !voice.hidden&&expires>now&&(!talk()||game.toy)&&(lineAdvance!==null||Number.isFinite(expires));
}
function skipLine(){
  if(!canSkipLine())return;
  // A legacy skipLine action dismissed only the bubble. Keep that behaviour
  // when rebuilding saves made before the timed beats were skippable.
  if(!session.restoring&&lineWait?.()&&!manualDialogue()){
    const pending=lineWait;
    seekLine(()=>lineWait===pending&&pending());
    return;
  }
  logAction('skipLine');
  const next=lineAdvance;
  voice.hidden=true;setLineAdvance();
  next?.();
}
function readNextLine(){
  if(reading()){
    const clock=recordClock,cue=clock?.cue;
    if(cue==null)return;
    logAction('readNext');
    seekLine(()=>recordClock===clock&&clock.cue===cue);
  }else if(lineWait?.()){
    const pending=lineWait;
    logAction('readNext');
    seekLine(()=>lineWait===pending&&pending());
  }else skipLine();
}
function dialogueHold(){
  if(seekingLine||actCard||(!recordClock&&!$('phonePanel').hidden))return false;
  if(reading())return recordDialogueHold();
  return lineFrame>=session.manualDialogueFrame&&!voice.hidden&&!talk()&&canSkipLine()&&
    now+stepSeconds+.0001>=Math.min(expires,lineDeadline);
}
function actor(x,y,dir){return {x,y,dir,heading:dir<0?1:3,move:null,pose:0,walk:0,grin:0}}
function resetWorld(){
  fastToggle=false;$('toggleFast').setAttribute('aria-pressed','false');revealedFrame=-Infinity;
  actCard=null;$('actCard').hidden=true;
  $('endingText').hidden=true;$('endingText').replaceChildren();
  acc=0;recordClock=null;shotBlend=null;
  $('phoneAlert').hidden=$('phonePanel').hidden=true;
  delete $('phonePanel').dataset.visit;delete $('phoneAlert').dataset.visit;
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  $('review').classList.remove('folding');$('pastBody').className='';
  delete $('review').dataset.stage;delete $('phonePanel').dataset.calendar;
  $('chapter').hidden=true;
  now=0;events=[];keys.clear();hide();pointer=null;mouse=null;
  clinic?.dispose();clinic=null;
  $('statement').value='';$('verbatim').textContent='';
  $('night').classList.remove('dawn');
  $('roomTip').hidden=true;
  ['pauseTitle','controls','clock'].forEach((id,i)=>$(id).innerHTML=nightLabels[i]);
  canvas.setAttribute('aria-label',roomLabel);
  game={intro:true,visits:{},name:'',bed:'',sleeping:false,sniff:false,light:true,fridge:false,
    record:false,dinner:'',handle:null,toy:null,nextTrain:4,train:-10,ending:false,
    touched:false,ready:false,goal:0,lastAction:0,fidget:0};
  const narrow=session.narrow;
  you=actor(narrow?224:105,269,1);lin=actor(340,275,-1);lin.pose=3;
  cat=actor(narrow?269:180,267,1);
  life=linEvening();
  actors=[you,lin,cat];cam.x=narrow?285:320;cam.zoom=1;cam.manual=0;
  $('dark').hidden=true;$('nightline').textContent='';
  $('sixYearsLater').querySelector('time').hidden=false;
  $('clock').hidden=$('tools').hidden=false;
  $('nickname').value='';roomTone.music(false);
  home=walkHome();
}
function enterRoom(knockGap,readSign,discover=false){
  home=null;now=0;keys.clear();hide();pointer=null;mouse=null;
  game.knockGap=knockGap;game.readSign=readSign;
  const narrow=session.narrow;
  cam.x=narrow?285:320;cam.y=180;cam.manual=0;
  roomTone.place('room');
  chapter(roomText.place,'22:47');
  $('controls').textContent=roomText.controls;
  $('roomTip').hidden=false;
  canvas.setAttribute('aria-label',roomText.room+$('controls').textContent);
  $('clock').querySelector('span').textContent='22:47';
  if(discover){
    home=kittenArrival();
    return;
  }
  roomTone.play('door');
  announce(narrow?roomText.mobile:roomText.explore,7);
  say(lin,roomText.closeDoor,3.9);
  later(.45,()=>{if(game.intro)walk(cat,287,258,null,115)});
  afterLine(3.9,()=>{
    if(!game.intro)return;
    say(lin,roomText.followed,4.5);
    afterLine(4.5,()=>{
      if(!game.intro)return;
      roomTone.play('cat');cat.grin=now+.7;
      say(cat,roomText.meow,1.2);
      afterLine(1.2,()=>{
        if(!game.intro)return;
        say(you,roomText.witness,2.8);
        afterLine(2.8,()=>{game.intro=false});
      });
    });
  });
}
function announce(text,duration=3.6){
  hint.textContent=text;hint.hidden=!text||talk();showHintUntil=now+duration;
}
function hide({keepLine=false}={}){
  actionNote.hidden=true;
  answers.hidden=true;answers.replaceChildren();$('naming').hidden=true;
  delete answers.dataset.prompt;
  hint.hidden=true;hover.hidden=true;
  if(!keepLine){voice.hidden=true;speaker=null;setLineAdvance()}
  else if(expires===Infinity)expires=now+4.3;
}
const isLinSpeaker=who=>who===lin||who===roomText.lin;
function speakerName(who){
  if(isLinSpeaker(who))return roomText.lin;
  if(typeof who==='string')return who;
  if(who===you)return '你';
  if(who===cat)return game.name||roomText.cat;
  return who.name;
}
function speakerTone(who,name){
  if(who===cat)return 'cat';
  if(isLinSpeaker(who))return 'lin';
  if(name===roomText.lin||name===historyText.linAudio)return 'lin';
  if(who===you||name==='我'||name==='你')return 'player';
  if(who?.role==='doctor'||name===historyText.doctor||name===historyText.doctorAudio)return 'doctor';
  return 'neutral';
}
function say(who,text,seconds=4.3,name=speakerName(who)){
  text=text.replace(/\n[ \t]+/g,'\n');
  runLog.note('对白',text.replaceAll('\n',' '));
  // Both script labels refer to the same on-screen protagonist.
  speaker=typeof who==='string'?(isLinSpeaker(who)?lin:you):who;
  lineSince=now;lineFrame=session.frame;expires=now+seconds;
  voice.hidden=false;voice.dataset.who=name;voice.dataset.speaker=speakerTone(who,name);
  voice.removeAttribute('data-next');
  typewriter.start(voice,text,seconds);
  rememberLine(name,text,voice);
  setLineAdvance();
}
function renderSpeech(){
  if(reading()){
    const caption=recordCaption();
    typewriter.draw(caption);
    caption.toggleAttribute('data-dialogue-next',manualDialogue()&&recordClock?.cue!=null&&
      !typewriter.current(caption)&&advanceReady(recordClock.cue));
    return;
  }
  if(voice.hidden)return;
  typewriter.draw(voice);
  voice.toggleAttribute('data-next',!typewriter.current(voice)&&(manualDialogue()?advanceReady():now>=lineSince+clickAdvanceDelay)&&canSkipLine());
}
function revealLine(el){
  logAction('reveal');
  revealedFrame=session.frame;
  typewriter.finish(el);
  renderSpeech();
}
function choose(who,text,options){
  hide();say(who,text,Infinity);
  showAnswers(options);
}
function confirmEnding(route,proceed,reconsider){
  // Journals already past this choice must not see new buttons on replay.
  if(session.frame<session.endingConfirmFrame){proceed();return}
  const {thought,other}=endingConfirmText[route];
  choose('我',thought,[[endingConfirmText.yes,proceed],[other,reconsider]]);
  answers.dataset.prompt='ending-confirm';
  hint.textContent=endingConfirmText.notice;
  hint.hidden=false;showHintUntil=Infinity;
}
function showAnswers(options){
  answers.hidden=false;
  setLineAdvance();
  for(const [label,fn] of options){
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{
      if(!b.isConnected)return;
      hide();game.lastAction=now;canvas.focus({preventScroll:true});fn();
    };
    answers.append(b);
  }
}
function meow(){
  roomTone.play('cat');cat.grin=now+.7;
  if(!talk()&&voice.hidden)say(cat,roomText.meow,1.4);
}
function smile(text){lin.grin=now+1.8;say(lin,text)}
// The chair and floor have different knee heights. Play the same four
// weight-shift frames backwards when getting up, before the first stride.
function posture(a,pose){
  const rising=a.pose>=3&&pose<3;
  if(rising||(a.pose<3&&pose>=3)){
    a.bend={at:now,rising,chair:(rising?a.pose:pose)===7,dir:a.dir};
  }
  a.pose=pose;
}
function walk(a,x,y,then,speed=97){
  const relaxed=relaxedPacing();
  if(relaxed&&a===you)speed=Math.min(speed,106);
  a.move={x,y,then,speed};
  if(a!==cat){
    posture(a,0);
    if(a.bend?.rising&&now===a.bend.at){
      const duration=nearby(a,a.move)/speed;
      const hold=relaxed&&a===you ? .24 : Math.min(.32,duration*.48);
      if(hold>0){
        a.bend.duration=hold;
        a.move.hold=hold;
        // Only the old timing compresses the walk to offset standing up.
        if(!relaxed||a!==you)a.move.speed*=duration/(duration-hold);
      }
    }
  }
  orient(a,x-a.x,y-a.y);
}
function updateActor(a,dt){
  if(!a.move)return;
  const m=a.move,dx=m.x-a.x,dy=m.y-a.y,d=Math.hypot(dx,dy);
  if(m.hold>0){
    const pause=Math.min(dt,m.hold);
    dt-=pause;m.hold-=pause;
    if(dt<=0)return;
  }
  if(d<=dt*m.speed){
    a.x=m.x;a.y=m.y;a.move=null;
    if(m.then)m.then();
    return;
  }
  const step=dt*m.speed;
  a.x+=dx*step/d;a.y+=dy*step/d;
  if(a===cat)a.walk+=step/9;
  else stride(a,step);
}
// Direction order: north, west, south, east. Keep a horizontal sign for props.
function orient(a,dx,dy){
  if(dx)a.dir=dx<0?-1:1;
  a.heading=abs(dy)>abs(dx)?(dy<0?0:2):(a.dir<0?1:3);
}
function face(a,b){orient(a,b.x-a.x,0)}
function stride(a,pixels){
  const lastStep=Math.floor(a.walk/4);
  a.walk+=pixels/10;
  if(Math.floor(a.walk/4)!==lastStep)roomTone.play('walk');
}
function canReact(){return !game.ending&&!talk()&&!game.handle&&!game.intro&&!game.nest&&!game.roomBeat}
function closeCold(byLin){
  game.fridge=false;roomTone.play('door');
  if(byLin){
    lin.pose=2;orient(lin,1,0);lin.reach=now;
    if(eveningEnabled()){game.fridgeClosedBy='lin';return}
    if(voice.hidden){
      if(!life.memory.closed)game.fridgeJoke=true;
      smile(life.memory.closed?roomText.promised:roomText.coolCity);
    }
  }
}
function ambient(){
  if(now>game.nextTrain){
    game.nextTrain=now+23+storyRandom()*12;game.train=now;
    roomTone.play('train');
  }
  if(game.nest||game.roomBeat||game.solo)return;
  if(eveningEnabled()&&vinylTick())return;
  if(game.nestPending&&canSettleKitten()){settleKitten();return}
  life.tick();
}
// A slack yarn toy. The kitten stalks a moving tip and pounces when it stops.
function startToy(){
  game.toy={x:cat.x+35,y:295,caught:0,misses:0,next:now+.3};
  posture(you,4);life.startPlaying();
  say(lin,roomText.dizzy,3.2);
  announce(roomText.toyHint,4);
  answers.hidden=false;
  setLineAdvance();
  const put=document.createElement('button');put.textContent=roomText.putAway;
  put.onclick=stopToy;answers.append(put);
}
function aim(x,y,takeBack=false){
  const toy=game.toy;
  if(!revisedHome()&&kittenNames()&&!toy.offered&&cat.move&&nearby(cat,toy)<40&&Math.hypot(x-cat.x,y-cat.y)>56){
    // Count a near miss once, not each pointermove of the same sweep.
    if(now>=(toy.retryAt??0)){
      toy.misses++;toy.retryAt=now+.52;
      if(toy.misses===2){
        cat.move=null;face(cat,lin);toy.next=now+1.6;
      }
    }
  }
  // Let Lin finish her turn even if the pointer is still drifting.
  if(revisedHome()&&toy.take!=null&&!takeBack)return;
  toy.lastAim=now;toy.take=null;
  if(!revisedHome()&&toy.next===Infinity&&Math.hypot(x-cat.x,y-cat.y)>22)toy.next=now+.16;
  toy.x=clamp(x,153,406);toy.y=clamp(y,236,311);
}
function stopToy(){
  game.toy=null;cat.move=null;life.endPlaying();hide();game.lastAction=now;canvas.focus();
  if(kittenNames()&&!game.name){discussKitten();return}
  if(!game.name)choose(lin,(life.memory.sharedToy?roomText.chasing:roomText.goodAtIt)+roomText.nameIt,[
    [roomText.iName,nameIt],[roomText.youName,()=>named(roomText.friday)],[roomText.think,()=>say(lin,roomText.early)]
  ]);
  else smile(roomText.stopPlaying(game.name));
}
function playToy(){
  const toy=game.toy;
  if(!toy)return;
  life.play(toy);
  if(toy.take==null)face(you,toy);
  if(revisedHome()){
    // The feather follows the mouse. The kitten commits to a stride, then
    // to one landing spot; moving the feather cannot restart the jump.
    const distance=nearby(cat,toy);
    if(toy.next===Infinity&&distance>24)toy.next=Math.max(now+.18,cat.caughtAt+.6);
    if(now<toy.next)return;
    if(toy.jump!=null){
      if(now-toy.jump<.28||cat.move)return;
      toy.jump=null;
      if(distance>=19){
        toy.misses++;toy.next=now+.42;toy.retryAt=now+.32;
        if(toy.misses===2&&!toy.offered){face(cat,lin);toy.next=now+1.35}
        return;
      }
    }else if(distance<=46){
      toy.jump=now;
      walk(cat,toy.x,toy.y,null,Math.max(1,distance/.28));
      return;
    }else{
      if(!cat.move||now>=toy.turnAt){
        walk(cat,toy.x,toy.y,null,124);toy.turnAt=now+.32;
      }
      return;
    }
  }else{
    if(now<toy.next)return;
    if(nearby(cat,toy)>=17){
      if(!cat.move||nearby(cat.move,toy)>14)walk(cat,toy.x,toy.y,null,132);
      return;
    }
  }
  cat.move=null;roomTone.play('fabric');cat.caughtAt=now;
  toy.caught++;toy.next=Infinity;
  if(toy.caught===1)smile(roomText.caught);
  if(toy.caught===3)smile(roomText.twoNights);
}
function drawToy(){
  const t=game.toy,holder=t.take==null?you:lin;
  const x=holder.x+holder.dir*13,y=holder.y-29;
  const swing=holder===lin&&!decreased.matches?sin((now-t.take)*6)*6:0;
  const tip=x+holder.dir*(abs(lin.x-you.x)<74?7:25)+swing;
  c.strokeStyle='#ffd982';c.beginPath();c.moveTo(x,y);c.lineTo(tip,y-35);c.stroke();
  c.strokeStyle='#f59a73';c.beginPath();c.moveTo(tip,y-35);
  c.quadraticCurveTo(t.x-9,t.y-3,t.x,t.y);c.stroke();
  rect('#823349',t.x-4,t.y-3,9,8);rect('#ff8069',t.x-3,t.y-3,7,6);rect('#ffd982',t.x-2,t.y-3,3,2);
}
function setBed(what){
  if(nestEnabled()){prepareNest(what);return}
  game.bed=what;roomTone.play('fabric');
  if(what==='围巾')smile(roomText.scarf);
  else smile(roomText.blanket);
  settle();
}
function settle(){
  if(!game.name||!game.bed||game.ready)return;
  if(nestEnabled()){game.nestPending=true;return}
  game.ready=true;cat.move=null;
  const moveIn=()=>{
    const stillNaming=kittenNames()&&(!voice.hidden||(game.whisperDue&&!life.rest));
    if(talk()||game.handle||game.toy||stillNaming){later(.5,moveIn);return}
    walk(cat,box.x,box.y-15,()=>{
      game.sleeping=true;
      if(!life.rest&&!talk()&&voice.hidden)say(lin,roomText.asleep(game.name),3);
      life.byCat();
    },55);
  };
  later(2.6,moveIn);
}
function nameIt(){
  hide();$('naming').hidden=false;$('nickname').focus({preventScroll:true});
}
function kittenNames(){return session.roomRevision>=1&&game.metKitten}
function discussKitten(){
  life.interrupt();face(lin,cat);
  choose(lin,roomText.namePrompt,[
    [roomText.iName,nameIt],
    [roomText.youName,()=>choose(lin,roomText.suggest,[
      [roomText.acceptName,()=>named(roomText.friday,'lin')],[roomText.idea,nameIt]
    ])],
    [roomText.think,()=>say(lin,roomText.nickname)]
  ]);
}
function named(value,by='player'){
  game.name=value.trim()||roomText.friday;
  hide();canvas.focus({preventScroll:true});
  if(kittenNames()){
    game.namedBy=by;game.whisperDue=now+3.4;
    life.interrupt();face(lin,cat);lin.grin=now+1.6;
    say(lin,roomText.tryName(game.name),2);
  }else smile(roomText.turnAround(game.name));
  face(cat,lin);meow();settle();
}
$('naming').onsubmit=e=>{e.preventDefault();logAction('name',$('nickname').value);named($('nickname').value)};
$('later').onclick=()=>{hide();canvas.focus({preventScroll:true});say(lin,roomText.nickname)};
function catTime(){
  face(you,cat);posture(you,4);
  if(game.sleeping){
    choose(you,roomText.buried(game.name,game.bed),[
      [roomText.pet,()=>{roomTone.play('fabric');smile(roomText.peek)}],
      [roomText.sitLin,sitTogether],[roomText.sleep,()=>posture(you,0)]
    ]);return;
  }
  if(game.ready){say(you,roomText.comeHere(game.name));return}
  cat.move=null;face(cat,you);
  const actions=[
    [game.sniff?roomText.scratch:roomText.sniff,()=>{
      game.sniff=true;you.pose=6;
      walk(cat,you.x+you.dir*48,you.y-1,()=>{face(cat,you);meow()},47);
      smile(game.name?roomText.ignore:roomText.trust);
      if(kittenNames()&&!game.name){
        const started=lineSince;
        afterLine(4.3,()=>{
          if(lineSince===started&&!game.handle&&!game.name&&you.pose===6&&!talk())discussKitten();
        });
      }
    }]
  ];
  actions.push([roomText.wave,startToy]);
  if(!game.name)actions.push([roomText.nameCat,kittenNames()?discussKitten:nameIt]);
  if(!game.bed)actions.push([roomText.nest.scarf,()=>setBed('围巾')]);
  if(game.name)actions.push([roomText.callCat,()=>{face(cat,you);meow();say(you,roomText.call(game.name),2)}]);
  choose(cat,game.name?roomText.namedMeow:roomText.shyMeow,actions);
}
function linTime(){
  if(eveningEnabled()&&game.inviting&&!game.windowSeen){apartmentView();return}
  face(lin,you);face(you,lin);lin.move=null;posture(lin,3);posture(you,3);
  if(!game.ready&&nearby(you,cat)<37)walk(cat,you.x-43*you.dir,you.y,()=>face(cat,you),73);
  const knockQuestion=game.askedKnocks?[]:[[roomText.whyKnock,()=>{
    choose(lin,roomText.recognize,[
      [roomText.others,()=>{
        game.askedKnocks=true;
        say(lin,roomText.rhythm,5);
      }]
    ]);
  }]];
  if(game.sleeping){
    choose(lin,roomText.quiet(game.name),[
      [roomText.sit,sitTogether],[roomText.wander,()=>smile(roomText.dimLight)],...knockQuestion
    ]);return;
  }
  if(game.visits.lin===1&&!game.metKitten){
    choose(lin,roomText.oneNight,[
      [roomText.lastTime,()=>smile(roomText.restraint)],
      [roomText.wet,()=>say(lin,roomText.umbrella)],
      [roomText.nameIdea,()=>game.name?smile(roomText.alreadyNamed(game.name)):choose(lin,roomText.suggest,[
        [roomText.acceptName,()=>named(roomText.friday)],[roomText.idea,nameIt]
      ])],
      ...knockQuestion
    ]);return;
  }
  const opts=[];
  if(!game.bed)opts.push([roomText.getQuilt,()=>nestEnabled()?setBed('毯子'):say(lin,roomText.redQuilt)]);
  if(!game.name)opts.push([roomText.discussName,kittenNames()?discussKitten:nameIt]);
  opts.push([roomText.watching,windowTime],...knockQuestion);
  choose(lin,game.ready?roomText.knowsWay:roomText.help,opts);
}
function windowTime(){
  if(eveningEnabled()){apartmentView();return}
  face(lin,you);
  choose(lin,life.memory.windows>1?roomText.windowAgain:roomText.window,[
    [roomText.visit,()=>say(lin,roomText.balcony,6)],
    [roomText.station,()=>smile(roomText.sky)],
    [roomText.catWhere,()=>smile(roomText.slip)]
  ]);
}
function fridge(){
  if(eveningEnabled()){touchFridge();return}
  if(game.fridge){
    closeCold(false);say(lin,game.nag?roomText.thanks:roomText.milk);
  }else{
    game.fridge=true;game.opened=now;game.nag=0;roomTone.play('door');
    say(lin,life.memory.closed?roomText.noHelp:game.visits.fridge>2?roomText.again:roomText.openFridge);
  }
}
function quilt(){
  if(nestEnabled()){chooseNest(true);return}
  choose(you,roomText.washed,[
    [roomText.nest.quilt,()=>setBed('毯子')],[roomText.nest.scarf,()=>setBed('围巾')],
    [roomText.sitDown,()=>walk(you,260,218,()=>life.join('sofa'))]
  ]);
}
function carton(){
  if(game.sleeping)return catTime();
  if(kittenNames()&&!game.name&&game.bed){discussKitten();return}
  if(nestEnabled()&&!game.bed){chooseNest(false);return}
  if(!game.bed){
    choose(lin,roomText.coldBox,[
      [roomText.nest.scarf,()=>setBed('围巾')],[roomText.findQuilt,()=>say(lin,roomText.borrow)],
      ...(kittenNames()&&!game.name?[[roomText.discussName,discussKitten]]:[])
    ]);
  }else if(!game.name)choose(lin,life.memory.gotQuilt?roomText.ready:roomText.address,[[roomText.chooseName,nameIt],[roomText.friday,()=>named(roomText.friday)]]);
  else say(you,roomText.comeHere(game.name));
}
function stayUp(){
  if(bedtimeEnabled()){
    game.catAnswer='stay';game.goal=7;lin.tucked=false;
    releaseRoom();moveTo(343,268);
    say(lin,roomText.stayUp,2.6);
    return;
  }
  game.ending=false;game.lastAction=now;
  say(lin,roomText.stayUp);
}
function sitTogether(){
  if(bedtimeEnabled()&&simplifiedStaging()){
    choose(you,roomText.stayTogether,[
      [roomText.sitDown,()=>{
        if(life.rest!=='sofa')walk(you,273,218,()=>life.join('sofa'),92);
      }],
      game.dinner?[roomText.sayGoodnight,()=>{
        holdRoom('breakfast');
        leaveForBed();
      }]:[roomText.talkBreakfast,sofaVisit]
    ]);
    return;
  }
  if(eveningEnabled()){sofaVisit();return}
  life.interrupt();
  game.ending=true;keys.clear();cat.move=null;lin.move=null;
  if(game.fridge)closeCold(false);
  let seated=0;
  function arrive(a){
    orient(a,1,0);posture(a,3);
    if(++seated<2)return;
    askTomorrow();
  }
  walk(lin,334,267,()=>arrive(lin),88);
  walk(you,276,272,()=>arrive(you),97);
}
function askTomorrow(){
  choose(lin,roomText.rememberUs(game.name),[
    [roomText.clever,()=>goodnight(roomText.direction,'clever')],
    [roomText.feed,()=>goodnight(roomText.wakeEarly,'feed')],
    [roomText.againTomorrow,()=>goodnight(roomText.sayHello,'again')],
    [roomText.stay,stayUp]
  ]);
}
function goodnight(answer,choice){
  if(bedtimeEnabled())game.catAnswer=choice;
  game.memory=answer;lin.grin=now+3;say(lin,answer);
  afterLine(3.3,askBreakfast);
}
function askBreakfast(){
  choose(lin,roomText.breakfast,[
    [roomText.shaxian,()=>finish('沙县小吃')],[roomText.buns,()=>finish('包子')],[roomText.sleepIn,()=>finish('赖床')]
  ]);
  answers.dataset.prompt='breakfast';
}
function finish(dinner){
  game.dinner=dinner;
  const linger=bedtimeEnabled()&&simplifiedStaging()&&!session.oldChoice;
  if(session.oldChoice){
    const morning=dinner==='沙县小吃'
      ?(game.readSign?roomText.noodles:roomText.dumplings)
      :life.memory.windows?roomText.train:roomText.wake;
    say(lin,dinner==='赖床'?(life.memory.sofas?roomText.sleepMore:roomText.later):morning);
    lightsOut();return;
  }
  const lead=dinner==='沙县小吃'?[roomText.dumplings,roomText.share]:
    dinner==='包子'?[roomText.brokenBun]:[roomText.callMe,roomText.fiveMore];
  const turns=[...lead.map(text=>['薇π',text,3.1]),...roomText.breakfastTalk[dinner]];
  function next(){
    const [who,text,seconds]=turns.shift();
    say(who,text,seconds);
    if(turns.length)afterLine(seconds,next);
    else if(linger)afterLine(seconds,()=>choose(lin,roomText.stayOrSleep,[
      [roomText.stayTogether,()=>{
        lin.tucked=false;
        releaseRoom();life.join('sofa');
      }],
      [roomText.sayGoodnight,leaveForBed]
    ]));
    else if(bedtimeEnabled())afterLine(seconds,leaveForBed);
    else lightsOut();
  }
  next();
}
function lightsOut(){
  timedLine(3.5,()=>{
    game.light=false;roomTone.play('click');hide();$('clock').hidden=$('tools').hidden=true;
    game.lightsOutAt=now;
    $('nightline').textContent=roomText.goodnight(game.name);
    $('dark').hidden=false;
    timedLine(3.4,()=>waitForLine(()=>!$('dark').hidden));
  });
  later(5.9,()=>{
    game.record=false;roomTone.music(false);roomTone.place('clinic');
  });
  later(8.8,()=>{clinic=morningVisit()});
}

// Use the story clock so resuming during either caption keeps its timing.
function renderTimeJump(){
  if(game.masterOff){renderSixYears();return}
  const age=now-game.lightsOutAt,afterCut=age-3.4;
  $('rainNight').hidden=afterCut>=0;
  $('sixYearsLater').hidden=afterCut<0;
  const fade=value=>decreased.matches?1:clamp(value,0,1);
  // The greeting starts 6.95s after lights out (8.8 + 1.65 - 3.5).
  $('dark').style.opacity=fade(Math.min(age/1.25,(6.95-age)/1.15));
  $('rainNight').style.opacity=fade(Math.min((age-.65)/.7,-afterCut/.45));
  $('sixYearsLater').style.opacity=fade(afterCut/.5);
}

// Bounds are in art pixels. The last two coordinates are the place to walk to.
function objects(){
  const area=(id,title,x,y,w,h,tx,ty,fn)=>({id,title,x,y,w,h,tx,ty,fn});
  if(game.solo)return soloObjects(area);
  const beside=a=>a.x+(you.x<a.x?-1:1)*(a===lin?66:57);
  const catHeight=game.sleeping?32:cat.move&&cat.heading%2===0?54:42;
  return [
    area('cat',game.name||roomText.cat,cat.x-26,cat.y-catHeight,52,catHeight+5,beside(cat),cat.y+5,catTime),
    area('lin',roomText.lin,lin.x-27,lin.y-(lin.pose>=3?82:100),54,lin.pose>=3?84:102,beside(lin),lin.y+12,linTime),
    area('box',roomText.box,364,226,61,44,352,275,carton),
    area('fridge',game.fridge?roomText.closeFridge:roomText.fridge,499,46,game.fridge?102:77,170,530,236,fridge),
    ...(!game.bed?[area('quilt',roomText.nest.quilt,305,157,61,68,303,239,quilt)]:[]),
    area('couch',nestEnabled()&&!game.bed?roomText.nest.sofa:bedtimeEnabled()&&game.sleeping?roomText.sitLin:roomText.sitDown,215,141,185,81,260,218,()=>{
      if(nestEnabled()&&!game.bed)chooseNest(true);
      else if(eveningEnabled()&&game.sleeping)sitTogether();
      else life.join('sofa');
    }),
    area('record',game.record?roomText.stopRecord:roomText.record,403,130,58,54,eveningEnabled()?461:433,239,()=>{
      if(eveningEnabled()){touchRecord();return}
      game.record=!game.record;roomTone.play('click');roomTone.music(game.record);
      const playing=game.record,visit=game.visits.record;
      // Give the record an opening beat (or let the room go quiet first).
      const lineLeft=!voice.hidden&&Number.isFinite(expires)?expires-now:0;
      const delay=Math.max(playing?2.4:.65,lineLeft+.25);
      if(nestEnabled())game.recordCue=now+delay;
      later(delay,()=>{
        if(game.record!==playing||game.visits.record!==visit||game.ending||game.nest||clinic||
          talk()||(!voice.hidden&&expires>now))return;
        if(!playing)say(lin,roomText.purr);
        else if(visit===1)say(lin,roomText.moon,5.5);
        else if(visit===3)smile(roomText.rabbit);
        else say(lin,roomText.firstTrack);
      });
    }),
    area('lamp',roomText.lamp,179,85,45,85,202,235,()=>{
      blendShot(.28);game.light=!game.light;roomTone.play('click');say(lin,game.light?roomText.bright:roomText.outside);
    }),
    ...(shelfSleeve()?[area('sleeve',roomText.vinyl.cover,462,145,18,38,476,239,inspectSleeve)]:
      game.sleeve?[area('sleeve',roomText.vinyl.cover,488,264,50,50,509,257,inspectSleeve)]:[]),
    area('table',roomText.table,421,260,147,57,467,258,()=>{
      roomTone.play('cup');
      if(!game.sleeping&&!game.ready){
        walk(cat,373,286,meow,80);
        smile(roomText.bag);
      }else say(lin,roomText.cup);
    }),
    area('photos',roomText.photos,190,9,130,33,224,237,()=>{
      say(lin,roomText.hole);
    }),
    area('coat',roomText.coat,103,72,52,92,115,231,()=>{
      if(!game.bed&&simplifiedStaging())choose(you,roomText.nest.scarfPrompt,[
        [roomText.nest.scarf,()=>setBed('围巾')],[roomText.nest.leaveScarf,()=>{}]
      ]);
      else if(!game.bed)setBed('围巾');
      else say(lin,roomText.pocket);
    }),
    area('door',roomText.door,18,37,89,169,77,240,()=>{
      roomTone.play('door');say(lin,roomText.lock);
    }),
    area('window',life.rest==='window'?roomText.talkWindow:roomText.rain,179,0,300,143,258,230,()=>{
      if(eveningEnabled())apartmentView();
      else life.join('window');
    }),
    area('plant',roomText.plant,132,149,54,68,154,246,()=>say(lin,roomText.shelf)),
    area('kettle',roomText.kettle,576,96,bedtimeEnabled()?26:60,60,592,236,()=>{roomTone.play('cup');say(lin,roomText.hot)})
  ];
}
function hit(x,y){return objects().find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)}
function freeY(x,y){return clamp(y,x<190?227:236,x>414?265:320)}
function clearMovement(){
  game.handle=null;game.touched=true;game.intro=false;game.lastAction=now;keys.clear();
  life.leave();hide({keepLine:true});posture(you,0);
}
function approach(o){
  if(game.solo){soloApproach(o);return}
  if(life.rest==='window'&&(o.id==='window'||o.id==='lin')){
    hide();windowTime();return;
  }
  if(life.joined('sofa')&&(o.id==='lin'||o.id==='couch')){
    if(bedtimeEnabled()&&game.sleeping&&simplifiedStaging()&&o.id==='couch'){sitTogether();return}
    choose(lin,life.memory.sofas>1?roomText.sleepy:roomText.lean,[
      [roomText.yes,()=>{lin.grin=now+1.5}],
      ...(game.sleeping?[[roomText.checkCat(game.name),sitTogether]]:[[roomText.talkWindow,windowTime]]),
      [roomText.walk,()=>moveTo(229,273)]
    ]);return;
  }
  clearMovement();game.handle=o.id;
  if(bedtimeEnabled()&&game.sleeping&&o.id==='couch'){
    game.handle=null;sitTogether();return;
  }
  life.focus(o.id);
  if(o.id==='lin')lin.move=null;
  if(o.id==='cat'&&!game.ready)cat.move=null;
  let x=clamp(o.tx,34,606),y=freeY(x,o.ty);
  if(abs(x-lin.x)<50&&abs(y-lin.y)<49){
    if(o.id==='window'||o.id==='couch')walk(lin,321,257,()=>face(lin,you));
    else x=lin.x+(you.x<=lin.x?-60:60);
  }
  if(o.id==='lin'&&!game.ready&&nearby(cat,{x,y})<50)x=cat.x+(x<lin.x?-60:60);
  if(abs(x-box.x)<27&&abs(y-box.y)<16)x=box.x+44;
  if(o.id==='box'&&!game.sleeping){
    // Approach from the rug when possible so a narrow screen still shows
    // the kitten after “再想想”, instead of walking around the box to the table.
    x=kittenNames()&&you.x<box.x&&abs(lin.x-338)>48?338:435;y=261;
  }
  if(o.id==='cat'&&game.sleeping){x=440;y=261}
  if(o.id==='quilt'&&abs(x-cat.x)<40&&!game.sleeping)x=cat.x-50;
  if(o.id==='lin'&&game.sleeping)x=lin.x-66;
  cam.manual=0;
  walk(you,x,o.id==='couch'?218:o.id==='window'?230:y,()=>{
    game.handle=null;game.visits[o.id]=(game.visits[o.id]||0)+1;
    face(you,{x:o.x+o.w/2});o.fn();
  },139);
}
function moveTo(x,y){
  clearMovement();x=clamp(x,27,611);y=freeY(x,y);
  game.mark={x,y,time:now};cam.manual=0;walk(you,x,y,null,137);
}
function project(x,y){
  const r=canvas.getBoundingClientRect();
  return {x:cam.x+(x-r.left-r.width/2)*cam.w/r.width,y:cam.y+(y-r.top-r.height/2)*cam.h/r.height};
}
function local(x,y){
  return [(x-cam.x+cam.w/2)*canvas.clientWidth/cam.w,(y-cam.y+cam.h/2)*canvas.clientHeight/cam.h];
}
function position(el,x,y){
  const [a,b]=local(x,y);
  const margin=el.offsetWidth/2+9;
  const left=clamp(a,margin,canvas.clientWidth-margin);
  el.style.left=left+'px';el.style.top=clamp(b,el.offsetHeight+9,canvas.clientHeight-20)+'px';
  el.style.setProperty('--tip',clamp(a-left+el.offsetWidth/2,14,el.offsetWidth-14)+'px');
}
const reportSheet=$('report');
reportSheet.onpointerdown=canvas.onpointerdown=e=>{
  if(paused()||e.button!==0)return;
  if(home?.phone?.active)return;
  if(e.target.closest('button'))return;
  const typing=typewriter.current(voice);
  if((game.ending||e.currentTarget===reportSheet)&&!typing&&!canSkipLine())return;
  pointer={x:e.clientX,y:e.clientY,at:cam.x,down:e.pointerId,typing,line:canSkipLine()?lineSince:null};
  if(home?.album){
    pointer.album=true;e.currentTarget.setPointerCapture(e.pointerId);return;
  }
  if(home?.tracing){
    pointer.detail=true;
    e.currentTarget.setPointerCapture(e.pointerId);
    home.detailPoint(e.clientX,e.clientY);return;
  }
  if(home?.sweeping){
    pointer.beam=true;
    home.aim(round(project(e.clientX,e.clientY).x));
  }
  if(home?.canLift){
    const p=project(e.clientX,e.clientY);
    if(home.canLift(p.x,p.y))pointer.bag=p;
  }
  e.currentTarget.setPointerCapture(e.pointerId);
};
reportSheet.onpointermove=canvas.onpointermove=e=>{
  if(home?.phone?.active)return;
  if(e.pointerType==='mouse')mouse={x:e.clientX,y:e.clientY};
  if(paused())return;
  if(pointer?.down===e.pointerId&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>8)pointer.moved=true;
  if(e.currentTarget===reportSheet)return;
  if(pointer?.album)return;
  if(pointer?.detail&&pointer.down===e.pointerId){
    home.detailPoint(e.clientX,e.clientY);return;
  }
  if(pointer?.beam&&pointer.down===e.pointerId){
    home.aim(round(project(e.clientX,e.clientY).x));return;
  }
  if(pointer?.bag&&pointer.down===e.pointerId){
    pointer.lift=clamp((pointer.y-e.clientY)*cam.h/canvas.clientHeight/36,0,1);
    return;
  }
  if(game.toy){
    const p=project(e.clientX,e.clientY);
    if(p.y>193){logAction('aim',p.x,p.y);aim(p.x,p.y)}
    return;
  }
  if(!pointer||pointer.down!==e.pointerId||clinic?.finale)return;
  if(abs(e.clientX-pointer.x)>8&&cam.w<635){
    pointer.drag=true;cam.manual=now+4.5;
    cam.x=clamp(pointer.at+(pointer.x-e.clientX)*cam.w/canvas.clientWidth,cam.w/2,640-cam.w/2);
    mouse=null;
  }
};
canvas.onpointerleave=()=>mouse=null;
reportSheet.onpointercancel=canvas.onpointercancel=()=>pointer=null;
reportSheet.onpointerup=canvas.onpointerup=e=>{
  const down=pointer;pointer=null;mouse=null;hover.hidden=true;
  if(!down||down.drag||down.down!==e.pointerId||paused())return;
  if(down.album){
    if(home?.album&&down.x-e.clientX>25)control('ArrowLeft');
    return;
  }
  if(down.beam||down.detail)return;
  if(down.bag){
    // Store the committed lift, not raw pointer samples or screen pixels.
    if(!down.moved||down.lift>=.35)worldTap(down.bag.x,down.bag.y,down.lift||0);
    return;
  }
  if(e.currentTarget===canvas&&home&&!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=8){
    const {x,y}=project(e.clientX,e.clientY);
    if(home.canOpen?.(x,y)){worldTap(x,y);return}
  }
  if(down.typing){
    if(!down.moved&&down.typing===typewriter.current(voice)&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=8)revealLine(voice);
    return;
  }
  if(down.line!==null||canSkipLine()){
    if(down.line===lineSince&&!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=8){
      if(manualDialogue()?advanceReady():now>=lineSince+clickAdvanceDelay)readNextLine();
      else runLog.note('忽略点按','新对白防误触');
    }
    return;
  }
  if(game.ending||game.nest||game.roomBeat)return;
  const {x,y}=project(e.clientX,e.clientY);
  worldTap(x,y);
};
function worldTap(x,y,dx=0,oldMopInput=false){
  if(home?.mopping?.())logAction('mopTap',x,y);
  else logAction('tap',x,y,dx);
  if(home){home.tap(x,y,dx,oldMopInput);return}
  if(clinic){clinic.tap(x,y);return}
  if(game.toy){aim(x,y,true);return}
  const o=hit(x,y);
  if(o)approach(o);else if(y>178)moveTo(x,y);
};
const directions=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'];
const fastKeys=new Set(),fastRate=8,fastLabel=$('fastForward');
fastLabel.textContent='快进 ×'+fastRate;
$('toggleFast').onclick=()=>{
  fastToggle=!fastToggle;
  $('toggleFast').setAttribute('aria-pressed',String(fastToggle));
  canvas.focus({preventScroll:true});
};
function fastForwarding(){
  const requested=fastToggle||fastKeys.size>0;
  if(actCard)return requested&&!session.title;
  // The interval between the two knocks is recorded for the later flashback.
  return requested&&!session.title&&!talk()&&(!clinic?.blocked||dialogueHold())&&(!home?.blocked||dialogueHold())&&!home?.phone?.blocked&&
    !home?.betweenKnocks&&
    !(game.solo&&!game.roomBeat)&&!$('file').open&&(!reading()||!!recordClock&&!recordClock.blocked);
}
function nearest(){
  if(life.rest)return [objects().find(o=>o.id===(life.rest==='window'?'window':'couch')),0];
  return objects().filter(o=>o.id!=='cat'||!game.sleeping).map(o=>{
    const x=o.x+o.w/2;
    return [o,Math.hypot(x-you.x,o.ty-you.y)];
  }).sort((a,b)=>a[1]-b[1])[0];
}
document.addEventListener('keydown',e=>{
  if(e.key==='Control'){
    if(!e.repeat&&!session.title&&!menuOpen()&&!document.hidden&&
       !e.target.matches('textarea,input:not([type=range]),[contenteditable]'))fastKeys.add(e.code);
    return;
  }
  if($('file').open&&e.code==='KeyE'){
    e.preventDefault();if(!e.repeat)$('putBack').click();return;
  }
  if(paused())return;
  if(actCard){
    e.preventDefault();
    if(!e.repeat&&['Enter','Space','KeyE'].includes(e.code))skipAct();
    return;
  }
  if(e.key==='Escape'){
    e.preventDefault();
    if(game.toy)control('stopToy');
    else if(talk()&&!clinic?.finale&&!home&&!game.ending&&!game.roomBeat)control('hide');
    else pauseGame();
    return;
  }
  if(manualDialogue()&&!talk()&&!home?.phone?.active&&canSkipLine()&&
     ['Enter','Space','KeyE'].includes(e.code)&&e.target.tagName!=='BUTTON'){
    e.preventDefault();if(e.repeat)return;
    if(typewriter.current(voice))revealLine(voice);
    else if(advanceReady())readNextLine();
    return;
  }
  if((game.ending&&!(eveningEnabled()&&!clinic&&!answers.hidden))||!$('naming').hidden||e.target===$('waitTime'))return;
  if(!directions.includes(e.code)&&!['Space','Enter','KeyE'].includes(e.code))return;
  const visit=clinic&&session.visitRevision;
  if(visit&&!reportSheet.hidden&&reportSheet.dataset.page==='records'&&!answers.hidden){
    const items=[...$('changes').children,...answers.children];
    const index=items.indexOf(document.activeElement);
    if(index<0&&e.target.tagName==='BUTTON')return;
    e.preventDefault();
    if(e.repeat)return;
    if(!directions.includes(e.code))items[index<0?items.length-1:index].click();
    else{
      const step=['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(e.code)?-1:1;
      items[((index<0?items.length-1:index)+step+items.length)%items.length].focus();
    }
    return;
  }
  if(visit&&e.target.closest('#changes')){
    if(e.code==='KeyE'&&!e.repeat)e.target.click();
    if(directions.includes(e.code)){
      e.preventDefault();
      const items=[...$('changes').children],i=items.indexOf(e.target);
      const step=['ArrowLeft','KeyA'].includes(e.code)?-1:['ArrowRight','KeyD'].includes(e.code)?1:2;
      items[(i+step+items.length)%items.length].focus();
    }
    return;
  }
  if((home?.sweeping||home?.tracing)&&directions.includes(e.code)){
    e.preventDefault();control(e.code);return;
  }
  if(home?.album&&['ArrowLeft','KeyA'].includes(e.code)){
    e.preventDefault();if(!e.repeat)control(e.code);return;
  }
  if(answers.dataset.prompt==='closer'&&['ArrowRight','KeyD'].includes(e.code)){
    e.preventDefault();if(!e.repeat)answers.firstChild.click();return;
  }
  if(!answers.hidden&&(((session.arrival||game.visit)&&home)||(kittenNames()&&!clinic&&!game.toy)||
     (visit&&(e.target.tagName!=='BUTTON'||answers.contains(e.target))))){
    e.preventDefault();
    if(e.repeat)return;
    const buttons=[...answers.children],i=buttons.indexOf(document.activeElement);
    if(answers.dataset.prompt==='final'&&i<0){
      if(directions.includes(e.code))buttons[['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(e.code)?0:1].focus();
      return;
    }
    if(directions.includes(e.code)){
      const step=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(e.code)?-1:1;
      // Enter defaults to the first answer, so navigate from that same item.
      buttons[(Math.max(i,0)+step+buttons.length)%buttons.length].focus();
    }else buttons[Math.max(i,0)].click();
    return;
  }
  if(e.target.tagName==='BUTTON'&&!e.target.closest('#phonePanel,#phoneAlert'))return;
  e.preventDefault();
  if(home?.phone?.active||(!e.repeat&&home?.phone?.blocked&&!directions.includes(e.code))){
    if(!e.repeat)home.phone.key(e.code);
    return;
  }
  // Keep interaction keys from interrupting the exchange before the punchline.
  if((!home&&!clinic&&(game.intro||game.nest||game.roomBeat))||home?.speaking||
     (visit&&canSkipLine()&&!directions.includes(e.code))){
    if(!e.repeat&&!directions.includes(e.code)){
      if(typewriter.current(voice))revealLine(voice);
      else if(now>=lineSince+clickAdvanceDelay)skipLine();
    }
    return;
  }
  if(!e.repeat)control(e.code);
});
function control(code,oldMopInput=false){
  if(home?.mopping?.())logAction('mopKey',code);
  else logAction('key',code);
  if(code==='hide'){hide();canvas.focus();return}
  if(code==='stopToy'){stopToy();return}
  if(game.toy){
    if(code==='Space')aim(cat.x>290?216:367,245+storyRandom()*57,true);
    return;
  }
  if(clinic){clinic.key(code);return}
  if(home){home.key(code,oldMopInput);return}
  if(directions.includes(code)){
    if(!keys.size){clearMovement();you.move=null}
    cam.manual=0;keys.add(code);
  }else if(code!=='Space'){
    if(talk())answers.querySelector('button')?.focus();else approach(nearest()[0]);
  }
}
function releaseKeys(){
  fastKeys.clear();fastLabel.hidden=true;
  if(keys.size){logAction('release');keys.clear()}
}
document.addEventListener('keyup',e=>{
  if(e.key==='Control')fastKeys.delete(e.code);
  if(keys.delete(e.code))logAction('up',e.code);
});
function steer(dt){
  if(game.nest||game.roomBeat)return;
  if(you.move){
    if(!game.solo)life.makeWay(you.move.x-you.x,you.move.y-you.y);
    return;
  }
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  const y=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  if(!x&&!y)return;
  if(relaxedPacing()&&you.bend?.rising&&now-you.bend.at<.24)return;
  if(!game.solo)life.makeWay(x,y);
  const step=dt*(relaxedPacing()?106:124);
  const speed=step/(Math.hypot(x,y)||1);
  you.x=clamp(you.x+x*speed,27,610);you.y=freeY(you.x,you.y+y*speed);
  orient(you,x,y);
  stride(you,step);
  game.lastAction=now;
}
function fit(dt){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
  const close=game.showFlat?1.48:game.nest?1.18:game.ending||game.roomBeat==='breakfast'?1.47:life.rest==='sofa'?1.33:life.rest==='window'?1.16:(talk()?1.12:1);
  const ease=decreased.matches?1:1-Math.exp(-dt*4.5);
  cam.zoom+=(close-cam.zoom)*ease;
  cam.w=Math.max(226,Math.min(640,360*ratio)/cam.zoom);cam.h=cam.w/ratio;
  let x=game.ending?333:you.x;
  if(!game.touched)x=ratio<1?285:320;
  else if(life.rest)x=you.x+(you.x>308?-24:24);
  else if(game.toy)x=clamp((cat.x+you.x)/2,240,330);
  else if(speaker&&!voice.hidden&&speaker!==you&&cam.manual<now)x=you.x*.5+speaker.x*.5;
  // Keep the whole kitten in a portrait shot when there's room for both.
  if(ratio<1&&(game.ready||kittenNames()&&!game.name)&&!game.ending&&!life.rest&&abs(you.x-cat.x)<cam.w-68){
    const margin=cam.w/2-34;
    x=clamp(x,Math.max(you.x,cat.x)-margin,Math.min(you.x,cat.x)+margin);
  }
  if(game.solo)x=you.pose===7?331:you.x;
  else if(game.roomBeat==='bedroom')x=lin.x;
  else if(game.nest)x=Math.min(390,you.x+53);
  else if(game.roomBeat)x=game.showFlat?322:(you.x+lin.x)/2;
  else if(answers.dataset.prompt==='nest')x=(you.x+box.x)/2;
  if(cam.manual<now||game.nest||game.roomBeat)cam.x+=(x-cam.x)*ease;
  cam.x=clamp(cam.x,cam.w/2,640-cam.w/2);
  const focus=game.showFlat?132:game.nest?205:life.rest==='window'?154:life.rest==='sofa'?169:180+(cam.zoom-1)*65;
  cam.y+= (clamp(focus,Math.min(180,cam.h/2),Math.max(180,360-cam.h/2))-cam.y)*ease;
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
}
function overlays(){
  if(expires<=now)voice.hidden=true;
  if(showHintUntil<now)hint.hidden=true;
  let active=null;
  if(mouse&&!pointer&&!game.ending&&!game.nest&&!game.roomBeat&&!talk()){
    const p=project(mouse.x,mouse.y);
    active=hit(p.x,p.y);
    if(active){
      hover.textContent=active.title;hover.hidden=false;
      position(hover,p.x,p.y-(mouse.y<65?-26:10));
    }
  }
  if(!active&&keys.size&&!game.ending){
    const [o,dist]=nearest();
    if(dist<56){active=o;hover.hidden=false;hover.textContent='E　'+o.title;position(hover,you.x,you.y+31)}
  }
  hover.hidden=!active;canvas.style.cursor=active?'pointer':'crosshair';
}
function pauseGame(){
  if(menuOpen()||session.title||!$('dark').hidden)return;
  releaseKeys();pointer=null;autoSave();pause.showModal();roomTone.stop(true);
  $('saveGame').disabled=$('loadGame').disabled=!!(session.debugScene||session.recap);
  $('saveStatus').textContent=saveMessage();
}
$('pause').onclick=pauseGame;
$('resume').onclick=()=>pause.close();
pause.onclose=()=>{
  if(!menuOpen())roomTone.stop(document.hidden);
  if(!paused()&&$('naming').hidden&&!answers.contains(document.activeElement)&&
     !$('phoneActions').contains(document.activeElement))canvas.focus({preventScroll:true});
};
$('sound').onclick=()=>{
  muted=!muted;roomTone.mute(muted);$('sound').classList.toggle('off',muted);
  $('sound').ariaLabel=$('sound').title=muted?'打开声音':'静音';canvas.focus();
};
const fullscreenButton=$('fullscreen'),titleFullscreen=$('titleFullscreen'),fullscreenStage=$('night');
if(document.fullscreenEnabled&&fullscreenStage.requestFullscreen){
  fullscreenButton.hidden=titleFullscreen.hidden=false;
  document.addEventListener('fullscreenchange',()=>{
    const active=document.fullscreenElement===fullscreenStage;
    const label=active?'退出全屏':'全屏';
    fullscreenButton.setAttribute('aria-pressed',String(active));
    fullscreenButton.ariaLabel=label;
    fullscreenButton.title=label+'（F）';
    titleFullscreen.textContent=label+' · F';
  });
  async function toggleFullscreen(){
    try{
      if(document.fullscreenElement===fullscreenStage)await document.exitFullscreen();
      else await fullscreenStage.requestFullscreen();
      if(!paused()&&!talk())canvas.focus({preventScroll:true});
    }catch{
      if(session.title)$('notice').textContent='当前浏览器未能切换全屏。';
      else announce('当前浏览器未能切换全屏。');
    }
  }
  fullscreenButton.onclick=titleFullscreen.onclick=toggleFullscreen;
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||
      e.key.toLowerCase()!=='f'||e.target.closest('input,textarea,select,[contenteditable]'))return;
    e.preventDefault();toggleFullscreen();
  });
}
document.addEventListener('pointerdown',roomTone.wake);
document.addEventListener('keydown',roomTone.wake);
document.addEventListener('visibilitychange',()=>{releaseKeys();if(document.hidden)autoSave();roomTone.stop(document.hidden||pause.open||$('runtimeLog').open||$('transcript').open)});
window.addEventListener('blur',releaseKeys);
window.addEventListener('pagehide',autoSave);

const stage=document.createElement('canvas');stage.width=640;stage.height=360;
const c=stage.getContext('2d');c.imageSmoothingEnabled=false;
function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function pool(x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h);
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
}
function sprite(i,x,y,dir=1){
  c.save();c.translate(round(x),round(y));c.scale(dir,1);
  c.drawImage(art.cast,i%8*80,Math.floor(i/8)*104,80,104,-40,-100,80,104);c.restore();
}
function city(time,late=false){
  rect('#1e1a34',0,0,640,360);c.drawImage(art.city,128,0);
  for(let i=1;i<52;i++){
    if(sin(time*.9+i*813)>.6)rect(i%2?'#f6be8f':'#72d4ff',174+i*51%318,52+i*23%66,2,1);
  }
  if(!late&&eveningEnabled())drawFlat();
  const travel=(now-game.train)/5;
  if(travel>=0&&travel<1&&!decreased.matches){
    for(let i=0;i<6;i++){
      const x=round(515-690*travel+i*44);
      rect('#1c2549',x,108,43,10);rect('#97b8ca',x+1,108,41,7);
      rect('#ef8684',x,115,43,1);
      for(let j=3;j<40;j+=5)rect('#ffe1b2',x+j,109,4,4);
      if(!i){rect('#fffbe7',x,113,2,2);pool(x,113,18,9,'#ffce956b')}
    }
  }
  fallingRain(c,time,158,0,355,162,{count:121,wind:-.10,light:.57});
  windowRain(c,time,161,0,320,158,61);
}
// 32px kitten tiles, drawn at the same pixel scale as the people.
function drawCat(t){
  let row=cat.dir<0?3:0,frame=1,y=cat.y-54;
  if(game.sleeping){
    row=3;frame=3;
    y=box.y-63+(sin(t*2)>.55?1:0);
    if(!decreased.matches&&now-game.petAt<1.6)y-=round(3*sin(Math.PI*easeInOut((now-game.petAt-.3)/1.3)));
    c.save();c.beginPath();c.rect(box.x-32,box.y-81,64,64);c.clip();
  }else if(cat.move||home?.scampering){
    row=[1,3,2,0][cat.heading];
    frame=[0,1,2,1][Math.floor(cat.walk)%4];
    if(!decreased.matches&&game.toy&&revisedHome()){
      if(game.toy.jump!=null)y-=11*sin(Math.PI*clamp((now-game.toy.jump)/.28,0,1));
    }else if(!decreased.matches&&cat.move&&(game.toy||game.ready)){
      const remaining=nearby(cat,cat.move)-(game.toy?17:0);
      y-=(game.toy?9:14)*sin(Math.PI*clamp(remaining/38,0,1));
    }
  }else if(game.toy&&now-cat.caughtAt<.5){
    row=4;frame=[1,2,3,2,1][Math.floor((now-cat.caughtAt)*10)];
  }else if(now<cat.grin)frame=7;
  else if(t%4.6<.16)frame=6;
  else if(!decreased.matches){
    const tail=sin(t*3);
    frame=tail>.6?4:tail<-.6?5:1;
  }
  c.drawImage(art.marmalade,frame*32,row*32,32,32,round(cat.x)-32,round(y),64,64);
  if(game.sleeping)c.restore();
}
// Draw at the same two-pixel scale as the hair in the cast atlas.
function silverTemple(x,y,top,dir=1){
  const u=round(x)-dir*12,v=round(y)-124+top*2;
  rect('#7c788a',u-dir*2,v+20,2,4);
  rect('#b1abb0',u,v+22,2,4);
  rect('#888496',u+dir*2,v+26,2,4);
}
// Atlas layout in tools/paint_cast.py. Ground contact is row 62 for both people.
function drawPerson(a,t,holding=false){
  const bend=a.bend;
  const older=a.autumn||(a===you&&(clinic||game.returnNight||game.visit));
  if(bend){
    const progress=(now-bend.at)/(bend.duration??.4);
    if(progress>=0&&progress<1){
      const step=Math.floor(progress*4);
      const frame=(bend.chair?0:4)+(bend.rising?3-step:step);
      c.save();c.translate(round(a.x),round(a.y));c.scale(bend.dir,1);
      c.drawImage(a.autumn?art.autumn:art.posture,frame*64,a.autumn?256:a===lin?64:0,64,64,-64,-124,128,128);
      if(older)silverTemple([2,6,6,4][frame%4],0,[14,16,18,19,14,17,20,23][frame]);
      c.restore();return;
    }
  }
  const walking=a.move||(a===you&&keys.size);
  const blink=(t+(a===lin?1:0))%4<.17;
  const smiling=now<a.grin;
  let frame;
  const seated=a.pose>=3;
  if(walking)frame=Math.floor(a.walk)%8;
  else if(a.pose===7)frame=a.drowsy?23:(clinic?20:life.lean()?22:20)+Number(blink||(a===lin&&life.dozing));
  else if(a===lin&&life.sipping)frame=blink?25:24;
  else if(a.pose===6||(a===you&&game.toy))frame=blink?14:13;
  else if(seated){
    frame=smiling?15:blink?14:a.pose===3?13:12;
  }else if(a.pose===2&&(now-a.reach<.5||a===you&&game.roomBeat==='switch'&&!game.masterOff)){
    // Stay on the neutral silhouette; just dip the shoulders a pixel.
    frame=blink?10:decreased.matches?8:9;
  }else{
    frame=smiling?11:blink?10:sin(t*2.2+(a===lin?2:0))>.45?9:8;
  }
  const heading=seated?(a.dir<0?1:3):a.heading;
  const row=(a===lin?4:0)+heading;
  if(holding)frame=holding==='raised'?38:frame+26;
  if(a.tucked&&a.pose===7)drawTucked(frame,row);
  else c.drawImage(a.autumn?art.autumn:art.friday,frame*64,row*64,64,64,round(a.x)-64,round(a.y)-124,128,128);
  if(older){
    const pose=frame%26;
    const top=pose>=20?18+Number(pose>=22):
      seated?24+Number(pose===12):13+Number([2,6,9].includes(pose));
    if(heading===1||heading===3)silverTemple(a.x,a.y,top,pose>=20?1:a.dir);
    else silverTemple(a.x-5,a.y,top);
  }
  if(a===lin&&!clinic){
    if(life.carrying){
      c.drawImage(art.quilt,round(a.x)+2,round(a.y)-(walking?63:48),34,39);
    }
    if(life.sipping){
      const x=round(a.x)+16,y=round(a.y)-40;
      for(let i=0;i<9;i++)rect('#ffe4bd90',x+4+sin(t*3+i*.6)*2,y-3-i,1,1);
    }
  }
}
function draw(){
  const t=decreased.matches?1:now;
  city(t);
  if(!game.light){
    // The city stays luminous behind the glass. Only the room loses its
    // warm light; the people, coat and foreground get the same blue cast.
    c.save();c.globalCompositeOperation='lighter';
    pool(331,77,184,103,'#406bd766');
    pool(370,78,34,24,'#ffb15685');
    c.restore();
  }
  c.drawImage(game.light?art.room:art.unlit,0,0);
  if(bedtimeEnabled())drawBedroom(t);
  if(game.bed!=='毯子'&&!life.carrying&&game.nest?.carrying!=='毯子')c.drawImage(art.quilt,306,159);
  if(game.light)pool(202,121,70,56,'#ffb8381d');
  if(game.fridge){
    c.drawImage(art.cold,503,49);pool(540,167,100,126,'#9eddff35');
    pool(534,235,81,26,'#bdeaff51');
  }
  if(eveningEnabled()&&game.needleAt!=null)drawNeedle(t);
  if(game.record){
    rect('#ffc155',447,148,2,1);
    for(let i=0;i<3;i++){
      const phase=(t*.4+i/3)%1;
      rect('#ffcf8a',425+sin(phase*4)*8+i*4,136-phase*17,2,2);
    }
  }
  if(game.light)for(let i=0;i<32;i++){
    const x=207+sin(i+2*t/7)*57;
    const y=121+(i*23+t*4)%77;
    rect('#ffdf984f',x,y,1,1);
  }
  if(game.mark&&now-game.mark.time<.55){
    const f=1-(now-game.mark.time)/.55;
    c.strokeStyle='rgba(255,224,177,'+f+')';c.beginPath();c.ellipse(game.mark.x,game.mark.y,10-7*f,4-2*f,0,0,Math.PI*2);c.stroke();
  }
  for(const a of [...actors,box]){
    if(a===cat&&(game.sleeping||home?.inBox))continue;
    const width=a===cat?24:a===box?41:32;
    const floor=a.pose===7?a.y-18:a.y;
    pool(a.x,floor,width,8,'#210f26b5');pool(a.x,floor-1,width*.82,5,'#1e0c1fa6');
  }
  if(game.metKitten)entryCoat(1);
  else home?.drawEntry?.();
  if(nestEnabled()&&game.bed!=='围巾'&&game.nest?.carrying!=='围巾')drawHangingScarf();
  const items=[...actors,box].sort((a,b)=>a.y-b.y);
  for(const a of items){
    if(a===box){
      if(home?.inBox)home.drawCarton(t);
      else if(nestEnabled())drawNestBox(t);
      else{
        sprite(game.bed?39:38,a.x,a.y);
        if(game.sleeping)drawCat(t);
      }
    }
    else if(a===cat){if(!game.sleeping&&!home?.inBox)drawCat(t)}
    else drawPerson(a,t,a===you&&a.move&&game.nest?.carrying);
  }
  if(game.nest)drawNestAction(t);
  if(game.showFlat&&game.measureAt!=null)stageCue('balcony');
  if(game.toy)drawToy();
  c.drawImage(art.near,0,0);
  if(shelfSleeve())drawSleeveOnShelf();
  else if(game.sleeve)drawSleeve();
  if(!game.light){
    const shade=c.createRadialGradient(321,63,68,321,63,288);
    shade.addColorStop(0,'#0b163422');shade.addColorStop(.5,'#0d1b4382');shade.addColorStop(1,'#090f2bac');
    c.fillStyle=shade;c.fillRect(0,0,640,360);
    pool(310,169,145,60,'#5d9aff26');
    if(game.fridge)pool(538,165,74,109,'#91daff40');
  }
  if(game.roomBeat==='sleeve')drawCoverDetail(game.coverAt);
  if(game.masterOff)rect('#080e25a6',0,0,640,360);
  if(!home&&now<.62)rect('rgba(20,14,30,'+(1-easeInOut(now/.62))+')',0,0,640,360);
  present();
}
// A change of lens (e.g. faces to tabletop) needs the previous crop, not
// the whole stage. Only retain a frame during the dissolve, never on replay.
let shotBlend=null;
function blendShot(seconds=.42){
  if(session.restoring||decreased.matches||!canvas.width||!canvas.height)return;
  const still=document.createElement('canvas');
  const scale=Math.min(1,1280/Math.max(canvas.width,canvas.height));
  still.width=round(canvas.width*scale);still.height=round(canvas.height*scale);
  still.getContext('2d').drawImage(canvas,0,0,still.width,still.height);
  shotBlend={still,at:now,seconds};
}
function present(){
  g.imageSmoothingEnabled=false;
  g.fillStyle='#171321';g.fillRect(0,0,canvas.width,canvas.height);
  g.drawImage(stage,cam.x-cam.w/2,cam.y-cam.h/2,cam.w,cam.h,0,0,canvas.width,canvas.height);
  if(shotBlend){
    const {still,at,seconds}=shotBlend;
    const f=(now-at)/seconds;
    if(f>=1||f<0||decreased.matches)shotBlend=null;
    else{
      g.save();g.globalAlpha=1-easeInOut(f);
      g.drawImage(still,0,0,canvas.width,canvas.height);g.restore();
    }
  }
}
// A fixed story clock makes walking, knock intervals and all pending dialogue
// reproducible regardless of display refresh rate. Menus never advance it.
const stepSeconds=.025;
function advance(){
  session.frame++;
  if(actCard){advanceAct();return}
  if(dialogueHold())return;
  if(reading()){recordClock?.(stepSeconds);return}
  if($('file').open)return;
  now=round((now+stepSeconds)*1000)/1000;
  if(home)home.tick(stepSeconds);
  else{
    for(const ev of events.filter(ev=>ev.time<=now)){
      events.splice(events.indexOf(ev),1);ev.fn();
    }
    if(home)return; // A timed room transition just handed control back to the street.
    if(clinic)clinic.tick?.(stepSeconds);
    else{
      steer(stepSeconds);playToy();actors.forEach(a=>updateActor(a,stepSeconds));ambient();
    }
  }
  if(expires<=now)voice.hidden=true;
  if(showHintUntil<=now)hint.hidden=true;
}
// A direction belongs to this shot only. Derive it on redraw (including
// after load); never schedule another line, consume a click or replace a hint.
const actionNote=$('actionNote');
let shotNote='';
function stageCue(key){shotNote=actionText[key]||''}
function renderWorld(dt){
  shotNote='';
  if(actCard?.number===1&&session.frame-actCard.start<40)return;
  if(home)home.render(dt);
  else if(clinic)clinic.render(dt);
  else{
    fit(dt);draw();overlays();
    if(!decreased.matches)$('clock').querySelector('span').textContent='22:'+Math.min(59,47+Math.floor(now/60));
  }
  if(!$('dark').hidden)renderTimeJump();
  if(!session.title)renderChapter();
  const note=shotNote&&hint.hidden&&answers.hidden&&!session.title&&!actCard&&
    $('naming').hidden&&$('report').hidden&&$('phonePanel').hidden?shotNote:'';
  if(actionNote.textContent!==note)actionNote.textContent=note;
  actionNote.hidden=!note;
}
function tick(stamp){
  const dt=clamp((stamp-last)/1000,0,.08);last=stamp;
  if(!document.hidden&&!menuOpen()){
    // Run more fixed steps, not larger ones: saved inputs still replay on the same frames.
    const fast=fastForwarding();
    if(fast===fastLabel.hidden)runLog.note('速度',fast?'Ctrl ×'+fastRate:'原速');
    fastLabel.hidden=!fast;
    acc+=dt*(fast?fastRate:1);
    if(acc>=stepSeconds){
      const steps=Math.floor((acc+1e-9)/stepSeconds);
      acc=Math.max(0,acc-steps*stepSeconds);
      if(!session.title){
        for(let i=0;i<steps;i++){
          if(fastForwarding()&&dialogueHold())readNextLine();
          advance();
          if(fast&&!fastForwarding())break;
        }
        if(session.frame%80<steps)autoSave();
      }
      if(!reading()&&!$('file').open)renderWorld(steps*stepSeconds);
      renderSpeech();
      roomTone.tick();
    }
  }
  requestAnimationFrame(tick);
}
Promise.all(['ward','meeting','table','chair','street','crossing','lateShop','laterStreet','autumn','landing','railing','threshold','inside','entryWall','unlit','moon','seated','foyer','city','room','near','cast','friday','posture','marmalade','adult','institute','cold','quilt'].map(key=>{
  const img=new Image();art[key]=img;img.src='rain/'+key+'.png';
  return img.decode().catch(error=>{runLog.error(key+'.png 解码失败',error);throw error});
})).then(()=>{bootSession();requestAnimationFrame(tick)}).catch(error=>{
  runLog.error('游戏启动失败',error);
  hint.textContent='房间画面未能载入。请确认 rain 文件夹和 index.html 在一起，再刷新。';
});
