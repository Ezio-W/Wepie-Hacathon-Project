'use strict';

// The bag, not the cat, gives away which message he sent last Saturday.
function visitBag(x,y,fish=false,green=false){
  c.save();c.translate(round(x),round(y));
  for(const side of [-1,1]){
    rect('#502e35',side*7-1,-2,3,11);rect('#eeb077',side*7,-2,1,10);
  }
  rect('#ffe1ac',-7,-3,15,2);
  if(fish&&game.visit.picky){
    rect('#172953',-8,1,18,19);rect('#3185ac',-7,2,16,17);
    rect('#85c8d4',-7,3,16,1);
    rect('#ffbe46',-3,6,7,4);rect('#ffe870',-2,5,5,6);
    rect('#ffbe46',-6,5,2,6);rect('#ffcf56',-5,7,3,2);rect('#744745',2,6,1,1);
  }
  rect('#512937',-13,11,27,23);rect('#bb764b',-12,12,25,20);
  rect('#e9af6f',-11,12,19,19);rect('#ffe2a0',-12,11,25,2);
  rect('#975235',9,14,1,17);rect('#ffd498',-9,29,16,1);
  if(fish){
    rect('#863d39',-6,19,9,4);rect('#924c43',-8,17,2,8);rect('#ffdc9d',1,20,1,1);
  }else{
    rect('#aa3537',-8,16,12,10);rect('#ffe3a3',-6,18,8,2);rect('#ffe3a3',-3,17,2,7);
    if(green){rect('#376557',5,11,4,17);rect('#87c681',6,11,2,16)}
    rect('#ffe3a3',-6,22,8,1);
  }
  c.restore();
}

// Paint at the cast's ink resolution. Blit the whole silhouette at once:
// fractional street perspective must not leave seams between rows of cloth.
const rainDomes=new Map();
function rainCanopy(girl){
  if(!rainDomes.has(girl)){
    const image=document.createElement('canvas');
    image.width=48;image.height=21;
    const pen=image.getContext('2d');
    const [edge,dark,mid,light,glint]=girl?
      ['#17263f','#214967','#337a94','#5faab7','#b5e6db']:
      ['#361d36','#842346','#bf3550','#ef6262','#ffb389'];
    function ink(color,x,y,w,h=1){
      pen.fillStyle=color;pen.fillRect(x,y,w,h);
    }
    ink(edge,23,0,2,4);
    const spans=[5,10,13,16,18,20,21,22,23,23,24,24,24,24,24,24,24];
    for(let y=0;y<spans.length;y++){
      const w=spans[y];
      for(let x=-w;x<w;x++){
        const u=x+.5,ax=abs(u);
        const hem=16-round(2*sin(Math.PI*((x+24)%12)/12));
        if(y>hem)continue;
        const seam=round(12*Math.sqrt(1-((16-y)/16)**2));
        let tone=u<-seam?light:u>seam?dark:mid;
        if(x===-seam||x===seam-1)tone=light;
        if(y===hem-1)tone=u<-seam?mid:dark;
        if(y===hem||ax>w-1||y===0)tone=edge;
        ink(tone,x+24,y+2,1);
      }
    }
    ink(light,19,3,6);ink(glint,15,4,4);ink(glint,13,5,2);
    ink(glint,7,7,2);ink(glint,5,8,2);ink(glint,4,9,1);
    for(const x of [0,12,23,35,47])ink('#aed5e1',x,19,1);
    rainDomes.set(girl,image);
  }
  c.drawImage(rainDomes.get(girl),-40,-29,80,35);
}

