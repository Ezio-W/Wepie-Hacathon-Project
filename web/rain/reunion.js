'use strict';

// The same chairs, folded suggestion sheet and photograph stay in the
// room on both sides of the close-up. Offsets move with the chair legs.
function meetingChairs(left,right,empty=false){
  if(left){
    c.drawImage(art.chair,0,96,84,95,191,174,84,95);
    c.drawImage(art.chair,84,0,84,95,191-left,174,84,95);
  }
  if(right){
    c.drawImage(art.chair,0,0,83,95,302,174,83,95);
    c.drawImage(art.chair,84,0,84,95,302+right,174,84,95);
    c.drawImage(art.meeting,380,222,20,71,380,222,20,71);
  }
  if(empty)return;
  c.drawImage(art.chair,84,96,36,40,356+right,173,25,42);
  rect('#735b58',423,216,35,17);rect('#f9efdc',423,214,35,17);
  rect('#bdac9d',440,214,1,16);rect('#819da4',426,217,12,2);
  for(let j=0;j<3;j++)rect('#b7afa3',426,221+3*j,11,1);
}
function visitorCoat(x,y){
  x=round(x);y=round(y);
  const autumn=session.reunionRevision;
  for(let j=0;j<36;j++){
    const w=10+Math.min(4,j>>1);
    rect('#17223b',x-w,y+j,w*2,1);
    rect(autumn?'#805540':'#335673',x-w+2,y+j,w*2-4,1);
    rect(autumn?'#af8056':'#5e8195',x-8,y+j,2,1);
    rect(autumn?'#563c38':'#203652',x+4,y+j,5,1);
    if(j<10)rect(autumn?'#ecba84':'#a0bcca',x-9+j,y+j,3,1);
    if(j%8===3)rect('#e8ba7d',x-2,y+j,2,2);
  }
  rect('#17223b',x-12,y+35,25,2);
}
function meetingDesk(t,photo,highlight=false,power=1,flip=0,slide=0){
  pool(300,250,46,9,'#26314b78');
  for(const x of [271,325]){
    rect('#27364c',x,214,5,38);rect('#839eae',x+1,221,2,29);
  }
  rect('#263950',264,208,72,16);rect('#b68567',265,211,70,10);
  rect('#e8bc8d',265,205,70,10);rect('#ffdcab',265,213,70,2);
  rect('#15233b',292,222,16,6);rect(power?'#ffb863':'#55748b',295,224,10,2);
  const x=275;
  rect('#66464c',x-8,203,16,3);rect('#bb895c',x-7,202,14,2);
  rect('#634555',x-2,182,4,21);rect('#efbe77',x-1,182,2,20);
  for(let i=0;i<13;i++){
    const w=6+Math.floor(i*.4);
    rect('#765259',x-w,173+i,2*w,1);
    rect(power?'#ffbd61':'#b6a397',x-w+1,173+i,2*w-2,1);
    rect(power?'#ffe3a0':'#e1d6c3',x-3,173+i,2,1);
  }
  if(power)pool(x,185,47,41,'rgba(255,186,90,'+(.48*power)+')');
  if(!photo)return;
  if(highlight)pool(309,204,45,26,'rgba(255,213,128,'+(.65+.22*sin(t*3))+')');
  c.save();c.translate(309-round(17*slide),204+round(4*slide)-11*sin(flip*Math.PI));c.scale(1,Math.cos(flip*Math.PI));
  rect('#765448',-20,-8,40,18);rect('#fff6dd',-20,-9,40,18);
  if(flip<.5)c.drawImage(photo,-18,-8,36,15);
  else rect('#d9be96',-13,2,22,1);
  c.restore();
}

