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
function openHistory(choice){
  home=null;clinic?.dispose();events=[];keys.clear();pointer=mouse=null;hide();
  $('night').classList.add('dawn');$('roomTip').hidden=true;
  roomTone.place('clinic');
  clinic=historyPlayback(choice);
}

function historyPlayback(choice){
  const book=$('historyFile'),body=$('pastBody'),footer=$('pastActions');
  const slider=$('waitTime'),reverse=$('reverse'),clock=$('clock'),date=$('memoryDate');
  date.textContent='2092.06.18 · '+doorClock;
  const gap=clamp(game.knockGap,0,2);
  let scene='',since=now,open=0,echo=null,firstAt=null,secondAt=null;
  let tried=false,knocked=null,dim=false,mark=false,showFoot=false;
  const age=()=>now-since;
  function change(next){
    if(['recording','preview','memory','decision','black'].includes(next))blendShot(.55);
    scene=next;since=now;hide();pointer=mouse=null;
    $('night').dataset.playback=next;
    clock.hidden=$('tools').hidden=next==='black';
    date.hidden=!['preview','rewind','memory','wait','response'].includes(next);
    reverse.hidden=next!=='rewind';
  }
  function label(text){canvas.setAttribute('aria-label',text)}
  function recording(who,text,seconds=3.4){
    say(null,text,seconds);
    voice.className='recording';voice.dataset.who=who;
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
    page(historyText.visit,'2098.11.07',historyText.institute);
    fields([[historyText.patient,'0471'],[historyText.subject,historyText.lin],[historyText.result,historyText.failed]]);
    element('p',historyText.related,body,'sectionName');
    button(historyText.unread,()=>leavePage(begin),body).className='paperTab';
    button(historyText.restart,requestRestart).className='restartLink';
  }
  function begin(){
    chapter(historyText.playback,'2092.09.03');change('recording');clock.textContent=historyText.clock;
    $('pauseTitle').textContent=historyText.playback;
    $('controls').textContent=historyText.controls;
    you.x=244;you.y=247;you.pose=7;you.move=null;you.dir=1;
    label(historyText.opposite);
    dialogue([
      [historyText.doctorAudio,historyText.confirm,3.6],
      [historyText.linAudio,historyText.emergency,4.2],
      [historyText.doctorAudio,historyText.noNews,3.9]
    ],()=>{
      change('opposite');say(you,historyText.back,5.4);
      label(historyText.inspect);
      timedLine(5.5,()=>{if(scene==='opposite')announce(historyText.inspect,Infinity)});
    });
  }
  function details(){
    change('details');page(historyText.instance);
    fields([[historyText.patientLabel,'0192'],[historyText.target,'0471']]);
    element('hr','');
    fields([[historyText.refused,historyText.refusedCount],[historyText.suggestions,historyText.suggestionsCount],[historyText.restored,historyText.restoredCount]]);
    button(historyText.changes,()=>notes(false));
  }
  function notes(restored){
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
      matching[game.question],
      [historyText.waiting,restored?historyText.recovered:historyText.attachment]
    ];
    element('p',historyText.folded,body,'sectionName');
    const entries=element('div','',body,'annotations');
    const note=element('p','',body,'scribble');
    const links=rows.map(([name,text],i)=>{
      const b=button('',()=>{
        links.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
        note.textContent=text;
        if(i===3&&!restored)leavePage(preview);
      },entries);
      element('small','0'+(86+i),b);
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
    firstAt=secondAt=null;
    later(start,()=>{
      firstAt=now;roomTone.play('knock');announce(historyText.first,1.6);
    });
    later(start+gap,()=>{
      secondAt=now;roomTone.play('knock');announce(historyText.second,1.5);
      if(memory){
        roomTone.place('quiet');showFoot=true;
        later(.6,waitInside);
      }else{
        roomTone.play('door');
        later(1.5,()=>dialogue([
          [historyText.linAudio,historyText.rewind,2.9],
          [historyText.doctorAudio,historyText.keys,2.5],
          [historyText.linAudio,historyText.wait,3.2],
          [historyText.doctorAudio,historyText.seconds,2.6],
          [historyText.linAudio,historyText.depends,2.8]
        ],rewind));
      }
    });
  }
  function preview(){
    change('preview');clock.textContent=historyText.preview;
    label(historyText.handleHint);
    roomTone.place('quiet');later(.5,()=>roomTone.play('keys'));
    playPair(false);
  }
  function rewind(){
    change('rewind');open=1;slider.value=100;$('waitState').textContent=historyText.removed;
    $('controls').textContent=historyText.slider;
    slider.focus({preventScroll:true});
  }
  function restore(){
    if(scene!=='rewind')return;
    chapter(historyText.inside,'2092.06.18');open=0;slider.value=0;change('memory');clock.textContent=historyText.memory;
    canvas.focus({preventScroll:true});roomTone.place('threshold');
    $('controls').textContent=historyText.doorControls;
    dialogue([
      [historyText.linAudio,historyText.shampoo,5.1],
      [historyText.linAudio,historyText.foam,3.4]
    ],()=>{
      roomTone.play('keys');playPair(true);
    });
  }
  function waitInside(){
    change('wait');label(historyText.waitingInside);
    later(5,()=>{if(scene==='wait')dim=true});
    later(6.6,()=>{
      if(scene!=='wait')return;
      roomTone.play('walk');dim=false;mark=true;
    });
    later(11,()=>{if(scene==='wait')announce(historyText.knock,Infinity)});
  }
  function handle(){
    if(tried)return;
    tried=true;recording(historyText.linAudio,historyText.listen,3.9);
  }
  function answer(x=327,y=149){
    if(scene!=='wait')return;
    change('response');dim=mark=false;knocked={x,y};
    roomTone.play('answer');announce(historyText.first,1);
    later(.17,()=>roomTone.play('keys'));
    later(.74,()=>dialogue([
      [historyText.outside,doorQuestion,3],
      [historyText.linAudio,historyText.exactly,2.6],
      [historyText.linAudio,historyText.thatDay,3.6]
    ],()=>{
      change('restored');clock.textContent=historyText.completed;
      roomTone.place('clinic');notes(true);
    }));
  }
  function recordedDecision(){
    change('decision');clock.textContent=historyText.clock;
    recording(historyText.doctorAudio,historyText.acceptHim,Infinity);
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
    page(historyText.statement);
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
      button(endingC.compare,diagnoses);
    }).className='paperTab';
  }
  function diagnoses(){
    body.classList.remove('twoReceipts');page(endingC.diagnosis,'',historyText.institute);
    const grid=element('table','',body,'diagnoses');
    for(const row of endingC.rows){
      const tr=element('tr','',grid);
      for(const cell of row)element(row[0]?'td':'th',cell,tr);
    }
    after(4,()=>{
      element('p',endingC.match,body,'sameCase');
      const darken=()=>{
        book.onclick=book.onkeydown=null;
        leavePage(()=>{change('black');label(endingC.returnHint)});
      };
      book.onclick=()=>{logAction('black');darken()};
      book.onkeydown=e=>{if(e.target.tagName!=='BUTTON'&&!e.repeat&&['Enter','Space','KeyE'].includes(e.code)){e.preventDefault();book.onclick()}};
    });
  }

  function target(x,y){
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
    if(scene==='opposite'&&age()>.65)details();
    else if(scene==='wait')answer();
    else if(scene==='black'&&age()>.55)completeGame();
  }
  function visitor(t){
    c.drawImage(art.meeting,0,0);
    rect('#37304b66',0,0,640,360);
    pool(220,129,160,145,'#fff4cf66');
    if(scene==='recording'&&age()<7)return;
    you.pose=7;
    c.save();
    if(scene==='recording')c.globalAlpha=clamp((age()-7)/1.6,0,1);
    const bowed=scene==='recording'||scene==='decision';
    const pose=bowed?23:20+Number(t%4<.18);
    c.drawImage(art.friday,pose*64,0,64,64,180,123,128,128);
    const zip=round(212+(bowed?sin(t*3)*3:1));
    rect('#2c273b',243,201,3,17);rect('#c3b48d',244,202,1,15);
    rect('#613649',242,zip,5,6);rect('#efd69a',243,zip,3,4);
    if(bowed){
      rect('#243650',231,zip+1,10,8);rect('#426c85',231,zip+1,9,4);
      rect('#edaa84',239,zip,5,6);rect('#ffdb9e',239,zip,4,3);
    }
    c.restore();
    // Her dark cuff is in the foreground, on this side of the record.
    c.save();
    const reach=scene==='recording'?easeInOut((age()-7)/1.6):1;
    c.globalAlpha=reach;
    c.translate(315,255+24*(1-reach));c.rotate(-.21);c.scale(-.72,.72);
    c.drawImage(art.sleeves,0,0,250,100,-210,-28,250,100);
    c.restore();
  }
  function door(t){
    if(scene==='preview'&&secondAt!==null)open=clamp((now-secondAt)*2.5,0,1);
    if(scene==='response')open=.37*clamp((age()-.17)*2,0,1);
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
    if(showFoot){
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
    if(scene==='response'||(scene==='preview'&&width>0)||scene==='rewind'){
      const lift=scene==='response'?1-clamp((age()-.18)*1.8,0,1):open;
      if(lift>0){
        const x=knocked?.x??322,y=knocked?.y??173;
        c.save();c.translate(x,y+(1-lift)*260);c.rotate(1.02);c.scale(-1.36,1.36);
        c.drawImage(art.sleeves,0,100,250,100,-245,-62,250,100);
        for(const [u,v] of [[-69,-19],[-32,-28],[-14,-15],[-86,-6]])rect('#fff9d3',u,v,5,2);
        c.restore();
        for(let i=0;i<5;i++)rect('#fbebc5',x+13+i*9,y+23+(t*72+i*37)%69,2,4);
      }
    }
  }
  function tick(){
    const w=canvas.clientWidth,h=canvas.clientHeight,inside=!date.hidden;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
    cam.x=inside?320:272;cam.y=180;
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
    if(!voice.hidden)position(voice,speaker===you?244:cam.x,inside?76:143);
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
    slider.onchange=slider.oninput=$('originalTime').onclick=null;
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
  }else if(choice==='ending-c'){
    change('details');chapter(endingC.title,'2098.11.07');
    clock.textContent=reunionText.ward;diagnoses();
  }
  else begin();
  return {render:tick,key,tap:(x,y)=>target(x,y)?.run(),dispose,finale:true};
}
