'use strict';

// Third Friday: the room belongs to the same household, but its actions
// and its clock are independent of the first two evenings.
function visitHome(preview='visit-entry'){
  const visit=game.visit,text=visitText,clock=$('clock');
  visit.guest??=session.frame>=session.guestFrame;
  const guest=visit.guest;
  let area='entry',beat,since,due,next;
  let hang=null,shoes=null,carry=null,settled=null,serving=null,washing=null;
  let tableAt=null,passAt=null;
  const fresh=session.frame>=session.fridayFrame;
  const age=()=>now-since;
  const step=(at,delay,span)=>at===null?0:easeInOut((now-at-delay)/span);
  const mix=(a,b,u)=>a+(b-a)*u;
  const start=now;
  function set(id,seconds=Infinity,done=null){
    beat=id;since=now;due=now+seconds;next=done;
    hide();keys.clear();mouse=pointer=null;cam.manual=0;
  }
  function line(who,words,seconds,done){
    set('line',seconds+.18,done);say(who,words,seconds);setLineAdvance(done);
  }
  function lines(script,done,i=0){
    if(i===script.length)return done();
    const [who,words,seconds]=script[i];
    line(who,words,seconds,()=>lines(script,done,i+1));
  }
  function place(label,time){
    game.place=label;clock.textContent=time;clock.hidden=false;
    $('pauseTitle').textContent=label;
  }
  events=[];game.intro=game.solo=game.ending=game.sleeping=game.fridge=false;
  game.light=true;game.train=-10;game.chapterAt=now-4;game.roomBeat=null;
  game.bedroomOpened=game.bedroomClosing=game.bedroomShut=null;
  $('controls').textContent=text.homeControls;canvas.setAttribute('aria-label',text.homeControls);
  roomTone.place('room');
  you=actor(489,311,-1);you.autumn=true;lin=actor(275,314,1);cat=actor(321,222,-1);
  actors=[you,lin,cat];
  function foyer(){
    place(homeText.foyer,text.entry);
    // He takes the red umbrella to the far side of the cabinet. She
    // checks the hooks, then puts her own on the stand beside the door.
    set('look',.72,()=>{
      posture(lin,6);roomTone.play('fabric');
      walk(you,558,313,()=>{you.pose=2;you.reach=now},87);
      set('lower',.87,()=>{
        roomTone.play('tap');you.pose=0;
        walk(lin,guest?259:184,312,()=>{
          hang=now;lin.pose=2;lin.reach=now;roomTone.play('fabric');
          set('hang',1.08,()=>{
            lin.pose=0;roomTone.play('tap');
            walk(lin,230,331,()=>{
              orient(lin,-1,0);
              const change=()=>{
                shoes=now;face(lin,you);posture(lin,6);
                set('change',1.52,collect);
              };
              if(guest)lines(session.frame>=session.sharedEveningFrame?text.newSlippers:text.slippers,change);
              else change();
            },79);
          });
        },83);
        walk(you,349,302,()=>{orient(you,-1,0);posture(you,6)},95);
        set('stand');
      });
    });
  }
  function collect(){
    carry=now;roomTone.play('page');
    set('lift',.73,()=>{
      walk(lin,79,341,null,88);
      walk(you,210,290,()=>{
        orient(you,-1,0);you.pose=2;you.reach=now;
        set('coat',.86,()=>{
          you.autumn=false;
          walk(you,128,334,()=>room(),101);
        });
        roomTone.play('fabric');
      },90);
      set('move');
    });
  }
  function room(){
    if(preview==='visit-entry')blendShot(.58);
    area='room';place(roomText.empty.room,text.room);
    you=actor(63,263,1);lin=actor(143,268,1);actors=[you,lin,cat];
    set('enter');
    if(fresh)orient(you,1,0);
    else walk(you,114,263,null,65);
    walk(lin,196,270,()=>{
      set('rustle',.54,emerge);roomTone.play('page');
    },71);
  }
  function emerge(){
    set('peek',.92,()=>{
      roomTone.play('paws');set('emerge');
      walk(cat,300,254,()=>{
        orient(cat,-1,0);
        if(fresh){crouch();return}
        line(lin,text.bigger,3.05,()=>line(you,text.six,2.35,crouch));
      },53);
    });
  }
  function crouch(){
    posture(lin,6);lin.bend.duration=.8;roomTone.play('fabric');
    set('kneel',1,()=>{
      settled=now;
      line(lin,text.call(game.name),2.25,approach);
    });
  }
  function approach(){
    set('approach');
    walk(cat,245,272,()=>{
      set('sniff',1.42,()=>{
        set('past');walk(cat,219,296,()=>walk(cat,185,296,()=>{
          set('rub',1.22,()=>{
            lin.grin=now+2.6;roomTone.play('page');
            line(lin,text.snub,2.55,fresh?notice:crowd);
          });
          roomTone.play('fabric');
        },71),64);
      });
    },47);
  }
  function notice(){
    passAt=now;set('pastBag');
    walk(you,114,263,()=>face(you,lin),47);
    walk(cat,176,282,()=>{
      let i=0;
      function nextLine(){
        if(i<text.tail.length){
          const [who,words,seconds]=text.tail[i++];
          line(who,words,seconds,nextLine);return;
        }
        roomTone.play('fabric');
        set('stroke',1.34,()=>line(lin,text.age,3.1,()=>{
          set('leanIn');walk(cat,185,296,()=>{orient(cat,-1,0);crowd()},36);
        }));
      }
      nextLine();
    },14);
  }
  function crowd(){
    visit.greeted=true;
    set('bag',1.36,()=>guest?lines(text.bed,meal):meal());
  }
  function meal(){
    set('meal');showAnswers([[guest?text.putAway:text.serve,serve]]);
  }
  function serve(){
    set('carry');serving=now;roomTone.play('page');
    walk(cat,311,329,()=>walk(cat,350,291,()=>orient(cat,1,0),84),129);
    // She slips past on the far side of the rug while he carries dinner.
    walk(lin,263,225,()=>walk(lin,guest?490:551,248,()=>{
      orient(lin,1,0);lin.pose=2;lin.reach=now+2;
      washing=now;roomTone.play(guest?'door':'rinse');
    },110),90);
    walk(you,206,302,()=>walk(you,448,274,()=>{
      orient(you,1,0);you.pose=2;you.reach=now+1.15;
      tableAt=now;set('clear',1.12,()=>{
        visit.served=true;roomTone.play('page');
        set('serve',1.66,()=>{
          clock.textContent=text.dinner;
          if(guest){
            walk(lin,510,263,()=>{
              face(lin,you);face(you,lin);roomTone.play('door');
              lines(text.water,ready);
            },69);
            set('dry');return;
          }
          walk(lin,510,263,()=>{
            orient(lin,-1,0);face(you,lin);set('place',.52,ready);
          },69);
          set('dry');roomTone.play('fabric');
        });
      });
    },102),92);
  }
  function ready(){
    lin.pose=you.pose=0;visit.washed=true;
    if(session.frame>=session.drinkFrame){home=fridayDrinks();return}
    set('ready');
    showAnswers([[reunionText.visit.legacy,()=>{hide();openHistory('bookmark')}]]);
  }
  function tick(dt){
    if(beat==='ready'&&session.frame>=session.drinkFrame){home=fridayDrinks();return}
    if(next&&now>=due)next();
    if(home?.tick!==tick)return;
    for(const a of actors)updateActor(a,dt);
  }
  function tap(x,y){
    if(beat==='meal'&&((x>=67&&x<=245&&y>184&&y<322)||(x>400&&x<575&&y>215&&y<330)))serve();
  }
  function key(code){
    if(!directions.includes(code)&&!answers.hidden)answers.firstElementChild?.click();
  }
  function framing(){
    if(area==='entry'){
      const f=step(start,1.3,2.8),leave=step(carry,.45,1.8);
      return [383-116*f-89*leave,206+19*leave,491,334+66*(1-leave)+42*step(start,.52,1.02)*(1-f)];
    }
    if(serving!==null){
      const f=step(serving,0,3.4),late=step(serving,5.26,1.37);
      return [187+282*f-12*late,237-46*f+14*late,326+169*f-42*late,211+106*f];
    }
    const f=step(settled,2.4,1.35);
    const entry=fresh?1-step(passAt,0,1.12):0;
    return [207-20*f-15*entry,218+19*f,428-102*f,292-81*f+72*entry];
  }
  function render(dt){
    visitCamera(dt,framing());
    const t=decreased.matches?1:now;
    if(area==='entry')entryArt(t);
    else roomArt(t);
    hover.hidden=true;canvas.style.cursor=beat==='meal'?'pointer':'default';present();
  }
  function entryArt(t){
    c.drawImage(art.inside,0,0);drawFoyerTowel(false);
    const red=step(start,1.45,.65),blue=step(hang,0,.94);
    const down=step(start,.72,.72),up=step(carry,0,.7);
    const coat=step(carry,2.2,.72);
    rect('#442337',196,177,10,6);rect('#f8bf79',197,177,7,3);
    if(coat)drawCoat(200,230-50*coat,.72+.28*coat);
    function umbrella(girl){
      const a=girl?lin:you,p=girl?blue:red,sign=girl?-1:1;
      const x=mix(a.x+sign*12,girl?(guest?240:147):598,p),y=mix(a.y-2,311,p);
      c.save();c.translate(round(x),round(y));c.scale(.91+.09*p,.66+(guest?.1:.34)*p);
      foldedUmbrella(0,0,sign*mix(.16,.09,p),girl);c.restore();
    }
    if(red===1)umbrella(false);
    if(blue===1)umbrella(true);
    for(const a of [you,lin]){
      pool(a.x,a.y,37,7,'#291328bf');
      c.save();c.translate(round(a.x),round(a.y));c.scale(1.38,1.38);
      c.translate(-round(a.x),-round(a.y));drawPerson(a,t);c.restore();
    }
    if(red<1)umbrella(false);
    if(blue<1)umbrella(true);
    if(shoes!==null){
      for(let i=0;i<2;i++){
        const p=step(shoes,.38+i*.36,.42);
        if(p){
          const x=254+17*i,y=321;
          c.save();c.globalAlpha=p;
          rect('#241a30',x,y,16,9);rect('#241a30',x+2,y-6,10,9);
          rect('#97513d',x+2,y+1,12,5);rect('#b86d46',x+3,y-4,8,6);
          rect('#472433',x+4,y-3,6,3);rect('#ffcf85',x+9,y+2,4,1);
          rect('#ffe0a6',x+1,y+6,14,1);
          c.restore();
        }
      }
    }
    for(const fish of [true,false]){
      const side=fish?-1:1;
      const x=mix(mix(lin.x+25*side,277+25*side,down),(fish?lin.x:you.x)-23,up);
      const y=mix(mix(lin.y-60,274,down),(fish?lin.y:you.y)-60,up);
      c.save();c.translate(round(x),round(y));c.scale(1.38,1.38);visitBag(0,0,fish,guest);c.restore();
    }
  }
  function roomArt(t){
    const evening=step(serving,2.6,3.7);
    visitRoom(t,evening);
    if(guest&&washing!==null&&beat!=='line'&&beat!=='dry'){
      c.drawImage(art.cold,503,49);pool(540,167,100,126,'#9eddff35');
    }
    const clear=step(tableAt,0,1.02),served=step(tableAt,1.12,1.47);
    const lift=step(serving,0,.69);
    const rub=beat==='rub'?sin(age()*5)*4:0;
    const bagX=mix(lin.x-19,150,step(settled,0,.57))+rub;
    const bagY=mix(lin.y-43,243,step(settled,0,.57));
    for(const a of [you,lin]){
      pool(a.x,a.y,27,6,'#221328ae');drawPerson(a,t);
    }
    if(washing!==null&&now-washing<1.92&&!guest){runningWater(t);stageCue('wash')}
    if(served<.64){
      c.save();c.globalAlpha=1-easeInOut(served/.64);
      visitBag(you.x+19, you.y-42+15*clear,false,guest);c.restore();
    }
    visitBag(bagX,bagY,true);
    if(beat==='sniff')stageCue('sniff');
    if(beat!=='enter'&&beat!=='rustle'){
      const peek=beat==='peek'?easeInOut(age()/.78):1;
      const dip=beat==='bag'?easeInOut(age()/.54):beat==='meal'?1:serving===null?0:1-lift;
      const x=cat.x+rub-8*dip,y=cat.y+round(11*(1-peek));
      let frame=cat.move?Math.floor(cat.walk)%4:sin(t*3)>.48?11:1;
      if(beat==='sniff')frame=sin(age()*10)>.3?5:1;
      if(beat==='rub'||beat==='stroke')frame=5;
      if(dip>.27)frame=dip>.78&&sin(t*4)<.58?13:12;
      if(beat==='peek'||beat==='emerge'){
        c.save();c.beginPath();c.rect(0,217,640,143);c.clip();
      }
      pool(x,cat.y,32,5,'#221126a6');
      c.save();c.translate(round(x),round(y));c.scale(1,.45+.55*peek);
      drawAdult(0,0,cat.dir,frame);c.restore();
      if(beat==='stroke')stageCue('pet');
      if(beat==='peek'||beat==='emerge')c.restore();
      if(dip>.5){
        rect('#e9af6f',bagX-11,256,21,9);
        rect('#863d39',bagX-6,262,9,4);rect('#924c43',bagX-8,260,2,8);
        rect('#7f4136',bagX-12,256,25,2);rect('#ffcb88',bagX-12,255,24,2);
        rect('#663537',bagX+8,254,9,6);rect('#fff2c6',bagX+9,254,7,4);
      }
    }
    visitTable(clear,served);
  }
  if(['lap','cat-photo','repair','rewind','supper','bakery','map','route'].includes(preview)){
    Object.assign(visit,{greeted:true,served:true,washed:true,drink:'yellow',cap:'table'});
    game.heardRecord=preview!=='cat-photo';
    you=actor(252,265,1);lin=actor(388,265,-1);cat=actor(370,315,1);
    you.pose=lin.pose=6;actors=[you,lin,cat];
    return catEvening(preview);
  }
  if(['drinks','cap','torch'].includes(preview)){
    Object.assign(visit,{greeted:true,served:true,washed:true});
    you=actor(448,274,1);lin=actor(510,263,-1);cat=actor(350,291,1);
    actors=[you,lin,cat];
    return fridayDrinks(preview);
  }
  if(preview==='visit-entry')foyer();
  else{
    room();
    if(preview==='visit-meal'){
      Object.assign(lin,actor(196,270,1),{pose:6});
      Object.assign(you,actor(114,263,1));Object.assign(cat,actor(185,296,-1));
      settled=now-3;visit.greeted=true;meal();
    }
  }
  return {tick,render,tap,key,get speaking(){return canSkipLine()},get blocked(){return !answers.hidden}};
}

