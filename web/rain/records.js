'use strict';

// Previewing never commits changes to the reconstruction. Each strip remembers
// its own position when the player leaves it to check another record.
function recordPreview(first,onConnect,onAcceptInitial){
  const dialog=$('records'),traits=$('traits');
  const strips=[
    [36,98,microwave], [42,96,lastBus], [23,94,phone], [31,97,shoes], [48,92,linen]
  ].map(([min,max,paint],i)=>{
    const {trait,place,preview,rewind}=recollections[i];
    return [trait,min,max,place,paint,preview,rewind];
  });
  const rows=[],choices=new Map(),photos=new Map(),takes=new Map();
  const optimized=()=>rows.map((_,i)=>i).filter(i=>choices.get(i)==='optimized');
  const contrasts=recollections.map(item=>item.contrast);
  const surface=$('preview'),frame=surface.getContext('2d');
  const actions=$('recordActions'),note=$('recordNote'),back=$('closeRecords');
  const hint=$('recordHint'),cards=$('keepsakes'),half=$('halfLine');
  const scores=['94.7','90.5','86.1','79.6','73.8','61.2'];
  let selected=first,question=null;
  frame.imageSmoothingEnabled=false;
  function mode(view){
    recordClock=null;
    surface.onpointerdown=surface.onpointerup=surface.onpointermove=surface.onpointercancel=surface.onlostpointercapture=null;
    surface.style.cursor='';surface.removeAttribute('title');
    delete dialog.dataset.adjustable;
    delete dialog.dataset.custom;
    dialog.dataset.view=view;traits.inert=view!=='editor';
    actions.replaceChildren();cards.replaceChildren();
    hint.textContent=note.textContent=half.textContent='';
    back.hidden=!['editor','memory'].includes(view);
    back.textContent=view==='memory'?memoryText.back:memoryText.close;
    back.title=back.textContent;
    dialog.scrollTop=0;
    $('score').textContent=scores[choices.size-optimized().length]+'%';
    if(dialog.open&&view==='memory')dialog.focus({preventScroll:true});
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
    $('version').textContent=[memoryText.preview,memoryText.reversing,memoryText.yours][state];
    $('place').textContent=place;
    const original=photos.has(index)&&state===2;
    $('detail').textContent=original?photos.get(index).dataset.line:descriptions[Math.min(1,state)];
    rows[index].querySelector('output').textContent=value;
    if(original)frame.drawImage(photos.get(index),0,0);
    else paint(Math.min(.999,progress));
  }
  function editor(){
    mode('editor');
    hint.textContent=memoryText.progress(photos.size);
    select(selected);
  }
  function leaveMemory(){
    if(!choices.has(selected)){
      const slider=rows[selected].querySelector('input');
      slider.value=slider.max;
    }
    editor();
  }
  function enter(i){
    if(dialog.dataset.view!=='editor')return;
    mode('memory');selected=i;
    const [,,,place,paint,optimized]=strips[i];
    $('version').textContent=memoryText.yours;$('place').textContent=place;
    roomTone.play('page');
    playRecollection(i,paint,action,take=>{
      recordClock=null;
      const still=document.createElement('canvas');
      still.width=216;still.height=110;still.getContext('2d').drawImage(surface,0,0);
      const ending=$('detail').textContent;
      still.dataset.line=ending;
      function compare(held){
        if(!hold.isConnected)return;
        $('version').textContent=held?memoryText.preview:memoryText.yours;
        $('detail').textContent=held?optimized:ending;
        if(held)paint(0);else frame.drawImage(still,0,0);
      }
      // Holding the caption previews the change without committing it.
      const hold=action(memoryText.optimized+contrasts[i],null);
      hold.className='contrast';
      for(const el of [hold,surface]){
        el.title=memoryText.hold;
        el.onpointerdown=e=>{
          if(e.button!==0)return;
          el.setPointerCapture(e.pointerId);compare(true);
        };
        el.onlostpointercapture=el.onpointercancel=()=>compare(false);
      }
      surface.style.cursor='zoom-in';
      hold.setAttribute('aria-label',hold.textContent+memoryText.holdHint);
      hold.onblur=()=>compare(false);
      hold.onkeydown=e=>{if(['Space','Enter'].includes(e.code))compare(true)};
      hold.onkeyup=()=>compare(false);
      const replay=choices.has(i);
      function commit(version){
        takes.set(i,take);photos.set(i,still);
        mark(i,version);
        roomTone.play('page');
        if(!replay&&choices.size===3)offerHelp();
        else if(choices.size===5)confirmVersion();
        else editor();
      }
      const keep=action(i===0?memoryText.impatient:memoryText.reaction,()=>commit('original'));
      const optimize=action(memoryText.keep,()=>commit('optimized'));
      optimize.dataset.extra='';
      if(replay){
        keep.dataset.extra='';
        keep.setAttribute('aria-pressed',String(choices.get(i)==='original'));
        optimize.setAttribute('aria-pressed',String(choices.get(i)==='optimized'));
      }
    });
  }
  function mark(i,version){
    choices.set(i,version);
    const row=rows[i],slider=row.querySelector('input');
    const still=photos.get(i),original=version==='original';
    slider.value=original?slider.min:slider.max;slider.hidden=true;
    row.querySelector('output').textContent=slider.value;
    let b=row.querySelector('button');
    if(!b){
      b=document.createElement('button');
      if(!still)b.dataset.extra='';
      row.insertBefore(b,slider);
    }
    const label=document.createElement('span');
    label.textContent=original?memoryText.unchanged:memoryText.keep;
    b.replaceChildren(label);
    if(still)b.prepend(still);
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
    if(count===5){
      note.textContent=memoryText.all;
      action(memoryText.accept,()=>{game.optimized=optimized();closePage(dialog,'initial')});
      return;
    }
    note.textContent=count?memoryText.mixed(5-count,count):
      memoryText.warning;
    action(memoryText.how,()=>{
      actions.replaceChildren();traits.inert=true;hint.textContent='';
      note.textContent=memoryText.score;
      recordCues([
        [4.5,()=>{note.textContent=memoryText.together}],
        [7.3,()=>{
          note.textContent=memoryText.depends;
          traits.inert=false;hint.textContent=memoryText.hint;action(memoryText.confirm,pick);
        }]
      ]);
    });
    action(memoryText.confirm,pick);
  }
  function pick(){
    mode('pick');question=null;
    note.textContent=memoryText.pick;
    const connect=action(memoryText.connect,()=>{
      game.question=question;game.reviewed=[...photos.keys()];game.optimized=optimized();
      mode('complete');roomTone.play('page');
      if(game.optimized.length){
        dialog.dataset.custom='true';
        note.textContent=memoryText.complete(game.optimized.map(i=>strips[i][0]).join('、'));
      }else note.textContent=memoryText.restored;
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
    action(memoryText.edit,confirmVersion).dataset.extra='';
  }
  traits.replaceChildren();
  strips.forEach(([name,min,max],index)=>{
    const row=document.createElement('label');
    const slider=document.createElement('input');
    const value=document.createElement('output');
    Object.assign(slider,{type:'range',min,max,value:max});
    slider.setAttribute('aria-label',name);
    value.textContent=max;
    row.append(name,slider,value);
    slider.oninput=()=>{
      if(slider.matches(':active')&&Number(slider.value)<min+4)slider.value=min;
      logAction('range',index,slider.value);select(index);
    };
    slider.onfocus=()=>{if(dialog.dataset.view==='editor'){logAction('select',index);select(index)}};
    slider.onchange=()=>{if(Number(slider.value)===min){logAction('enter',index);enter(index)}};
    row.onclick=()=>{if(dialog.dataset.view==='editor')slider.onfocus()};
    traits.append(row);rows.push(row);
  });
  back.onclick=()=>dialog.dataset.view==='memory'?leaveMemory():closePage(dialog);
  dialog.oncancel=e=>{
    e.preventDefault();
    if(!back.hidden)back.click();
  };
  editor();
  function selectedTake(){
    const photo=photos.get(question);
    const take=takes.get(question);
    return [photo,progress=>{
      if(progress>=1||!take.length)return photo;
      strips[question][4](1,take[Math.floor(progress*take.length)]);
      return surface;
    }];
  }
  function open(onClose,memory=null){
    roomTone.play('page');dialog.returnValue='';dialog.showModal();dialog.scrollTop=0;
    dialog.finish=()=>{
      recordClock=null;roomTone.play('page');canvas.focus({preventScroll:true});
      if(dialog.returnValue==='initial')onAcceptInitial();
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
    frame.drawImage(art.room,405,0,235,178,0,0,216,110);
    box('532f32',0,80,216,30);box('ca8052',0,81,216,3);
    for(let i=0;i<7;i++)box('69373a',0,85+4*i,216,1);
    box('281933',4,18,130,67);box('e5b08a',6,20,125,61);box('fff2c6',7,21,123,2);
    box('47213a',10,25,80,52);box('8b4138',14,29,72,42);
    box('f29654',16,66,68,3);
    const age=s?.age??3,move=s?easeInOut((age-2.1)*1.6):0;
    const w=p===1?82-72*easeInOut((age-1.8)/.32):82;
    box('1e2035bd',9,25,w,52);
    for(let i=1;i<8;i++)box('ceb0a82e',9,25+i*6,w,1);
    box('b37962',w+1,29,7,42);box('ffdfb1',w,30,4,40);
    const sec=p===0?0:p<1||age<.8?3:age<1.8?2:1;
    if(s?.line===recollections[0].before.length&&s.after<0){
      box(!decreased.matches&&sin(age*4)<0?'699e89':'b9ffd0',91,26,40,19);
    }
    box('222738',92,27,38,17);digits('00:0'+sec,96,33,1,'7fffa9');
    for(let i=0;i<9;i++)box('a86956',94+(i%3)*12,48+Math.floor(i/3)*6,8,3);
    box('754554',94,67,33,10);box('ffe1be',95,68,30,6);
    const spill=s?.after>=0,shake=spill&&s.after<.4?sin(s.after*28)*3:0;
    portrait(1,1,p>.3?17:8,179-p*24+shake,127);
    if(s?.after>=1.6){
      // Keep her arms under the bowl; only change the face.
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
    frame.drawImage(art.city,24,14,216,110,0,0,216,110);
    const a=s?.after??-1,near=easeInOut(a-.3);
    box('19245050',0,0,216,110);
    if(a>0&&a<2){
      const u=225-a*150;
      box('18243b',u,17,5,66);box('e2b87a',u-21,15,45,19);
      for(let j=0;j<3;j++)box('6f5860',u-15,19+4*j,24+j*3,2);
    }
    for(let i=0;i<65;i++)box('c4e8ff84',(i*47)%216,(i*13+78-p*63+(s&&!decreased.matches?s.age*9:0))%70,1,1+i%5);
    for(const x of [0,115,204]){
      box('1c2341',x,0,10,72);box('677da0',x,0,2,72);
    }
    for(const x of [8,115]){
      box('172238',x,64,96,52);box('325078',x+2,66,92,48);
      box('5c77a4',x+7,67,82,4);
    }
    const bump=clamp((a-6)*2,0,1);
    portrait(0,3,bump?23:20,62+13*near+3*bump,127+3*bump);
    portrait(1,1,near?23:p===1?22:20,170-18*p-42*near,127+6*near);
    const x=183-18*p,y=66+48*p;
    ink('c5d9ed',[[x,y],[x+7,y+13],[x+3,y+27],[x+14,y+49]],2);
    box('23304b',x-4,y-4,11,12);box('d7ddeb',x-2,y-2,7,8);
    const lift=easeInOut(a/.36);
    const top=112-p*25-(1-lift)*18*(s?.release||s?.drag||0)-lift*40;
    if(lift<1){
      frame.save();frame.globalAlpha=1-lift*lift;
      box('131d35',104,top,15,29);box('8f9cb8',106,top+2,11,4);
      if(s?.step)box('f9cc84',107,top+6,9,2);
      frame.restore();
    }
  }
  function phone(p,s){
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
      const y=round(62+sin(i*.046)*10);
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
    const wind=s?.step===1?easeInOut(s.after*2):s?.step===2?1-close:0;
    const reach=26*((s?.drag||0)+(s?.release||0)*(1-easeInOut((s?.after??0)/.4)));
    box('ffbd6a40',0,0,216,110);portrait(1,2,close>.65?11:8,109,106+close*13,2+close*.37);
    const chair=round(37-88*p);
    box('6f3d38',chair,60,57,50);box('be7953',chair+3,62,50,6);
    const width=round(65+132*p);
    for(let i=0;i<width;i++){
      const x=round(33-24*p)+i;
      const wave=sin(i*.05+(s&&!decreased.matches?s.age*2:0));
      const y=round(67-15*p+wave*p*(5+wind*5)-wind*12+close*(32+sin(i*.12)*6));
      box('ffebbd',x,y,1,68);box('fffadc',x,y,1,3);
      box('ecb296',x,y+6,1,2);box('c69283',x,y+13,1,2);
      box('dfb89888',x,y+23,1,12+sin(i*.11)*6);
    }
    if(p>.55)for(const x of [9,190]){
      const y=95-reach-wind*12+close*25;
      box('b66e5c',x,y+4,16,38);box('ffd5a1',x+2,y,12,11);box('efac78',x+6,y+4,3,6);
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
      const x=143-17*close,y=83+7*close;
      for(let j=0;j<21;j++){
        const u=127+(x-127)*j/20+sin(j*.16)*5,v=56+(y-56)*j/20;
        box('813e36',u-8,v,16,5);box('db833d',u-6,v,13,4);
        box('ffda80',u-4,v,9,3);box('fff4bb',u-2,v,4,2);
      }
      box('893f37',x-9,y-3,17,6);box('ffbd60',x-7,y-2,13,4);
      box('ab5b48',x-8,y+2,13,8);box('ffd59c',x-7,y+2,11,6);
      box('e89469',x-10,y+4,8,4);box('ffe2b5',x-9,y+3,7,3);
      frame.restore();
    }
  }
}
