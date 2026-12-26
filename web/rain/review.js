'use strict';

// Both sides of a wipe share the very same frame and playhead. The divider
// changes only which record is labelled visible, never the actor or the timing.
function reviewPanel(title,finish){
  const dialog=$('review'),footer=$('reviewActions'),message=$('conclusions');
  $('reviewTitle').textContent=title;
  for(const id of ['checkScene','otherProfiles','patient'])$(id).hidden=true;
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
    if(choice==='again')lookAgain();else reject();
  });
  const labels=[reunionText.face,reunionText.memory,reunionText.character,reunionText.behavior];
  const results=[reunionText.faceMatch,reunionText.memoryMatch,reunionText.characterMatch,reunionText.behaviorMatch];
  const descriptions=[reunionText.mole,reunionText.towel,recollections[game.question].object+reunionText.source,reunionText.third];
  const split=$('split'),tabs=$('categories'),wipe=$('wipe');
  const ctx=$('evidence').getContext('2d');
  let index=0,t=0,playing=true,finished=false;
  const checked=new Set();
  game.checked=[];game.lookedAgain=false;
  $('checkScene').hidden=false;tabs.replaceChildren();
  ctx.imageSmoothingEnabled=false;
  const play=button(reunionText.pause,()=>{
    if(t>=4)t=0;
    playing=!playing;play.textContent=playing?reunionText.pause:reunionText.resume;
  });
  const check=button(reunionText.verify,verify);
  const delegate=button(reunionText.delegate,summary);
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
  }
  function summary(){
    if(finished)return;
    finished=true;
    labels.forEach((_,j)=>checked.add(j));update();
    $('checkScene').hidden=true;footer.replaceChildren();dialog.scrollTop=0;
    message.textContent=reunionText.noDifference;
    cues([
      [3,()=>{message.textContent=reunionText.alternatives}],
      [6.7,()=>{
        $('otherProfiles').hidden=false;
        button(reunionText.rejectAll,()=>closePage(dialog,'refuse'));
        button(reunionText.again,()=>closePage(dialog,'again'));
      }]
    ]);
  }
  function paint(){
    const f=clamp(t/3.5,0,1);
    function box(color,x,y,w,h){
      ctx.fillStyle=color;ctx.fillRect(round(x),round(y),w,h);
    }
    if(index===0){
      ctx.drawImage(art.meeting,190,30,208,112,0,0,288,140);
      const size=round(5+7*f);
      const x=round(144-(32+1.5*f)*size),y=round(74-(26+4*f)*size+8*(1-f));
      ctx.drawImage(art.friday,512,384,64,64,x,y,64*size,64*size);
      box('#743e3c',x+36*size,y+30*size,Math.ceil(size*.46),Math.ceil(size*.46));
    }else if(index===1){
      ctx.drawImage(art.room,32,72,288,140,0,0,288,140);
      const frame=t<.6?8:t<1?16:17;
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
  split.onchange=()=>{logAction('verify');verify()};
  chooseTab(0);show();
  recordClock=dt=>{
    if(!playing){if(!dt)paint();return}
    if(index===3&&t<2.12&&t+dt>=2.12)roomTone.play('answer');
    t=Math.min(4,t+dt);if(!session.restoring)paint();
    if(t>=4){playing=false;play.textContent=reunionText.replay}
  };
}

function patientStatement(){
  const {dialog,button,show,message,footer,cues}=reviewPanel(reunionText.statement,openHistory);
  const input=$('statement'),signed=$('signed');
  $('patient').hidden=false;signed.hidden=true;input.hidden=false;
  message.textContent=reunionText.describe;
  function submit(blank){
    // Keep the player's own words in this run only. They are not an input
    // to the diagnosis, and are never interpreted as markup.
    game.statement=blank||!input.value.trim()?'':input.value;
    $('verbatim').textContent=game.statement;input.value='';
    input.hidden=true;signed.hidden=false;
    footer.replaceChildren();message.textContent=reunionText.evaluating;
    cues([
      [2,()=>{message.textContent=reunionText.summary}],
      [5,()=>{message.textContent=reunionText.needs}],
      [8,()=>{message.textContent+=reunionText.individual}],
      [11,()=>{
        message.textContent+=reunionText.diagnosis;
        roomTone.play('page');
      }],
      [14.5,()=>{
        message.textContent+=reunionText.coat;
        button(reunionText.close,reveal);
      }]
    ]);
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
}