function visitCamera(dt,frame){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
  const [x,y,width,min]=frame,ease=decreased.matches||dt>1?1:1-Math.exp(-dt*7);
  cam.w+=(Math.max(min,Math.min(width,width*ratio/1.52))-cam.w)*ease;cam.h=cam.w/ratio;
  cam.x=clamp(cam.x+(x-cam.x)*ease,cam.w/2,640-cam.w/2);
  cam.y=cam.h>360?180:clamp(cam.y+(y-cam.y)*ease,cam.h/2,360-cam.h/2);
}

function visitRoom(t,evening){
  city(t,true);lateWindow(t);
  c.save();c.beginPath();c.rect(163,0,322,145);c.clip();
  rect('rgba(250,150,131,'+(.19*(1-evening))+')',164,0,320,145);
  c.globalAlpha=.34*evening;
  c.drawImage(art.room,174,85,281,139,193,11,258,124);
  if(evening){
    c.translate(358,108);c.scale(.64,.64);c.translate(-(you.x+lin.x)/2,-269);
    drawPerson(you,t);drawPerson(lin,t);
  }
  c.restore();
  c.drawImage(art.room,0,0);drawBedroom(t);
  foldingChair();oldCushion(game.bed);foodBowl(284,284,0);
  drawCoat(124,88,.8);
  pool(202,122,73,51,'#ffb83829');
  // Short shelf to the right of the fridge.
  rect('#321d2b',570,100,53,39);rect('#ae7653',571,101,51,36);
  rect('#ebbb87',572,102,48,3);rect('#462539',573,106,37,28);
  rect('#2b2232',575,108,33,24);rect('#efdbbb',612,106,5,6);
  rect('#78443c',612,119,5,8);rect('#e1b787',608,110,2,17);
  // The washstand projects from the wall beside the refrigerator.
  rect('#2e1d30',568,204,40,36);rect('#653739',570,209,36,28);
  rect('#945243',572,214,32,21);rect('#703a38',587,214,2,21);
  rect('#ecb075',581,218,4,2);rect('#ecb075',591,218,4,2);
  rect('#2c2135',565,199,45,13);rect('#a99690',566,202,43,7);
  rect('#ffdfae',566,199,43,5);rect('#857477',570,199,33,3);
  rect('#4e4050',595,182,6,19);rect('#b8b9b6',596,183,3,17);
  rect('#4e4050',580,179,19,6);rect('#ead3af',580,180,19,3);
  rect('#bab2a4',579,181,4,6);rect('#ffcc78',600,194,5,4);
}
function runningWater(t){
  for(let i=0;i<5;i++)rect('#a2e6ef',580+i%2,185+(i*3+t*33)%14,1,4);
  for(let i=0;i<4;i++)rect('#e7f7ff',575+(i*4)%11,198-(i+t*6)%5,2,1);
}
function visitTable(clear,served,removeBowl=false){
  if(!clear){c.drawImage(art.near,0,0);return}
  // Leave the foreground plants and legs intact. Slide yesterday's books
  // and mugs to the ends rather than dissolving them through the food.
  c.drawImage(art.near,0,0,426,360,0,0,426,360);
  c.drawImage(art.near,547,0,93,360,547,0,93,360);
  c.drawImage(art.near,426,301,121,59,426,301,121,59);
  rect('#b57249',426,278,121,23);rect('#f8b568',426,279,121,1);
  for(let i=0;i<32;i++)rect(i%2?'#a16347':'#ce8054',426+(19*i)%107,281+i*7%19,12,1);
  function slide(x,y,w,h,dx,dy){
    c.drawImage(art.near,x,y,w,h,round(x+dx*clear),round(y+dy*clear),w,h);
  }
  slide(448,287,23,14,-25,-3);slide(429,275,29,12,-10,0);
  slide(514,293,18,6,16,0);slide(528,261,18,29,12,0);
  slide(504,276,12,8,26,0);slide(478,286,12,10,58,-2);
  for(const [j,x] of [452,514].entries()){
    if(j===1&&removeBowl)continue;
    const u=easeInOut((served-.35*j)/.59);
    if(!u)continue;
    c.save();c.translate(round(466+(x-466)*u),round(294-32*(1-u)));c.globalAlpha=Math.min(1,u*4);
    if(game.visit.guest&&!game.visit.dining){
      // The two orders stay packed until somebody suggests eating here.
      rect('#442638',-14,-17,28,20);rect('#c88051',-13,-16,26,18);
      rect('#efb875',-12,-14,21,14);rect('#ffe4aa',-13,-17,26,3);
      rect('#903f35',-8,-11,10,6);rect('#fff0b5',-6,-9,6,2);
      if(j===1)rect('#597568',6,-16,3,14);
    }else supperBowl(0,0);
    c.restore();
  }
}
function supperBowl(x,y){
  c.save();c.translate(round(x),round(y));
  rect('#693b38',-14,-2,28,6);rect('#ece0cd',-13,-7,26,9);
  rect('#abb2ba',-12,0,24,3);rect('#fff5d5',-15,-10,30,5);
  rect('#c47738',-12,-9,24,3);
  for(let i=0;i<6;i++)rect(i%3?'#ffd874':'#627249',-10+i*4,-9+i%2,3,2);
  c.restore();
}