// This pair of taps is private to the table. The rhythm recorded outside
// 402 stays untouched, even if the player waits a long time between taps.
function secondMeeting({xu,ask,doctor,drawVisitor,photo,lines,train,playTake,revise,start}){
  const night=$('night'),clock=$('clock'),modern=session.reunionRevision;
  const herLead=session.frame>=session.tableEchoFrame;
  const saturday=game.saturday;
  const play=(script,done)=>lines(script.map(([name,line,duration,pause])=>
    [name==='许'?doctor:name,line,duration,'',pause]),done);
  let withdrawn=null,turnAt=null,turnedBack=null;
  function caption(story){
    showEndingText(story);
    game.place=story.label+' · '+story.title;
    canvas.setAttribute('aria-label',game.place+'。'+story.returnHint);
    announce(story.returnHint,Infinity);
  }
  let scene,since,first=null,second=null,reply=null,lightsOut=null;
  let tableResolved=false;
  let lamp=300,chairAt=null,chairBack=null,coatAt=null;
  let collectAt=null,hisChair=null;
  let newEndingB=false,coatRestAt=null;
  let reaction=null;
  function glance(next){
    blendShot(next ? .24 : .16);
    reaction=next;
  }
  const age=()=>now-since;
  const ramp=(at,duration)=>at===null?0:clamp((now-at)/duration,0,1);
  function change(name){
    // Follow the photograph down to the table and back to the two chairs.
    // Don't dissolve between consecutive actions within the same close-up.
    const cuts=modern?['table','switch','paper','compare']:['table','decision','pen','today','signed'];
    if(cuts.includes(name))blendShot(.46);
    scene=night.dataset.meeting=name;since=now;pointer=mouse=null;hide();
    night.toggleAttribute('data-private-call',['decision','compare','terms','agree','refusal','rain'].includes(name));
  }
  function action(label){
    canvas.setAttribute('aria-label',label+reunionText.keyboard);
  }
  function knock(){
    if(herLead){
      if(first===null||tableResolved||now-first<.3)return;
      second=now;roomTone.play('tap');
      resolveTable(.62);
      return;
    }
    if(second!==null||age()<(modern?1.12:.35))return;
    if(first!==null&&now-first<.12)return;
    hide();roomTone.play('tap');
    if(first===null){
      first=now;
      // A pause leaves room for eye contact, but a quick pair of taps
      // never cuts away or waits for the reverse shot to finish.
      if(modern)later(.85,()=>{if(second===null)glance('waiting')});
      later(4,()=>{if(second===null)announce(reunionText.second,Infinity)});
      return;
    }
    if(reaction)glance(null);
    second=now;
    later(.36,()=>{reply=now;roomTone.play('reply')});
    resolveTable(.93);
  }
  function resolveTable(delay){
    tableResolved=true;
    hide();
    later(delay,()=>{
      change('reply');
      say(lin,reunionText.comeIn,Infinity);
      action(reunionText.back);
      if(modern){
        glance('laugh');
        later(1.1,()=>{if(reaction)glance(null)});
      }
      afterLine(1.35,()=>showAnswers([[reunionText.back,decision]]));
    });
  }
  function decision(){
    if(reaction)glance(null);
    change('decision');clock.textContent=reunionText.privateCall;
    roomTone.play('fabric');
    if(modern){
      if(game.optimized.length){
        later(.8,()=>ask(reunionText.discussed,[
          [reunionText.agreePlan,confirmPlan],[reunionText.reconsider,revise]
        ]));
      }else if(saturday){
        later(.8,()=>play(saturdayText.check,()=>{
          withdrawn=now;roomTone.play('click');
          later(.82,()=>play(saturdayText.same,()=>{
            game.clinicRain=now;roomTone.play('rain');roomTone.place('rainGlass');
            blendShot(.75);change('rain');
            later(2.7,()=>ask(reunionText.decision,[
              [reunionText.accept,confirmOriginal],[reunionText.reject,compare]
            ]));
          }));
        }));
      }else{
        later(.8,()=>lines([
          [doctor,reunionText.checkMore,3.6],[you,reunionText.nothing,2.4],
          [doctor,reunionText.putAway,3.2]
        ],()=>{
          withdrawn=now;roomTone.play('click');
          later(.85,()=>ask(reunionText.decision,[
            [reunionText.accept,confirmOriginal],[reunionText.reject,compare]
          ]));
        }));
      }
      return;
    }
    if(game.optimized.length){
      later(.8,()=>ask(reunionText.customDecision,[
        [reunionText.accept,confirmPlan],[reunionText.revise,revise]
      ]));
      return;
    }
    later(.8,()=>ask(reunionText.decision,[
      [reunionText.accept,confirmOriginal],[reunionText.reject,compare]
    ]));
  }
  function confirmOriginal(){confirmEnding('B',accept,compare)}
  function confirmPlan(){confirmEnding('D',today,revise)}
  // Read back the habits they discussed, not a change to the memory itself.
  function today(){
    change('terms');
    if(modern){
      xu(saturday?endingD.ownForm:endingD.form,4.6);
      afterLine(4.8,()=>{
        change('paper');clock.textContent=reunionText.clock;
        chapter(saturday?endingD.aid:endingD.application,'09:31');roomTone.play('page');
        action(endingD.turnHint);announce(endingD.turnHint,Infinity);
      });
      return;
    }
    discussPlan();
  }
  function discussPlan(){
    const order=[game.question,...recollections.keys()];
    const kept=order.find(i=>!game.optimized.includes(i));
    const changed=order.find(i=>game.optimized.includes(i));
    const read=()=>{
      clock.textContent=reunionText.clock;roomTone.play('page');
      night.removeAttribute('data-private-call');
      const reactions=[recollections[kept].keptLine,recollections[changed].changedLine];
      if(modern&&changed===game.question)reactions.reverse();
      lines([
        ...reactions.map(line=>[lin,line,4.4]),
        [you,endingD.change,3.2],
        [lin,endingD.pen,2.8]
      ],()=>{
        change('pen');
        if(!modern)chapter(endingD.application,'09:31');
        action(endingD.givePen);
        $('controls').textContent=endingD.controls;
        later(2,()=>{if(scene==='pen')announce(endingD.hint,Infinity)});
      });
    };
    if(modern){
      change('readingPlan');turnAt=now;roomTone.play('page');later(1.1,read);
    }else{
      xu(endingD.form,4.6);afterLine(4.8,read);
    }
  }
  function lendPen(){
    change('writing');roomTone.play('fabric');
    later(1.15,()=>roomTone.play(modern?'pencil':'page'));
    later(3.1,()=>{
      if(!modern){readToday();return}
      change('written');action(endingD.showHint);announce(endingD.showHint,Infinity);
    });
  }
  function turnBack(){
    turnedBack=now;change('unfold');roomTone.play('page');later(1.1,readToday);
  }
  function readToday(){
    change('today');
    lines([
      [you,endingD.unchanged,2.6],
      [lin,endingD.lastLine,3.1],
      [you,endingD.expires,2.4],
      [lin,endingD.agree,3.8],
      [you,endingD.tomorrow,2.6],
      [lin,endingD.askAgain,4.3]
    ],()=>{
      change('signed');clock.hidden=true;game.place=endingD.title;
      caption(endingD);
    });
  }
  let departure=null;
  function leave(){
    change('departure');blendShot(.52);
    clock.textContent=reunionText.recordTime;
    chapter(reunionText.closed,'09:32');
    departure=saturday?saturdayFarewell({play,photo,drawVisitor}):leaveMeeting({lines,doctor,photo,drawVisitor});
  }
  function note(){
    if(saturday&&scene==='compare'){
      change('refusal');blendShot(.45);
      play(saturdayText.afterCheck,showNote);
      return;
    }
    showNote();
  }
  function showNote(){
    change('closed');clock.textContent=reunionText.recordTime;
    patientStatement(leave);
  }
  function compare(){
    game.reviewStarted=true;
    if(session.reviewRevision){
      change('refusal');
      withdrawn=now-1;
      if(saturday){
        play(saturdayText.refusal,()=>choose(you,saturdayText.unsure,[[reunionText.differences,openComparison]]));
        return;
      }
      lines([
        [doctor,reunionText.relay,3.5],
        [you,reunionText.onceMore,3.2],
        [doctor,reunionText.which,2.1]
      ],()=>choose(you,reunionText.herTap,[[reunionText.differences,openComparison]]));
      return;
    }
    change('compare');
    xu(reunionText.compare,5);
    afterLine(5.1,openComparison);
  }
  function openComparison(){
    if(session.reviewRevision){
      change('compare');withdrawn=now-1;
      reviewDifferences(playTake,null,note);
    }else reviewDifferences(playTake,lookAgain,finishReview);
  }
  function lookAgain(){
    change('again');game.lookedAgain=true;clock.textContent=reunionText.clock;
    lines([[lin,reunionText.what,2.4],[you,reunionText.blurred,2.9]],()=>{
      change('closer');roomTone.play('fabric');
      later(.85,()=>choose(lin,reunionText.closer,[[reunionText.clear,()=>{
        lines([[you,reunionText.clear,2.3],[lin,reunionText.yes,2.1]],()=>{
          showAnswers([[reunionText.acceptHer,()=>confirmEnding('B',accept,finishReview)],[reunionText.refuse,finishReview]]);
        });
      }]]));
    });
  }
  function finishReview(){
    change('closed');clock.textContent=reunionText.ward;
    later(.85,()=>patientStatement());
  }
  function accept(){
    if(scene==='rain')blendShot(.44);
    change('agree');
    photo=null;
    roomTone.endingB(true);
    newEndingB=session.frame>=session.endingBFrame;
    if(newEndingB){
      xu(endingB.newScene.farewell,2.3);
      afterLine(2.6,catConversation);
      return;
    }
    xu(saturday?endingB.together:endingB.agreed,5.5);
    afterLine(5.6,()=>{
      change('switch');clock.textContent=reunionText.clock;roomTone.play('click');
      action(endingB.switchHint);
      later(3,()=>{if(scene==='switch')announce(endingB.lights,Infinity)});
    });
  }
  function catConversation(){
    change('standing');clock.textContent=reunionText.clock;
    chairAt=hisChair=now;roomTone.play('chair');
    walk(you,188,283,()=>face(you,lin),62);
    walk(lin,347,275,()=>walk(lin,248,264,()=>{
      face(lin,you);lin.pose=2;lin.reach=Infinity;collectAt=now;
      roomTone.play('fabric');
      change('before');
      play(endingB.newScene.talk,()=>{
        change('sit');action(endingB.sit);
        choose(lin,endingB.newScene.previous,[[endingB.sit,sit]]);
      });
    },78),47);
  }
  function turnOff(){
    change('yesterday');lightsOut=now;roomTone.play('click');
    if(modern){
      later(.52,()=>roomTone.play('page'));
      later(1.55,()=>lines([
        [lin,endingB.ask,2.7],[you,endingB.yes,1.65],[lin,saturday?endingB.address:endingB.howLong,4.3]
      ],sixYears));
      return;
    }
    const line=game.firstAnswer==='fine'?endingB.doubt:endingB.badDay;
    later(1.1,()=>lines([[lin,line,3.9]],()=>{
      choose(lin,endingB.ask,[[endingB.yes,()=>{
        lines([[you,endingB.yes,1.65]],()=>choose(lin,endingB.howLong,[[endingB.years,sixYears]]));
      }]]);
    }));
  }
  function sixYears(){
    change('years');say(you,endingB.years,2.9);
    later(1.65,train);
    timedLine(5.25,()=>lines([
      [lin,endingB.tell,3.45],
      [you,endingB.start,2],
      [lin,endingB.wait,3],
      ...(saturday?[]:[[lin,endingB.yesterday,2.6]])
    ],()=>choose(lin,saturday?endingB.lastNight:endingB.question,[
      [endingB.shaxian,()=>dinner(true)],[endingB.skipped,()=>dinner(false)]
    ])));
  }
  function dinner(ate){
    if(modern)game.yesterday=ate?'沙县小吃':'没吃';
    change('dinner');
    lines(ate?[
      [you,endingB.shaxian,2.8],
      [lin,endingB.open,2.3],
      [you,endingB.moved,2.8],
      [lin,endingB.remember,3],
      [you,endingB.cilantro,4.1],
      [lin,endingB.me,3],
      [you,endingB.yes,2.2],
      [lin,endingB.wrong,3.8]
    ]:[
      [you,endingB.skipped,2.6],
      [lin,endingB.when,2.2],
      [you,endingB.four,3.3],
      [lin,endingB.then,2],
      [you,endingB.appointment,3],
      [lin,endingB.restaurant,4.3],
      [you,endingB.moved,2.8],
      [lin,endingB.cross,3.4]
    ],offerCoat);
  }
  function offerCoat(){
    change('standing');chairAt=now;roomTone.play(modern?'chair':'fabric');
    if(modern){
      // He steps aside. She goes around the desk to get his coat, not hers.
      later(.42,()=>{
        hisChair=now;
        walk(you,188,283,()=>face(you,lin),62);
      });
      walk(lin,347,275,()=>{
        walk(lin,248,264,()=>{
          orient(lin,-1,0);lin.pose=2;lin.reach=Infinity;collectAt=now;
          roomTone.play('fabric');
          later(.62,()=>{
            change('coat');action(endingB.coat);
            showAnswers([[endingB.coat,takeCoat]]);
          });
        },78);
      },47);
      return;
    }
    walk(lin,333,266,()=>{
      face(lin,you);lin.pose=2;lin.reach=Infinity;
      change('coat');action(endingB.coat);
      showAnswers([[endingB.coat,takeCoat]]);
    },39);
  }
  function takeCoat(){
    change('before');coatAt=now;roomTone.play('fabric');
    if(modern){
      you.pose=2;you.reach=now;
      later(.6,()=>{
        lin.pose=0;
        walk(you,119,295,()=>{
          face(you,lin);face(lin,you);
          lines([[you,endingB.previous,2.45],[lin,endingB.what,2.2],[you,endingB.askAgain,3.7]],()=>{
            change('sit');action(endingB.sit);
            choose(lin,endingB.yesAsk,[[endingB.sit,sit]]);
          });
        },65);
        walk(lin,183,277,()=>face(lin,you),71);
      });
      return;
    }
    walk(you,272,265,()=>{
      face(you,lin);lin.pose=0;
      lines([[you,endingB.previous,2.45],[lin,endingB.what,2.2],[you,endingB.askAgain,3.7]],()=>{
        chairBack=now;roomTone.play('fabric');
        later(1,()=>{
          change('sit');action(endingB.sit);
          choose(lin,endingB.yesAsk,[[endingB.sit,sit]]);
        });
      });
    },44);
  }
  function sit(){
    change('return');roomTone.play('fabric');
    if(newEndingB){
      const extended=session.frame>=session.endingBTalkFrame;
      coatRestAt=now;lin.reach=now;
      later(.45,()=>{
        walk(lin,355,274,()=>walk(lin,355,247,()=>{
          face(lin,you);posture(lin,7);
        },54),88);
        later(.53,()=>walk(you,244,271,()=>{
          chairBack=now;roomTone.play('chair');
          walk(you,244,247,()=>{
            face(you,lin);posture(you,7);
            change('last');
            const copy=endingB.newScene;
            function finish(){
              clock.hidden=true;change('end');
              caption({...endingB,description:extended?copy.continuedDescription:copy.description});
            }
            if(extended)play(copy.continued,finish);
            else{say(you,copy.answer,3.1);afterLine(3.4,finish)}
          },45);
        },87));
      });
      return;
    }
    if(modern){
      // She starts first so the two paths never cross.
      walk(lin,355,274,()=>walk(lin,355,247,()=>{
        face(lin,you);posture(lin,7);
      },54),88);
      later(.53,()=>walk(you,244,271,()=>{
        chairBack=now;roomTone.play('chair');
        walk(you,244,247,()=>{
          face(you,lin);posture(you,7);
          later(.6,()=>{
            change('last');say(lin,endingB.finalQuestion,4.7);
            timedLine(4.9,()=>{clock.hidden=true;change('end');caption(endingB)});
          });
        },45);
      },87));
      return;
    }
    let waiting=2;
    for(const [person,x] of [[you,244],[lin,355]]){
      walk(person,x,247,()=>{
        face(person,person===lin?you:lin);posture(person,7);
        if(--waiting===0){
          change('last');
          later(1.6,()=>{
            say(lin,endingB.finalQuestion,4.7);
            waitForLine(()=>scene==='last');
          });
          later(6.5,()=>{
            clock.hidden=true;
            change('fade');
            later(3,()=>{
              change('end');caption(endingB);
            });
          });
        }
      },37);
    }
  }

  function target(x,y){
    if(abs(x-307)<94&&y>65&&y<295){
      if(scene==='paper')return {label:endingD.turn,act:discussPlan};
      if(scene==='written')return {label:endingD.show,act:turnBack};
    }
    if(scene==='pen'&&x>365&&x<430&&y>129&&y<271)return {label:endingD.give,act:lendPen};
    if(scene==='signed')return {label:'',act:completeGame};
    if(scene==='table'&&!tableResolved&&y>108&&y<312){
      if(herLead){
        if(first!==null&&now-first>=.3)return {label:reunionText.tapBack,act:knock};
      }else if(!modern||age()>=1.12)return {label:age()>4?reunionText.knock:'',act:knock};
    }
    if(scene==='reply'&&age()>1.3&&x>306&&x<467&&y>100&&y<229)return {label:reunionText.back,act:decision};
    if(scene==='switch'&&abs(x-300)<42&&y>164&&y<268)return {label:endingB.switchOff,act:turnOff};
    if(modern&&scene==='coat'&&abs(x-217)<34&&y>187&&y<280)return {label:endingB.coat,act:takeCoat};
    if(!modern&&scene==='coat'&&abs(x-303)<38&&y>183&&y<277)return {label:endingB.coat,act:takeCoat};
    if(scene==='sit'&&x>203&&x<391&&y>165&&y<266)return {label:endingB.sit,act:sit};
    if(scene==='end')return {label:'',act:completeGame};
  }
  function key(code){
    if(directions.includes(code))return;
    if(scene==='paper')discussPlan();
    else if(scene==='written')turnBack();
    else if(scene==='pen')lendPen();
    else if(scene==='signed')completeGame();
    else if(scene==='table')knock();
    else if(scene==='reply'&&age()>1.3)decision();
    else if(scene==='switch')turnOff();
    else if(scene==='coat')takeCoat();
    else if(scene==='sit')sit();
    else if(scene==='end')completeGame();
    else if(talk())answers.querySelector('button')?.focus();
  }
  function camera(){
    if(departure)return departure.camera();
    if(scene==='rain')return {x:300,y:154,zoom:1.4};
    if(reaction)return {x:300,y:187,zoom:2.12};
    if(modern&&planView())return {x:316,y:scene==='signed'?158:187,zoom:scene==='signed'?1.21:1.41};
    if(closeUp())return {x:320,y:192,zoom:1.4};
    if(['table','reply','pen','writing','signed'].includes(scene))return {x:320,zoom:1.4};
    if(scene==='switch')return {x:300,y:201,zoom:1.96};
    if((modern||newEndingB)&&['standing','coat','before','sit','return'].includes(scene))
      return {x:clamp((lin.x+you.x)/2,154,300),y:205,zoom:1.38};
    if((modern||newEndingB)&&['last','end'].includes(scene))return {x:300,y:172,zoom:1.72};
    if(['return','last','fade','end'].includes(scene))return {x:300,y:148,zoom:1.32};
    return {x:300,y:180,zoom:1.66};
  }
  function taps(){
    if(scene!=='table'&&scene!=='reply')return;
    for(const [at,x,y] of [[first,herLead?369:278,herLead?169:211],[second,278,211],[reply,369,169]]){
      if(at===null||now-at>=.56)continue;
      const dt=decreased.matches?0:now-at;
      c.save();c.strokeStyle='rgba(255,252,211,'+(1-dt/.56)+')';
      c.lineWidth=2;c.beginPath();
      c.ellipse(x,y,6+dt*58,2+dt*24,0,0,Math.PI*2);c.stroke();c.restore();
    }
  }
  function table(){
    c.drawImage(art.table,0,0);
    if(modern){
      const p=scene==='table'&&!saturday?easeInOut((age()-.15)/.85):1;
      const u=round(347+(Math.max(246,cam.x-cam.w/2+14)-347)*p);
      const v=round(177+49*p);
      const fade=1-ramp(withdrawn,.65);
      if(fade){
        c.save();c.globalAlpha=fade*.85;
        rect('#395468',260,139,119,63);rect('#d3eee8',262,140,115,59);
        for(let i=0;i<5;i++){
          rect('#5a8288',270,147+10*i,45,3);
          rect('#467575',game.optimized.includes(i)?357:336,145+10*i,6,6);
        }
        c.restore();
      }
      if(photo){
        c.save();c.translate(u,v);c.rotate(-.1*p);
        rect('#704959',0,1,88,50);rect('#fff5db',0,0,88,49);
        c.drawImage(photo,4,3,80,40);c.restore();
      }
      taps();
      return;
    }
    if(photo){
      c.save();c.translate(Math.max(199,cam.x-cam.w/2+10),241);c.rotate(.07);
      rect('#704959',0,1,100,56);rect('#fff5db',0,0,100,55);
      c.drawImage(photo,4,3,92,46);c.restore();
    }
    taps();
  }
  function closeUp(){
    return modern&&(['decision','agree','terms'].includes(scene)||
      session.reviewRevision&&['refusal','compare','closed'].includes(scene));
  }
  function planView(){
    return ['paper','readingPlan','pen','writing','written','unfold','today','signed'].includes(scene);
  }
  function agreement(t){
    c.drawImage(art.table,0,0);
    const elapsed=scene==='signed'||(modern&&['written','unfold','today'].includes(scene))?4:scene==='writing'?age():0;
    const rotation=modern?easeInOut(ramp(turnAt,1))-easeInOut(ramp(turnedBack,1)):0;
    const progress=(start,duration)=>clamp((elapsed-start)/duration,0,1);
    c.save();
    c.font='12px "PingFang SC",sans-serif';
    function ink(text,x,y,color='#415563'){
      c.fillStyle=color;c.fillText(text,x,y);
    }
    pool(309,218,124,95,'#29213477');
    c.save();
    c.translate(303,177);c.rotate(Math.PI*rotation);c.translate(-303,-177);
    rect('#56394566',235,97,144,174);rect('#ddc8a9',231,93,144,174);
    rect('#fff1d7',231,91,144,173);rect('#54727a',231,91,144,4);
    for(let y=100;y<264;y+=4)rect('#c0a28313',231,y,144,1);
    ink(saturday?endingD.aid:endingD.application,242,113);ink('0471',333,113,'#7c8886');
    rect('#bcb7a3',242,119,122,1);
    ink(saturday?endingD.suspended:endingD.original,297,135);ink(saturday?endingD.active:endingD.optimized,335,135);
    (saturday?tableText.topics:recollections.map(item=>item.trait)).forEach((name,i)=>{
      const y=152+17*i;
      ink(name,241,y);
      for(const x of [310,347]){
        rect('#9ba39b',x-5,y-9,10,10);rect('#fff1d7',x-4,y-8,8,8);
      }
      const x=game.optimized.includes(i)?347:310;
      for(let j=0;j<11;j++)rect('#365576',x-5+j,y-2-abs(j-3),2,2);
    });
    rect('#bcb7a3',242,228,122,1);
    c.font='11px "PingFang SC",sans-serif';
    if(saturday)c.font='9px "PingFang SC",sans-serif';
    ink(saturday?endingD.duration:endingD.valid,234,249);ink(endingD.permanent,307,249);
    const strike=progress(1,.42),write=progress(1.65,.75);
    for(let i=0;i<32*strike;i++)rect('#aa4738',300+i,246-i*.12,2,2);
    c.save();c.beginPath();c.rect(329,231,36*write,26);c.clip();
    c.font='bold 15px "Kaiti SC",serif';ink(endingD.title,331,250,'#a14436');c.restore();
    c.restore();
    if(scene==='writing'){
      stageCue('pen');
      // Keep the pencil off the table while the ink appears.
      if(elapsed<2.85){c.restore();return}
    }
    if(scene==='pen')pool(395,205,28,66,'rgba(255,207,110,'+(.55+.18*sin(t*4))+')');
    c.translate(390,242);c.rotate(.15);
    rect('#48243655',-2,-86,9,82);rect('#482838',-4,-89,8,82);
    rect('#b24f3e',-3,-82,6,75);rect('#ffad74',-2,-82,2,75);
    rect('#efb278',-3,-88,6,6);rect('#4d3640',-4,-83,8,2);
    for(let i=0;i<7;i++)rect(i<5?'#ebc48e':'#973b30',-3+(i>>1),-7+i,7-2*(i>>1),1);
    c.restore();
  }
  function desk(t){
    if(scene==='closer')lamp=300+12*ramp(since,.65);
    if(scene==='closed'||scene==='agree')lamp=300+(game.lookedAgain?12*(1-ramp(since,.65)):0);
    const power=1-ramp(lightsOut,.6);
    pool(300,252,40,10,'#26314b87');
    for(const x of [278,317]){
      rect('#27364c',x,214,5,38);rect('#839eae',x+1,222,2,26);
    }
    rect('#27384c',272,211,56,12);rect('#ceb699',272,210,56,5);
    rect('#f8ecdb',274,207,52,5);rect('#648297',274,217,52,3);
    rect('#15233b',292,222,16,6);rect(power?'#ffb863':'#55748b',295,224,10,2);
    if(scene==='switch')pool(300,224,20,12,'rgba(255,194,101,'+(.6+.26*sin(t*4))+')');
    const x=round(lamp);
    rect('#66464c',x-9,205,18,3);rect('#bb895c',x-7,204,14,2);
    rect('#634555',x-2,184,4,21);rect('#efbe77',x-1,184,2,20);
    for(let i=0;i<15;i++){
      const w=8+Math.floor(i*.38);
      rect('#765259',x-w,175+i,2*w,1);
      rect(power?'#ffbd61':'#b6a397',x-w+1,175+i,2*w-2,1);
      for(let j=-1;j<=1;j++)rect(power?'#ffe3a0':'#e1d6c3',x+round(w*j*.55),175+i,2,1);
    }
    rect(power?'#fffac6':'#807484',x-13,190,26,2);
    if(power){
      pool(x,190,67,60,'rgba(255,171,66,'+(.44*power)+')');
      pool(x,190,23,19,'rgba(255,246,152,'+(.72*power)+')');
    }
  }
  function seatedReaction(person,t){
    const girl=person===lin;
    const laugh=age()-(girl?0:.18);
    const smiling=reaction==='laugh'&&laugh>=0;
    const lift=smiling&&!decreased.matches?round(3*abs(sin(laugh*8))):0;
    c.save();c.translate(0,-lift);
    drawVisitor(person,t);
    if(smiling){
      // Borrow just the smiling eyes and mouth from the side-sitting frame.
      // Keep the shoulders, legs and autumn clothes in the chair pose.
      c.drawImage(art.friday,15*64+(girl?24:35),(girl?5:3)*64+36,5,6,
        person.x+(girl?-14:4),person.y+(girl?-62:-64),10,12);
    }
    c.restore();
  }
  function morningRoom(t){
    const back=easeInOut(ramp(chairBack,.63));
    const left=round(10*(easeInOut(ramp(hisChair,.57))-back));
    const right=round(10*(easeInOut(ramp(chairAt,.57))-back));
    meetingChairs(left,right);
    const flip=easeInOut((now-(lightsOut??now)-.48)/.81);
    const power=1-ramp(lightsOut,.55);
    meetingDesk(t,photo,false,power,flip,saturday?1:0);
    if(scene==='switch')pool(300,225,20,14,'rgba(255,196,90,'+(.62+.25*sin(t*4))+')');
    if(collectAt===null)visitorCoat(223-left,174);
    if(reaction){
      seatedReaction(you,t);seatedReaction(lin,t);
    }else{
      drawVisitor(you,t);drawVisitor(lin,t);
    }
    if(collectAt!==null){
      const reach=easeInOut(ramp(collectAt,.53)),give=easeInOut(ramp(coatAt,.5));
      const rest=easeInOut(ramp(coatRestAt,.45));
      const x=223-left+(219-(223-left))*reach;
      visitorCoat(x+(you.x+14-x)*give+(223-left-x)*rest,174+48*reach*(1-rest)+(you.y-43-222)*give);
    }
    if(lightsOut!==null)rect('rgba(34,54,85,'+(.10*(1-power))+')',0,0,640,360);
  }
  function room(t){
    if(modern||newEndingB){morningRoom(t);return}
    if(chairAt!==null){
      const offset=round(12*(ramp(chairAt,.65)-ramp(chairBack,.65)));
      c.drawImage(art.chair,0,0,83,95,302,174,83,95);
      c.drawImage(art.chair,84,0,84,95,302+offset,174,84,95);
      c.drawImage(art.meeting,380,222,20,71,380,222,20,71);
    }
    if(scene==='last'||scene==='fade'){
      c.save();c.globalAlpha=.48*ramp(chairBack,2);
      for(const a of [you,lin]){
        c.drawImage(art.friday,20*64,a===lin?256:0,64,64,a.x-64,20,128,128);
      }
      c.restore();
      rect('#b4d7e633',188,30,220,112);
      c.drawImage(art.meeting,323,30,6,115,323,30,6,115);
    }
    rect('#23375722',0,0,640,360);
    desk(t);drawVisitor(you,t);drawVisitor(lin,t);
    if(scene==='coat'){
      const f=easeInOut(age()/.28);
      c.save();c.globalAlpha=f;visitorCoat(324-19*f,217+6*f);c.restore();
    }
    if(coatAt!==null)visitorCoat(305+(you.x+14-305)*ramp(coatAt,.6),you.y-43);
    if(lightsOut!==null)rect('rgba(34,54,85,'+(.14*ramp(lightsOut,1))+')',0,0,640,360);
    if(scene==='fade'||scene==='end')rect('rgba(23,19,33,'+(scene==='end'?1:clamp(age()/2.8,0,1))+')',0,0,640,360);
  }
  function draw(t){
    if(departure)return departure.draw(t);
    if(scene==='table'||scene==='reply'){
      if(herLead){
        if(second!==null&&now-second<1.45)stageCue('tap');
        else if(first!==null&&now-first<1.45)stageCue('linTap');
      }else if(reply!==null&&now-reply<1.55)stageCue('echo');
      else if(second===null&&first!==null&&now-first<1.45)stageCue('tap');
    }
    if(reaction)morningRoom(t);
    else if(modern&&planView())agreement(t);
    else if(closeUp())table(t);
    else if(['pen','writing','signed'].includes(scene))agreement(t);
    else if(scene==='table'||scene==='reply')table(t);
    else room(t);
  }
  function dispose(){
    roomTone.endingB(false);
    $('endingText').hidden=true;
    delete night.dataset.meeting;
    night.removeAttribute('data-private-call');
  }
  $('controls').textContent=reunionText.controls;
  if(start==='decision-two')decision();
  else if(start==='refusal'){clock.textContent=reunionText.privateCall;compare()}
  else if(start==='departure'||start==='invitation'){
    if(start==='invitation')later(.025,()=>startInvitation());
    else leave();
  }else if(start==='compare'){
    change('compare');clock.textContent=reunionText.privateCall;openComparison();
  }else if(start==='statement'){
    if(session.reviewRevision)note();
    else{change('closed');clock.textContent=reunionText.ward;patientStatement()}
  }else if(start==='ending-b')accept();
  else if(start==='ending-d')today();
  else{
    change('table');action(herLead?reunionText.tableWait:reunionText.table);
    if(herLead)later(1.12,()=>{
      if(scene!=='table')return;
      first=now;roomTone.play('reply');
      action(reunionText.tapBack);
      later(.6,()=>{if(!tableResolved)announce(reunionText.optionalTap,3.4)});
      later(4,()=>{if(!tableResolved)resolveTable(.2)});
    });
    else later(4,()=>{
      if(scene==='table'&&first===null)announce(reunionText.knock,Infinity);
    });
  }
  return {camera,draw,target,tap:(x,y)=>target(x,y)?.act(),key,dispose,
    get blocked(){return modern&&((!herLead&&scene==='table'&&second===null&&age()>1.12)||
      ['switch','paper','pen','written','signed','end'].includes(scene))},
    get touchable(){return ['reply','coat','sit'].includes(scene)}};
}
