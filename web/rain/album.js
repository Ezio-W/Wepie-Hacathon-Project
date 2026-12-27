'use strict';

// One journal-clock sequencer for the last evening. Only one next beat can
// be pending. Skipping a line replaces its timer, never a later walk or cut.
function rainSequence(place,clock,controls){
  let phase='',at=now,due=Infinity,next=null,hit=null,observer=null;
  const age=()=>now-at;
  const tween=(delay,span)=>easeInOut((age()-delay)/span);
  function label(name,time){
    game.place=$('pauseTitle').textContent=name;
    $('clock').hidden=false;$('clock').textContent=time;
    canvas.setAttribute('aria-label',controls);$('controls').textContent=controls;
  }
  function set(name,span=Infinity,done=null){
    phase=name;at=now;due=now+span;next=done;hit=null;
    hide();keys.clear();pointer=mouse=null;cam.manual=0;
  }
  function lines(script,done,i=0){
    if(i===script.length){done();return}
    const [name,words,seconds]=script[i],more=()=>lines(script,done,i+1);
    set('line',seconds+.21,more);say(name,words,seconds);setLineAdvance(more);
  }
  function one(name,words,done,duration=Math.max(2.2,1.48+words.length*.15)){
    lines([[name,words,duration]],done);
  }
  function ask(beat,options,target=null){
    set(beat);hit=target;showAnswers(options);
  }
  function wait(beat,caption,done,test=null){
    ask(beat,[[caption,done]],test?(x,y)=>{if(test(x,y))done()}:null);
  }
  function tick(dt){
    if(next&&now>=due)next();
    if(home?.tick!==tick)return;
    for(const a of actors)updateActor(a,dt);
    observer?.(dt);
  }
  function cut(beat,seconds,done){
    blendShot(.58);set(beat,seconds,done);
  }
  function api(render,key=()=>{}){
    return {tick,render,key,tap(x,y){hit?.(x,y)},
      get speaking(){return canSkipLine()},get blocked(){return !answers.hidden}};
  }
  game.chapterAt=now-4;game.intro=game.ending=game.solo=false;game.roomBeat=null;
  events=[];set('start');label(place,clock);
  return {set,one,lines,wait,ask,cut,age,tween,label,api,observe(fn){observer=fn},get beat(){return phase}};
}

// Draw the immutable album crop in game pixels, including the actual first
// photo's expression. The old photos and the new exposure never crossfade.
function pairPhoto(ctx,x,y,size,index=3,shift=0){
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(size/120,size/120);
  ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(0,0,120,120);ctx.clip();
  const box=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  box('#1a2135',0,0,120,120);
  if(index===0)ctx.drawImage(art.crossing,58,39,170,170,0,0,120,120);
  else if(index===1)ctx.drawImage(art.city,188,0,150,150,0,0,120,120);
  else if(index===2)ctx.drawImage(art.inside,232,76,170,170,0,0,120,120);
  else{
    ctx.drawImage(art.city,114,62,151,151,0,0,120,120);
    ctx.drawImage(art.room,231,77,170,170,0,0,120,120);
  }
  const left=index===1?81:37,right=index===1?37:80;
  const person=(u,row,f,dy)=>{
    const scale=index===3?166:138;
    ctx.drawImage(art.friday,f*64,row*64,64,64,u-scale/2,dy-20,scale,scale);
  };
  ctx.translate(round(shift),0);
  person(left,2,index===0||index===3?11:8,index===1?7:0);
  if(index===3){
    box('#ababb5',left-19,43,2,5);box('#898595',left-17,47,2,4);
  }
  person(right,6,index===2?8:11,index===2?14:6);
  if(index===3){
    box('#573338',0,108,120,12);box('#d0874c',0,109,120,4);
    box('#ffc078',0,109,120,1);
    box('#623327',94,105,14,8);box('#ffdb39',95,106,12,6);
    box('#fff497',96,106,10,2);
    // Cream paw over the lid; the yellow rim still shows at the left.
    ctx.drawImage(art.adult,27*40,40,40,40,93,66,48,48);
    box('#8d4939',99,104,12,6);box('#e39951',104,98,7,9);
    box('#ffdf9f',100,104,10,5);box('#fff1bf',101,105,8,3);
    box('#eaa75c',103,106,1,3);box('#eaa75c',106,106,1,3);
  }
  ctx.restore();
}
function albumScreen(paint,large=false,alpha=1){
  const w=canvas.width,h=canvas.height,s=Math.min(w*(large?.94:.88)/240,h*(large?.75:.57)/150);
  g.save();g.globalAlpha=alpha;g.fillStyle='#0e0b1ad9';g.fillRect(0,0,w,h);
  g.translate(w/2,h*(large?.46:.406));g.scale(s,s);g.imageSmoothingEnabled=false;
  paint();g.restore();
}
function albumLabel(words,x,y,px=10,color='#ffe8bd'){
  g.fillStyle=color;g.textAlign='center';g.font=px+'px "PingFang SC", sans-serif';g.fillText(words,x,y);
}
function photoPair(v,sent=false){
  g.fillStyle='#14111d';g.fillRect(-116,-63,232,134);
  g.fillStyle='#ffebce';g.fillRect(-113,-49,108,109);g.fillRect(5,-49,108,109);
  drawCatPhoto(g,-110,-46,102,v.catPhoto);pairPhoto(g,8,-46,102);
  albumLabel(sent?tomorrowText.sent:albumText.dates[3],0,-54,10);
}
function smallPhone(x,y){
  rect('#191627',x-6,y-9,13,21);rect('#657487',x-5,y-8,11,17);
  rect('#30293e',x-4,y-7,9,15);rect('#b7e6fb',x-3,y-6,3,3);
}

