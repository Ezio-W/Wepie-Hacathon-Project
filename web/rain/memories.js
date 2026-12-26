'use strict';

// The archive pauses the clinic. Only the currently open strip runs, on the
// game's frame clock, never on wall timers that could fire after a restart.
let recordClock=null;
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
    down={x:e.clientX,y:e.clientY,clock:recordClock,cue:recordClock.cue};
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
    if(sameCue()&&(session.frame-tap.cue)*stepSeconds>=clickAdvanceDelay)seekLine(sameCue);
  },true);
}
// Hit tests use the same order as the five memory strips.
const memoryHits=[
  (x,y)=>x>82&&x<143&&y<55,
  (x,y)=>x>86&&x<136&&y>62,
  (x,y)=>x>50&&x<170&&y>58&&y<95,
  (x,y)=>x<85&&y<89,
  (x,y)=>y>61&&(x<68||x>148)
];
const recollections=memoryText.scenes.map((scene,i)=>({
  ...scene,...endingD.responses[i],hit:memoryHits[i]
}));

function playRecollection(index,paint,action,finish){
  const story=recollections[index],surface=$('preview'),caption=$('detail');
  const state={age:0,line:0,after:-1,drag:0,step:0,done:false};
  // Sample the action, not the time spent waiting for input. The comparison
  // can later replay the selected take without retaining a video in memory.
  const take=[];
  let track=story.before,remaining=0,waiting=false,grab=null;
  function cue(){
    if(state.line===track.length){
      if(track===story.after&&index!==4){end();return}
      waiting=true;
      recordClock.cue=null;
      $('recordHint').textContent=story.hint;
      action(state.step?memoryText.closer:story.action,perform);
      return;
    }
    const [who,text,seconds]=track[state.line];
    recordClock.cue=session.frame;
    const line=who?who+'　'+text:'';
    runLog.note('回忆',story.object+' '+(line||'停顿'));
    // Leave the two halves of the joke together on the final still.
    caption.textContent=index===0&&track===story.after&&state.line===1
      ?track[0][0]+'　'+track[0][1]+'\n'+line:line;
    remaining=seconds??Math.max(2.1,1.45+text.length*.135);
  }
  function end(){
    state.done=true;state.drag=0;grab=null;
    surface.style.cursor='';paint(1,state);
    finish(take);
  }
  function perform(){
    if(!waiting)return;
    if(index===1&&!state.step){
      state.step=1;state.drag=0;roomTone.play('click');
      $('recordHint').textContent=memoryText.stuck;
      return;
    }
    // Continue from the player's last drag position instead of snapping
    // the prop back to rest for the first frame of the automatic motion.
    state.release=state.drag;
    waiting=false;state.drag=0;surface.style.cursor='';
    $('recordActions').replaceChildren();$('recordHint').textContent='';
    roomTone.play(['fabric','click','click','keys','fabric'][index]);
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
  };
  surface.onpointermove=e=>{
    const {x,y}=point(e);
    if(grab?.id===e.pointerId){
      state.drag=clamp(index===2?(grab.x-x)/52:(grab.y-y)/39,0,1);
    }else surface.style.cursor=waiting&&story.hit(x,y)?'pointer':'';
  };
  surface.onpointercancel=()=>{grab=null;state.drag=0};
  surface.onpointerup=e=>{
    if(grab?.id!==e.pointerId)return;
    grab=null;
    // Pointer gestures and the accessible button commit the same action.
    if((index===2||index===4)&&state.drag<.22){state.drag=0;return}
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
  cue();paint(1,state);
}
