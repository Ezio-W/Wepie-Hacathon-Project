'use strict';

// The archive pauses the clinic. Only the currently open strip runs, on the
// game's frame clock, never on wall timers that could fire after a restart.
let recordClock=null;
function recordCaption(){
  if($('review').open)return $('conclusions');
  return $('records').dataset.view==='memory'?$('detail'):$('recordNote');
}
function recordDialogueHold(){
  if(recordClock?.cue==null)return false;
  const line=typewriter.shownLine(recordCaption());
  return !!line&&line.frame>=recordClock.cue&&line.frame>=session.manualDialogueFrame&&
    (session.frame-line.frame)*stepSeconds>=.35;
}
function tapeCaption(state,{who='',previous=''}={}){
  const panel=$('memoryCaption'),label=$('tapeSpeaker');
  panel.dataset.tape=state;
  panel.dataset.speaker=who==='薇π'?'lin':who?'player':'neutral';
  label.textContent=who||memoryText.tapeTitle;
  $('tapeStatus').textContent=state==='preview'&&$('records').hasAttribute('data-shared')
    ?tableText.preview:memoryText.tapeStatus[state];
  $('previousLine').textContent=previous;
  $('previousLine').hidden=!previous;
}
// Only timed captions opt in. Comparisons, sliders and hands-on steps have
// their own pointer handlers and must not consume or manufacture a line tap.
function recordCues(turns){
  let elapsed=0,next=0;
  recordClock=dt=>{
    elapsed+=dt;
    if(elapsed<turns[next][0])return;
    const fn=turns[next++][1];
    if(next===turns.length)recordClock=null;
    else recordClock.cue=session.frame;
    fn();
  };
  recordClock.cue=session.frame;
}

