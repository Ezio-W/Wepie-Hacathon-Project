'use strict';

// Import a bookmark from builds predating the full local saves.
const unreadKey='fridayRain.unread0192';
function forgetUnread(){
  try{localStorage.removeItem(unreadKey)}catch{}
}
function legacyBookmark(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(unreadKey))}catch{return}
  if(!saved||!Number.isInteger(saved.question)||!recollections[saved.question]||
     typeof saved.statement!=='string'||!Number.isFinite(saved.knockGap))return;
  return {question:saved.question,statement:saved.statement,knockGap:saved.knockGap};
}
function openHistory(choice,returnToHall=null){
  home=null;clinic?.dispose();events=[];keys.clear();pointer=mouse=null;hide();
  $('night').classList.add('dawn');$('roomTip').hidden=true;
  roomTone.place('clinic');
  clinic=historyPlayback(choice,returnToHall);
}

function historyPlayback(choice,returnToHall){
  // Only the new, signed attachment returns to the still-running foyer.
  // Keep the old bookmark's pages, button order and timing for saved journals.
  const archive=returnToHall?game.visit.archive={read:false}:null;
  const copy=archiveText;
  const book=$('historyFile'),body=$('pastBody'),footer=$('pastActions');
  const slider=$('waitTime'),reverse=$('reverse'),clock=$('clock'),date=$('memoryDate');
  date.textContent='2092.06.20 · '+doorClock;
  const gap=archive?game.knockGap:clamp(game.knockGap,0,2);
  let replayPair=false,pushAt=null,pushDue=null;
  let scene='',since=now,open=0,echo=null,firstAt=null,secondAt=null;
  let tried=false,knocked=null,dim=false,mark=false,showFoot=false;
  const age=()=>now-since;
  function change(next){
    if(['recording','preview','memory','decision','black','incoming'].includes(next))blendShot(.55);
    scene=next;since=now;hide();pointer=mouse=null;
    $('night').dataset.playback=next;
    if(archive)archive.stage=next;
    clock.hidden=$('tools').hidden=next==='black';
    date.hidden=!['preview','rewind','memory','wait','response'].includes(next);
    reverse.hidden=next!=='rewind';
  }
  function label(text){canvas.setAttribute('aria-label',text)}
  function recording(who,text,seconds=3.4){
    say(null,text,seconds,who);
  }
  function dialogue(turns,then){
    let i=0;
    function next(){
      if(i===turns.length){then();return}
      const [who,text,duration]=turns[i++];
      recording(who,text,duration);timedLine(duration+.2,next);
    }
    next();
  }
  function element(tag,text,host=body,style=''){
    const el=document.createElement(tag);el.textContent=text;el.className=style;
    host.append(el);return el;
  }
  function button(text,fn,host=footer){
    const b=element('button',text,host);
    b.onclick=()=>{if(b.isConnected)fn(b)};
    return b;
  }
  function fields(rows,host=body){
    const dl=element('dl','',host);
    for(const [name,value] of rows){element('dt',name,dl);element('dd',value,dl)}
  }
  function page(title,stamp='2092.09.03',mode=historyText.playback){
    recordClock=null;book.className='sheet';book.onclick=book.onkeydown=null;
    $('pastMode').textContent=mode;$('pastDate').textContent=stamp;$('pastTitle').textContent=title;
    body.replaceChildren();footer.replaceChildren();book.scrollTop=0;
    if(!book.open)book.showModal();
    book.focus({preventScroll:true});roomTone.play('page');
    if(archive)book.onkeydown=e=>{
      const items=[...book.querySelectorAll('button')],i=items.indexOf(document.activeElement);
      if(!items.length||(!directions.includes(e.code)&&!['KeyE','Space','Enter'].includes(e.code)))return;
      e.preventDefault();e.stopPropagation();
      if(directions.includes(e.code)){
        const d=['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(e.code)?-1:1;
        items[i<0?0:(i+items.length+d)%items.length].focus();
      }else if(!e.repeat)items[Math.max(0,i)].click();
    };
  }
  function leavePage(fn){
    recordClock=null;
    book.finish=()=>{
      book.finish=null;canvas.focus({preventScroll:true});fn();
    };
    closePage(book);
  }
  function after(seconds,fn){
    recordCues([[seconds,fn]]);
  }
  function bookmark(){
    change('bookmark');
    clock.textContent=reunionText.ward;
    page(historyText.visit,'2098.11.08',historyText.institute);
    fields([[historyText.patient,'0471'],[historyText.subject,historyText.lin],[historyText.result,historyText.closed]]);
    if(game.visit&&game.statement){
      const note=element('details','',body,'visitNote');
      element('summary',reunionText.statement+'　／　'+reunionText.prompt,note);
      element('p',game.statement,note);
    }
    element('p',historyText.related,body,'sectionName');
    button(historyText.unread,()=>leavePage(begin),body).className='paperTab';
    button(historyText.restart,requestRestart).className='restartLink';
  }
  function begin(){
    chapter(historyText.playback,'2092.09.03');change('recording');clock.textContent=historyText.clock;
    $('pauseTitle').textContent=historyText.playback;
    $('controls').textContent=historyText.controls;
    if(!archive){you.x=244;you.y=247;you.pose=7;you.move=null;you.dir=1}
    label(historyText.opposite);
    dialogue([
      [historyText.doctorAudio,archive?copy.confirm:historyText.confirm,3.6],
      [historyText.linAudio,historyText.emergency,4.2],
      [historyText.doctorAudio,historyText.noNews,3.9]
    ],()=>{
      change('opposite');say(archive?copy.opposite:you,historyText.back,5.4);
      label(historyText.inspect);
      timedLine(archive?5.4:5.5,()=>{if(scene==='opposite')announce(archive?historyText.controls:historyText.inspect,Infinity)});
    });
  }
  function details(){
    change('details');page(archive?copy.preview:historyText.previewFile);
    fields([[historyText.reader,archive?copy.reader:historyText.lin],[archive?copy.subject:historyText.fileNumber,'0471']]);
    element('hr','');
    fields([[historyText.status,archive?copy.status:historyText.waitingNews],[historyText.clip,archive?copy.clip:historyText.waiting]]);
    button(historyText.changes,()=>notes(false));
  }
  function notes(restored){
    if(archive)archive.stage='notes';
    page(historyText.file,historyText.date);
    const matching=[
      [historyText.sound,historyText.microwave],
      [historyText.repeat,historyText.zipper],
      [historyText.questions,historyText.yellow],
      [historyText.reassure,historyText.dentist],
      [historyText.tasks,historyText.sheet]
    ];
    const rows=[
      [historyText.late,historyText.time],
      [historyText.hidden,historyText.mood],
      matching[game.question]??matching[0],
      [historyText.waiting,restored?historyText.recovered:historyText.attachment]
    ];
    element('p',historyText.folded,body,'sectionName');
    const entries=element('div','',body,'annotations');
    const note=element('p','',body,'scribble');
    const links=rows.map(([name,text],i)=>{
      const b=button('',()=>{
        links.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
        if(archive)archive.note=i;
        note.textContent=text;
        if(i===3&&!restored)leavePage(preview);
      },entries);
      element('small','0'+(1+i),b);
      element('span',name,b);
      element('small',i===3&&!restored?historyText.play:historyText.recovered,b);
      return b;
    });
    element('span',restored?historyText.done:historyText.count,footer);
    if(restored){
      links[3].onclick();
      button(historyText.resume,()=>leavePage(recordedDecision));
    }else links[0].onclick();
  }

  function playPair(memory){
    const start=memory?1.1:1.65;
    replayPair=!!archive&&memory;
    if(replayPair)archive.knocks=[];
    firstAt=secondAt=null;
    const schedule=(delay,fn)=>{
      const event=later(delay,fn);
      if(archive)event.time=round(event.time*1000)/1000;
    };
    schedule(start,()=>{
      firstAt=now;roomTone.play('knock');announce(historyText.first,1.6);
      if(replayPair)archive.knocks.push(now);
    });
    schedule(start+(archive&&!memory ? .55 : gap),()=>{
      secondAt=now;roomTone.play('knock');announce(historyText.second,1.5);
      if(memory){
        if(replayPair)archive.knocks.push(now);
        roomTone.place('quiet');showFoot=true;
        later(.6,waitInside);
      }else{
        roomTone.play('door');
        later(1.5,()=>dialogue([
          [historyText.linAudio,historyText.rewind,2.9],
          [historyText.doctorAudio,historyText.beforeDoor,2.5],
          [historyText.linAudio,historyText.wait,3.2],
          [historyText.doctorAudio,historyText.seconds,2.6],
          [historyText.linAudio,historyText.depends,2.8]
        ],rewind));
      }
    });
  }
  function preview(){
    change('preview');clock.textContent=historyText.preview;
    if(archive)game.chapterAt=now-4;
    label(historyText.handleHint);
    roomTone.place(archive?'threshold':'quiet');
    playPair(false);
  }
  function rewind(){
    change('rewind');open=1;slider.value=100;$('waitState').textContent=historyText.removed;
    if(archive){
      $('waitState').textContent=copy.rewind;
      slider.onkeydown=e=>{
        if(!['KeyE','Enter','Space'].includes(e.code))return;
        e.preventDefault();e.stopPropagation();
        if(!e.repeat)$('originalTime').click();
      };
    }
    $('controls').textContent=historyText.slider;
    slider.focus({preventScroll:true});
  }
  function restore(){
    if(scene!=='rewind')return;
    chapter(archive?historyText.playback:historyText.inside,'2092.06.20');open=0;slider.value=0;change('memory');clock.textContent=historyText.memory;
    canvas.focus({preventScroll:true});roomTone.place('threshold');
    $('controls').textContent=historyText.doorControls;
    dialogue([
      [historyText.linAudio,historyText.shampoo,5.1],
      [historyText.linAudio,historyText.foam,3.4]
    ],()=>playPair(true));
  }
  function waitInside(){
    replayPair=false;
    change('wait');label(historyText.waitingInside);
    later(5,()=>{if(scene==='wait')dim=true});
    later(6.6,()=>{
      if(scene!=='wait')return;
      roomTone.play('walk');dim=false;mark=!archive;
    });
    later(11,()=>{
      if(scene!=='wait')return;
      if(archive){
        mark=true;
        if(voice.hidden||expires<=now)showAnswers([[historyText.knock,()=>answer()]]);
        else later(4,()=>{if(scene==='wait')showAnswers([[historyText.knock,()=>answer()]])});
      }else announce(historyText.knock,Infinity);
    });
  }
  function handle(){
    if(tried)return;
    if(archive)hide();
    tried=true;recording(historyText.linAudio,historyText.listen,3.9);
    if(archive&&mark)later(4,()=>{if(scene==='wait'&&answers.hidden)showAnswers([[historyText.knock,()=>answer()]])});
  }
  function answer(x=327,y=149){
    if(scene!=='wait')return;
    change('response');dim=mark=false;knocked={x,y};
    roomTone.play('answer');announce(historyText.first,1);
    if(archive){
      archive.echo=now;pushDue=round((now+(game.openDelay??.17))*1000)/1000;
      if(pushDue<=now)pushDoor();
      if(pushDue-now>1.6)later(1.35,()=>{if(pushAt===null)announce(copy.skip,Infinity)});
      return;
    }
    later(.17,()=>roomTone.play('door'));
    later(.74,()=>dialogue([
      [historyText.outside,doorQuestion,3],
      [historyText.linAudio,historyText.exactly,2.6],
      [historyText.linAudio,historyText.thatDay,3.6]
    ],()=>{
      change('restored');clock.textContent=historyText.completed;
      roomTone.place('clinic');notes(true);
    }));
  }
  function pushDoor(){
    if(!archive||pushAt!==null||pushDue===null)return;
    archive.opened=pushAt=now;hint.hidden=true;roomTone.play('door');
    later(.57,()=>dialogue([
      [historyText.outside,doorQuestion,3],
      [historyText.linAudio,historyText.exactly,2.6],
      [historyText.linAudio,historyText.thatDay,3.6]
    ],incoming));
  }
  function incoming(){
    change('incoming');clock.textContent=historyText.clock;roomTone.place('clinic');
    later(.75,()=>{roomTone.play('buzz');label(copy.call)});
    later(3.28,()=>{
      change('receipt');page(historyText.statement,'2092.09.04');
      element('p',historyText.prompt,body,'receipt');
      button(copy.compare,()=>{change('notesPair');pairedNotes()});
    });
  }
  function finishArchive(){
    archive.read=true;archive.stage='closed';events=[];hide();recordClock=null;
    if(book.open)book.close();
    dispose();clinic=null;$('night').classList.remove('dawn');
    roomTone.play('page');returnToHall();
  }
  function recordedDecision(){
    change('decision');clock.textContent=historyText.clock;
    recording(historyText.doctorAudio,historyText.continuePreview,Infinity);
    timedLine(2,()=>{
      answers.hidden=false;answers.className='recordedChoice';
      for(const text of [historyText.accept,historyText.reject])element('span',text,answers);
      const cursor=element('i','',answers);cursor.setAttribute('aria-hidden','true');
      later(1.6,()=>cursor.classList.add('move'));
      later(2.8,()=>{cursor.previousElementSibling.classList.add('selected');roomTone.play('click')});
      timedLine(3.7,()=>{
        answers.className='';change('statement');statements();
      });
    });
  }
  function statements(){
    page(historyText.statement,'2092.09.04');
    element('p',historyText.prompt);
    const tabs=element('div','',body,'statementTabs');
    const words=element('div','',body,'scribble answerText');
    const old=button(historyText.herTab,()=>switchTo(true),tabs);
    const mine=button(historyText.myTab,()=>switchTo(false),tabs);
    tabs.hidden=words.hidden=true;
    function switchTo(hers){
      old.setAttribute('aria-pressed',String(hers));mine.setAttribute('aria-pressed',String(!hers));
      words.textContent=hers?herAnswer:game.statement;
    }
    const herAnswer=historyText.herAnswer;
    button(historyText.showAnswer,b=>{
      b.remove();tabs.hidden=words.hidden=false;switchTo(true);
      words.textContent=herAnswer.split('\n')[0];
      old.disabled=mine.disabled=true;
      after(1.65,()=>{
        words.textContent=herAnswer;old.disabled=mine.disabled=false;
        button(historyText.next,receipts);
      });
    });
  }
  function receipts(){
    page(endingC.records,'2092',endingC.receipt);
    const correction=element('div','',body,'receipt');
    element('strong',endingC.accident,correction);
    element('p',endingC.initial,correction);
    element('strong',endingC.correction,correction);
    element('p',endingC.rescued,correction);
    button('0192',b=>{
      b.remove();
      body.classList.add('twoReceipts');
      const second=element('div','',body,'receipt second');
      element('strong',endingC.linRecord,second);
      element('p',endingC.death,second);
      element('span',endingC.signature,second);element('strong','0471',second,'signature');
      button(endingC.compare,pairedNotes);
    }).className='paperTab';
  }
  function pairedNotes(){
    body.classList.remove('twoReceipts');page(endingC.notes,'',archive?historyText.playback:historyText.institute);
    const grid=element('div','',body,'pairedNotes');
    for(const [title,stamp,text] of [
      [historyText.herTab,'2092.09.04',archive?copy.herNote:historyText.herAnswer],
      [historyText.myTab,'2098.11.08',game.statement]
    ]){
      const column=element('section','',grid);
      element('strong',title,column);
      element('small',stamp,column);
      element('p',text,column,'scribble');
    }
    if(archive){button(copy.close,()=>leavePage(finishArchive));return}
    after(4,()=>{
      element('p',endingC.returnHint,body,'returnHint');
      const darken=()=>{
        book.onclick=book.onkeydown=null;
        leavePage(()=>{change('black');showEndingText(endingC);label(endingC.returnHint)});
      };
      book.onclick=()=>{logAction('black');darken()};
      book.onkeydown=e=>{if(e.target.tagName!=='BUTTON'&&!e.repeat&&['Enter','Space','KeyE'].includes(e.code)){e.preventDefault();book.onclick()}};
    });
  }

  function target(x,y){
    if(archive&&scene==='response'&&pushAt===null&&age()>.25)return {text:copy.skip,run:pushDoor};
    if(scene==='opposite'&&age()>.65&&abs(x-244)<49&&y>136&&y<273)
      return {text:historyText.view,run:details};
    if(scene==='wait'){
      if(x>=234&&x<=297&&y>123&&y<192)return {text:historyText.handle,run:handle};
      if(x>=232&&x<407&&y>10&&y<298)return {text:mark?historyText.knock:'',run:()=>answer(x,y)};
    }
    if(scene==='black'&&age()>.55)return {text:'',run:completeGame};
  }
  function key(code){
    if(directions.includes(code))return;
    if(archive&&scene==='response'&&pushAt===null&&age()>.25){pushDoor();return}
    if(scene==='opposite'&&age()>.65)details();
    else if(scene==='wait')answer();
    else if(scene==='black'&&age()>.55)completeGame();
  }
  function visitor(t){
    c.drawImage(art.meeting,0,0);
    rect('#37304b66',0,0,640,360);
    pool(220,129,160,145,'#fff4cf66');
    if(scene==='recording'&&age()<7)return;
    c.save();
    if(scene==='recording')c.globalAlpha=clamp((age()-7)/1.6,0,1);
    const bowed=scene==='recording'||scene==='decision'||(archive&&scene==='incoming');
    const pose=bowed?23:20+Number(t%4<.18);
    c.drawImage(art.friday,pose*64,0,64,64,180,123,128,128);
    const zip=213;
    rect('#2c273b',243,201,3,17);rect('#c3b48d',244,202,1,15);
    rect('#613649',242,zip,5,6);rect('#efd69a',243,zip,3,4);
    if(scene==='recording'&&age()>7&&age()<9.6)stageCue('zipper');
    c.restore();
    if(archive)waitingDesk(t);
  }
  function waitingDesk(t){
    const incoming=scene==='incoming',ring=incoming&&age()>=.75;
    const buzz=ring&&!decreased.matches&&age()<1.22?round(sin(t*81)*2):0;
    rect('#4a5468',115,250,334,56);rect('#afbbc2',115,251,334,34);
    rect('#e1e3d9',115,251,334,2);
    if(!incoming){
      if(scene==='opposite'){
        rect('#192b3be6',173,256,144,18);
        c.save();c.font='10px sans-serif';c.fillStyle='#f6e9c9';
        c.fillText(copy.preview,185,269);c.restore();
      }
      return;
    }
    c.save();c.translate(313+buzz,265);
    rect('#596379',-26,-10,56,25);rect('#242335',-29,-13,56,25);
    rect(ring?'#23606b':'#343548',-27,-11,52,21);
    if(ring){
      c.fillStyle='#e5f4df';c.font='bold 10px sans-serif';c.textAlign='center';
      c.fillText(copy.call,0,2);
      rect('#a6df99',-6,6,12,2);pool(0,1,45,21,'#92f8ff44');
    }
    c.restore();
    if(ring&&age()>=1.72)stageCue('incoming');
  }
  function door(t){
    if(scene==='preview'&&secondAt!==null)open=clamp((now-secondAt)*2.5,0,1);
    if(scene==='response')open=archive?(pushAt===null?0:.37*easeInOut((now-pushAt)*2)):.37*clamp((age()-.17)*2,0,1);
    const width=round(110*open);
    c.drawImage(art.inside,0,0);
    if(width){
      c.drawImage(art.threshold,7,0,174,282,234,15,170,281);
      rect('#52426982',234,15,width,280);
      if(width>13){
        c.save();c.beginPath();c.rect(235,16,width,280);c.clip();
        c.translate(273,296);c.scale(2.15,2.15);
        c.drawImage(art.friday,8*64,2*64,64,64,-64,-124,128,128);
        c.restore();
      }
      c.drawImage(art.inside,234,15,170,281,234+width,15,170-width,281);
      rect('#321b2b',233+width,15,4,281);rect('#f5ab68',237+width,15,1,281);
      pool(237+width/2,170,width,158,'#7eaffc52');
    }
    drawFoyerTowel(false);drawFoyerTowel(true);
    if(dim)rect('#24152a',234,293,170,8);
    else pool(318,295,92,12,'#ffe69f99');
    if(archive){
      if(!dim&&!width){
        const shift=scene==='response'?easeInOut(age()/.5):scene==='wait'?easeInOut((age()-6.6)/.5)*.55:0;
        for(const x of [276,309])pool(x+19*shift,295,13+shift*3,5,'#32172cce');
      }
      // The bathroom is out of frame. Reverse the few drops on the floor
      // with the door, not an oversized hand reaching through it.
      if(scene==='rewind'||scene==='preview'){
        for(let i=0;i<4;i++){
          const u=clamp(open*1.4-i*.12,0,1);
          const x=528-116*u+i*21,y=323+i%2*9-24*sin(Math.PI*u);
          if(u>0){rect('#6295a4',x,y,4,3);rect('#e4f6df',x+1,y,2,1)}
        }
      }
      if(showFoot){
        const u=easeInOut((now-secondAt)/.54),x=round(398-21*u),y=round(374-19*u);
        pool(x+4,y,19,6,'#42223588');
        rect('#844741',x-9,y-6,21,15);rect('#e79769',x-8,y-6,19,12);
        for(let i=0;i<4;i++)rect('#ffc490',x-9+i*5,y-10+i,4,7);
        rect('#d5e3df',x-16,y,5,1);
      }
    }else if(showFoot){
      // Bare toes at the edge of a puddle, not a third knock.
      const x=round(387-19*clamp((now-secondAt)*1.8,0,1));
      pool(x+5,344,31,14,'#3e1d35cb');
      c.save();c.translate(x,340);
      for(let j=0;j<38;j++){
        const w=round(10+3*Math.max(0,1-j/17)),u=round(j*.42);
        rect('#793c3d',u-w-2,j-9,w*2+4,1);
        rect('#e18c64',u-w,j-9,w*2,1);
        rect('#ffbf8a',u-w+3,j-9,w+6,1);
        rect('#ffdb9e',u-w+5,j-9,3,1);
      }
      for(let i=0;i<5;i++){
        const u=-15+i*6,v=-18+i*2;
        rect('#a44e3c',u,v,7,10);rect('#ffbd82',u+1,v,5,10);
        rect('#ffe4b4',u+1,v,4,3);
      }
      c.restore();
      for(let i=0;i<3;i++)rect('#ffe7be',x-19+i*7,347+(i%2)*3,4,1);
    }
    if(mark){
      c.strokeStyle='#ffe9c9cc';c.lineWidth=1.5;
      c.beginPath();c.arc(323,155,6,0,Math.PI*2);c.stroke();c.lineWidth=1;
    }
    if(echo&&now-echo.at<.54){
      const p=(now-echo.at)/.54;
      c.strokeStyle='rgba(255,229,173,'+(1-p)+')';c.lineWidth=2;
      c.beginPath();c.arc(echo.x,echo.y,5+p*21,0,Math.PI*2);c.stroke();c.lineWidth=1;
    }
  }
  function tick(){
    const w=canvas.clientWidth,h=canvas.clientHeight,inside=!date.hidden;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
    cam.x=inside?320:272;cam.y=archive&&!inside?210:180;
    cam.w=inside?Math.max(320,Math.min(640,360*w/h)):Math.max(226,Math.min(640,360*w/h)/1.85);
    cam.h=cam.w*h/w;
    const t=decreased.matches?1:now;
    if(scene==='black')rect('#090911',0,0,640,360);
    else if(inside){
      const at=secondAt??firstAt;
      if(at!==null&&now-at<.55)echo={at,x:314+(secondAt===null?-9:10),y:155};
      if(knocked)echo={at:since,x:knocked.x,y:knocked.y};
      door(t);
    }else visitor(t);
    present();
    if(now>=expires)voice.hidden=true;
    if(now>=showHintUntil)hint.hidden=true;
    const p=mouse&&!pointer?project(mouse.x,mouse.y):null;
    const active=p&&target(p.x,p.y);
    hover.hidden=!active?.text;
    if(!hover.hidden){hover.textContent=active.text;position(hover,p.x,p.y-12)}
    canvas.style.cursor=active?'pointer':'crosshair';
  }
  function dispose(){
    delete $('night').dataset.playback;delete voice.dataset.who;
    reverse.hidden=date.hidden=true;answers.className='';
    book.onclick=book.onkeydown=book.finish=null;body.replaceChildren();footer.replaceChildren();
    slider.onchange=slider.oninput=slider.onkeydown=$('originalTime').onclick=null;
  }
  slider.oninput=()=>{
    logAction('wait',slider.value);open=Number(slider.value)/100;$('waitState').textContent=open?historyText.reversing:historyText.original;
  };
  slider.onchange=()=>{if(Number(slider.value)<=4)$('originalTime').click()};
  $('originalTime').onclick=restore;
  book.oncancel=e=>e.preventDefault();
  if(choice==='defer'){
    change('bookmark');
    recording(historyText.doctor,historyText.bookmark,2.7);timedLine(2.9,bookmark);
  }else if(choice==='bookmark')bookmark();
  else if(choice==='inside'){
    rewind();restore();
  }else begin();
  return {render:tick,key,tap:(x,y)=>target(x,y)?.run(),dispose,finale:true,
    retireAttachment:archive?finishArchive:null,
    tick(){if(archive&&pushDue!==null&&pushAt===null&&now>=pushDue)pushDoor()},
    get blocked(){return !!archive&&(replayPair||scene==='opposite'||scene==='rewind'||scene==='wait'||
      (scene==='response'&&pushAt===null))}
  };
}
