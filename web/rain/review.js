'use strict';

// Both sides of a wipe share the very same frame and playhead. The divider
// changes only which record is labelled visible, never the actor or the timing.
function reviewPanel(title,finish){
  const dialog=$('review'),footer=$('reviewActions'),message=$('conclusions');
  delete dialog.dataset.stage;
  message.onclick=()=>{
    if(dialog.dataset.stage&&typewriter.current(message))revealLine(message);
  };
  $('reviewTitle').textContent=title;
  for(const id of ['checkScene','patient'])$(id).hidden=true;
  $('matches').replaceChildren();message.textContent='';footer.replaceChildren();
  dialog.oncancel=e=>e.preventDefault();
  dialog.finish=()=>{
    recordClock=null;canvas.focus({preventScroll:true});roomTone.play('page');
    finish(dialog.returnValue);
  };
  function button(label,fn){
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;footer.append(b);return b;
  }
  function show(){
    dialog.showModal();dialog.scrollTop=0;roomTone.play('page');
  }
  return {dialog,button,show,message,footer,cues:recordCues};
}

function reviewDifferences(playTake,lookAgain,reject){
  const {dialog,button,show,message,footer,cues}=reviewPanel(reunionText.differences,choice=>{
    if(choice==='again'&&lookAgain)lookAgain();else reject();
  });
  const modern=session.reviewRevision;
  if(modern)dialog.dataset.stage='check';
  const labels=[reunionText.face,reunionText.memory,reunionText.character,reunionText.behavior];
  const results=[reunionText.faceMatch,reunionText.memoryMatch,reunionText.characterMatch,reunionText.behaviorMatch];
  const descriptions=[reunionText.mole,reunionText.towel,recollections[game.question].object+reunionText.source,reunionText.third];
  if(modern)descriptions[3]=reunionText.sameDoor;
  const split=$('split'),tabs=$('categories'),wipe=$('wipe');
  tabs.hidden=split.hidden=false;
  // One input, two responses on the very same playhead. The table and the
  // unreturned knocks on the second night have no role in this comparison.
  const beats=[.35,.35+game.knockGap,.35+game.knockGap+2.12];
  let index=0,t=0,playing=true,finished=false;
  const duration=()=>modern&&index===3?beats[2]+1.35:4;
  const ctx=$('evidence').getContext('2d');
  const checked=new Set();
  game.checked=[];game.lookedAgain=false;
  $('checkScene').hidden=false;tabs.replaceChildren();
  ctx.imageSmoothingEnabled=false;
  const play=button(reunionText.pause,()=>{
    if(t>=duration()){t=0;$('observation').textContent=descriptions[index]}
    playing=!playing;play.textContent=playing?reunionText.pause:reunionText.resume;
  });
  const check=button(reunionText.verify,verify);
  const delegate=button(modern?reunionText.askXu:reunionText.delegate,summary);
  function chooseTab(i){
    index=i;t=0;playing=true;split.value=50;divide();
    play.textContent=reunionText.pause;
    [...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    $('observation').textContent=descriptions[index];
    paint();update();
  }
  labels.forEach((name,i)=>{
    const b=document.createElement('button');
    b.textContent=name;b.onclick=()=>chooseTab(i);tabs.append(b);
  });
  function update(){
    delegate.hidden=!checked.size;
    check.disabled=checked.has(index);check.textContent=check.disabled?reunionText.checked:reunionText.verify;
    $('matches').replaceChildren();
    for(const [j,label] of labels.entries()){
      if(!checked.has(j))continue;
      const row=document.createElement('div');
      for(const part of [label,results[j],reunionText.identical]){
        const cell=document.createElement('span');cell.textContent=part;row.append(cell);
      }
      $('matches').append(row);
    }
  }
  function verify(){
    if(finished||checked.has(index))return;
    checked.add(index);game.checked.push(index);roomTone.play('click');update();
    if(checked.size===4)summary();
    else if(modern&&!session.restoring)tabs.children[labels.findIndex((_,i)=>!checked.has(i))].focus({preventScroll:true});
  }
  function summary(){
    if(finished)return;
    finished=true;
    labels.forEach((_,j)=>checked.add(j));update();
    if(modern){
      index=0;t=3.5;playing=false;paint();split.value=50;divide();
      dialog.dataset.stage='aligned';tabs.hidden=true;
      footer.replaceChildren();dialog.scrollTop=0;
      $('observation').textContent=reunionText.align;
      if(game.saturday)message.textContent='';
      else typewriter.start(message,reunionText.noDifference,3.1);
      button(reunionText.fold,fold);
      if(!session.restoring)split.focus({preventScroll:true});
      return;
    }
    $('checkScene').hidden=true;footer.replaceChildren();dialog.scrollTop=0;
    typewriter.start(message,reunionText.noDifference,3);
    cues([
      [3,()=>typewriter.start(message,reunionText.question,3.7)],
      [6.7,()=>{
        button(reunionText.finish,()=>closePage(dialog,'refuse'));
        button(reunionText.again,()=>closePage(dialog,'again'));
      }]
    ]);
  }
  function fold(){
    if(dialog.dataset.stage!=='aligned')return;
    dialog.dataset.stage='fold';split.hidden=true;footer.replaceChildren();
    typewriter.finish(message);roomTone.play('page');
    cues([[1.1,()=>closePage(dialog,'note')]]);
  }
  function paint(){
    const f=clamp(t/3.5,0,1);
    function box(color,x,y,w,h){
      ctx.fillStyle=color;ctx.fillRect(round(x),round(y),w,h);
    }
    if(modern&&index===0){
      // Use the two frontal expressions from the game's own character atlas.
      const smile=t>=1.65,zoom=decreased.matches?9:round(6+3*easeInOut(t/1.52));
      const x=144-32*zoom,y=77-27*zoom;
      ctx.drawImage(art.meeting,190,30,208,112,0,0,288,140);
      ctx.drawImage(art.friday,(smile?11:8)*64,384,64,64,x,y,64*zoom,64*zoom);
      box('#713c3f',x+37*zoom,y+(smile?30:31)*zoom,Math.ceil(zoom*.56),Math.ceil(zoom*.56));
    }else if(modern&&index===1){
      ctx.drawImage(art.inside,249,99,288,140,0,0,288,140);
      ctx.drawImage(art.foyer,15*64,0,64,64,26,-42,224,224);
      ctx.drawImage(art.foyer,16*64,0,35,57,213,77,35,57);
      ctx.drawImage(art.foyer,17*64,0,35,57,251,75,35,57);
      if(!decreased.matches)box('#c1ebff',104,87+49*(t%1.24)**2,2,5);
    }else if(modern&&index===3){
      ctx.drawImage(art.threshold,176,38,288,140,0,0,288,140);
      for(const [j,beat] of beats.entries()){
        const age=t-beat;
        if(age<0||age>.65)continue;
        ctx.strokeStyle=j===2?'#ffdf98':'#d8f6ff';ctx.lineWidth=2;
        ctx.globalAlpha=1-age/.65;
        ctx.beginPath();ctx.arc(j===2?178:122,83,6+age*55,0,2*Math.PI);ctx.stroke();
        ctx.globalAlpha=1;
      }
      $('observation').textContent=t>=beats[2]?reunionText.doorReply:descriptions[3];
    }else if(index===0){
      ctx.drawImage(art.meeting,190,30,208,112,0,0,288,140);
      const size=round(5+7*f);
      const x=round(144-(32+1.5*f)*size),y=round(74-(26+4*f)*size+8*(1-f));
      ctx.drawImage(art.friday,512,384,64,64,x,y,64*size,64*size);
      box('#743e3c',x+36*size,y+30*size,Math.ceil(size*.46),Math.ceil(size*.46));
    }else if(index===1){
      ctx.drawImage(art.room,32,72,288,140,0,0,288,140);
      const frame=t<.6?8:9;
      ctx.drawImage(art.friday,frame*64,5*64,64,64,44,round(-31+3*sin(t*3)),256,256);
      for(let j=0;j<4;j++)box('#d9f4fc',125+j*7,87+(t*41+j*15)%51,2,4);
    }else if(index===2){
      ctx.drawImage(playTake(f),0,0,288,140);
    }else{
      box('#16334a',0,0,288,140);
      for(let x=0;x<288;x+=12)box('#204157',x,0,1,140);
      for(let y=10;y<140;y+=12)box('#204157',0,y,288,1);
      for(let x=0;x<288;x++){
        const d=x-151,a=d<0?0:Math.exp(-d/31);
        const h=round(1+Math.abs(sin(x*1.34)+sin(x*.52))*a*31);
        box('#82b9cb',x,70-h,1,h*2);
        box('#f9d395',x,70-h,1,1);box('#f9d395',x,70+h,1,1);
      }
      box('#fff8dc',Math.min(287,t*72),0,1,140);
    }
  }
  function divide(){
    wipe.style.setProperty('--at',split.value+'%');
    const [past,present]=wipe.querySelectorAll('span');
    past.hidden=Number(split.value)<24;
    present.hidden=Number(split.value)>76;
  }
  split.oninput=()=>{logAction('split',split.value);divide()};
  split.onchange=()=>{
    logAction('verify');
    if(modern&&finished)fold();else verify();
  };
  chooseTab(0);show();
  recordClock=dt=>{
    if(!playing){if(!dt)paint();return}
    if(index===3){
      if(modern){
        beats.forEach((at,i)=>{if(t<at&&t+dt>=at)roomTone.play(i===2?'answer':'knock')});
      }else if(t<2.12&&t+dt>=2.12)roomTone.play('answer');
    }
    t=Math.min(duration(),t+dt);if(!session.restoring)paint();
    if(t>=duration()){playing=false;play.textContent=reunionText.replay}
  };
  // Preserve the real pause between the player's two knocks even under Ctrl.
  if(modern)Object.defineProperty(recordClock,'blocked',{get:()=>index===3&&playing});
}

function patientStatement(onLeave=null){
  const {dialog,button,show,message,footer,cues}=reviewPanel(reunionText.statement,onLeave||openHistory);
  const input=$('statement'),signed=$('signed');
  $('patient').hidden=false;signed.hidden=true;input.hidden=false;
  if(onLeave){
    $('categories').replaceChildren();
    dialog.dataset.stage='note';
    typewriter.start(message,game.saturday?saturdayText.note:reunionText.privateNote,4.5);
  }else message.textContent=reunionText.describe;
  function submit(blank){
    // Personal notes stay local and are displayed verbatim.
    game.statement=blank||!input.value.trim()?'':input.value;
    $('verbatim').textContent=game.statement;input.value='';
    input.hidden=true;
    if(onLeave){closePage(dialog,'leave');return}
    signed.hidden=false;
    footer.replaceChildren();
    typewriter.start(message,reunionText.coat,3);
    button(reunionText.close,reveal);
  }
  function reveal(){
    roomTone.play('page');footer.replaceChildren();
    dialog.classList.add('folding');dialog.scrollTop=0;
    cues([[1.65,()=>{
      dialog.classList.remove('folding');
      $('patient').hidden=true;$('reviewTitle').textContent=reunionText.detected;
      message.textContent=reunionText.authorization;
    }],[4,()=>{
      message.textContent+=reunionText.hers;
      button(reunionText.defer,()=>closePage(dialog,'defer'));
      button(reunionText.open,()=>closePage(dialog,'read'));
    }]]);
  }
  button(reunionText.submit,()=>submit(false));button(reunionText.blank,()=>submit(true));show();
  if(onLeave&&!session.restoring)footer.firstChild.focus({preventScroll:true});
}
