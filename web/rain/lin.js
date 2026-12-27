// One evening, one intention at a time. Only walking has an arrival callback;
// all waits use the room clock, so pausing, leaving or restarting cancels cleanly.
function linEvening(){
  const memory={windows:0,sofas:0,closed:0,sharedToy:false,gotQuilt:false};
  let task=null,rest=null,quietSince=0,nextChore=9,rounds=0,reminder=0;
  let yieldUntil=0,nearSince=0;

  function cancel(){
    if(!task)return;
    if(task.kind==='invite')game.inviting=false;
    lin.move=null;
    if(lin.pose===7)posture(lin,0);
    if(lin.pose===6)lin.pose=3;
    task=null;
  }
  function go(kind,x,y,pose,target,speed=74){
    cancel();
    task={kind,arrived:null};
    walk(lin,x,y,()=>{
      task.arrived=now;
      if(target==='city')orient(lin,0,-1);
      else if(target)face(lin,target);
      posture(lin,pose);
      if(pose===2)lin.reach=now;
      if(kind==='window'||kind==='sofa'){
        if(kind==='window'){
          memory.windows++;
          game.nextTrain=Math.min(game.nextTrain,now+2.4);
        }else{
          memory.sofas++;
          roomTone.play('fabric');
        }
      }
    },speed);
  }
  function leave(){
    if(rest){
      cancel();
      rest=null;
      if(lin.y<225)go('stand',lin.x,240,0,you);
    }
    nearSince=0;
    quietSince=now;
  }
  function interrupt(){
    leave();
    cancel();
    nextChore=now+6;
  }
  // Inspecting a photograph or changing the light needn't stop her mid-step.
  function focus(id){
    if(eveningEnabled()&&id==='lin'&&game.inviting)return;
    if(['lin','cat','window','couch','quilt','coat','box','fridge','table'].includes(id)||
       eveningEnabled()&&['record','sleeve'].includes(id))interrupt();
  }
  function join(place){
    interrupt();
    rest=place;
    game.lastAction=now;
    if(place==='window'){
      orient(you,0,-1);
      roomTone.play('rain');
    }else{
      orient(you,1,0);posture(you,7);
      roomTone.play('fabric');
    }
    // Give the pair a clear silhouette, without disturbing a sleeping kitten.
    if(!game.ready&&abs(cat.x-you.x)<97&&cat.y<276){
      walk(cat,221,294,()=>face(cat,you),54);
    }
  }
  function atRest(){
    if(!rest)return false;
    if(joined('window')&&voice.hidden)orient(lin,0,-1);
    if(task?.kind!==rest&&now-quietSince>(rest==='window'?3:1.9)){
      if(rest==='window'){
        const side=you.x>308?-1:1;
        go('window',you.x+side*49,you.y-2,0,'city',68);
      }else go('sofa',you.x+46,218,7,you,66);
    }
    return true;
  }
  function joined(place){
    return task?.kind===place&&task.arrived!==null;
  }
  // Step off the player's line rather than making the player detour.
  function makeWay(dx,dy){
    if(now<yieldUntil||rest||game.ending||game.intro||talk()||game.handle||game.toy||
        task?.kind==='fridge'||task?.kind==='quilt'||task?.kind==='carry')return;
    const dist=Math.hypot(dx,dy);
    if(!dist)return;
    const x=lin.x-you.x,y=lin.y-you.y;
    const ahead=(dx*x+dy*y)/dist;
    if(ahead<0||ahead>69||abs(dx*y-dy*x)/dist>32||(you.move&&dist<ahead-36))return;
    let tx=lin.x,ty=lin.y;
    if(abs(dx)>abs(dy)&&lin.x<410)ty=you.y<272?310:233;
    else tx=clamp(you.x+(x>0||you.x<80?55:-55),40,590);
    if(abs(tx-box.x)<34&&abs(ty-box.y)<28)tx=box.x-48;
    go('pass',tx,freeY(tx,ty),0,you,136);
    yieldUntil=now+1.55;nextChore=now+4;
  }

  function cold(){
    if(!game.fridge)return false;
    const secs=now-game.opened;
    if(eveningEnabled()){
      if(!voice.hidden)return true;
      if(secs>=4&&game.nag===0){
        game.nag=1;face(lin,you);say(lin,roomText.fridgeReminder,1.85);
      }else if(secs>=8&&game.nag===1){
        game.nag=2;game.fridgeJoke=true;
        face(lin,you);say(lin,roomText.coolCity,3.3);
      }else if(game.nag===2){
        if(joined('fridge')&&now-task.arrived>.22){
          closeCold(true);memory.closed++;nextChore=now+3;cancel();
        }else if(joined('detour'))go('fridge',483,233,2,{x:530},96);
        else if(!['detour','fridge'].includes(task?.kind)){
          if(lin.x<cat.x&&cat.x<470&&cat.y<286)go('detour',cat.x,Math.min(311,cat.y+46),0,you,96);
          else go('fridge',483,233,2,{x:530},96);
        }
      }
      return true;
    }
    if(secs>=12){
      if(task?.kind!=='fridge')go('fridge',482,233,2,{x:530},96);
      else if(joined('fridge')&&now-task.arrived>.22){
        closeCold(true);memory.closed++;
        nextChore=now+2.5;quietSince=now;cancel();
      }
    }else if(secs>=8&&game.nag===1&&voice.hidden){
      game.nag++;say(lin,roomText.fridgeAgain,2);
    }else if(secs>=4&&game.nag===0&&voice.hidden){
      game.nag++;if(!lin.move)face(lin,you);
      say(lin,memory.closed?roomText.turn:roomText.fridgeReminder,2);
    }
    return true;
  }

  function startPlaying(){
    interrupt();
    const t=game.toy;
    t.side=you.x<305?1:-1;
    t.lastAim=now;
    go('toy',you.x+t.side*62,you.y-4,3,cat,86);
  }
  function play(t){
    if(!joined('toy'))return;
    face(lin,cat);
    // A deliberate tap takes it back; pointer drift no longer interrupts Lin.
    const missed=t.misses>=2;
    if(!t.offered&&((missed&&now>=t.retryAt)||(t.caught>=2&&now-t.lastAim>1.45))){
      t.offered=true;t.take=now;
      lin.grin=now+1.1;
      if(missed||t.caught===2||voice.hidden)say(lin,memory.sharedToy?roomText.myTurn:roomText.borrowToy,1.6);
      memory.sharedToy=true;
      roomTone.play('fabric');
    }
    if(t.take==null){lin.pose=3;return}
    const beat=now-t.take;
    if(beat>2.6){t.take=null;lin.pose=3;return}
    lin.pose=6;face(lin,you);face(you,lin);
    if(beat>.42&&!t.tugged){
      t.tugged=true;
      t.x=clamp(lin.x+t.side*48,155,405);t.y=301;t.next=now;
      if(nearby(cat,t)<36)t.x=clamp(you.x-t.side*55,155,405);
    }
  }
  function endPlaying(){
    interrupt();
    lin.pose=3;face(lin,you);
  }
  function byCat(){
    if(rest||game.ending||game.fridge||game.toy||talk()||game.handle)return;
    let x=game.sleeping?339:336;
    if(abs(you.x-x)<44)x=you.x-60;
    go('cat',x,273,3,cat);
    nextChore=now+6;
  }
  function idle(){
    if(task?.kind==='quilt'||task?.kind==='carry'){
      if(game.bed){cancel();return}
      if(!task.arrived||now-task.arrived<.6)return;
      if(task.kind==='quilt'){
        roomTone.play('fabric');go('carry',345,262,6,box,65);
      }else{
        roomTone.play('fabric');memory.gotQuilt=true;
        game.bed='毯子';settle();byCat();
      }
      return;
    }
    if(joined('pet')&&now-task.arrived>1.6){
      lin.pose=3;face(cat,lin);cancel();
    }
    if(lin.move||you.move||keys.size||now<nextChore)return;
    nextChore=now+7+storyRandom()*3;
    if(voice.hidden&&now-game.lastAction>=9){
      if(!game.bed&&game.goal===0){
        say(lin,roomText.passQuilt,4);
        game.goal=1;face(lin,you);return;
      }
      if(!game.bed&&game.goal===1&&nestEnabled()){
        announce(roomText.nest.hint,5);game.goal=2;byCat();return;
      }
      if(!game.bed&&game.goal===1){
        say(lin,roomText.getIt,3);
        go('quilt',303,230,2,{x:340});return;
      }
      if(game.bed&&!game.name&&now>reminder){
        say(lin,roomText.unnamed);
        announce(roomText.nameHint,4);reminder=now+48;
      }
      if(eveningEnabled()&&game.sleeping&&!game.windowSeen&&!game.invited){
        game.invited=true;game.inviting=true;
        go('invite',you.x<299?335:283,230,2,you);
        say(lin,roomText.view.invite,3);
        return;
      }
      if(game.sleeping&&game.goal!==7){
        say(lin,roomText.savedSeat,5);
        game.goal=7;byCat();return;
      }
    }
    // Independent beats, including when the kitten is asleep.
    const activity=rounds++%4;
    if(activity===0&&abs(you.x-445)>52){
      go('tea',445,255,3,{x:479});
    }else if(activity===1&&!game.ready&&!cat.move){
      const x=cat.x+(cat.x>295?-48:48);
      if(abs(x-you.x)>49){go('pet',x,cat.y+3,6,cat);return}
      byCat();
    }else if(activity===2&&abs(you.x-279)>50){
      go('rain',279,231,0,'city');
    }else{
      if(!game.ready&&!cat.move&&nearby(you,cat)>60){
        const spots=[[254,246],[279,262],[273,282],[215,254]];
        walk(cat,...spots[game.fidget++%spots.length],()=>face(cat,lin),53);
      }
      byCat();
    }
  }
  function tick(){
    if(!canReact())return;
    if(cold())return;
    if(task?.kind==='fridge'||task?.kind==='detour')cancel();
    if(joined('invite')&&now-task.arrived>4&&voice.hidden&&!task.hinted){
      announce(roomText.view.hint,4);task.hinted=true;
    }
    if(game.whisperDue&&now>=game.whisperDue&&!(game.recordCue>now)&&
       !rest&&!lin.move&&!you.move&&!keys.size&&voice.hidden){
      game.whisperDue=Infinity;
      interrupt();posture(lin,0);orient(lin,0,-1);
      nextChore=now+6;
      later(.48,()=>{
        if(!canReact()||lin.move||lin.heading!==0||!voice.hidden||rest){
          game.whisperDue=now+1;return;
        }
        game.whisperDue=null;
        say(lin,roomText.whisperName(game.name),2.2);
        face(cat,lin);cat.grin=now+.7;
      });
      return;
    }
    if(!rest&&!you.move&&!keys.size&&!you.pose&&you.y<=238&&you.x>=238&&you.x<=370&&you.heading===0){
      if(!nearSince)nearSince=now;
      if(now-nearSince>1){
        if(eveningEnabled()&&!game.windowSeen&&voice.hidden){apartmentView();return}
        join('window');
      }
    }else nearSince=0;
    if(atRest())return;
    if(joined('tea')&&now-task.arrived>.55&&!task.sipping){
      task.sipping=true;roomTone.play('cup');
    }
    idle();
  }
  return {memory,tick,join,joined,leave,interrupt,focus,makeWay,startPlaying,play,endPlaying,byCat,
    lean:()=>joined('sofa')&&now-task.arrived>1.8,
    get dozing(){return joined('sofa')&&now-task.arrived>2.5&&voice.hidden},
    get carrying(){return task?.kind==='carry'},
    get sipping(){return joined('tea')&&task.sipping&&now-task.arrived<3.5},
    get rest(){return rest}};
}