function fridayAlbum(preview='album'){
  const v=game.visit,text=albumText,s=rainSequence(v.guest?text.guestTitle:text.title,text.clock,text.controls);
  const {set,wait,ask,cut,lines,one,age,tween}=s;
  let view='',page=0,phone=false,handed=false,stageName='sofa',crop=-75;
  let saved=null,zoom=null;
  roomTone.place('quiet');
  function showCat(){
    // Stay where they finished the map. A closer seat is not a prerequisite.
    set('turn');
    walk(you,329,257,()=>{
      face(you,lin);face(lin,you);phone=true;handed=true;
      lines(text.ask,()=>{
        view='cat';
        ask('offerPhoto',[
          [text.only,()=>{view='';phone=false;lines(text.single,pack)}],
          [text.pair,()=>{view='';phone=false;lines(text.offer,sit)}]
        ]);
      });
    },57);
  }
  function pack(){
    phone=false;view='';stageName='pack';set('bags');
    walk(cat,280,319,()=>orient(cat,1,0),46);
    walk(you,420,266,()=>face(you,lin),72);
    walk(lin,527,261,()=>{
      face(lin,you);face(you,lin);
      one('薇π',text.packed,()=>ask('dinner',[
        [text.seeOff,()=>lines(text.leave,()=>depart(false))],
        [text.dine,()=>lines(text.stay,dinner)]
      ]));
    },77);
  }
  function dinner(){
    roomTone.play('page');roomTone.place('room');set('unpack');
    walk(lin,529,284,()=>{face(lin,you);posture(lin,6)},45);
    walk(you,434,285,()=>{
      face(you,lin);posture(you,6);
      set('sitDown',.72,()=>{
        v.dining=true;stageName='eat';$('clock').textContent=text.later[0];
        cut('supper',2.65,()=>{
          roomTone.play('cup');stageName='after';$('clock').textContent='客厅　19:40';
          cut('later',1.4,()=>lines(text.done,()=>depart(true)));
        });
      });
    },45);
  }
  function depart(stayed){
    v.stayed=stayed;stageName='exit';set('exit');
    v.hallTime=stayed?'19:42':'18:52';
    roomTone.play('fabric');
    walk(lin,486,222,()=>walk(lin,117,239,null,91),75);
    walk(you,176,267,()=>{
      face(you,lin);
      set('doorway',.74,()=>startAct(7,()=>{home=lastQuestion()}));
    },75);
    you.move.hold=1.65;
  }
  function sit(){
    set('sofa');let n=0;
    const seated=()=>{if(++n===2)set('borrow',1.1,borrow)};
    walk(you,254,228,()=>{face(you,lin);posture(you,7);seated()},71);
    walk(lin,346,228,()=>{face(lin,you);posture(lin,7);seated()},76);
    walk(cat,398,324,()=>{orient(cat,1,0);roomTone.play('tap');v.cap='paw'},60);
  }
  function borrow(){
    phone=true;handed=false;roomTone.play('fabric');
    set('lend',.88,()=>{
      view='cat';set('cat',1.68,()=>{roomTone.play('click');browse()});
    });
  }
  function browse(){
    view='album';wait('album',text.swipe,swipe);
  }
  function swipe(){
    roomTone.play('page');
    if(page<2){
      set('scroll',.54,()=>{page++;browse()});
    }else{
      set('bounce',.79,()=>{
        view='cat';roomTone.play('click');
        set('return',1.22,()=>{view='';lines(text.closer,front)});
      });
    }
  }
  function front(){
    view='camera';crop=-80;roomTone.play('click');
    set('front',1.23,()=>{
      view='';wait('near',text.near,moveIn,(x,y)=>x>199&&x<375&&y>119&&y<278);
      answers.dataset.prompt='closer';
    });
  }
  function moveIn(){
    roomTone.play('fabric');
    set('close',.86,()=>{
      you.x=300;
      view='camera';
      set('try',2.27,()=>one('薇π',text.longer,()=>{
        view='';wait('pass',text.pass,take,(x,y)=>abs(x-319)<49&&abs(y-185)<58);
      }));
    });
  }
  function take(){
    roomTone.play('fabric');handed=true;
    set('take',.89,()=>{
      crop=0;view='camera';
      wait('snap',text.snap,snap,()=>true);
    });
  }
  function snap(){
    v.pairTaken=true;roomTone.play('shutter');view='still';
    set('still',1.34,()=>{
      zoom=now;set('zoom',1.2,()=>lines(text.cap,()=>{
        wait('save',text.save,save,()=>true);
      }));
    });
  }
  function save(){
    v.pairPhoto=text.dates[3];saved=now;roomTone.play('click');
    view='saved';set('saved',2.15,()=>{
      view='';set('back',.78,()=>{
        phone=false;
        lines(text.both,()=>{view='both';set('pair',2.2,v.guest?pack:meal)});
      });
    });
  }
  function meal(){
    view='';stageName='meal';roomTone.play('cup');roomTone.place('room');
    $('clock').textContent=text.later[0];
    you=actor(436,286,1);lin=actor(528,286,-1);actors=[you,lin,cat];
    you.pose=lin.pose=3;
    cut('meal',2.6,()=>{
      stageName='sink';$('clock').textContent=text.later[1];
      you.x=548;you.y=253;lin.x=484;lin.y=251;orient(lin,1,0);
      lin.pose=0;you.pose=2;you.reach=now+3;roomTone.play('rinse');
      cut('wash',2.65,()=>{
        stageName='sleep';$('clock').textContent=text.later[2];
        you.x=276;lin.x=327;you.y=lin.y=228;you.pose=lin.pose=7;face(lin,you);
        cat.x=301;cat.y=263;v.cap='table';cut('sleep',2.92,()=>{
          set('card');startAct(7,()=>{home=lastQuestion()});
        });
      });
    });
  }
  function render(dt){
    const t=decreased.matches?1:now;
    const sofa=stageName==='sofa',close=s.beat==='close'?tween(0,.86):0;
    const seat=you.x;
    if(close)you.x=254+46*close;
    const exiting=stageName==='exit',packing=stageName==='pack',after=stageName==='after'||(exiting&&v.stayed);
    visitCamera(dt,exiting?[(you.x+lin.x)/2,208,470,311]:packing||after||stageName==='eat'?[453,218,434,300]:
      sofa?[v.guest&&!v.pairTaken&&handed&&you.x>310?387:337,216,391,253]:stageName==='sleep'?[340,196,456,264]:
      [stageName==='sink'?517:474,stageName==='sink'?202:241,367,236]);
    visitRoom(t,1);
    if(v.guest||sofa||stageName==='meal'||packing||exiting)visitBag(150,243,true);
    else{
      rect('#784230',378,268,48,12);rect('#d89351',379,267,46,10);
      rect('#ffd797',381,268,41,2);rect('#a05e3d',389,270,2,7);
    }
    for(const a of [you,lin]){
      pool(a.x,a.y,24,6,'#190f22a5');drawPerson(a,t);
    }
    if(stageName==='sink'){runningWater(t);stageCue('dishes')}
    if(stageName==='sleep'||after)drawAdult(cat.x,cat.y,1,31+Number(sin(t*2)>0));
    else{
      drawAdult(cat.x,cat.y,cat.dir,cat.move?Math.floor(cat.walk)%4:8);
    }
    visitTable(1,stageName==='meal'||sofa||packing||stageName==='eat'||exiting&&!v.stayed?1:0,
      v.guest?exiting:sofa);
    if(exiting&&!v.stayed){
      visitBag(lin.x-15,lin.y-39,false,true);
      if(age()<1.62)stageCue('ownBags');
    }
    if(stageName==='eat')stageCue('unwrap');
    if(v.guest||sofa||packing||stageName==='eat'){
      soda(469,255,false,0);lid(469,301,false);if(!v.chilled)soda(497,255,true,0);
      if(s.beat==='borrow'||s.beat==='lend')stageCue('lend');
      if(phone)smallPhone(handed?you.x+12:lin.x-12,handed&&you.pose===0?you.y-42:192);
      if(s.beat==='near')pool(299,207,26,13,'#ffcf8866');
    }
    if(!cat.move)lid(421,330);
    present();hover.hidden=true;canvas.style.cursor=!answers.hidden?'pointer':'default';
    if(view)albumScreen(paint,!['still','camera'].includes(view));
    you.x=seat;
  }
  function paint(){
    if(view==='both'){photoPair(v);return}
    if(view==='saved'){
      g.fillStyle='#171522';g.fillRect(-120,-73,240,149);
      albumLabel(text.album,0,-56);
      pairPhoto(g,-110,-46,104,2);
      g.save();g.globalAlpha=easeInOut((now-saved)/.55);pairPhoto(g,6,-46,104);g.restore();
      albumLabel(text.dates[2],-58,70,9);albumLabel(text.dates[3],58,70,9);return;
    }
    g.fillStyle='#120f1a';g.fillRect(-83,-75,166,150);
    if(view==='album'){
      albumLabel(text.album,0,-60);
      const move=s.beat==='scroll'?tween(0,.52):0;
      const bump=s.beat==='bounce'?sin(Math.PI*tween(0,.76))*.15:0;
      g.save();g.beginPath();g.rect(-55,-55,110,110);g.clip();
      pairPhoto(g,-55-round(122*(move+bump)),-55,110,page);
      if(move)pairPhoto(g,67-round(122*move),-55,110,page+1);
      g.restore();albumLabel(text.dates[page],0,68,9);return;
    }
    if(view==='cat'){
      drawCatPhoto(g,-60,-60,120,v.catPhoto);albumLabel(text.dates[3],0,71,9);return;
    }
    if(view==='camera'){
      const offset=s.beat==='try'?-80+43*tween(0,.52)+7*sin(age()*6):s.beat==='line'?-35:crop;
      pairPhoto(g,-60,-60,120,3,offset);
      g.strokeStyle='#fff2d3';g.lineWidth=1;
      for(const a of [-1,1])for(const b of [-1,1]){
        g.beginPath();g.moveTo(a*45,b*54);g.lineTo(a*54,b*54);g.lineTo(a*54,b*45);g.stroke();
      }
    }else{
      const f=zoom===null?0:easeInOut((now-zoom)/1.12);
      g.save();g.beginPath();g.rect(-60,-60,120,120);g.clip();
      g.scale(1+f*2.7,1+f*2.7);g.translate(-44*f,-46*f);
      pairPhoto(g,-60,-60,120);g.restore();
      if(!decreased.matches&&zoom===null){
        g.fillStyle='rgba(0,0,0,'+(1-tween(0,.25))+')';g.fillRect(-60,-60,120,120);
      }
    }
  }
  if(preview==='album'){if(v.guest)showCat();else sit()}
  else{
    you.x=254;lin.x=346;you.y=lin.y=228;you.pose=lin.pose=7;face(you,lin);face(lin,you);
    cat.x=398;cat.y=324;cat.dir=1;v.cap='paw';phone=true;
    if(preview==='selfie')front();else browse();
  }
  const api=s.api(render,code=>{
    if(s.beat==='album'&&['ArrowLeft','KeyA'].includes(code))swipe();
  });
  Object.defineProperty(api,'album',{get:()=>s.beat==='album'});
  return api;
}
