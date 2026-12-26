'use strict';

// Seated conversation, first joint decision and the walk out of the clinic.
// All delays use the same pausable clock as the trip home.
function firstMeeting({xu,ask,drawVisitor,atTable}){
  const night=$('night'),report=$('report'),dayOne=$('dayOne');
  let scene='seated',since=now,gesture='',clean=false,pat=null;
  const mirrorX=280;
  let keepsake=null,playTake=null,revise=null,canReturn=false;
  let related=3,openRecords=null;
  function change(next,keepLine=false,privateCall=['report','reason','editing'].includes(next)){
    scene=next;since=now;gesture='';hide({keepLine});pointer=mouse=null;
    night.dataset.meeting=next;
    night.toggleAttribute('data-private-call',privateCall);
    report.hidden=next!=='report';
    dayOne.hidden=next!=='empty';
    if(next==='empty'){
      dayOne.querySelector('.sheet').hidden=false;
      $('firstDayText').hidden=true;
    }
  }
  function lines(turns,done){
    let index=0;
    function next(){
      if(index===turns.length){done();return}
      const [who,text,seconds,action,pause]=turns[index++];
      gesture=action||'';
      say(who,text,seconds);afterLine(seconds+(pause??.22),next);
    }
    next();
  }
  function reply(answer){
    game.firstAnswer=answer;
    const dialogue=turns=>session.oldChoice?[]:turns.map(([who,text,seconds,pause])=>
      [who==='你'?you:lin,text,seconds,'',pause]);
    lines([
      [you,meetingText[answer],2.2],
      [lin,answer==='fine'?meetingText.patient:meetingText.sit,4.2],
      ...dialogue(meetingText.cat(game.name,game.bed)),
      ...dialogue(meetingText.breakfast[game.dinner]),
      [you,meetingText.early,2.8],
      [lin,meetingText.five,4.7],
      ...dialogue(meetingText.mornings)
    ],()=>{
      change('folder');
      announce(meetingText.folder,Infinity);
      canvas.setAttribute('aria-label',meetingText.folderHint);
    });
  }
  function buildReport(){
    const list=$('changes');
    const keys=[game.dinner,'wake',
      game.fridgeJoke?'fridge':game.blueTowel?'towel':'bus','cat'];
    list.replaceChildren();
    function show(button,record){
      const [,before,after,reason,index]=record;
      related=index;
      for(const item of list.children)item.setAttribute('aria-pressed',String(item===button));
      $('originalLine').textContent=typeof before==='function'?before(game.name):before;
      $('revisedLine').textContent=after;
      $('rationale').textContent=reason;
    }
    for(const key of keys){
      const record=meetingText.changes[key],button=document.createElement('button');
      button.textContent=record[0];button.setAttribute('aria-controls','comparison');
      button.onclick=()=>{roomTone.play('page');show(button,record)};
      list.append(button);
    }
    show(list.firstChild,meetingText.changes[keys[0]]);
    report.scrollTop=0;
  }
  function readReport(){
    change('report');roomTone.play('page');
    buildReport();
    $('clock').textContent=meetingText.privateCall;
    xu(meetingText.unheard,3.8);
    afterLine(4,decision);
  }
  function decision(){
    ask(meetingText.together,[
      [meetingText.accept,accept],[meetingText.inquire,()=>session.oldChoice?legacyReasons():inquire()]
    ]);
  }
  function inquire(){
    change('reason');$('clock').textContent=meetingText.privateCall;
    if(!openRecords)openRecords=recordPreview(related,reconnect,accept);
    function review(){
      ask(meetingText.review,[
        [meetingText.open,()=>openRecords(review)],
        [meetingText.returnToReport,()=>{change('report');decision()}],
        [meetingText.restart,requestRestart]
      ]);
    }
    xu(meetingText.check,4.8);
    afterLine(5,()=>{
      xu(meetingText.compareHint,3.6);
      afterLine(3.8,()=>{hide();openRecords(review)});
    });
  }
  function accept(){
    change('seated',false,true);roomTone.play('page');
    xu(endingA.connect,5);
    afterLine(5.3,()=>{
      $('clock').textContent=game.optimized?endingA.revisedClock:endingA.clock;
      night.removeAttribute('data-private-call');
      roomTone.play('click');
      lines([
        [lin,endingA.willing,2.6,'straight'],
        [lin,endingA.buttons,3.6],
        [you,endingA.hesitate,2.8],
        [lin,endingA.quicker,2.6],
        [you,endingA.almostLeft,3.2],
        [lin,endingA.why,1.8],
        [you,endingA.everyYear,3.6],
        [you,endingA.alone,3],
        [you,endingA.downstairs,4],
        [lin,endingA.silence,1.8],
        [lin,endingA.howLong,2.8],
        [you,endingA.waiting,2.3],
        [you,endingA.flowerbed,2.6,'look'],
        [lin,endingA.cold,2.4]
      ],()=>choose(you,endingA.dirt,[[endingA.stand,stand]]));
    });
  }
  function stand(){
    change('stand');roomTone.play('fabric');
    walk(you,mirrorX,258,()=>orient(you,0,1),43);
    later(.16,()=>walk(lin,347,258,()=>orient(lin,0,1),19));
    later(1,()=>{
      change('glass');
      say(lin,endingA.left,Infinity);
      announce(endingA.reflection,Infinity);
      canvas.setAttribute('aria-label',endingA.arrows);
    });
  }
  function dust(right){
    if(pat&&now-pat.at<.55)return;
    roomTone.play('fabric');pat={at:now,right};
    if(!right){
      face(lin,you);lin.pose=2;lin.reach=Infinity;
      say(lin,endingA.yourLeft,Infinity);
      return;
    }
    clean=true;hide();say(lin,endingA.there,3.5);
    waitForLine(()=>answers.hidden&&['glass','hands'].includes(scene));
    later(1.6,()=>{
      change('hands',true);
      face(you,lin);
      walk(lin,327,258,()=>{
        face(lin,you);lin.pose=2;lin.reach=Infinity;
        showAnswers([[endingA.leave,leave]]);
      },44);
    });
  }
  function leave(){
    change('leaving');
    you.pose=2;you.reach=now;
    later(.48,()=>{
      you.x+=4;lin.x-=4;
      for(const person of [you,lin])walk(person,person.x,470,null,79);
    });
    later(2.9,()=>{
      change('empty');roomTone.play('slide');
      $('clock').hidden=true;
      canvas.setAttribute('aria-label',endingA.applicationHint);
      timedLine(1.8,()=>{
        dayOne.querySelector('.sheet').hidden=true;
        $('firstDayText').hidden=false;
        game.place=endingA.label+' · '+endingA.title;
        canvas.setAttribute('aria-label',game.place+endingA.returnHint);
        later(1.2,()=>{canReturn=true;announce(endingA.back,Infinity)});
      });
    });
  }
  // A pre-revision save may contain another choice before the five memories.
  function legacyReasons(){
    change('reason');roomTone.play('page');
    const reasons=[
      [meetingText.earlyReason,meetingText.earlyReply,2],
      [meetingText.patientReason,meetingText.patientReply,0],
      [meetingText.directReason,meetingText.directReply,3],
      [meetingText.notHer,meetingText.notHerReply,null]
    ];
    ask(meetingText.wrong,reasons.map(([label,text,index])=>[label,()=>{
      game.objection=label;
      xu(text,4.4);
      const open=recordPreview(index,reconnect,()=>{
        keepsake=null;lin.drowsy=false;accept();
      });
      function review(){
        ask(meetingText.review,[
          [meetingText.open,()=>open(review)],[meetingText.restart,requestRestart]
        ]);
      }
      const prompt=later(9,()=>ask(meetingText.drag,[
        [meetingText.open,()=>open(review)]
      ]));
      timedLine(4.6,()=>{
        announce(meetingText.preference,4.2);
        waitForLine(()=>events.includes(prompt));
      });
    }]));
  }
  function jump(entry){
    if(entry==='meeting')return;
    // Cancel the opening question; the checkpoint supplies its own dialogue.
    events=[];
    if(entry==='report'){readReport();return}
    if(entry==='reason'){inquire();return}
    if(entry==='ending-a'){accept();return}
    function review(){
      ask(meetingText.review,[
        [meetingText.open,()=>open(review)],[meetingText.restart,requestRestart]
      ]);
    }
    const open=recordPreview(null,reconnect,accept);
    if(entry==='editor'||entry.startsWith('memory-')){
      change('editing');$('clock').textContent=meetingText.privateCall;
      open(review,entry==='editor'?null:Number(entry.at(-1)));
      return;
    }
    if(entry==='ending-d')game.optimized=[2];
    const [photo,playback,editAgain]=open.seed(review);
    if(entry==='reunion')reconnect(photo,playback,editAgain);
    else atTable(photo,lines,playback,editAgain,entry);
  }
  function reconnect(photo,playback,editAgain){
    blendShot(.62);
    chapter(reunionText.chapter,'05:30');change('reunion');keepsake=photo;playTake=playback;
    revise=()=>{
      change('editing');keepsake=null;
      $('clock').textContent=reunionText.privateCall;editAgain();
    };
    $('clock').textContent=game.optimized.length?reunionText.custom:reunionText.original;
    roomTone.play('click');
    function showPhoto(){
      change('question');
      announce(reunionText.photo,Infinity);
      canvas.setAttribute('aria-label',reunionText.questionHint(recollections[game.question].object));
    }
    lin.drowsy=!game.optimized.includes(2);
    if(!lin.drowsy){
      later(1.3,()=>lines([
        [lin,reunionText.halfPast,2.3],
        [you,reunionText.rest,2.7],
        [lin,reunionText.train,3.9]
      ],showPhoto));
      return;
    }
    later(1.3,()=>choose(lin,reunionText.time,[[reunionText.answerTime,()=>{
      lines([[you,reunionText.answerTime,2.2],[lin,reunionText.awake,3.1]],()=>{
        lin.drowsy=false;roomTone.play('fabric');
        lines([[lin,reunionText.thinking,4.6]],showPhoto);
      });
    }]]));
  }
  function askMemory(){
    const story=recollections[game.question];
    change('reunion');roomTone.play('page');
    const changed=game.optimized.includes(game.question);
    lines([[you,story.question,1.8],[lin,changed?story.optimizedAnswer:story.answer,changed?5.2:4.1],
      [lin,changed?reunionText.why:reunionText.oldStory,3.8]],()=>{
      roomTone.play('fabric');
      atTable(keepsake,lines,playTake,revise);
    });
  }
  function target(x,y){
    if(scene==='question'&&x>384&&x<509&&y>190&&y<270)return {label:recollections[game.question].question,act:askMemory};
    if(scene==='folder'&&x>384&&x<509&&y>194&&y<272)return {label:meetingText.view,act:readReport};
    if(scene==='glass'&&!clean&&abs(x-mirrorX)<34&&y>81&&y<158)
      return {label:endingA.pat,act:()=>dust(x>=mirrorX)};
    if(scene==='empty'&&canReturn)return {act:completeGame,label:''};
  }
  function tap(x,y){
    // The reflection stays playable while Lin's directions are on screen.
    const hit=target(x,y);
    if(hit)hit.act();
    else if(scene==='glass'&&!clean&&now>=lineSince+clickAdvanceDelay)voice.hidden=true;
  }
  function key(code){
    if(talk()){answers.querySelector('button')?.focus();return}
    if(scene==='glass'&&!clean){
      if(['KeyA','ArrowLeft'].includes(code))dust(false);
      if(['KeyD','ArrowRight'].includes(code))dust(true);
    }else if(!directions.includes(code)){
      if(scene==='folder')readReport();
      if(scene==='question')askMemory();
      if(scene==='empty'&&canReturn)completeGame();
    }
  }
  function camera(){
    if(scene==='folder'||scene==='question')return {x:cam.w<330?387:335};
    if(scene==='report'){
      if(canvas.clientWidth<=670&&canvas.clientHeight>canvas.clientWidth)
        return {x:310,y:247+cam.h*.06};
      return {x:355-cam.w*.205,zoom:1.99,y:190};
    }
    if(scene==='glass')return {x:310,y:152,zoom:1.56};
    if(scene==='empty'||scene==='leaving')return {x:301,y:169,zoom:1.16};
  }
  function reflection(t){
    // The two backs are reflected in the glass. Screen right is his left.
    const opacity=c.globalAlpha;
    c.save();
    c.beginPath();c.rect(244,30,165,137);c.clip();
    rect('#24426155',244,30,165,137);
    c.globalAlpha=opacity*.8;
    for(const a of [you,lin]){
      const frame=sin(t*2+(a===lin?2:0))>.45?9:8;
      c.save();c.translate(a.x,148);c.scale(-1,1);
      if(a===lin)c.rotate(-.09);
      c.drawImage(art.friday,frame*64,a===lin?256:0,64,64,-64,-124,128,128);
      c.restore();
    }
    c.globalAlpha=opacity;
    if(!clean){
      rect('#ad7759',mirrorX+3,121,8,4);rect('#ebb475',mirrorX+5,120,4,3);
      rect('#f9d097',mirrorX+2,127,3,2);
      if(pat)pool(mirrorX+7,124,18,17,'#ffcf818c');
    }
    if(pat&&!decreased.matches){
      const p=(now-pat.at)/.56;
      if(p<1){
        c.globalAlpha=opacity*(1-p);
        for(let i=0;i<12;i++)rect(pat.right?'#ffcf91':'#e1efff',
          mirrorX+(pat.right?8:-8)+sin(i*4)*19*p,124+(i%4)*6*p-9*sin(Math.PI*p),2,2);
      }
    }
    c.globalAlpha=opacity;
    rect('#c6ecff1c',244,30,165,137);
    for(let i=0;i<135;i++)rect('#eefbff25',305-i*.55,31+i,6,1);
    c.drawImage(art.meeting,323,30,6,137,323,30,6,137);
    c.restore();
  }
  function draw(t){
    if(scene==='empty')return;
    if(keepsake){
      if(scene==='question')pool(445,225,54,30,'#ffdb92cd');
      rect('#865e54',420,210,51,30);rect('#fff7e6',420,209,51,29);
      c.drawImage(keepsake,422,211,47,23);
    }
    if(scene==='folder'){
      pool(445,228,38,25,'rgba(255,186,82,'+(.54+.2*sin(t*3))+')');
      const y=208+sin(t*3)*2;
      for(let i=0;i<4;i++)rect('#ffdc94',441+i,y+i,8-i*2,1);
    }
    if(scene==='glass'||scene==='hands'){
      c.save();
      const f=easeInOut((now-since)/.35);
      c.globalAlpha=scene==='glass'?f:1-f;
      reflection(t);
      c.restore();
    }
    drawVisitor(you,t);
    const seatY=lin.y;
    if(gesture==='straight')lin.y-=3;
    if(gesture==='look'&&sin(t*2)>0)lin.y+=2;
    drawVisitor(lin,night.hasAttribute('data-private-call')?1:t);lin.y=seatY;
  }
  function dispose(){
    delete night.dataset.meeting;
    night.removeAttribute('data-private-call');
    report.hidden=dayOne.hidden=true;
  }

  change('seated');
  canvas.setAttribute('aria-label',meetingText.meetingHint);
  $('controls').textContent=meetingText.controls;
  say(lin,meetingText.day,Infinity);
  afterLine(2,()=>choose(lin,meetingText.day,[
    [meetingText.fine,()=>reply('fine')],
    [meetingText.notGood,()=>reply('notGood')]
  ]));
  return {target,tap,key,camera,draw,dispose,jump};
}
