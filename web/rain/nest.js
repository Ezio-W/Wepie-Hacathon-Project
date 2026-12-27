'use strict';

// 01.4 ②. Keep pre-revision journals on the instant bedding interaction.
function nestEnabled(){return session.roomRevision>=2&&game.metKitten}

function chooseNest(sofa){
  const text=roomText.nest;
  const options=[
    [text.scarf,()=>setBed('围巾')],
    [text.quilt,()=>setBed('毯子')]
  ];
  if(sofa)options.push([roomText.sitDown,()=>walk(you,260,218,()=>life.join('sofa'))]);
  else if(!game.name)options.push([roomText.discussName,discussKitten]);
  choose(sofa?you:lin,sofa?roomText.washed:roomText.coldBox,options);
  answers.dataset.prompt='nest';
}

function beginNest(){
  hide();life.interrupt();keys.clear();pointer=mouse=null;cam.manual=0;
  cat.move=null;
  game.nest={};
  return game.nest;
}
function endNest(){
  hide();game.nest=null;game.lastAction=now;life.interrupt();
  cam.manual=0;pointer=null;
}
function roomLines(turns,done,before){
  let i=0;
  function next(){
    if(i===turns.length){done();return}
    before?.(i);
    const [role,text,seconds]=turns[i++];
    say(role,text,seconds);afterLine(seconds+.15,next);
  }
  next();
}

// Join the two walks at the box. Never start folding while the other person
// is still crossing the room, even when the player came from the far corner.
function besideNest(done){
  let arrived=0;
  function sit(a){
    face(a,box);posture(a,6);
    if(++arrived===2)later(.43,done);
  }
  function join(a,x,y,speed){
    if(a.x===x&&a.y===y){sit(a);return}
    walk(a,x,y,()=>sit(a),speed);
  }
  join(lin,445,255,111);
  return ()=>join(you,338,273,131);
}

function prepareNest(material){
  const action=beginNest(),scarf=material==='围巾',text=roomText.nest;
  const returnToBox=besideNest(spread);
  const source=scarf?{x:139,y:236}:{x:302,y:232};
  walk(cat,392,294,()=>face(cat,you),113);
  walk(you,source.x,source.y,()=>{
    orient(you,0,-1);you.pose=2;you.reach=now;
    later(.3,()=>{
      roomTone.play('fabric');
      action.carrying=material;
      action.pickedAt=now;
      later(.3,returnToBox);
    });
  },145);
  function spread(){
    action.spreadAt=now;
    roomTone.play('fabric');
    if(scarf){
      face(cat,you);cat.grin=now+.7;
      later(.84,()=>{
        roomTone.play('fabric');
        walk(cat,362,305,()=>face(cat,box),82);
      });
    }else{
      for(const delay of [.45,.9])later(delay,()=>roomTone.play('fabric'));
    }
    later(1.55,()=>{
      game.bed=material;action.carrying=null;
      lin.pose=3;lin.grin=now+1.4;you.pose=4;
      roomLines([[lin,scarf?text.scarfLine:text.quiltLine,scarf?3.7:3]],()=>{
        endNest();settle();
      });
    });
  }
}

// Check on the room clock instead of interrupting a choice, another line,
// the record's lead-in, or the quiet beat before Lin tries the new name.
function canSettleKitten(){
  return canReact()&&!game.toy&&!game.fridge&&!life.rest&&!game.whisperDue&&
    !keys.size&&!you.move&&voice.hidden&&!(game.recordCue>now)&&!game.vinylPending;
}
function settleKitten(){
  const action=beginNest(),text=roomText.nest;
  const stay=simplifiedStaging();
  game.nestPending=false;game.ready=true;
  const returnToBox=besideNest(()=>{
    face(lin,cat);
    walk(cat,box.x,box.y-15,()=>{
      game.sleeping=true;roomTone.play('fabric');
      action.tail=true;
      you.pose=4;lin.pose=3;lin.grin=now+3;
      later(1,()=>roomLines(text.keep,tuck));
    },88);
  });
  returnToBox();
  function tuck(){
    lin.pose=6;action.tuckAt=now;roomTone.play('fabric');
    later(1.14,()=>{
      lin.pose=3;lin.grin=now+1.65;
      const last=game.namedBy==='player'?text.playerName:
        game.bed==='围巾'?text.linScarf:text.linQuilt;
      roomLines([[lin,last,3.6]],()=>{
        endNest();
        game.nestComplete=true;
        if(stay)announce(text.settledHint,6);
      });
    });
  }
}

