'use strict';

// New sessions collect photos and return to the table. Preserve the old
// choice screens only when replaying an existing journal on its own clock.
function recordPreview(first,onConnect,onAcceptInitial,table=null){
  const interactive=session.memoryRevision;
  const dialog=$('records'),traits=$('traits');
  const pending=new Map(),text=tableText;
  dialog.toggleAttribute('data-shared',!!table);
  const previewLabel=table?text.preview:memoryText.preview;
  const originalLabel=table?text.original:memoryText.yours;
  const strips=[
    [36,98,microwave], [42,96,lastBus], [23,94,phone], [31,97,shoes], [48,92,linen]
  ].map(([min,max,paint],i)=>{
    const {trait,place,preview,rewind}=recollections[i];
    return [trait,min,max,place,paint,preview,rewind];
  });
  const rows=[],choices=new Map(),photos=new Map(),takes=new Map();
  const optimized=()=>rows.map((_,i)=>i).filter(i=>choices.get(i)==='optimized');
  const surface=$('preview'),frame=surface.getContext('2d');
  const actions=$('recordActions'),note=$('recordNote'),back=$('closeRecords');
  const hint=$('recordHint'),cards=$('keepsakes'),half=$('halfLine');
  let selected=first,question=null;
  frame.imageSmoothingEnabled=false;
  function mode(view){
    recordClock=null;
    surface.onpointerdown=surface.onpointerup=surface.onpointermove=surface.onpointercancel=surface.onlostpointercapture=null;
    surface.style.cursor='';surface.removeAttribute('title');
    delete dialog.dataset.finished;
    delete dialog.dataset.adjustable;
    delete dialog.dataset.checking;
    for(const row of rows)row.classList.remove('checking','approved');
    dialog.dataset.view=view;traits.inert=view!=='editor';
    for(const id of ['detail','recordNote'])$(id).removeAttribute('data-dialogue-next');
    dialog.querySelector('.tapeMeta').hidden=view!=='memory';
    $('previousLine').hidden=true;
    if(view!=='memory')$('tapeStatus').textContent='';
    actions.replaceChildren();cards.replaceChildren();
    hint.textContent=note.textContent=half.textContent='';
    back.hidden=!['editor','memory'].includes(view);
    back.textContent=view==='memory'?memoryText.back:memoryText.close;
    back.title=back.textContent;
    dialog.scrollTop=0;
    $('reviewCount').textContent=table?text.progress(photos.size):memoryText.progress(photos.size);
    if(dialog.open&&(view==='memory'||interactive))dialog.focus({preventScroll:true});
  }
  function action(label,fn){
    const button=document.createElement('button');button.textContent=label;
    button.onclick=fn;actions.append(button);return button;
  }
  function select(index){
    selected=index;
    rows.forEach((row,i)=>row.classList.toggle('selected',i===index));
    if(index===null){
      frame.drawImage(art.room,0,45,640,315,0,0,216,110);
      $('version').textContent=memoryText.original;$('place').textContent=memoryText.five;
      $('detail').textContent=memoryText.select;
      return;
    }
    const [,min,max,place,paint,...descriptions]=strips[index];
    const value=Number(rows[index].querySelector('input').value);
    const progress=(max-value)/(max-min);
    const state=progress===0?0:progress===1?2:1;
    $('version').textContent=[previewLabel,memoryText.reversing,originalLabel][state];
    $('place').textContent=place;
    const original=photos.has(index)&&state===2;
    $('detail').textContent=original?photos.get(index).dataset.line:descriptions[Math.min(1,state)];
    rows[index].querySelector('input').setAttribute('aria-valuetext',$('version').textContent);
    if(original)frame.drawImage(photos.get(index),0,0);
    else if(interactive&&progress===0)paint(0,{preview:5});
    else paint(Math.min(.999,progress));
  }
  function editor(){
    mode('editor');
    if(table){
      back.hidden=photos.size<3;
      back.title=back.textContent=text.fold;
      for(const [i,row] of rows.entries()){
        const label=row.querySelector('small');
        label.hidden=photos.has(i);
        label.textContent=pending.has(i)?text.resume:memoryText.unplayed;
        if(photos.has(i))row.querySelector('button').prepend(photos.get(i));
      }
    }
    hint.textContent=table&&photos.size===5?text.againHint:interactive?memoryText.scrub:memoryText.instructions;
    select(selected);
  }
  function leaveMemory(){
    if(table){
      if(!pending.has(selected)&&photos.has(selected))return returnToTable();
      const slider=rows[selected].querySelector('input');
      if(!photos.has(selected))slider.value=slider.max;
      editor();return;
    }
    if(interactive&&choices.size===5){confirmVersion();return}
    if(!choices.has(selected)){
      const slider=rows[selected].querySelector('input');
      slider.value=slider.max;
    }
    editor();
  }
  function enter(i,catchUp=false){
    if(dialog.dataset.view!=='editor'&&!(catchUp&&dialog.dataset.adjustable&&!photos.has(i)))return;
    mode('memory');selected=i;
    const [,,,place,paint,optimized]=strips[i];
    $('version').textContent=originalLabel;$('place').textContent=place;
    roomTone.play('page');
    if(table&&pending.has(i)){pending.get(i)();return}
    const resume=playRecollection(i,paint,action,take=>{
      pending.delete(i);
      recordClock=null;
      const still=document.createElement('canvas');
      still.width=216;still.height=110;still.getContext('2d').drawImage(surface,0,0);
      const ending=$('detail').textContent,who=$('tapeSpeaker').dataset.who;
      const previous=$('previousLine').textContent;
      still.dataset.line=[previous,who?who+'　'+ending:ending].filter(Boolean).join('\n');
      tapeCaption('ended',{who,previous});
      let pinned=false;
      // The preview has its own short clock. It never modifies the captured
      // frame or the take selected later for the comparison.
      function playPreview(){
        let elapsed=0;
        const duration=[3.8,3.6,4.9,3.2,3.7][i];
        const draw=()=>paint(0,{preview:elapsed});
        draw();
        recordClock=dt=>{
          const previous=elapsed;
          elapsed=Math.min(duration,elapsed+dt);
          if(i===0){
            for(let n=0;n<5;n++){
              const beat=.3+n*.38;
              if(previous<beat&&elapsed>=beat&&!seekingLine)roomTone.play('alarm');
            }
          }
          if(elapsed>=duration)recordClock=null;
          if(!session.restoring&&!seekingLine||elapsed>=duration)draw();
        };
      }
      function compare(showPreview){
        if(!previewButton.isConnected)return;
        $('version').textContent=showPreview?previewLabel:originalLabel;
        $('detail').textContent=showPreview?optimized:ending;
        if(showPreview)tapeCaption('preview');
        else tapeCaption('ended',{who,previous});
        recordClock=null;
        if(showPreview&&interactive)playPreview();
        else if(showPreview)paint(0);
        else frame.drawImage(still,0,0);
      }
      // Previewing is only a display change; the two choice buttons commit.
      const compareLabel=table?text.compare:memoryText.showPreview;
      const previewButton=action(compareLabel,()=>{
        if(session.restoring&&!interactive)return;
        pinned=!pinned;
        previewButton.textContent=pinned?memoryText.backToMemory:compareLabel;
        compare(pinned);
      });
      previewButton.className='contrast';
      surface.title=memoryText.hold;
      surface.onpointerdown=e=>{
        if(e.button!==0||pinned)return;
        surface.setPointerCapture(e.pointerId);compare(true);
      };
      surface.onlostpointercapture=surface.onpointercancel=()=>{if(!pinned)compare(false)};
      surface.style.cursor='zoom-in';
      if(table){
        if(!photos.has(i)){
          takes.set(i,take);photos.set(i,still);mark(i,'original');
          game.reviewed=[...photos.keys()];
        }
        back.textContent=back.title=reflected.has(i)?memoryText.back:text.return;
        dialog.dataset.finished='';
        return;
      }
      const replay=choices.has(i);
      function commit(version){
        takes.set(i,take);photos.set(i,still);
        mark(i,version);
        roomTone.play('page');
        if(!replay&&choices.size===3)offerHelp();
        else if(choices.size===5)confirmVersion();
        else editor();
      }
      const keep=action(memoryText.unchanged,()=>commit('original'));
      const optimize=action(memoryText.keep,()=>commit('optimized'));
      optimize.dataset.extra='';
      if(replay){
        keep.dataset.extra='';
        keep.setAttribute('aria-pressed',String(choices.get(i)==='original'));
        optimize.setAttribute('aria-pressed',String(choices.get(i)==='optimized'));
      }
    });
    if(table)pending.set(i,resume);
  }
  function mark(i,version){
    choices.set(i,version);
    const row=rows[i],slider=row.querySelector('input');
    const still=photos.get(i),original=version==='original';
    slider.value=original?slider.min:slider.max;slider.hidden=true;
    let b=row.querySelector('button');
    if(!b){
      b=document.createElement('button');
      if(!still)b.dataset.extra='';
      row.insertBefore(b,slider);
    }
    row.querySelector('.catchUp')?.remove();
    const label=document.createElement('span');
    label.textContent=table?memoryText.replay:original?memoryText.unchanged:memoryText.keep;
    b.replaceChildren(label);
    if(still)b.prepend(still);
    else{
      const status=document.createElement('small');
      status.textContent=memoryText.unplayed;b.prepend(status);
      if(interactive){
        const watch=document.createElement('button');
        watch.type='button';watch.className='catchUp';watch.dataset.extra='';
        watch.textContent=memoryText.fill;
        watch.setAttribute('aria-label',memoryText.fill+recollections[i].object);
        watch.onclick=e=>{e.preventDefault();enter(i,true)};
        row.append(watch);
      }
    }
    b.dataset.version=version;
    b.setAttribute('aria-label',memoryText.replay+recollections[i].object);
    b.onclick=()=>{
      if(dialog.dataset.adjustable){
        mark(i,original?'optimized':'original');confirmVersion();
        b.focus({preventScroll:true});
      }else enter(i);
    };
  }
  function offerHelp(){
    mode('consult');
    note.textContent=memoryText.offer;
    action(memoryText.myself,editor);
    action(memoryText.delegate,()=>{
      rows.forEach((_,j)=>{if(!choices.has(j))mark(j,'original')});
      confirmVersion();
    });
  }
  function confirmVersion(){
    mode('consult');
    dialog.dataset.adjustable='true';traits.inert=false;
    rows.forEach((row,i)=>{
      const b=row.querySelector('button');
      // The question picker borrows the actual still from each reviewed row.
      if(photos.has(i)&&!b.contains(photos.get(i)))b.prepend(photos.get(i));
      b.setAttribute('aria-label',strips[i][0]+'：'+b.textContent+memoryText.toggle);
    });
    hint.textContent=memoryText.hint;
    const count=optimized().length;
    if(count===5&&!interactive){
      note.textContent=memoryText.all;
      action(memoryText.accept,()=>{game.optimized=optimized();closePage(dialog,'initial')});
      return;
    }
    note.textContent=count===5?memoryText.leaveAsIs:count?memoryText.mixed:memoryText.originalOnly;
    const submit=interactive?passToLin:pick;
    action(memoryText.how,()=>{
      actions.replaceChildren();traits.inert=true;hint.textContent='';
      typewriter.start(note,memoryText.consent,4.5);
      recordCues([
        [4.5,()=>typewriter.start(note,memoryText.together,2.8)],
        [7.3,()=>{
          note.textContent=memoryText.depends;
          traits.inert=false;hint.textContent=memoryText.hint;action(memoryText.confirm,submit);
        }]
      ]);
    });
    action(memoryText.confirm,submit);
  }
  function passToLin(){
    mode('consult');dialog.dataset.checking='true';roomTone.play('page');
    const count=optimized().length;
    note.textContent=memoryText.reading;
    // Do not treat an unopened strip as a played take, even when the
    // player changes the suggestion on a delegated row.
    const scan=rows.map((row,i)=>[.42+i*.58,()=>{
      if(i)rows[i-1].classList.remove('checking');
      row.classList.add('checking');
    }]);
    recordCues([...scan,[4.1,()=>{
      rows.at(-1).classList.remove('checking');
      typewriter.start(note,count===5?memoryText.agreed:count?memoryText.complete:memoryText.restored,3.6);
    }],[7.7,()=>{
      roomTone.play('click');
      rows.forEach(row=>row.classList.add('approved'));
      hint.textContent=count?memoryText.confirmed:memoryText.noAdjustments;
      if(count===5){
        typewriter.start(note,memoryText.agreedAsk,3.5);
        action(memoryText.reviewAgain,confirmVersion);
        action(memoryText.accept,()=>{
          game.reviewed=[...photos.keys()];game.optimized=optimized();closePage(dialog,'initial');
        });
      }else recordCues([[2.25,pick]]);
    }]]);
  }
  function pick(){
    mode('pick');question=null;
    if(table)note.textContent=text.pick;
    else if(interactive)note.textContent=memoryText.pick;
    else note.textContent=(optimized().length?memoryText.complete:memoryText.restored)+'\n'+memoryText.pick;
    const connect=action(memoryText.connect,()=>{
      if(table){
        game.question=question;mode('complete');closePage(dialog,'photo');return;
      }
      game.question=question;game.reviewed=[...photos.keys()];game.optimized=optimized();
      mode('complete');roomTone.play('page');
      typewriter.start(note,memoryText.later,3.6);
      recordCues([[3.6,()=>closePage(dialog)]]);
    });
    connect.disabled=true;
    for(const [i,photo] of photos){
      const b=document.createElement('button');
      b.append(photo,recollections[i].object);
      b.setAttribute('aria-pressed','false');
      b.onclick=()=>{
        question=i;half.textContent=memoryText.you+recollections[i].question;
        connect.disabled=false;
        for(const item of cards.children)item.setAttribute('aria-pressed',String(item===b));
      };
      cards.append(b);
    }
    if(!table)action(memoryText.edit,confirmVersion).dataset.extra='';
  }
  traits.replaceChildren();
  strips.forEach(([name,min,max],index)=>{
    const row=document.createElement('label');
    const slider=document.createElement('input');
    Object.assign(slider,{type:'range',min,max,value:max});
    slider.setAttribute('aria-label',name);
    slider.setAttribute('aria-valuetext',previewLabel);
    row.append(name,slider);
    if(table)row.append(document.createElement('small'));
    slider.oninput=()=>{
      if(slider.matches(':active')&&Number(slider.value)<min+4)slider.value=min;
      logAction('range',index,slider.value);select(index);
    };
    slider.onfocus=()=>{if(dialog.dataset.view==='editor'){logAction('select',index);select(index)}};
    slider.onchange=()=>{if(Number(slider.value)===min){logAction('enter',index);enter(index)}};
    row.onclick=()=>{if(dialog.dataset.view==='editor')slider.onfocus()};
    traits.append(row);rows.push(row);
  });
  back.onclick=()=>dialog.dataset.view==='memory'?leaveMemory():closePage(dialog,table?'fold':'');
  dialog.oncancel=e=>{
    e.preventDefault();
    if(!back.hidden)back.click();
  };
  editor();
  const reflected=new Set();
  function returnToTable(){
    if(reflected.has(selected)){editor();return}
    reflected.add(selected);
    closePage(dialog,'talk');
  }
  function browse(){
    editor();open();
  }
  function discuss(){
    table.discuss(browse,advanceToMeeting,onAcceptInitial);
  }
  function advanceToMeeting(){
    if(session.frame>=session.reunionTopicFrame){
      onConnect(null,null,discuss,topics());
    }else{pick();open()}
  }
  function topics(){
    if(session.frame>=session.microwaveRecallFrame){
      let still=null;
      const playback=photos.has(0)?selectedTake(0)[1]:()=>{
        // The conversation is available even if the kitchen strip wasn't
        // played. Use its original preview, without marking it as reviewed.
        if(!still){
          strips[0][4](.999);
          still=document.createElement('canvas');
          still.width=surface.width;still.height=surface.height;
          still.getContext('2d').drawImage(surface,0,0);
        }
        return still;
      };
      return {microwave:playback};
    }
    return [...photos.keys()].map(index=>[index,selectedTake(index)[1]]);
  }
  function selectedTake(index=question){
    const photo=photos.get(index);
    const take=takes.get(index);
    return [photo,progress=>{
      if(progress>=1||!take.length)return photo;
      strips[index][4](1,take[Math.floor(progress*take.length)]);
      return surface;
    }];
  }
  function open(onClose,memory=null){
    roomTone.play('page');dialog.returnValue='';dialog.showModal();dialog.scrollTop=0;
    if(interactive)dialog.focus({preventScroll:true});
    dialog.finish=()=>{
      recordClock=null;roomTone.play('page');canvas.focus({preventScroll:true});
      if(table){
        if(dialog.returnValue==='photo')onConnect(...selectedTake(),discuss);
        else if(dialog.returnValue==='talk')table.reflect(selected,browse,discuss);
        else discuss();
      }
      else if(dialog.returnValue==='initial')confirmEnding('A',onAcceptInitial,()=>{confirmVersion();open(onClose)});
      else if(dialog.dataset.view==='complete')onConnect(...selectedTake(),()=>{confirmVersion();open(onClose)});
      else onClose();
    };
    if(memory!==null){
      const slider=rows[memory].querySelector('input');
      slider.value=slider.min;
      select(memory);enter(memory);
    }
  }
  open.seed=onClose=>{
    // A debug run has no recorded gestures. Use the original preview stills
    // so the photos and the editor remain usable after skipping the memories.
    strips.forEach((strip,i)=>{
      strip[4](.999);
      const still=document.createElement('canvas');
      still.width=surface.width;still.height=surface.height;
      still.getContext('2d').drawImage(surface,0,0);
      still.dataset.line=strip[6];
      photos.set(i,still);takes.set(i,[]);
      mark(i,game.optimized.includes(i)?'optimized':'original');
    });
    question=game.question;
    if(table){
      game.reviewed=[...photos.keys()];
      for(const i of game.reviewed)reflected.add(i);
      if(game.saturday){
        if(['reunion','photo-question'].includes(session.debugScene))return [null,null,discuss,topics()];
        return [...selectedTake(),discuss];
      }
      if(session.debugScene==='pick-photo')advanceToMeeting();
      else discuss();
      return;
    }
    return [...selectedTake(),()=>{confirmVersion();open(onClose)}];
  };
  return open;

  // 216 × 110 ink pixels. p scrubs the preview; s exists only in a live memory.
  function box(color,x,y,w,h){
    frame.fillStyle='#'+color;frame.fillRect(round(x),round(y),round(w),round(h));
  }
  function ink(color,points,width=1){
    frame.strokeStyle='#'+color;frame.lineWidth=width;frame.beginPath();
    for(const [x,y] of points)frame.lineTo(round(x)+.5,round(y)+.5);
    frame.stroke();
  }
  function portrait(girl,heading,pose,x,y,size=2){
    frame.drawImage(art.friday,pose*64,(4*girl+heading)*64,64,64,
      round(x-32*size),round(y-62*size),64*size,64*size);
  }
  function digits(text,x,y,size,color){
    const font={'0':'75557','1':'26227','2':'71747','3':'71717','5':'74717',':':'02020'};
    for(const ch of text){
      [...font[ch]].forEach((mask,j)=>{
        for(let i=0;i<3;i++)if(mask&(4>>i))box(color,x+i*size,y+j*size,size,size);
      });
      x+=4*size;
    }
  }
  function microwave(p,s){
    const preview=s?.preview;
    if(preview!=null)s=null;
    frame.drawImage(art.room,405,0,235,178,0,0,216,110);
    box('532f32',0,80,216,30);box('ca8052',0,81,216,3);
    for(let i=0;i<7;i++)box('69373a',0,85+4*i,216,1);
    box('281933',4,18,130,67);box('e5b08a',6,20,125,61);box('fff2c6',7,21,123,2);
    box('47213a',10,25,80,52);box('8b4138',14,29,72,42);
    box('f29654',16,66,68,3);
    const age=preview??s?.age??3;
    const move=preview!=null?easeInOut((age-2.42)/.93):s?easeInOut((age-2.1)*1.6):0;
    const opening=preview!=null?2.14:1.8;
    const w=p===1||preview!=null?82-72*easeInOut((age-opening)/.32):82;
    box('1e2035bd',9,25,w,52);
    for(let i=1;i<8;i++)box('ceb0a82e',9,25+i*6,w,1);
    box('b37962',w+1,29,7,42);box('ffdfb1',w,30,4,40);
    const sec=p===0?0:p<1||age<.8?3:age<1.8?2:1;
    if(s?.line===recollections[0].before.length&&s.after<0){
      box(!decreased.matches&&sin(age*4)<0?'699e89':'b9ffd0',91,26,40,19);
    }
    box('222738',92,27,38,17);
    const stopped=interactive&&s&&age>=1.8;
    digits('00:0'+sec,96,33,1,stopped?'3d555d':'7fffa9');
    if(preview!=null&&age<2.2){
      for(let i=0;i<5;i++)box(age>=.3+i*.38?'ffdd88':'596171',96+i*6,41,4,1);
    }
    for(let i=0;i<9;i++)box('a86956',94+(i%3)*12,48+Math.floor(i/3)*6,8,3);
    box('754554',94,67,33,10);box('ffe1be',95,68,30,6);
    const spill=s?.after>=0,shake=spill&&s.after<.4?sin(s.after*28)*3:0;
    const reach=preview!=null?easeInOut((age-1.86)/.55):p;
    portrait(1,1,reach>.3?9:8,179-reach*24+shake,127);
    if(preview!=null&&move>0){
      const edge=35+63*move;
      box('784646',edge,60+19*move,34,6);
      box('91bcb9',edge+1,60+19*move,32,5);
      for(let i=0;i<4;i++)box('e5f7d1',edge+4+i*7,60+19*move,2,5);
      box('355371',edge+30,56+19*move,9,14);
      box('98cbc5',edge+31,56+19*move,7,12);
    }
    if(s?.after>=1.6){
      frame.drawImage(art.friday,11*64+21,5*64+13,22,20,131,29,44,40);
    }
    const x=28+63*move+shake,y=51+19*move+shake;
    for(let i=0;i<12;i++)box(i<2?'ffd079':'e4d5ba',x+i,y+i,45-i*2,1);
    for(let i=0;i<3;i++)ink('ffe5aa88',[[x+12+i*11,y-3],[x+9+i*11,y-7],[x+13+i*11,y-12]]);
    if(spill){
      const fall=clamp(s.after*2.5,0,1);
      box('ffc467',92-10*fall,71+15*fall*fall,2+6*fall,2);
      box('ffe1a0',92-15*fall,71+18*fall*fall,2,1);
    }
  }
  function lastBus(p,s){
    const preview=s?.preview;
    if(preview!=null)s=null;
    const time=preview??s?.age??0;
    frame.drawImage(art.city,24,14,216,110,0,0,216,110);
    const a=s?.after??-1,near=easeInOut(a-.3);
    box('19245050',0,0,216,110);
    if(a>0&&a<2){
      const u=225-a*150;
      box('18243b',u,17,5,66);box('e2b87a',u-21,15,45,19);
      for(let j=0;j<3;j++)box('6f5860',u-15,19+4*j,24+j*3,2);
    }
    fallingRain(frame,time,0,0,216,72,{count:45,wind:-.23,light:.76});
    windowRain(frame,time,0,0,216,72,28);
    for(const x of [0,115,204]){
      box('1c2341',x,0,10,72);box('677da0',x,0,2,72);
    }
    for(const x of [8,115]){
      box('172238',x,64,96,52);box('325078',x+2,66,92,48);
      box('5c77a4',x+7,67,82,4);
    }
    // Window spill belongs to the cabin, not to the dialogue clock: skipping
    // lines should not jump the light across the picture or over their faces.
    for(let y=0;y<110;y++){
      const x=212-y*.39;
      box('ffe2a319',x,y,216-x,1);
      box('ffe2a310',x+7,y,209-x,1);
    }
    const lift=easeInOut(a/.46);
    const jam=interactive&&s?.stuckAt!=null&&a<0?
      .11+.06*sin(Math.PI*clamp((time-s.stuckAt)/.28,0,1)):0;
    const drag=clamp(s?.release??s?.drag??0,0,1);
    const raised=clamp(lift+(1-lift)*(jam+drag*.52),0,1);
    function armrest(){
      // The padded bar pivots around a fixed hinge between the two seats.
      frame.save();frame.translate(90,108);frame.rotate(-raised*1.37);
      box('151f35',-5,-19,10,21);
      box('344561',-4,-18,7,19);
      box('91a0b8',-3,-17,5,3);
      box('202e47',2,-14,2,14);
      frame.restore();
      box('182237',86,105,8,5);
      box('61708a',88,106,4,2);
    }
    if(raised>.55)armrest();
    const bump=clamp((a-6)*2,0,1);
    const lean=interactive&&s?easeInOut((time-.65)/1.7):0;
    const ride=preview==null?0:easeInOut(preview/1.75);
    const head=170-18*p-42*near-34*lean*(1-near)+12*ride;
    portrait(0,3,bump?23:20,62+13*near+3*bump,127+3*bump);
    frame.save();
    frame.translate(round(head),round(127+6*near+5*lean));
    frame.rotate(-.13*lean+.18*ride);
    portrait(1,1,near||lean>.75||ride>.6?23:p===1?22:20,0,0);
    frame.restore();
    const off=interactive&&s?easeInOut((time-.1)/.85):p;
    const x=head+11,y=66+48*off;
    ink('c5d9ed',[[x,y],[x+7,y+13],[x+3,y+27],[x+14,y+49]],2);
    box('23304b',x-4,y-4,11,12);box('d7ddeb',x-2,y-2,7,8);
    if(raised<=.55)armrest();
  }
  // At the same 05:03, she silences the phone, steps onto the floor
  // and tucks the loose corner around him before she goes.
  function wakePreview(t){
    const hush=easeInOut((t-.4)/.48),rise=easeInOut((t-.95)/1.45);
    const tuck=easeInOut((t-2.55)/1.15),away=easeInOut((t-3.95)/.94);
    frame.drawImage(art.city,10,3,216,110,0,0,216,110);
    box('171931ac',0,0,216,110);box('342840',0,91,216,19);
    box('614056',13,35,130,66);box('896578',15,36,126,6);
    box('d7bcae',14,53,128,34);box('a98791',14,82,128,12);
    box('b098a7',21,49,66,31);box('f4d2b9',24,51,59,27);
    frame.save();frame.beginPath();frame.rect(14,30,124,58);frame.clip();
    portrait(0,3,23,54,106,1.65);frame.restore();
    const x=round(129+28*rise+81*away),y=round(96+8*rise);
    const reach=sin(Math.PI*tuck);
    const face=rise<.4||away>.1?3:1;
    const feet=rise>.7;
    const center=x-round(12*reach);
    const step=away>.1?Math.floor(away*7):0;
    frame.save();
    frame.beginPath();frame.rect(0,0,216,feet?y-8:92);frame.clip();
    portrait(1,face,rise<.4?20:away>.1?step:8,center,y,1.55);
    frame.restore();
    if(feet){
      for(const leg of [-1,1]){
        const dx=center+leg*(4+round(away>.1?sin(step*.78)*3:0));
        box('a9615c',dx-3,y-8,6,8);box('ffd2a1',dx-2,y-8,4,6);
        box('c4816a',dx+(face===1?-6:-3),y-3,9,4);box('fed7ae',dx+(face===1?-5:-2),y-3,7,2);
      }
    }
    for(let u=14;u<143;u++){
      const edge=round(73+4*sin(u*.06)-tuck*(11-5*sin(u*.04)));
      box('586584',u,edge,1,93-edge);box('b4b8c4',u,edge,1,4);
      box('868ea6',u,edge+5,1,4);box('49506e',u,edge+13,1,2);
    }
    box('49344b',177,56,39,37);box('916070',175,55,41,3);
    box('160f2c',177,33,37,22);box(hush>.6?'282743':'597db7',179,35,33,18);
    digits('05:03',186,41,1,hush>.6?'697390':'fff1b6');
    if(hush<1)box('fff0af',182,50,26*(1-hush),1);
    box('191b4552',0,0,216,110);
  }
  function phone(p,s){
    if(s?.preview!=null)return wakePreview(s.preview);
    frame.drawImage(art.city,10,3,216,110,0,0,216,110);
    box('142143b5',0,0,216,110);
    const huddle=easeInOut(((s?.after??0)-6)*.9);
    if(huddle){
      frame.save();frame.globalAlpha=easeInOut(huddle*2);
      box('ada3b2',33,24,148,62);box('d3c4c0',39,28,137,48);
      portrait(0,3,20,68+huddle*12,107);portrait(1,1,22,142-huddle*16,108);
      frame.restore();
    }
    for(let i=0;i<216;i++){
      const y=round(62+sin(i*.046)*10+14*huddle);
      box('605574',i,y,1,60);box('b5a0a3',i,y,1,3);box('3b3a5c',i,y+8,1,12);
    }
    const x=round(15+p*38),y=round(9+p*16+77*huddle);
    box('141329',x-3,y-3,120,70);box('a4a3bf',x-1,y-1,116,66);
    box('191934',x,y,114,64);box('4a648a',x+4,y+4,106,56);
    box('182246'+round(40+p*140).toString(16),x+4,y+4,106,56);
    digits('05:03',x+29,y+12,3,'ffdf9c');
    if(p===1){
      for(let i=0;i<8;i++)box('f0d5b1',x+55+i,y+34+i*.5,1,10-i);
      const start=s?.release||s?.drag||0;
      const pos=67-42*(start+(1-start)*easeInOut((s?.after??0)/.32));
      if(interactive){
        box('fff8c7',x+38,y+46,2,10);
        if(s.drag>.25||(s.after>=.08&&s.after<1.25)){
          box('182246',x+4,y+4,106,41);
          box('626386',x+9,y+8,96,33);
          const u=x+round(32+pos*.5);
          box('36243a',u-5,y+9,12,13);box('ffd2aa',u-4,y+14,10,8);
          box('f8b525',u-11,y+23,24,19);box('ffe18b',u-7,y+23,15,2);
          box('c78226',u-6,y+30,2,12);box('c78226',u+6,y+30,2,12);
        }
      }
      box('8b8192',x+14,y+50,86,2);box('ffb460',x+14,y+50,pos,2);
      box('fff6d6',x+12+pos,y+48,5,5);
    }else box('9abec8',x+43,y+41,28,3);
    ink('ede1cb',[[x+117,y+37],[x+127,y+37],[x+135,y+56],[x+127,y+69],[x+142,110]],2);
    if(huddle){
      frame.save();frame.globalAlpha=huddle;
      for(const u of [62,143]){
        ink('fff4d5',[[u,49],[u,69],[105,86],[105,108]],2);
        box('fff8de',u-2,47,5,6);
      }
      frame.restore();
    }
  }
  function shoes(p,s){
    const preview=s?.preview;
    if(preview!=null)s=null;
    frame.drawImage(art.room,0,57,196,206,0,0,216,110);
    box('ffbb631f',0,0,216,110);
    const take=easeInOut((s?.after??-1)/.55);
    const slide=easeInOut(((s?.after??-1)-.24)*1.3);
    box('5b3132',12,7,59,5);box('eeaf6a',36,8,4,9);
    ink('d79d63',[[38,15],[16,27],[60,27],[38,15]],2);
    if(take<1){
      frame.save();
      frame.translate(round(98*take),round(97*take*take-12*sin(Math.PI*take)));
      frame.rotate(-.18*take);
      for(let i=0;i<46;i++){
        const edge=Math.min(i,10);
        box('1d2033',22-edge,21+i,32+2*edge,1);
        box('39516b',24-edge,21+i,28+2*edge,1);
      }
      box('273248',22,35,32,39);box('4c6479',24,33,26,37);
      box('1f2c46',38,31,2,43);
      ink('92a3ab',[[24,22],[38,34],[52,22]],2);
      for(let i=0;i<4;i++)box('c5af98',35,41+i*8,2,2);
      frame.restore();
    }
    if(interactive){
      const folded=s?easeInOut(s.age/1.85):p;
      const flat=preview!=null?easeInOut(preview/1.1):1;
      const lace=s&&s.after<0&&s.line<3?0:s?easeInOut((s.age-7)/1.45):p;
      box('774757',0,86,216,24);box('a66951',0,87,216,3);
      box('462938',158,46,58,43);box('b17e60',160,48,56,35);
      for(let j=0;j<2;j++){
        box('493545',161,52+17*j,55,1);box('fdc882',182,56+17*j,12,2);
      }
      box('f2c291',156,44,60,4);
      portrait(1,1,folded<.6?9:lace<.8?8:13,118,102,1.68);
      const width=round(41-20*easeInOut(folded*2)-10*easeInOut((folded-.5)*2));
      const x=round(preview!=null?127+36*flat:68+folded*38);
      const y=round(preview!=null?39-10*flat:53+15*folded);
      if(folded<.97){
        const h=round(19-9*folded);
        box('713742',x-1,y-1,width+2,h+2);
        box('fff2ce',x,y,width,h);
        box('ab474a',x+2,y+4,width-5,2);
        box('998f8f',x+2,y+9,width*.64,1);
        box('998f8f',x+2,y+12,width*.49,1);
        if(width>24){box('d38775',x+width-9,y+10,5,2);box('d38775',x+width-7,y+8,1,6)}
      }
      function shoe(x,y,his){
        box('362538',x,y+3,19,6);box('ffdeb0',x+1,y+7,17,2);
        box(his?'537c91':'c46c41',x+1,y+2,17,5);
        box(his?'7e9baa':'ebad65',x+6,y,12,3);
        box('463342',x+10,y,6,2);
        for(let j=0;j<2;j++)box('f7e5bd',x+5+3*j,y+2,1,3);
      }
      shoe(72+23*lace,94-2*lace,false);shoe(72,100,false);
      shoe(32+101*slide,90+6*slide,true);shoe(42+104*slide,100,true);
      if(slide>0&&slide<1){
        const toe=round(109-23*sin(Math.PI*slide));
        box('723949',toe,91,20,8);box('e29e72',toe+1,91,17,5);
      }
      return;
    }
    portrait(1,1,p>.5?13:8,126+slide*8,105);
    const x=round(32+86*p),y=round(47+18*p);
    if(p<.93){
      box('fff1c8',x,y,37-p*26,25-p*17);box('b76956',x+2,y+4,25-p*19,2);box('a6a192',x+2,y+8,29-p*24,1);
    }
    const u=round(247-62*p);
    portrait(0,0,8,u,133,4);
    for(const x of [u-24,u]){
      box('4e567a',x,67,23,43);
      for(let i=0;i<3;i++)box('9398b8',x+3+8*i,67,2,43);
      box('343552',x,67,22,4);
    }
    const untied=s&&s.line<3&&s.after<0?0:p;
    for(const x of [72,90,44+89*slide,61+89*slide]){
      const extra=x!==72&&x!==90;
      box('301d35',x,98,16,8);box(extra?'537c91':'d69453',x+1,98,14,5);box('ffdeb0',x,104,16,2);
      ink('fff7d6',[[x+2,99],[x+10,95],[x+15,96+untied*8]]);
    }
  }
  function linen(p,s){
    frame.drawImage(art.meeting,178,30,216,110,0,0,216,110);
    const close=s?.step===2?easeInOut(s.after*1.8):0;
    if(interactive&&s?.preview!=null){
      const fold=easeInOut((s.preview-.42)/1.45),flat=easeInOut((s.preview-2.05)/1.23);
      box('ffbd6a40',0,0,216,110);
      portrait(1,1,fold>.1&&flat<.9?9:8,151-fold*28,108);
      box('6f3d38',31,48,58,62);box('ca9069',34,51,52,4);
      const w=round(106-42*fold-16*flat);
      for(let i=0;i<w;i++){
        const y=round(47+sin(i/w*Math.PI)*(17-13*fold)*(1-flat)-sin(fold*Math.PI)*18*i/w);
        box('dfb898',38+i,y,1,54-26*flat);
        box('fff3ce',38+i,y,1,51-26*flat);
        box('ecb296',38+i,y+6,1,2);box('c69283',38+i,y+10,1,1);
      }
      if(flat>.2)for(let j=0;j<3;j++)box('c58b77',38,72+j*2,w,1);
      return;
    }
    const wind=s?.step===1?easeInOut(s.after*2):s?.step===2?1-close:0;
    box('ffbd6a40',0,0,216,110);portrait(1,2,close>.65?11:8,109,106+close*13,2+close*.37);
    const chair=round(37-88*p);
    box('6f3d38',chair,60,57,50);box('be7953',chair+3,62,50,6);
    const width=round(65+132*p);
    if(interactive&&s){
      const start=(s.release||s.drag||0)*.78;
      const lift=s.step===2?1:start+(1-start)*easeInOut(s.after*1.85);
      for(let i=0;i<216;i++){
        const wave=sin(i*.055+(decreased.matches?0:s.age*2));
        const hem=round(94-3*wave+6*lift+25*close);
        const top=round(-12+lift*68+wave*(5-lift*2)+close*(48+sin(i*.12)*6));
        box('f7d9ab',i,top,1,hem-top);
        box('fff0c9',i,top+1,1,hem-top-5);
        box('edb49d',i,top+6,1,2);
        box('dd9d89',i,hem-7,1,2);
        const crease=sin(i*.12+wave*.9);
        if(crease>.18)box('da957b38',i,top+2,1,hem-top-4);
        if(crease<-.45)box('ffffff63',i,top+3,1,hem-top-6);
      }
      return;
    }
    for(let i=0;i<width;i++){
      const x=round(33-24*p)+i;
      const wave=sin(i*.05+(s&&!decreased.matches?s.age*2:0));
      const y=round(67-15*p+wave*p*(5+wind*5)-wind*12+close*(32+sin(i*.12)*6));
      box('ffebbd',x,y,1,68);box('fffadc',x,y,1,3);
      box('ecb296',x,y+6,1,2);box('c69283',x,y+13,1,2);
      box('dfb89888',x,y+23,1,12+sin(i*.11)*6);
    }
    if(close){
      // Both halves of the collar enter the foreground; she turns one out.
      frame.save();frame.translate(0,round(56*(1-close)));
      for(let j=0;j<39;j++){
        const x=108+j,edge=round(103-j*.53);
        for(const u of [x,216-x]){
          box('1b243b',u,edge,1,35);
          box('31506a',u,edge+2,1,30);
          box('6795a3',u,edge+3,1,2);
          box('426c85',u,edge+5,1,6);
        }
      }
      frame.restore();
    }
  }
}
