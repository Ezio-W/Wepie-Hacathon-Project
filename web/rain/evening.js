'use strict';

// 01.4 ③–⑤. The conversation owns movement, not the music: the needle
// keeps turning when we walk away. All waits use the replayable story clock.
function eveningEnabled(){return session.roomRevision>=3&&game.metKitten}
function shelfSleeve(){return eveningEnabled()&&session.frame>=session.shelfSleeveFrame}
function holdRoom(kind){
  life.interrupt();hide();keys.clear();pointer=mouse=null;cam.manual=0;
  game.roomBeat=kind;game.touched=true;
}
function releaseRoom(){
  game.roomBeat=null;game.lastAction=now;
  hide();life.interrupt();pointer=null;cam.manual=0;
}

function touchRecord(){
  const on=!game.record;
  game.record=on;
  game.needleAt=now;
  orient(you,433-you.x,-35);you.pose=2;you.reach=now;
  roomTone.play('click');roomTone.music(on);
  if(on){
    game.heardRecord=true;
    if(!game.solo&&!game.recordAnswer&&!game.vinylPending){
      game.recordCue=now+2.85;game.vinylPending='first';
    }
  }else if(game.vinylPending==='first'){
    game.vinylPending=null;game.recordCue=0;
  }
}

// This can be pending behind the fridge reminder, an input form, or a walk.
// In particular, never turn a stopped record back on in the delayed reply.
function vinylTick(){
  if(!game.vinylPending||now<game.recordCue||!canReact()||!voice.hidden||
     game.fridge||life.rest||you.move||keys.size||game.toy)return false;
  const which=game.vinylPending,text=roomText.vinyl;
  game.vinylPending=null;
  holdRoom('record');
  if(which==='again'){
    const restart=game.record&&game.visits.record===game.replayVisit;
    const x=restart?421:477;
    if(abs(you.x-x)<53)walk(you,x+(you.x>=lin.x?59:-59),253,()=>face(you,lin),90);
    walk(lin,x,238,()=>{
      orient(lin,0,restart?-1:1);lin.pose=2;lin.reach=now;
      later(.35,()=>{
        game.sleeve=true;game.sleeveAt=now;
        if(!restart){roomTone.play('page');releaseRoom();return}
        game.needleAt=now;roomTone.play('click');
        if(!session.restoring)roomTone.seek(0);
        game.replayedRecord=true;
        face(lin,you);lin.pose=0;
        roomLines([[lin,text.replay,2.4]],releaseRoom);
      });
    },82);
    return true;
  }
  walk(lin,you.x<355?you.x+60:you.x-60,clamp(you.y-3,232,290),()=>{
    face(lin,you);face(you,lin);
    roomLines(text.first,()=>choose(lin,text.ask,[
      [text.hard,()=>{
        game.recordAnswer='hard';
        roomLines(text.hardReply,()=>{
          game.sleeve=true;game.sleeveAt=now;
          walk(lin,294,218,()=>{
            face(lin,you);posture(lin,7);roomTone.play('fabric');
            later(.45,releaseRoom);
          },83);
        });
      }],
      [text.listen,()=>{
        game.recordAnswer='listen';game.replayVisit=game.visits.record;
        roomLines([[lin,text.okay,1.4]],()=>{
          releaseRoom();game.vinylPending='again';game.recordCue=now+3.2;
        });
      }]
    ]));
  },94);
  return true;
}
function inspectSleeve(){
  holdRoom('sleeve');
  const text=roomText.vinyl;
  if(abs(lin.x-you.x)<53)walk(lin,you.x-63,240,()=>{face(lin,you);face(you,lin)},78);
  game.coverAt=now;game.readSleeve=true;roomTone.play('page');face(you,lin);
  if(!lin.move)face(lin,you);
  roomLines([[lin,roomText.moon,4.75],[you,text.shortEar,2.7],[lin,text.recognize,2.25]],releaseRoom);
}

function touchFridge(){
  if(game.fridge){
    closeCold(false);game.fridgeClosedBy='player';
    say(lin,roomText.promised,2.6);
  }else{
    game.fridge=true;game.opened=now;game.nag=0;
    roomTone.play('door');say(lin,roomText.milkShelf,3.65);
  }
  orient(you,0,-1);you.pose=2;you.reach=now;
}

// Watch from the actual window, or cut back to the couch without asking
// the player to get up. The rent joke is told once, wherever it happened.
function apartmentView(fromSofa=false,done=releaseRoom){
  if(game.windowSeen){
    if(fromSofa){done();return}
    life.join('window');game.nextTrain=now+.65;return;
  }
  holdRoom(fromSofa?'sofaView':'window');
  const text=roomText.view;
  let arrived=0;
  function ready(){
    if(++arrived<2)return;
    orient(you,0,-1);orient(lin,0,-1);
    life.memory.windows++;roomTone.play('rain');
    later(.5,explain);
  }
  function explain(){
    game.showFlat=true;
    roomLines(text.talk,()=>{
      game.windowSeen=true;
      choose(lin,text.rent,[
        [roomText.catWhere,()=>{
          game.windowChoice='cat';lin.grin=now+1.25;
          if(!fromSofa)face(lin,you);
          roomLines([[lin,roomText.slip,4.45]],finish);
        }],
        [text.stay,()=>{
          game.windowChoice='train';
          hide();game.nextTrain=now+.35;
          later(4.55,finish);
        }]
      ]);
    },i=>{
      if(i===2)game.measureAt=now;
      if(i===3)game.measureAt=null;
    });
  }
  function finish(){
    game.showFlat=false;
    if(fromSofa){blendShot(.45);later(.5,done);return}
    done();life.join('window');
  }
  if(fromSofa){blendShot(.45);later(.55,explain);return}
  walk(you,265,229,ready,106);
  walk(lin,326,228,ready,99);
}