// The scarf has a gold selvedge and uneven tassels. The red throw shows
// three distinct folds; keep its turned corner outside the carton.
function drawHangingScarf(){
  rect('#38243a',126,90,12,62);
  rect('#367377',127,91,10,59);rect('#61b3a3',129,91,4,59);
  for(const y of [135,139])rect('#ffce82',127,y,10,2);
  for(let i=0;i<5;i++)rect('#89c6aa',127+i*2,149,1,5+i%3);
}
function foldedThrow(x,y,layers){
  for(let j=0;j<layers;j++){
    const v=y-4*j;
    rect('#6e293c',x+1,v,40,6);
    rect('#c04d40',x,v,39,4);rect('#f68e59',x+1,v,36,1);
    rect('#ffcb79',x+29,v,2,4);rect('#ed9962',x+33,v,1,4);
  }
  const top=y-4*(layers-1)+2;
  for(let j=0;j<9;j++){
    rect('#a43836',x+3+j,top+j,17-2*j,1);
    rect('#ffb76e',x+3+j,top+j,2,1);
  }
}
function drawNestBox(t){
  const a=game.nest;
  const shift=a?.carrying==='毯子'&&a.spreadAt!=null?round(3*sin(Math.PI*clamp((now-a.spreadAt)/.65,0,1))):0;
  sprite(38,box.x-shift,box.y);
  if(game.bed==='毯子')foldedThrow(373,249,3);
  if(game.bed==='围巾'){
    rect('#254155',371,244,45,7);rect('#53988c',371,245,44,5);
    rect('#90cfad',373,245,39,1);rect('#33646e',376,246,13,14);
    rect('#6cbba1',377,247,9,12);
    for(const y of [252,255])rect('#ffda91',377,y,11,1);
    for(let i=0;i<6;i++)rect('#9bd4ae',377+i*2,258,1,3+i%2);
  }
  if(game.sleeping)drawCat(t);
}
function drawNestAction(t){
  const a=game.nest;
  if(a.carrying){
    const scarf=a.carrying==='围巾';
    const pickup=easeInOut((now-a.pickedAt)/.3);
    const elapsed=a.spreadAt==null?0:now-a.spreadAt;
    const fold=easeInOut((elapsed-(scarf?.84:0))/(scarf?.68:1.48));
    const handX=you.x+(you.pose>=3?20:16),handY=you.y-(you.pose>=3?32:46);
    const x=round(handX+(scarf?131-handX:331-handX)*(1-pickup));
    const y=round(handY+((scarf?135:177)-handY)*(1-pickup));
    if(scarf){
      const tug=easeInOut(elapsed/.32)-easeInOut((elapsed-.85)/.44);
      const left=x+(372-x)*fold,right=x+7+10*tug+(414-x-7)*fold;
      const low=y+28+14*tug+(247-y-28)*fold;
      // Ink the full silhouette before the weave so adjacent rows don't
      // cover the previous highlights. The kitten pins the tassels down.
      for(const outline of [true,false])for(let j=0;j<=40;j++){
        const u=j/40,px=left+(right-left)*u;
        const py=y+(low-y)*u+sin(u*Math.PI)*(4+2*sin(t*7)*tug);
        if(outline)rect('#2c3749',px-6,py-2,13,5);
        else{
          rect('#488779',px-5,py-1,11,3);
          rect('#78bf9e',px-4,py-1,5,3);
          if(j===30||j===34)rect('#ffce82',px-5,py-1,11,2);
        }
      }
      if(tug>.58){
        rect('#a14e38',right-3,low-2,10,6);
        rect('#ffdbab',right-2,low-2,8,4);
        rect('#fff5cf',right-2,low-2,4,2);
      }
    }else if(elapsed<.42){
      c.drawImage(art.quilt,x-17,y-12,34,32);
    }else foldedThrow(354+19*fold,245+4*fold,Math.min(3,Math.floor(elapsed/.42)));
  }
  if(!a.tail)return;
  const tuck=a.tuckAt==null?0:easeInOut((now-a.tuckAt-.18)/.78);
  for(let j=0;j<20;j++){
    const u=j/19;
    const x=407+u*(14-21*tuck);
    const y=238+u*(17-21*tuck)-sin(u*Math.PI)*5+sin(t*3)*u*(1-tuck);
    rect('#783334',x-3,y-2,6,5);
    rect(j>15?'#ffedc2':j%7<3?'#d87537':'#ffa24b',x-2,y-2,4,4);
  }
}