// Work in the actor's local space. Keep the pole and canopy on a single
// mount, with the fingers in front of the handle and the pole clear of the face.
function underUmbrella(a,t,fold,raised=false){
  const girl=a===lin,profile=a.heading===1||a.heading===3;
  const side=profile?a.dir:girl?-1:1;
  const hand=side*22;
  const grip=-50+(girl?2:0)-(raised?6:0);
  const closing=fold>.65;
  if(!closing){
    rect('#301f30',hand-3,grip-6,6,16);
    rect('#925339',hand-1,grip-5,3,13);
    rect('#dda46a',hand-1,grip+6,3,2);
  }else{
    c.save();c.translate(girl?-9:9,-1);c.scale(.66,.48);
    foldedUmbrella(0,0,girl?-.16:.16,girl);c.restore();
  }
  c.save();c.translate(-round(a.x),-round(a.y));
  drawPerson(a,t,!closing&&(raised?'raised':true));
  c.restore();
  if(!closing){
    c.save();c.translate(hand,grip-56);
    rect('#211b30',-2,-2,4,53);
    rect('#bb9a89',-1,-2,2,52);
    if(fold>0)c.scale(1-.84*easeInOut(fold/.65),1);
    rainCanopy(girl);c.restore();
  }
}

function fridayWalk(preview='crossing'){
  const text=visitText,visit=game.visit,clock=$('clock');
  visit.guest=session.frame>=session.guestFrame;
  let scene,at,deadline,next,action=null,location='road',gathered=false,food=false;
  let curb=false,pressed=false,covered=false;
  let packed=null;
  const background=returnTrip();
  const age=()=>now-at;
  const progress=(delay,seconds)=>easeInOut((age()-delay)/seconds);
  keys.clear();mouse=pointer=null;hide();events=[];cam.manual=0;
  game.intro=false;game.ending=false;game.place=text.crossing;game.chapterAt=now-4;
  roomTone.place('street');clock.hidden=false;clock.textContent=text.arrival;
  $('pauseTitle').textContent=text.crossing;$('controls').textContent=text.controls;
  $('night').classList.remove('dawn');canvas.setAttribute('aria-label',text.controls);
  you=actor(240,320,1);you.autumn=true;lin=actor(327,185,-1);actors=[you,lin];
  function set(name,seconds=Infinity,done=null){
    hide();mouse=pointer=null;
    action=null;scene=name;at=now;deadline=now+seconds;next=done;
  }
  function line(who,words,seconds,done){
    set('line',seconds+.22,done);
    // The counter is behind the curtain, not the player speaking.
    say(who===text.counter?{name:text.counter}:who,words,seconds);setLineAdvance(done);
  }
  function dialogue(turns,done){
    let i=0;
    function more(){
      if(i===turns.length){done();return}
      const [who,words,seconds]=turns[i++];
      line(who,words,seconds,more);
    }
    more();
  }
  function ask(name,label,hit,done){
    set(name);action={label,hit,done};
    canvas.setAttribute('aria-label',label+'。'+text.controls);
    showAnswers([[label,done]]);
  }
  function together(x,y,speed,lx,ly,otherSpeed,done){
    let arrived=0;
    const reached=()=>{if(++arrived===2)done()};
    walk(you,x,y,reached,speed);walk(lin,lx,ly,reached,otherSpeed);
  }
  function faceEachOther(){face(you,lin);face(lin,you)}
  function arrive(){
    // She has to put the phone away before she can pick up the bag.
    set('red',2.35,()=>{
      set('collect',1.05,()=>{
        gathered=true;set('toward');
        walk(lin,370,313,()=>{
          curb=true;faceEachOther();
          line(lin,text.fish(game.name),3.6,()=>line(you,text.won,2.3,liftBag));
        },48);
      });
      roomTone.play('fabric');
    });
  }
  function liftBag(){
    set('proof',2.14,()=>{
      line(lin,text.shop,2.25,()=>line(you,text.moved,2.5,look));
    });
    roomTone.play('fabric');
  }
  function look(){
    orient(lin,0,-1);
    set('look',.85,()=>{
      face(lin,you);
      set('glance',.68,()=>{
        set('call');
        walk(lin,398,310,()=>{
          lin.pose=2;lin.reach=now;roomTone.play('click');pressed=true;
          set('push',.64,()=>{
            lin.pose=0;faceEachOther();
            dialogue(text.button,offer);
          });
        },55);
      });
    });
  }
  function offer(){
    if(!visit.guest){
      ask('offer',text.share,(x,y)=>x>208&&x<454&&y>145&&y<332,closer);
      return;
    }
    set('offer');
    showAnswers([[text.waitLight,()=>{
      orient(you,0,-1);
      set('green',.84,cross);
    }],[text.share,closer]]);
  }
  function closer(){
      // Let him close the gap on foot. The rims meet, then she gives way.
      walk(you,280,312,null,64);
      set('stepCloser',.65,()=>{
        roomTone.play('fabric');lin.grin=now+1.72;
        set('bump',1.6,cross);
      });
  }
  function cross(){
    set('back');
    walk(you,314,301,()=>walk(you,313,198,()=>walk(you,200,203,null,86),72),you.x<270?82:53);
    you.move.hold=1.45;
    walk(lin,348,185,()=>{
      set('sidewalk');walk(lin,136,190,atShop,84);
    },57);
  }
  function atShop(){
    clock.hidden=true;
    set('curtain',.93,()=>{
      covered=true;faceEachOther();
      game.place=homeText.restaurant;
      const pack=()=>visit.guest?dialogue(text.toGo,order):order();
      if(game.dinner==='沙县小吃'){
        orient(lin,0,-1);
        line(text.counter,text.portions,2.55,()=>{
          faceEachOther();dialogue(text.large,pack);
        });
      }else dialogue(text.onion,pack);
    });
    roomTone.play('fabric');
  }
  function order(){
    if(session.frame<session.fridayFrame){steam();return}
    orient(lin,0,-1);
    line(text.counter,text.cilantro,2.1,()=>dialogue(text.order,()=>{
      visit.cilantro=true;faceEachOther();
      set('turn',.74,()=>dialogue(text.changed,()=>{
        packed=now;roomTone.play('page');orient(lin,0,-1);lin.pose=2;lin.reach=now;
        set('takeBag',.9,()=>{
          lin.pose=0;face(lin,you);
          line(lin,text.away,3.1,steam);
        });
      }));
    }));
  }
  function steam(){
    set('steam',1.3,()=>{
      food=true;roomTone.play('page');
      set('out',1.5,()=>{
        set('fromShop');covered=false;
        // Keep their order from the shop door to the building, with the
        // shafts on the outside. Same travel time as the original journal.
        together(362,202,67.5,290,187,61,()=>{
          set('return');roomTone.play('traffic');
          together(380,324,51,308,311,51.5,building);
        });
      });
      you.x=167;lin.x=117;
      walk(you,201,211,null,58);walk(lin,146,199,null,56);
    });
  }
  function building(){
    set('building');location='building';blendShot(.68);game.place=homeText.building;
    clock.hidden=false;clock.textContent=text.upstairs;
    Object.assign(you,{x:342,y:302});Object.assign(lin,{x:251,y:294});
    together(474,240,66,413,249,79,()=>{
      set('hand',.82,gate);
      faceEachOther();roomTone.play('fabric');
    });
  }
  function gate(){
    visit.carried=true;orient(you,1,0);
    ask('gate',text.access,(x,y)=>x>366&&x<556&&y>98&&y<265,()=>{
      set('swipe',.63,()=>{
        roomTone.play('door');set('lobby');
        together(438,208,54,406,220,44,stairs);
      });
      you.pose=2;you.reach=now;roomTone.play('click');
    });
  }
  function stairs(){
    set('stairs');location='stairs';blendShot(.54);roomTone.place('landing');
    you.x=201;lin.x=143;you.y=lin.y=295;
    together(493,176,99,430,176,97,door);
  }
  function door(){
    set('approach',1.15,unlock);location='door';game.place=homeText.returnTrip.threshold;
    blendShot(.53);clock.textContent=text.fourth;roomTone.place('hall');
    you.x=436;you.y=320;lin.x=229;lin.y=322;
    walk(you,405,312,()=>orient(you,-1,0),49);orient(lin,1,0);
  }
  function unlock(){
    ask('door',text.unlock,(x,y)=>x>222&&x<427&&y>16&&y<301,()=>{
      set('key',.86,()=>{
        set('open',1.45,()=>{
          visit.entered=true;set('enter');
          together(340,262,76,290,287,63,inside);
        });
        visit.unlocked=true;roomTone.play('door');blendShot(.34);
      });
      orient(you,0,-1);roomTone.play('keys');blendShot(.26);
    });
  }
  function inside(){
    location='inside';set('inside');blendShot(.55);
    roomTone.place('room');clock.textContent=text.entry;game.place=homeText.foyer;
    you.x=381;you.y=309;lin.x=311;lin.y=303;
    together(489,311,85,275,314,56,()=>{
      faceEachOther();
      if(session.frame>=session.visitHomeFrame){home=visitHome();return}
      ask('legacy',reunionText.visit.legacy,()=>false,()=>{
        hide();you.autumn=false;openHistory('bookmark');
      });
    });
  }
  function tick(dt){
    if(scene==='legacy'&&session.frame>=session.visitHomeFrame){
      home=visitHome();return;
    }
    if(next&&now>=deadline)next();
    if(home?.tick!==tick)return;
    updateActor(you,dt);updateActor(lin,dt);
    if(location==='stairs'){
      for(const a of actors)a.y=295-119*clamp((a.x-209)/199,0,1);
    }
  }
  function tap(x,y){if(action?.hit(x,y))action.done()}
  function key(code){if(action&&!directions.includes(code))action.done()}
  function framing(){
    if(location==='stairs')return [(you.x+lin.x)/2+22,clamp(you.y-44,155,212),461];
    if(scene==='key')return [371,156,157,108];
    if(location==='door')return [320,179,555,314];
    if(location==='inside')return [383,206,491,334];
    if(location==='building')return [(you.x+lin.x)/2+23,173,423,269];
    if(scene==='red'||scene==='collect')return [328,122,339];
    if(scene==='toward'){
      const f=easeInOut((lin.y-185)/128);
      return [328,122+113*f,339+80*f];
    }
    if(scene==='back'||scene==='return'||scene==='sidewalk'||scene==='fromShop')
      return [(lin.x+you.x)/2,clamp((lin.y+you.y)/2-68,120,229),431,248];
    if(covered||scene==='curtain')return [151,125,341,243];
    return [(lin.x+you.x)/2,238,scene==='proof'?344:408,253];
  }
  function signal(x,y,green,near){
    const color=green?'#6cffc2':'#ff695e';
    rect('#18172f',x-4,y-121,8,122);rect('#494760',x-3,y-117,2,112);
    rect('#212137',x-9,y-6,18,8);rect('#616480',x-8,y-5,16,2);
    rect('#12162b',x-13,y-130,26,38);rect('#535b70',x-12,y-129,24,35);
    rect('#172037',x-10,y-127,20,31);rect('#131328',x-15,y-132,30,4);
    const top=y-123;
    rect(color,x-2,top,5,5);rect(color,x-2,top+6,5,8);
    for(let i=0;i<8;i++){
      const d=green?i>>1:0;
      rect(color,x-3-d,top+14+i,3,1);rect(color,x+1+d,top+14+i,3,1);
      rect(color,x-5-d,top+7+i,2,1);rect(color,x+4+d,top+7+i,2,1);
    }
    pool(x,y-113,28,35,green?'#7efcc944':'#ff504b55');
    if(near){
      rect('#171a30',x-8,y-61,16,21);rect('#f7b457',x-7,y-60,14,18);
      rect('#574047',x-4,y-56,8,8);rect(pressed?'#b0ffc3':'#ffe4a5',x-3,y-55,6,6);
    }
  }
  function rain(t){
    fallingRain(c,t,0,0,640,360,{count:157,wind:-.12});
    pavementRain(c,t,location==='road'?215:255,{count:40});
  }
  function road(t){
    c.drawImage(art.crossing,0,0);
    const green=greenLight();
    signal(282,183,green,false);
    for(let i=0;i<30;i++){
      const y=206+i*3,x=284-13*i/30+sin(i+t*2)*3;
      rect(green?'#6af2b078':'#fe6a6473',x,y,5+i%7,1);
    }
    // Pull the noren away from the lit counter. No indoor cutaway.
    const lift=scene==='curtain'?progress(.05,.75):scene==='out'?1-progress(.48,.9):covered?1:0;
    for(let i=0;i<6;i++){
      const x=100+i*9,y=88,h=round(55-(51-5*abs(i-2.5))*lift);
      rect('#541e34',x,y,9,h);rect('#b63838',x+1,y,7,h-1);
      rect('#ee7050',x+1,y,1,h-1);rect('#ffbe77',x,y+h-6,8,2);
    }
    if(covered||lift)pool(126,165,88,81,'#ffcb7966');
  }
  function traveler(a,t){
    const girl=a===lin,street=location==='road',outdoor=street||location==='building';
    const scale=street ? .73+.25*clamp((a.y-185)/125,0,1) :
      location==='door'?1.36:location==='inside'?1.38:location==='stairs' ? .82 : .92;
    const x=round(a.x),y=round(a.y);
    const before=scene==='red'||scene==='collect';
    const fold=location==='building'?easeInOut((a.x-(girl?328:411))/51):
      scene==='curtain'?progress(.1,.7):scene==='out'?1-progress(.87,.6):Number(covered||!outdoor);
    const step=!decreased.matches&&a.move?sin(a.walk*1.54)*2:0;
    pool(x,y,30*scale,7*scale,'#120e25ae');
    const raised=girl&&scene==='bump'&&age()>.16;
    if(outdoor){
      c.save();c.translate(x,y+3);c.scale(scale,-.38*scale);
      c.globalAlpha=.19;c.translate(-x,-y);drawPerson(a,t,fold<=.65);c.restore();
    }
    c.save();c.translate(x,y);c.scale(scale,scale);
    underUmbrella(a,t,fold,raised);
    const lift=scene==='proof'?progress(0,.45)-progress(1.54,.57):0;
    if(girl&&curb&&street&&a.dir===-1&&!a.move){
      rect('#b05744',13,-58,6,10);rect('#874558',15,-55,4,6);
      rect('#b0ccdc',17,-53,2,4);rect('#bedbe2',14,-57,2,2);
    }
    if(girl&&before){
      const close=scene==='collect'?progress(0,.34):0;
      const reach=scene==='collect'?progress(.25,.67):0;
      if(close<.95){
        rect('#20172e',-22,-60+21*close,13,18);
        rect('#c2e7f3',-20,-58+21*close,9,13);
      }
      visitBag(-25,-33-reach*15,true);
    }else if(girl&&gathered){
      const freeSide=fold<=.65&&a.heading%2===0&&!food?15:-18;
      visitBag(freeSide-14*lift,-44-27*lift+step,true);
    }
    if(girl&&packed!==null&&!visit.carried){
      const f=easeInOut((now-packed)/.76);
      const gathered=scene==='hand'?progress(.05,.63):0;
      c.save();c.globalAlpha=clamp(f*5,0,1);
      c.translate(round(-10+28*f),round(-74+32*f+step-5*sin(Math.PI*f)));
      c.scale(.84+.16*gathered,.84+.16*gathered);visitBag(0,0,false,visit.guest);c.restore();
    }
    if(food){
      const pass=scene==='hand'?progress(.05,.63):Number(visit.carried);
      if(!girl&&pass<1)visitBag(-18-pass*30,-42+9*pass+step);
      if(girl&&visit.carried)visitBag(18,-42+step,false,visit.guest);
    }
    c.restore();
  }
  function render(dt){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
    const [x,y,width,min=216]=framing();
    const ratio=w/h;
    const ease=decreased.matches||dt>1||scene==='red'||location!=='road'?1:1-Math.exp(-dt*7);
    cam.w+=(Math.max(min,Math.min(width,width*ratio/1.52))-cam.w)*ease;cam.h=cam.w/ratio;
    cam.x=clamp(cam.x+(x-cam.x)*ease,cam.w/2,640-cam.w/2);
    cam.y=cam.h>360?180:clamp(cam.y+(y-cam.y)*ease,cam.h/2,360-cam.h/2);
    const t=decreased.matches?1:now;
    if(location==='road')road(t);
    else if(location==='building'){
      c.drawImage(art.street,0,0);background.shop(t);
      rect('#ffc379',402,1,35,22);rect('#58394a',418,0,3,24);
      pool(430,206,43,86,'#ffba546b');
      rect('#242233',495,157,20,35);rect('#9ca5b1',497,159,16,30);
      rect(scene==='gate'?'#ffb369':'#9be8bf',499,162,12,7);
      for(let i=0;i<9;i++)rect('#283556',500+4*(i%3),173+4*Math.floor(i/3),3,3);
      if(scene==='gate')pool(505,172,31,37,'#ffc36d88');
    }else if(location==='stairs')c.drawImage(art.landing,0,0);
    else if(location==='door'){
      c.drawImage(art.threshold,0,0);background.scratches();
      if(scene==='open'||scene==='enter')drawOpeningDoor(scene==='enter'?2:age(),true);
      if(scene==='door')pool(373,151,31,22,'#ffdf89a3');
      if(scene==='key'){
        // Cut in on the latch, not a disembodied hand, as the lever turns.
        c.drawImage(art.threshold,351,131,40,16,351,147,40,16);
        c.save();c.translate(389,151);c.rotate(-.36*progress(.21,.47));
        c.drawImage(art.threshold,351,147,41,15,-38,-4,41,15);c.restore();
      }
    }else{
      c.drawImage(art.inside,0,0);drawFoyerTowel(false);
    }
    if(scene!=='key')for(const a of [...actors].sort((a,b)=>a.y-b.y))traveler(a,t);
    if(location==='road'){
      signal(431,310,greenLight(),true);
      const steam=scene==='steam'?progress(0,1.2):scene==='out'?1-progress(0,1.28):0;
      if(steam){
        for(let i=0;i<16;i++)pool(95+i*7,192-((t*63+i*53)%111),58,52,'rgba(255,242,210,'+(.49*steam)+')');
      }
    }
    if(location==='stairs')c.drawImage(art.railing,0,0);
    if(location==='building'||location==='road')rain(t);
    if(action&&mouse&&!pointer){
      const point=project(mouse.x,mouse.y);
      canvas.style.cursor=action.hit(point.x,point.y)?'pointer':'default';
    }else canvas.style.cursor='default';
    hover.hidden=true;present();
  }
  function greenLight(){return ['collect','stepCloser','bump','back','sidewalk','toward','return'].includes(scene)}
  if(preview==='crossing')arrive();
  else{
    gathered=true;curb=true;pressed=true;
    lin.x=398;lin.y=310;faceEachOther();
    if(preview==='umbrellas')offer();
    else if(preview==='takeout'){
      lin.x=136;lin.y=190;you.x=200;you.y=203;atShop();
    }else{
      food=true;
      if(preview==='access')building();
      else{visit.carried=true;door()}
    }
  }
  return {tick,render,tap,key,get speaking(){return canSkipLine()},get blocked(){return !!action}};
}