function sofaVisit(){
  holdRoom('sofa');
  if(game.fridge)closeCold(false);
  if(game.vinylPending==='again'){
    game.sleeve=true;game.sleeveAt=now;
  }
  game.vinylPending=null;game.recordCue=0;
  let seated=0;
  function sit(a){
    face(a,a===you?lin:you);posture(a,7);roomTone.play('fabric');
    if(++seated===2)later(.6,()=>{
      face(you,lin);face(lin,you);
      apartmentView(true,()=>{
        if(bedtimeEnabled()){
          game.roomBeat='breakfast';lin.tucked=true;
          roomTone.play('fabric');
          later(.45,game.catAnswer==='stay'?askBreakfast:askTomorrow);
          return;
        }
        releaseRoom();game.ending=true;askTomorrow();
      });
    });
  }
  if(bedtimeEnabled()){
    // Let both reach the couch before sitting, even from opposite corners.
    let waiting=2;
    function ready(){
      if(--waiting)return;
      sit(you);later(.44,()=>sit(lin));
    }
    // Coming from the right, take the rug while she crosses behind us.
    if(you.x>lin.x&&you.x>325&&lin.x<320&&you.y>245){
      walk(you,273,287,()=>walk(you,273,218,ready,102),110);
    }else walk(you,273,218,ready,102);
    walk(lin,329,218,ready,86);
  }else{
    walk(you,273,218,()=>sit(you),102);
    later(.36,()=>walk(lin,329,218,()=>sit(lin),86));
  }
}

// A small square of blue signage, two warm panes and an iron balcony.
// Draw before the rain and mullions, not on the surface of the room.
function drawFlat(){
  const x=352,y=65;
  rect('#232243',x,y,37,37);rect('#464372',x+1,y+1,35,33);
  rect('#282442',x+4,y+3,29,17);
  for(const u of [x+6,x+19]){
    rect('#f5ad70',u,y+4,11,15);rect('#ffda83',u+2,y+6,8,12);
    rect('#af5c60',u+1,y+4,2,15);
  }
  rect('#181936',x+1,y+14,35,2);
  for(let i=0;i<9;i++)rect('#22203a',x+2+i*4,y+15,1,7);
  rect('#181936',x-1,y+21,39,3);rect('#74658d',x,y+21,37,1);
  pool(x+18,y+30,37,16,'#369fff66');
  rect('#233d9a',x+3,y+26,31,9);rect('#55acff',x+4,y+27,29,7);
  for(let i=0;i<5;i++){
    rect('#c2fbff',x+7+i*5,y+28,3,4);
    rect('#3775ce',x+8+i*5,y+29,2,1);
  }
  if(game.showFlat)pool(x+19,y+12,28,20,'#ffb54c66');
}
function drawNeedle(t){
  const sweep=easeInOut((now-game.needleAt)/.54);
  const turn=game.record?sweep:1-sweep;
  rect('#19182d',412,138,32,4);
  rect('#696287',416,138,20,1);rect('#e18465',424,137,6,2);
  const u=round(440-turn*11);
  for(let i=0;i<=10;i++)rect('#ffdda4',440+(u-440)*i/10,133+i*.5,2,1);
  rect('#a66a62',439,132,4,3);
  if(game.record)rect('#ffdeb1',418+sin(t*4)*5,138,2,1);
}
function drawSleeve(){
  const rise=decreased.matches?1:easeInOut((now-game.sleeveAt)/.35);
  const x=489,y=round(280-12*(1-rise));
  rect('#50253c',x-1,y+2,40,24);rect('#e4bd94',x,y,38,23);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(art.moon,x+1,y+1,36,20);
  c.restore();
}
function drawSleeveOnShelf(){
  // The jacket lives beside the turntable; playing a record doesn't move it.
  rect('#302238',462,149,15,29);
  rect('#b88c72',463,150,12,26);
  rect('#4a536b',465,151,8,22);
  rect('#e4c192',464,153,1,19);
  rect('#a6bdd2',467,155,4,1);
}
// A closer look during the paper-rabbit line, without a modal or extra click.
function drawCoverDetail(at){
  if(at==null)return;
  const age=now-at;
  if(age<0||age>3)return;
  const x=round(cam.x)-80,y=round(Math.max(0,cam.y-cam.h/2))+22;
  c.save();
  c.globalAlpha=decreased.matches?1:easeInOut(age/.24)*easeInOut((3-age)/.26);
  rect('#150f24bb',x-5,y-3,170,102);
  rect('#eac8a3',x-3,y-3,166,96);rect('#fff0cc',x-3,y-3,166,1);
  c.imageSmoothingEnabled=true;c.drawImage(art.moon,x,y,160,90);
  c.restore();
}
