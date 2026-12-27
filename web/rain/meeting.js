'use strict';

// Seated conversation, first joint decision and the walk out of the clinic.
// All delays use the same pausable clock as the trip home.
function firstMeeting({xu,ask,doctor,drawVisitor,drawCoat,atTable,checkpoint}){
  const visit=session.visitRevision,modern=session.meetingRevision;
  let lampAt=null,gestureAt=null,chosenPhoto=null;
  const night=$('night'),report=$('report'),dayOne=$('dayOne');
  let scene='seated',since=now,gesture='',clean=false,pat=null;
  const mirrorX=280;
  let keepsake=null,playTake=null,revise=null,canReturn=false;
  let reunionTopics=null;
  let related=3,openRecords=null;
  let terminal=null,shared=false,nextToLin=false,table=null;
  const text=assistanceText;
  let chairSound=null,atWindow=false;
  let liftAt=null,lowerAt=null,photoAt=null;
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
      gesture=action||'';gestureAt=now+(['卷袖','公交','划线','挂断'].includes(action)?seconds:0);
      if(action==='翻页')roomTone.play('page');
      say(who,text,seconds);
      if(visit&&pause)timedLine(seconds+pause,next);
      else afterLine(seconds+(pause??.22),next);
    }
    next();
  }
  function castTurns(turns){
    return turns.map(([who,text,seconds,pause,cue])=>
      [who==='许'?doctor:who,text,seconds,visit?cue:'',pause]);
  }
  function recognize(){
    const bed=game.bed==='围巾'?meetingText.scarf:meetingText.quilt;
    lines(castTurns([...meetingText.recognition(game.name),...bed,...meetingText.today]),()=>{
      gesture='';
      choose(lin,meetingText.yesterday,[
        [meetingText.fine,()=>reply('fine')],
        [meetingText.notGood,()=>reply('notGood')]
      ]);
    });
  }
  function breakfast(){
    const turns=castTurns(meetingText.waitForYou);
    if(game.dinner==='沙县小吃'&&game.readSign)turns.push(['我',meetingText.shopSign,3.1]);
    lines([...turns,...castTurns(meetingText.breakfast[game.dinner]),...castTurns(meetingText.earlyTalk)],light);
  }
  function light(){
    if(!visit)return folder();
    lampAt=now;
    timedLine(.75,()=>lines(castTurns(meetingText.lamp),folder));
  }
  function folder(){
    change('folder');
    if(modern){
      later(4,()=>{if(scene==='folder')announce(text.hint,Infinity)});
      canvas.setAttribute('aria-label',text.hint);
    }else{
      announce(meetingText.folder,Infinity);
      canvas.setAttribute('aria-label',meetingText.folderHint);
    }
  }
  function reply(answer){
    game.firstAnswer=answer;
    if(modern){
      const response=answer==='fine'?meetingText.fineReply:meetingText.badReply;
      return lines([[you,meetingText[answer],2.2],...castTurns(response)],breakfast);
    }
    const dialogue=turns=>session.oldChoice?[]:castTurns(turns);
    const meal=dialogue(game.dinner==='赖床'?meetingText.legacySleep:meetingText.breakfast[game.dinner]);
    if(game.dinner==='沙县小吃'&&meal.length)meal[0][1]=meetingText.legacyEatOut;
    lines([
      [you,meetingText[answer],2.2],
      [lin,answer==='fine'?meetingText.patient:meetingText.sit,4.2],
      ...dialogue(meetingText.cat(game.name,game.bed,visit)),
      ...(visit&&game.readSign&&game.dinner==='沙县小吃'?[['我',meetingText.shopSign,3.1]]:[]),
      ...meal,
      [you,meetingText.early,2.8],
      [lin,meetingText.five,4.7],
      ...dialogue(meetingText.mornings)
    ],light);
  }
  function buildReport(){
    const list=$('changes');
    const keys=[game.dinner,'wake',
      game.fridgeJoke?'fridge':game.blueTowel?'towel':'bus','cat'];
    list.replaceChildren();
    function show(button,record){
      const [,before,after,index,source]=record;
      related=index;
      for(const item of list.children)item.setAttribute('aria-pressed',String(item===button));
      $('originalLine').textContent=typeof before==='function'?before(game.name):before;
      $('revisedLine').textContent=after;
      $('recordSource').textContent=source||'';
      $('recordSource').hidden=!source;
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
  function useTerminal(){
    return terminal??=assistanceCall({
      change,play:(turns,done)=>lines(castTurns(turns),done),buildReport,accept,discuss:inquire
    });
  }
  function readReport(){
    if(modern&&session.frame>=session.assistanceFrame)return useTerminal().start();
    if(visit){
      change('call',false,true);
      $('clock').textContent=meetingText.privateCall;
      lines([
        [doctor,meetingText.separate,3.1],
        [doctor,meetingText.recommendation,6],
        [you,meetingText.wakeExample,2.4],
        [doctor,meetingText.bothReading,3]
      ],()=>{
        change('report');roomTone.play('page');buildReport();decision();
      });
      return;
    }
    change('report');roomTone.play('page');
    buildReport();
    $('clock').textContent=meetingText.privateCall;
    xu(meetingText.unheard,3.8);
    afterLine(4,decision);
  }
  function decision(){
    if(terminal)return terminal.prompt();
    const talkItOver=()=>session.oldChoice?legacyReasons():inquire();
    ask(meetingText.together,[
      [meetingText.accept,()=>confirmEnding('A',accept,talkItOver)],[meetingText.inquire,talkItOver]
    ]);
  }
  function inquire(){
    change('reason');$('clock').textContent=terminal?text.resumeTime:meetingText.privateCall;
    if(!openRecords&&(!terminal||session.frame<session.tableFrame))
      openRecords=recordPreview(related,session.memoryRevision?takePhoto:reconnect,accept);
    function review(){
      if(scene==='sharing'){blendShot(.42);change('reason')}
      night.setAttribute('data-private-call','');$('clock').textContent=terminal?text.together:meetingText.privateCall;
      ask(meetingText.review,[
        [meetingText.open,()=>{night.removeAttribute('data-private-call');$('clock').textContent=memoryText.title;openRecords(review)}],
        [meetingText.returnToReport,()=>{change('report');decision()}],
        [meetingText.restart,requestRestart]
      ]);
    }
    if(terminal){
      if(shared){hide();openRecords(review);return}
      shared=true;
      startAct(4,()=>shareMorning(review));
      return;
    }
    xu(meetingText.check,4.8);
    afterLine(5,()=>{
      night.removeAttribute('data-private-call');
      $('clock').textContent=memoryText.title;
      if(session.memoryRevision){
        change('listening');
        roomTone.play('fabric');
        later(.95,()=>lines(castTurns(meetingText.share),()=>{
          blendShot(.45);change('sharing');
          roomTone.play('page');
          later(1.3,()=>{
            xu(memoryText.shareHelp,6.4);
            afterLine(6.6,()=>{hide();openRecords(review)});
          });
        }));
        return;
      }
      if(visit)return lines(castTurns(meetingText.share),()=>{hide();openRecords(review)});
      say(lin,meetingText.compareHint,3.6);
      afterLine(3.8,()=>{hide();openRecords(review)});
    });
  }
  function shareMorning(review){
    lampAt=null;change('listening');$('clock').textContent=text.together;
    roomTone.play('fabric');
    later(.95,()=>{
      blendShot(.42);change('sharing');roomTone.play('page');
      later(1.45,()=>{
        blendShot(.42);change('listeningBack');
        lines(castTurns(text.otherSide),()=>{
          blendShot(.35);change('push');roomTone.play('page');
          later(.88,()=>lines(castTurns(text.help),()=>{
            blendShot(.45);change('beside');
            showAnswers([[text.sit,()=>sitBeside(review)]]);
          }));
        });
      });
    });
  }
  function sitBeside(review){
    change('moving');roomTone.play('chair');
    walk(you,261,269,()=>walk(you,302,269,()=>{
      walk(you,303,248,()=>{
        face(you,lin);posture(you,7);nextToLin=true;
        roomTone.play('fabric');
        later(.72,()=>{
          change('beside');$('clock').textContent=memoryText.title;
          if(session.frame>=session.tableFrame)startTable();
          else openRecords(review);
        });
      },54);
    },65),57);
  }
  function createTable(){
    function beside(){
      if(nextToLin)return;
      blendShot(.38);nextToLin=true;
      Object.assign(you,{x:303,y:248,pose:7,bend:null,move:null});
      Object.assign(lin,{x:355,y:247,pose:7,bend:null,move:null,drowsy:false});
      face(you,lin);face(lin,you);
    }
    table=tableTalk({change,play:(turns,done)=>lines(castTurns(turns),done),beside});
    return beside;
  }
  function startTable(entry='editor'){
    const beside=createTable();
    shared=true;game.sharedMorning=true;
    game.reviewed=[];game.optimized=[];
    beside();change('beside');
    openRecords=recordPreview(related,takePhoto,accept,table);
    if(entry==='lin-decides'||entry==='pick-photo')openRecords.seed();
    else openRecords(null,entry.startsWith('memory-')?Number(entry.at(-1)):null);
  }
  function accept(){
    if(nextToLin){
      nextToLin=false;
      blendShot(.4);Object.assign(you,{x:244,y:247,pose:7,bend:null});
    }
    lampAt=null;change('seated',false,true);roomTone.play('page');
    xu(terminal?endingA.sounds:endingA.connect,5);
    afterLine(5.3,()=>{
      $('clock').textContent=shared||game.optimized?.length?endingA.revisedClock:endingA.clock;
      night.removeAttribute('data-private-call');
      roomTone.play('click');
      lines([
        [lin,endingA.willing,2.6,'straight'],
        ...(terminal?castTurns(endingA.morning):[
          ...castTurns(endingA.conversation),
          [you,endingA.flowerbed,2.6,'look'],
          [lin,endingA.cold,2.4]
        ])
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
    if(entry==='breakfast'){breakfast();return}
    if(entry==='report'){readReport();return}
    if(entry==='decision'){useTerminal().decide();return}
    if(entry==='reason'||entry==='ending-a')useTerminal();
    if(entry==='reason'){inquire();return}
    if(entry==='ending-a'){accept();return}
    if(entry==='editor'||entry.startsWith('memory-')||entry==='lin-decides'||entry==='pick-photo'){
      useTerminal();$('clock').textContent=text.together;
      startTable(entry);return;
    }
    function review(){
      ask(meetingText.review,[
        [meetingText.open,()=>open(review)],[meetingText.restart,requestRestart]
      ]);
    }
    game.saturday=game.sharedMorning=shared=true;
    useTerminal();createTable();
    const open=recordPreview(null,takePhoto,accept,table);
    if(entry==='ending-d')game.optimized=[2,3];
    const [photo,playback,editAgain,topics]=open.seed(review);
    if(entry==='reunion'||entry==='photo-question'){
      if(entry==='photo-question')game.reunionStarted=true;
      reconnect(photo,playback,editAgain,topics);
    }
    else{
      $('clock').textContent=reunionText.meeting;chapter(reunionText.chapter,'09:30');
      game.reunionStarted=true;
      atTable(photo,lines,playback,editAgain,entry);
    }
  }
  function takePhoto(photo,playback,editAgain,topics=null){
    nextToLin=false;
    if(table){
      if(game.reunionStarted){
        Object.assign(you,{x:244,y:247,pose:7,bend:null});
        reconnect(photo,playback,editAgain,topics);return;
      }
      function stepOut(){
        blendShot(.48);chosenPhoto=null;change('corridor');
        walk(you,292,274,()=>walk(you,211,383,()=>{
          roomTone.play('slide');startAct(5,()=>reconnect(photo,playback,editAgain,topics));
        },82),66);
      }
      if(topics)stepOut();
      else{
        change('carry');chosenPhoto=photo;roomTone.play('page');
        later(1.42,stepOut);
      }
      return;
    }
    chosenPhoto=photo;change('carry');
    roomTone.play('page');
    later(1.4,()=>{roomTone.play('click');$('chapter').textContent=memoryText.shortly;game.chapterAt=now});
    later(3.65,()=>{chosenPhoto=null;reconnect(photo,playback,editAgain)});
  }
  function reconnect(photo,playback,editAgain,topics=null){
    const returning=game.reunionStarted;
    if(!returning)game.saturday=!!table&&session.frame>=session.secondFrame;
    photoAt=liftAt=lowerAt=null;
    game.reunionStarted=true;
    blendShot(.62);
    if(!table||!returning)chapter(reunionText.chapter,'09:30');
    change('reunion');keepsake=photo;playTake=playback;reunionTopics=topics;
    if(table&&!returning){
      $('chapter').textContent=memoryText.shortly;
      Object.assign(lin,{x:355,y:247,dir:-1,pose:7,bend:null,move:null});
    }
    revise=()=>{
      change('editing');keepsake=null;reunionTopics=null;
      $('clock').textContent=reunionText.privateCall;editAgain();
    };
    $('clock').textContent=reunionText.meeting;
    roomTone.play('click');
    function showPhoto(){
      if(reunionTopics?.microwave){
        game.question=0;playTake=reunionTopics.microwave;
        askMemory();return;
      }
      change('question');
      if(reunionTopics){
        canvas.setAttribute('aria-label',reunionText.topicHint);
        announce(reunionText.topicHint,Infinity);
        showAnswers(reunionTopics.map(([index,replay])=>[recollections[index].question,()=>{
          game.question=index;playTake=replay;askMemory();
        }]));
        return;
      }
      announce(reunionText.photo,Infinity);
      canvas.setAttribute('aria-label',reunionText.questionHint(recollections[game.question].object));
    }
    if(session.reunionRevision){
      chairSound=null;atWindow=game.optimized.includes(2);
      // Revisiting the list doesn't send her back to sleep or erase this morning.
      if(returning){lin.drowsy=false;atWindow=true;later(.85,showPhoto);return}
      return arriveAgain(showPhoto);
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
  function arriveAgain(showPhoto){
    change('returning');
    Object.assign(you,{x:141,y:283,pose:0,bend:null});orient(you,1,0);
    lin.drowsy=!atWindow;
    if(game.saturday&&!atWindow){
      later(1.4,()=>showAnswers([[saturdayText.approach,()=>approachSleeper(showPhoto)]]));
      return;
    }
    if(atWindow){
      Object.assign(lin,{x:351,y:213,pose:0,bend:null});
      orient(lin,0,-1);
      later(.82,()=>face(lin,you));
      // Come around the inside of the chair, not through its back.
      later(1.16,()=>walk(lin,305,219,()=>{
        walk(lin,305,249,()=>walk(lin,355,247,()=>{
          face(lin,you);posture(lin,7);roomTone.play('fabric');
        },81),71);
      },80));
    }
    later(.42,()=>walk(you,213,256,()=>{
      face(you,lin);you.pose=2;you.reach=now;
      later(.21,()=>{chairSound=now;roomTone.play('chair')});
      later(.5,()=>walk(you,244,247,()=>{
        face(you,lin);posture(you,7);
        later(.67,()=>{
          change('reunion');
          if(atWindow){lines(castTurns(reunionText.window),showPhoto);return}
          choose(lin,reunionText.time,[[reunionText.answerTime,()=>lines(castTurns(reunionText.nap),showPhoto)]]);
        });
      },57));
      if(!atWindow)later(.85,()=>{lin.drowsy=false;roomTone.play('fabric')});
    },68));
  }
  function approachSleeper(showPhoto){
    const copy=saturdayText;
    change('byChair');
    walk(you,213,256,()=>{
      face(you,lin);you.pose=2;you.reach=now;
      chairSound=now;roomTone.play('chair');
      later(.68,()=>lines(castTurns(copy.sleepy),()=>{
        liftAt=now;roomTone.play('fabric');
        later(.68,()=>{
          lin.drowsy=false;
          lines([[lin,copy.reason,3]],()=>{
            lowerAt=now;lin.drowsy=true;
            later(.66,()=>lines(castTurns(copy.five),()=>showAnswers([[copy.sit,sit]])));
          });
        });
      }));
    },68);
    function sit(){
      walk(you,244,247,()=>{
        face(you,lin);posture(you,7);roomTone.play('fabric');
        later(.6,()=>showAnswers([[copy.wake,()=>wake(false)],[copy.wait,()=>wake(true)]]));
      },57);
    }
    function wake(wait){
      game.waitedAtTable=wait;
      const turns=castTurns(wait?copy.waited:copy.woke);
      function rise(){
        liftAt=now;lowerAt=null;roomTone.play('fabric');
        later(.68,()=>{
          lin.drowsy=false;change('reunion');
          lines(turns,showPhoto);
        });
      }
      if(wait)later(3.2,rise);
      else lines([turns.shift()],rise);
    }
  }
  function askMemory(){
    const story=recollections[game.question];
    change('reunion');if(keepsake)roomTone.play('page');
    const changed=game.optimized.includes(game.question);
    if(reunionTopics?.microwave){
      const copy=reunionText.microwave;
      lines(castTurns([...copy.open,...(changed?copy.assisted:copy.original)]),()=>{
        change('lowerView');roomTone.play('fabric');
        later(.85,()=>atTable(keepsake,lines,playTake,revise));
      });
      return;
    }
    if(game.saturday){
      lines([[you,story.question,1.8],[lin,changed?story.optimizedAnswer:story.answer,changed?5.2:4.1],
        ...castTurns(saturdayText.tease)],()=>{
        if(keepsake){photoAt=now;roomTone.play('page')}
        later(.87,()=>lines(castTurns(saturdayText.thunder),()=>{
          change('lowerView');roomTone.play('fabric');
          later(.85,()=>atTable(keepsake,lines,playTake,revise));
        }));
      });
      return;
    }
    lines([[you,story.question,1.8],[lin,changed?story.optimizedAnswer:story.answer,changed?5.2:4.1],
      [lin,changed&&!session.reunionRevision?reunionText.why:reunionText.oldStory,3.8]],()=>{
      roomTone.play('fabric');
      atTable(keepsake,lines,playTake,revise);
    });
  }
  function target(x,y){
    if(scene==='question'&&!reunionTopics&&(session.reunionRevision?abs(x-300)<48&&y>174&&y<248:x>384&&x<509&&y>190&&y<270))return {label:recollections[game.question].question,act:askMemory};
    if(scene==='folder'&&x>384&&x<509&&y>194&&y<272)return {label:modern?text.connect:meetingText.view,act:readReport};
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
    if(scene==='backs')return {x:320,y:180,zoom:1.9};
    if(scene==='tableTalk'||scene==='linSigns')return {x:327,y:180,zoom:1.76};
    if(scene==='sharing'||scene==='push'||scene==='carry')return {x:320,y:183,zoom:1.52};
    if(scene==='ring'||scene==='phone')return {x:324,y:180,zoom:1.58};
    if(visit&&lampAt!==null&&scene==='seated'&&now-lampAt<8.5)return {x:cam.w<330?328:319};
    if((keepsake||reunionTopics)&&session.reunionRevision){
      if(scene==='returning'||scene==='byChair'&&you.move){
        const width=296;
        return {x:clamp((you.x+lin.x)/2,253,300),y:182,zoom:1.31,
          minWidth:game.saturday&&!atWindow&&scene==='returning'?width:width-(width-226)*easeInOut((now-since-1.2)/1.9)};
      }
      if(scene==='lowerView')return {x:300,y:205,zoom:2.3};
      return {x:300,y:181,zoom:scene==='question'?1.88:1.65};
    }
    if(scene==='folder'||scene==='question')return {x:cam.w<330?387:335};
    if(scene==='report'){
      if(canvas.clientWidth<=670&&canvas.clientHeight>canvas.clientWidth)
        return {x:310,y:247+cam.h*.06+clamp((740-canvas.clientHeight)*.22,0,44)};
      return {x:355-cam.w*.205,zoom:1.99,y:190};
    }
    if(scene==='glass')return {x:310,y:canvas.clientHeight<440?166:152,zoom:1.56};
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
    if(visit)c.drawImage(art.chair,84,96,36,40,lin.x+3,94,26,40);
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
  function slidePhoto(){
    const elapsed=now-since,slide=easeInOut(elapsed/1.27),off=easeInOut((elapsed-1.4)/.65);
    c.drawImage(art.table,0,0);
    c.save();c.translate(357-60*slide,185+68*slide);c.rotate(.26-.35*slide);
    rect('#46374588',-59,-33,125,74);rect('#fffae9',-62,-36,124,73);
    c.drawImage(chosenPhoto,-58,-32,116,59);c.restore();
    if(off){
      rect('rgba(22,28,49,'+off*.74+')',0,0,640,360);
      for(let j=0;j<82;j++){
        const w=round(46+j*.32);
        rect('rgba(41,34,44,'+off*.64+')',320-w,j,w*2,1);
      }
      rect('rgba(41,34,44,'+off*.67+')',317,82,6,44);
    }
  }
  function shareTable(){
    const turn=scene==='push'?1:easeInOut((now-since-.18)/1.15);
    const slide=scene==='push' ? .62+.38*easeInOut((now-since)/.8) :
      (terminal ? .62 : 1)*easeInOut((now-since-.25)/1.18);
    const x=round(374-54*slide),y=round(189+13*slide);
    c.drawImage(art.table,0,0);
    pool(x,y+20,114,37,'#46354788');
    c.save();c.translate(x,y);c.scale(1,.64);c.rotate((turn-1)*1.32);
    rect('#213043',-87,-60,174,124);rect('#516c7e',-86,-61,172,119);
    rect('#eff0dc',-80,-55,160,107);rect('#48737d',-80,-55,160,13);
    rect('#9ddbcf',-72,-50,38,4);
    for(let i=0;i<5;i++){
      const v=-34+17*i;
      rect('#74909a',-69,v,23+7*(i%2),5);
      rect('#b9ccca',-31,v+1,94,3);
      rect('#356370',59,v-2,9,9);
    }
    rect('#ffcc7e',-2,54,5,2);
    c.restore();
    if(scene==='sharing')stageCue('screen');
  }
  function earpiece(){
    if((scene==='listening'&&now-since>.48)||(scene==='folder'&&now-since<.3))return;
    const x=lin.x+9,y=lin.y-65;
    rect('#39465b',x-1,y-1,7,9);rect('#e4edf0',x,y,5,5);
    rect('#83b5bb',x+1,y+4,3,5);
  }
  function visitors(t){
    const dt=chairSound===null?-1:now-chairSound;
    const shift=round(8*(easeInOut(dt/.32)-easeInOut((dt-.5)/.45)));
    meetingChairs(shift,0);visitorCoat(223-shift,174);
    const sleeping=game.saturday&&!atWindow&&lin.drowsy;
    if(sleeping)meetingDesk(t,keepsake);
    if(atWindow&&lin.y<232){
      // The chair back occludes her shoes while she is by the window.
      drawVisitor(lin,t);
      c.drawImage(art.meeting,327,175,54,58,327,175,54,58);
      c.drawImage(art.chair,84,96,36,40,356,173,25,42);
    }else if(!atWindow&&lin.drowsy){
      // Leave her feet planted. Only her shoulders and head lift from her sleeve.
      const rest=!game.saturday?1-easeInOut(dt/.64):
        lowerAt!==null?easeInOut((now-lowerAt)/.62):
        liftAt!==null?1-easeInOut((now-liftAt)/.62):
        1-.18*(easeInOut(dt/.34)-easeInOut((dt-.34)/.43));
      c.save();c.beginPath();c.rect(320,219,68,40);c.clip();drawVisitor(lin,t);c.restore();
      c.save();c.beginPath();c.rect(298,110,92,109);c.clip();
      c.translate(355,219);c.rotate((sleeping?-.24:-.31)*rest);
      if(!sleeping)c.scale(1,1-.12*rest);
      c.translate(-355,-219);
      drawVisitor(lin,t);c.restore();
    }else{
      drawVisitor(lin,t);
      if(!atWindow&&(game.saturday?liftAt!==null&&now-liftAt<8:dt>.6&&dt<9.3)){
        rect('#d88c76',345,191,5,1);rect('#d88c76',346,193,5,1);
      }
    }
    const slide=photoAt===null?0:easeInOut((now-photoAt)/.8);
    if(!sleeping)meetingDesk(t,keepsake,scene==='question',1,0,slide);
    if(photoAt!==null&&now-photoAt<1.72)stageCue('photo');
    drawVisitor(you,t);
  }
  function passingBus(age){
    if(decreased.matches||age<0||age>=2.6)return;
    const x=round(545-506*age/2.6);
    c.save();
    c.beginPath();
    for(const u of [117,157,243,329,415,501])c.rect(u,148,u===117?34:u===501?45:80,20);
    c.clip();
    rect('#6c8099',x,154,60,14);rect('#c2cfdb',x+1,153,58,2);
    rect('#adc1d3',x,162,60,4);rect('#dfa782',x,163,60,1);
    for(let i=0;i<7;i++)rect(i===0?'#ffe6b2':'#abc8d9',x+2+i*8,156,7,4);
    rect('#ffe4b3',x,165,3,2);rect('#eb9278',x+58,164,2,3);
    c.restore();
  }
  function draw(t){
    if(scene==='backs'){tableBacks(now-since);return}
    if((keepsake||reunionTopics)&&session.reunionRevision){visitors(t);return}
    if(scene==='sharing'||scene==='push'){shareTable();return}
    if(scene==='carry'){slidePhoto();return}
    if(scene==='empty')return;
    if(nextToLin||scene==='moving'||scene==='corridor'){
      const shift=nextToLin?59:round(clamp(you.x-244,0,59));
      meetingChairs(scene==='corridor'?-59:-shift,0,true);
      if(['coatBack','steppingOut','corridor'].includes(scene)){
        const drop=scene==='coatBack'?easeInOut((now-since)/.5):1;
        c.drawImage(art.chair,84,96,36,40,339+round(19*drop),207-round(33*drop),25,42);
      }
    }
    if(gesture==='公交')passingBus(now-gestureAt);
    if(keepsake){
      if(scene==='question')pool(445,225,54,30,'#ffdb92cd');
      rect('#865e54',420,210,51,30);rect('#fff7e6',420,209,51,29);
      c.drawImage(keepsake,422,211,47,23);
    }
    if(visit&&['seated','folder','call','report','reason'].includes(scene)&&!terminal){
      rect('#3e5465',387,225,14,6);
      rect('#73959e',389,225,10,2);
      if(lampAt!==null){
        pool(394,227,17,14,'rgba(255,198,94,'+(.63+.1*sin(t*3))+')');
        rect('#fff0a2',391,225,6,4);
      }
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
    if(terminal&&['call','report','ring'].includes(scene))
      lin.y+=round(3*(scene==='ring'?1-easeInOut((now-since)/.35):1));
    if(gesture==='look'&&sin(t*2)>0)lin.y+=2;
    const age=now-gestureAt;
    if(gesture==='低头'||gesture==='理袖口')lin.y+=round(3*easeInOut(age/.44));
    if(!decreased.matches&&['指鬓角','比猫','比一点'].includes(gesture))
      lin.y-=round(2*(easeInOut(age/.4)-easeInOut((age-1.5)/.5)));
    if(gesture==='笑')lin.y-=round(2*sin(age*7)*Math.max(0,1-age));
    const glance=modern&&((lampAt!==null&&now-lampAt<1.75)||(gesture==='看钟'&&age>.6&&age<2.2));
    // The seated atlas always faces left. Turn in place toward the clock
    // or the indicator without moving the coat she's holding.
    if(glance){c.save();c.translate(2*lin.x,0);c.scale(-1,1)}
    drawVisitor(lin,t);
    if(glance)c.restore();
    if(visit&&lin.pose!==7&&['stand','glass','hands','leaving'].includes(scene))drawCoat(true,true);
    if(visit&&lin.pose===7&&!keepsake){
      drawCoat();
      if((modern&&scene==='folder')||(session.memoryRevision&&['call','report','reason','listening','ring','phone','decision'].includes(scene)))earpiece();
      if(age>=0&&age<2.65&&actionText[gesture])stageCue(gesture);
      if(scene==='listening')stageCue('listen');
      if(scene==='ring'&&now-since<1.42)stageCue('call');
      if(terminal&&['ring','phone','call','report'].includes(scene))drawCallDesk(scene,now-since,gesture,age);
    }
    lin.y=seatY;
    if(table&&nextToLin&&scene!=='backs')sharedScreen(now-since,scene==='linSigns');
  }
  function dispose(){
    terminal?.dispose();
    delete night.dataset.meeting;
    night.removeAttribute('data-private-call');
    report.hidden=dayOne.hidden=true;
  }

  change('seated');
  canvas.setAttribute('aria-label',meetingText.meetingHint);
  $('controls').textContent=meetingText.controls;
  if(modern){
    if(!checkpoint)later(.9,recognize);
  }else{
    say(lin,meetingText.day,Infinity);
    afterLine(2,()=>{
      voice.hidden=false;
      showAnswers([
        [meetingText.fine,()=>reply('fine')],
        [meetingText.notGood,()=>reply('notGood')]
      ]);
    });
  }
  return {target,tap,key,camera,draw,dispose,jump,
    get blocked(){return (modern&&scene==='folder')||(terminal&&scene==='glass'&&!clean)||(session.reunionRevision&&scene==='question')}};
}