for(const dialog of document.querySelectorAll('dialog.sheet')){
  let down=null;
  dialog.addEventListener('pointerdown',e=>{
    down=null;
    if(e.button!==0||recordClock?.cue==null||e.target.closest('button,input,textarea,label'))return;
    const caption=recordCaption();
    down={x:e.clientX,y:e.clientY,clock:recordClock,cue:recordClock.cue,
      caption,typing:typewriter.current(caption)};
  },true);
  dialog.addEventListener('pointermove',e=>{
    if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down=null;
  },true);
  dialog.addEventListener('pointercancel',()=>{down=null});
  dialog.addEventListener('click',e=>{
    const tap=down;down=null;
    if(!tap||!dialog.open||e.target.closest('button,input,textarea,label'))return;
    e.stopPropagation();
    const sameCue=()=>recordClock===tap.clock&&recordClock.cue===tap.cue;
    if(tap.typing){
      if(sameCue()&&tap.typing===typewriter.current(tap.caption))revealLine(tap.caption);
      return;
    }
    if(sameCue()&&(manualDialogue()?advanceReady(tap.cue):(session.frame-tap.cue)*stepSeconds>=clickAdvanceDelay))readNextLine();
  },true);
}
// While a sheet is open, the normal walk/confirm handler is paused. Let
// keyboard actions use exactly the same buttons as a tap (including saves).
document.addEventListener('keydown',e=>{
  const review=$('review').open&&session.reviewRevision;
  const panel=review?$('review'):$('records');
  if(!panel.open||menuOpen()||!session.memoryRevision||e.altKey||e.metaKey||e.target.matches('textarea'))return;
  const ok=['Enter','Space','KeyE'].includes(e.code);
  const vertical=['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code);
  if(!ok&&!directions.includes(e.code))return;
  const focus=document.activeElement;
  if(focus.type==='range'&&!vertical&&!ok)return;
  if(recordClock?.cue!=null&&ok&&focus!==$('closeRecords')){
    e.preventDefault();if(e.repeat)return;
    const caption=recordCaption(),clock=recordClock,cue=clock.cue;
    if(typewriter.current(caption))revealLine(caption);
    else if(manualDialogue()?advanceReady(cue):(session.frame-cue)*stepSeconds>=clickAdvanceDelay)
      readNextLine();
    return;
  }
  const items=[...panel.querySelectorAll('button:not(:disabled),input[type=range]')]
    .filter(el=>!el.closest('[hidden],[inert]')&&el.getClientRects().length);
  if(!items.length)return;
  e.preventDefault();if(e.repeat)return;
  const i=items.indexOf(focus);
  if(!ok){
    const step=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(e.code)?-1:1;
    items[i<0?(step>0?0:items.length-1):(i+step+items.length)%items.length].focus();
  }else{
    const el=items[Math.max(i,0)];
    if(el.type==='range'){
      if(!review){el.value=el.min;el.oninput()}
      el.onchange();
    }
    else el.click();
  }
});

// Hit tests use the same order as the five memory strips.
const memoryHits=[
  (x,y)=>x>82&&x<143&&y<55,
  (x,y)=>x>=74&&x<=101&&y>=84,
  (x,y)=>x>50&&x<170&&y>58&&y<95,
  (x,y)=>x<85&&y<89,
  (x,y)=>y>61&&(x<68||x>148)
];
const recollections=memoryText.scenes.map((scene,i)=>({
  ...scene,...endingD.responses[i],hit:memoryHits[i]
}));

function playRecollection(index,paint,action,finish){
  const interactive=session.memoryRevision;
  const story=recollections[index],surface=$('preview'),caption=$('detail');
  const state={age:0,line:0,after:-1,drag:0,step:0,done:false};
  // Sample the action, not the time spent waiting for input. The comparison
  // can later replay the selected take without retaining a video in memory.
  const take=[];
  let track=story.before,remaining=0,waiting=false,grab=null;
  function waitingInput(){
    const stuck=index===1&&state.step;
    $('recordHint').textContent=stuck?memoryText.stuck:index===4&&state.step?'':story.hint;
    action(index===4&&state.step?memoryText.closer:story.action,perform);
  }
  $('tapeNumber').textContent=String(index+1).padStart(2,'0')+' / '+String(recollections.length).padStart(2,'0');
  function cue(){
    if(state.line===track.length){
      if(track===story.after&&index!==4){end();return}
      waiting=true;
      recordClock.cue=null;
      recordClock.blocked=true;
      tapeCaption('waiting',{who:$('tapeSpeaker').dataset.who});
      waitingInput();
      return;
    }
    const [who,text,seconds]=track[state.line];
    recordClock.cue=session.frame;
    const line=who?who+'　'+text:'';
    runLog.note('回忆',story.object+' '+(line||'停顿'));
    // Leave the two halves of the joke together on the final still.
    const previous=index===0&&track===story.after&&state.line===1
      ?track[0][0]+'　'+track[0][1]:'';
    remaining=seconds??Math.max(2.1,1.45+text.length*.135);
    $('tapeSpeaker').dataset.who=who||'';
    tapeCaption('playing',{who,previous});
    typewriter.start(caption,who?text:'',remaining);
  }
  function end(){
    state.done=true;state.drag=0;grab=null;
    surface.style.cursor='';paint(1,state);
    finish(take);
  }
  function perform(){
    if(!waiting)return;
    if(index===1&&!state.step){
      state.step=1;state.drag=0;state.stuckAt=state.age;roomTone.play('click');
      $('recordHint').textContent=memoryText.stuck;
      return;
    }
    // Continue from the player's last drag position instead of snapping
    // the prop back to rest for the first frame of the automatic motion.
    state.release=state.drag;
    waiting=false;recordClock.blocked=false;state.drag=0;surface.style.cursor='';
    $('recordActions').replaceChildren();$('recordHint').textContent='';
    roomTone.play(['fabric',interactive?'fabric':'click','click','keys','fabric'][index]);
    if(index===4&&state.step){
      track=[];state.line=0;state.step=2;state.after=0;remaining=1.6;recordClock.cue=session.frame;
      return;
    }
    state.step=1;state.after=0;track=story.after;state.line=0;cue();
  }
  function point(e){
    const r=surface.getBoundingClientRect();
    return {x:(e.clientX-r.left)*216/r.width,y:(e.clientY-r.top)*110/r.height};
  }
  surface.onpointerdown=e=>{
    if(!waiting||grab||e.button!==0)return;
    const {x,y}=point(e);
    if(!story.hit(x,y))return;
    grab={x,y,id:e.pointerId};surface.setPointerCapture(e.pointerId);
    if(interactive&&state.drag)scrub(0);
  };
  surface.onpointermove=e=>{
    const {x,y}=point(e);
    if(grab?.id===e.pointerId){
      const p=clamp(index===2?(grab.x-x)/52:(grab.y-y)/39,0,1);
      if(!interactive)state.drag=p;
      else if([1,2,4].includes(index))scrub(round(p*100)/100);
    }else surface.style.cursor=waiting&&story.hit(x,y)?'pointer':'';
  };
  function scrub(progress){
    if(!waiting||state.drag===progress)return;
    logAction('prop',progress);
    state.drag=progress;
    if(progress){
      // Keep the same final sample per frame as the input journal.
      if(take.at(-1)?.age===state.age)take.pop();
      take.push({...state});
    }
    if(!session.restoring)paint(1,state);
  }
  surface.onpointercancel=()=>{grab=null;if(interactive)scrub(0);else state.drag=0};
  surface.onpointerup=e=>{
    if(grab?.id!==e.pointerId)return;
    const start=grab;grab=null;
    if(interactive){
      // A stationary tap works on the old tick or either cloth corner.
      // An abandoned or wrong-way drag should not count as an action.
      const {x,y}=point(e);
      if([1,2,4].includes(index)&&state.drag<.22&&Math.hypot(x-start.x,y-start.y)>5){
        scrub(0);return;
      }
    }
    // Pointer gestures and the accessible button commit the same action.
    if(!interactive&&(index===2||index===4)&&state.drag<.22){state.drag=0;return}
    $('recordActions').querySelector('button')?.click();
  };
  recordClock=dt=>{
    const prev=state.age;state.age+=dt;
    if(index===0&&prev<1.8&&state.age>=1.8)roomTone.play('click');
    if(state.after>=0)state.after+=dt;
    if(!waiting&&state.after>=0&&(!take.length||state.age-take.at(-1).age>=.08))take.push({...state});
    if(!waiting&&(remaining-=dt)<=0){
      if(state.step===2){end();return}
      state.line++;cue();
    }
    if(!state.done&&!session.restoring&&!seekingLine)paint(1,state);
  };
  recordClock.scrub=scrub;
  cue();paint(1,state);
  // Each unfinished strip owns its clock and props. Returning to the list
  // detaches its input handlers; choosing it again resumes the same beat.
  const clock=recordClock,number=$('tapeNumber').textContent;
  const handlers={};
  for(const event of ['onpointerdown','onpointermove','onpointerup','onpointercancel'])handlers[event]=surface[event];
  return ()=>{
    grab=null;recordClock=clock;
    Object.assign(surface,handlers);
    $('tapeNumber').textContent=number;
    if(waiting){
      const [who,text]=track.at(-1);
      $('tapeSpeaker').dataset.who=who;
      caption.textContent=text;tapeCaption('waiting',{who});waitingInput();
    }else if(state.step===2){
      $('tapeSpeaker').dataset.who='薇π';caption.textContent=story.after.at(-1)[1];
      tapeCaption('playing',{who:'薇π'});
    }else{
      const time=remaining;
      cue();remaining=time;
    }
    paint(1,state);
  };
}
