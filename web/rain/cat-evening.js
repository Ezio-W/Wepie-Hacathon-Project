'use strict';

// 06.4. A photo is a small, deterministic in-game composition, not a
// screenshot of the browser. The album and later messages can redraw the
// exact crop from the journal even after a resize or a cold reload.
function drawCatPhoto(ctx,x,y,size,expression){
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(size/108,size/108);
  ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(0,0,108,108);ctx.clip();
  ctx.fillStyle='#30263e';ctx.fillRect(0,0,108,108);
  ctx.drawImage(art.city,128-273,-125);ctx.drawImage(art.room,-273,-125);
  ctx.drawImage(art.friday,22*64,5*64,64,64,-10,-21,128,128);
  const frame=expression==='yawn'?18:17;
  ctx.drawImage(art.adult,frame*40,40,40,40,14,25,80,80);
  ctx.restore();
}
function catEvening(preview='lap'){
  const v=game.visit,text=visitText;
  const clock=$('clock');clock.hidden=false;
  let beat,since,due,next,focus=-1;
  let jump=null,hop=null,lap=false,shot=null,phone=null,cover=null;
  let bowl=null,oven=null,bottle=null,cold=null,note=null,receive=null,fold=null;
  let phoneBack=null,film=null,fitted=null,filmFade=null,unfold=null,putDown=null;
  let mapView='',paperFade=null,writing=null,pen=null;
  const age=()=>now-since;
  const step=(at,delay,span)=>at===null?0:easeInOut((now-at-delay)/span);
  const mix=(a,b,u)=>a+(b-a)*u;
  function set(id,seconds=Infinity,done=null){
    beat=id;since=now;due=now+seconds;next=done;
    hide();focus=-1;keys.clear();pointer=mouse=null;cam.manual=0;
  }
  function label(place,controls,time){
    game.place=$('pauseTitle').textContent=place;clock.textContent=time;
    $('controls').textContent=controls;canvas.setAttribute('aria-label',controls);
  }
  function lines(script,done,i=0){
    if(i===script.length){done();return}
    const [name,words,seconds]=script[i],more=()=>lines(script,done,i+1);
    set('line',seconds+.18,more);say(name,words,seconds);setLineAdvance(more);
  }
  function arm(a,seconds){
    a.pose=2;a.reach=now+seconds-.5;
  }
  function sit(){
    label(text.lap,text.lapControls,text.lapClock);
    set('sit');
    walk(you,236,253,()=>face(you,lin),59);
    walk(lin,327,228,()=>{
      face(lin,you);posture(lin,7);roomTone.play('fabric');
      set('settle',.68,()=>{
        set('idle',5.4,approach);
        announce(v.guest?text.errands:text.lapHint,5.4);
      });
    },71);
  }
  const spots=[
    {id:'sticks',x:475,y:296,label:text.sticks},
    {id:'vinyl',x:434,y:145,label:text.vinyl},
    {id:'watch',x:297,y:89,label:text.watch},
    {id:'cold',x:534,y:123,label:text.cold}
  ];
  function spot(x,y){
    if(x>180&&x<402&&y>2&&y<138)return spots[2];
    if(x>=402&&x<=476&&y>=103&&y<=215)return spots[1];
    if(!v.guest&&beat==='idle'&&x>=410&&x<=566&&y>=242&&y<=327)return spots[0];
    if(beat==='free'&&((x>=496&&x<=580&&y>=40&&y<=224)||
       (x>477&&x<517&&y>=239&&y<310)))return spots[3];
  }
  // These little errands are optional. Even if nobody touches the room,
  // the cat will decide for itself when to climb onto her lap.
  function errand(id){
    set(id);
    if(id==='watch'){
      walk(you,256,229,()=>{
        orient(you,0,-1);v.byWindow=true;roomTone.play('rain');
        set('rain',1.18,approach);
      },87);
      return;
    }
    const sticks=id==='sticks';
    walk(you,sticks?430:466,sticks?274:235,()=>{
      orient(you,sticks?1:-1,0);arm(you,1.08);
      if(sticks){
        v.sticks=true;roomTone.play('tap');
      }else{
        cover=now;roomTone.play('page');
      }
      set('touch',1.38,()=>{
        cover=null;you.pose=0;face(you,lin);approach();
      });
    },112);
  }
  function approach(){
    set('approach');roomTone.play('paws');
    walk(cat,360,256,()=>{
      orient(cat,-1,0);
      set('look',.57,()=>{
        jump=now;roomTone.play('fabric');
        set('jump',.56,()=>{
          cat.x=327;cat.y=219;
          set('turn',2.24,()=>{
            lap=true;cat.dir=-1;roomTone.play('fabric');
            set('nest',.89,()=>lines(text.askPhoto,raise));
          });
        });
      });
    },86);
  }
  function raise(){
    phone=now;face(you,lin);arm(you,Infinity);roomTone.play('fabric');
    set('raise',.7,camera);
  }
  function camera(){
    label(text.camera,text.photoControls,text.lapClock);
    set('camera');showAnswers([[text.snap,snap]]);
  }
  function expression(){
    return v.catPhoto||(age()<2.35?'squint':'yawn');
  }
  function snap(){
    v.catPhoto=expression();shot=now;roomTone.play('shutter');
    set('still',1.29,()=>{
      label(text.lap,text.lapControls,text.lapClock);set('show');
      const side=you.x<lin.x?-1:1;
      walk(you,v.byWindow?256:lin.x+side*63,v.byWindow?229:240,()=>{
        face(you,lin);arm(you,Infinity);
        set('lean',.68,()=>lines(text[v.catPhoto],afterPhoto));
      },94);
    });
  }
  function afterPhoto(){
    if(session.frame<session.fridayFrame){leaveLap();return}
    phoneBack=now;roomTone.play('fabric');
    set('returnPhone',.83,()=>{
      phone=null;you.pose=0;
      lines(text.evenings,()=>set('pause',1.36,()=>lines([['薇π',text.showMe,2.4]],pickup)));
    });
  }
  function pickup(){
    label(text.repair,text.repairControls,text.repairClock);
    set('pickup');showAnswers([[text.pickup,playFilm]]);
  }
  function playFilm(){
    arm(you,Infinity);phone=now;roomTone.play('fabric');
    set('raiseFilm',.66,()=>{
      film=now;v.video=0;roomTone.play('click');
      set('watching',2.76,()=>lines(text.gear,()=>{
        fitted=now;set('fitting',3.2,()=>lines(text.wrong,rewind));
      }));
    });
  }
  function rewind(){
    set('rewind');v.video=100;
    showAnswers([[text.rewind,()=>trace(0)]]);
  }
  function replayGear(){
    v.rewound=true;roomTone.play('click');
    const shared=v.guest&&session.frame>=session.sharedEveningFrame;
    const lower=()=>{filmFade=now;set('lower',.59,()=>{film=null;leaveLap()})};
    set('backwards',.83,()=>{
      set('again',2.65,()=>lines(text.reversed,()=>{
        if(!shared){lower();return}
        filmFade=now;
        set('findRadio',1.3,()=>{
          film=null;lines(text.anotherVideo,lower);
        });
      }));
    });
  }
  function playhead(){
    if(beat==='backwards')return mix(v.video/100,.38,easeInOut(age()/.83));
    if(beat==='again')return mix(.38,.86,easeInOut(age()/2.65));
    if(v.rewound)return .86;
    if(beat==='rewind')return v.video/100;
    return .43*step(film,0,2.75)+.57*step(fitted,0,3.15);
  }
  function leaveLap(){
    phone=null;you.pose=0;hop=now;lap=false;roomTone.play('fabric');
    // Give her the near side of the table if the photographer stood there.
    if(you.x>lin.x)walk(you,240,258,()=>face(you,lin),108);
    else if(v.byWindow)orient(you,0,-1);
    set('hop',.62,()=>{
      cat.x=355;cat.y=271;
      walk(cat,355,304,()=>orient(cat,1,0),76);
      set('stand',.65,heat);
    });
  }
  function heat(){
    label(text.supper,text.supperControls,text.supperClock);
    if(v.guest){
      set('getUp');
      walk(lin,393,251,()=>{face(lin,you);free()},75);
      return;
    }
    set('heat');
    walk(lin,477,268,()=>{
      orient(lin,1,0);arm(lin,1);bowl=now;roomTone.play('tap');
      set('lift',.79,()=>{
        set('carry');
        walk(lin,549,226,()=>{
          orient(lin,1,0);arm(lin,1);oven=now;
          set('in',.71,()=>{
            roomTone.play('reheat');
            set('warm',1.77,()=>{
              roomTone.play('door');v.heated=true;lin.pose=0;face(lin,you);
              free();
            });
          });
        },78);
      });
    },91);
  }
  function free(){
    set('free');
    const options=[];
    if(!v.turned)options.push([text.vinyl,flip]);
    if(!v.chilled)options.push([text.cold,chill]);
    if(v.atRain){
      if(v.byWindow){bakery();return}
      options.push([v.guest?text.point:text.beside,join]);
    }else{
      // She goes to the window even if he stays with the dishes.
      due=now+5.5;next=windowSide;
    }
    if(options.length)showAnswers(options);
    else windowSide();
  }
  function flip(){
    v.atRain=false;set('record');
    walk(lin,466,231,()=>{
      orient(lin,-1,0);arm(lin,Infinity);cover=now;roomTone.play('page');
      set('flip',1.23,()=>{
        function back(){
          v.turned=true;cover=null;lin.pose=0;free();
        }
        if(game.heardRecord)lines(text.otherSide,back);
        else set('sleeve',.82,back);
      });
    },86);
  }
  function chill(){
    if(v.guest){
      set('putAway');
      walk(you,481,250,()=>{
        orient(you,1,0);roomTone.play('door');cold=now;
        set('shelf',1.15,()=>{
          roomTone.play('door');v.chilled=true;v.byWindow=false;
          walk(you,250,251,()=>{face(you,lin);free()},97);set('back');
        });
      },98);
      return;
    }
    v.atRain=false;set('fridge');
    walk(lin,466,268,()=>{
      orient(lin,1,0);arm(lin,1);bottle=now;roomTone.play('tap');
      set('liftDrink',.68,()=>{
        set('toFridge');
        walk(lin,493,225,()=>{
          orient(lin,1,0);arm(lin,2.1);cold=now;roomTone.play('door');
          set('shelf',2.12,()=>{
            lin.pose=0;v.chilled=true;roomTone.play('door');free();
          });
        },62);
      });
    },86);
  }
  function windowSide(){
    set('window');
    walk(lin,326,228,()=>{
      orient(lin,0,-1);roomTone.play('rain');v.atRain=true;
      set('listen',.82,free);
    },84);
  }
  function join(){
    set('join');
    walk(you,256,229,()=>{
      orient(you,0,-1);v.byWindow=true;
      set('beside',.74,bakery);
    },79);
  }
  function bakery(){
    label(text.rain,text.windowControls,text.supperClock);
    lines(text.bakery,()=>{
      face(you,lin);face(lin,you);arm(lin,Infinity);roomTone.play('page');note=now;
      set('unfold',.89,()=>lines(text.asked,()=>{
        set('note');showAnswers([[text.takeNote,take]]);
      }));
    });
  }
  function take(){
    v.housingNote=true;receive=now;arm(you,Infinity);roomTone.play('page');
    const fresh=session.frame>=session.fridayFrame;
    if(fresh){unfold=now+.35;mapView='read'}
    set('pass',fresh?3.6:1.14,()=>{
      lin.pose=0;
      if(fresh){
        paperFade=now;
        if(v.guest){set('read',.58,()=>lines(text.flat,reread));return}
        set('read',.58,()=>lines(text.stay,()=>{
          set('look',.84,()=>{
            const aside=v.cilantro?[['薇π',text.herb,2.8]]:[];
            lines([...text.look,...aside],reread);
          });
        }));
        return;
      }
      lines(text.tomorrow,()=>{
        fold=now;roomTone.play('page');set('fold',.88,finish);
      });
    });
  }
  function reread(){
    label(text.map,text.drawHint,text.mapClock);
    set('reread');showAnswers([[text.reread,readMap]]);
  }
  function readMap(){
    roomTone.play('page');unfold=now;paperFade=null;mapView='read';
    set('unfold',.73,()=>lines(text.detour.slice(0,2),()=>{
      mapView='wrong';
      lines(text.detour.slice(2),()=>{
        paperFade=now;set('down',.56,toTable);
      });
    }));
  }
  function toTable(){
    note=null;set('toTable');
    // Echo the box and scarf from the first evening, without a flashback.
    walk(cat,313,310,()=>orient(cat,1,0),46);
    walk(lin,445,255,()=>face(lin,{x:394}),78);
    walk(you,338,273,()=>{
      face(you,{x:394});posture(you,6);roomTone.play('page');
      putDown=now;
      set('layFlat',.87,()=>{
        set('pen');showAnswers([[text.pen,takePen]]);
      });
    },66);
  }
  function takePen(){
    pen=now;roomTone.play('fabric');set('penUp',.84,startRoute);
  }
  function startRoute(){
    mapView='trace';unfold=now;paperFade=null;v.route=0;
    set('trace');showAnswers([[text.trace,()=>trace(100)]]);
  }
  function tracing(){return beat==='rewind'||beat==='trace'}
  function trace(value){
    if(!tracing())return;
    const back=beat==='rewind';
    const n=clamp(round(value),0,100);
    if(back){
      if(n===v.video)return;
      // Keep the release position on the same side of the flip for a
      // smooth rewind even when the player taps all the way to the left.
      if(n<=45){replayGear();return}
      v.video=n;
    }else if(n>v.route){
      if(n<97){v.route=n;return}
      writing=now;roomTone.play('pencil');
      const shared=v.guest&&session.frame>=session.sharedEveningFrame;
      set('ink',.35+1.12*(1-v.route/100),()=>{
        v.route=100;mapView='done';
        lines(text.directions.slice(0,3),()=>{
          paperFade=now;set('widen',.6,()=>lines(text.directions.slice(3),()=>{
            set('watchHim',1.87,()=>{face(you,lin);lines(shared?text.bread:text.quiet,pocket)});
          }));
        });
      });
    }
  }
  function tracePoint(x,y){
    const [u,w]=detailPoint(x,y);
    const n=beat==='rewind'?(w>27&&w<79?round((u+101)/2.02):null):routeNear(u,w);
    if(n===null)return;
    const value=clamp(n,0,100);
    if(beat==='rewind'?value===v.video:value<=v.route)return;
    logAction('trace',value);trace(value);
  }
  function pocket(){
    fold=now;roomTone.play('page');arm(lin,1.2);
    set('pocket',1.28,()=>{
      lin.pose=0;v.pocketed=true;lines([['薇π',text.early,2.86]],finish);
    });
  }
  function finish(){
    if(session.frame>=session.albumFrame){home=fridayAlbum();return}
    posture(you,0);set('ready');
    showAnswers([[reunionText.visit.legacy,()=>{hide();openHistory('bookmark')}]]);
  }
  function tick(dt){
    if(beat==='ready'&&session.frame>=session.albumFrame){home=fridayAlbum();return}
    if(next&&now>=due)next();
    if(home?.tick!==tick)return;
    for(const a of actors)updateActor(a,dt);
  }
  function tap(x,y){
    if(beat==='camera'){snap();return}
    if(beat==='pickup'&&abs(x-you.x)<58&&abs(y-you.y+48)<60){playFilm();return}
    if(beat==='reread'&&abs(x-285)<53&&abs(y-184)<48){readMap();return}
    if(beat==='pen'&&abs(x-430)<36&&abs(y-284)<36){takePen();return}
    if(beat==='note'&&abs(x-292)<60&&abs(y-183)<55){take();return}
    if(beat==='free'&&v.atRain&&x>196&&x<374&&y>86&&y<261){join();return}
    const item=spot(x,y);
    if(!item)return;
    if(beat==='idle')errand(item.id);
    else if(beat==='free'){
      if(item.id==='cold'&&!v.chilled)chill();
      if(item.id==='vinyl'&&!v.turned)flip();
      if(item.id==='watch'){if(v.atRain)join();else windowSide()}
    }
  }
  function key(code){
    if(tracing()&&directions.includes(code)){
      const d=['KeyA','ArrowLeft','KeyW','ArrowUp'].includes(code)?-1:1;
      trace(beat==='rewind'?v.video+d*15:v.route+d*20);return;
    }
    if(beat==='idle'){
      if(directions.includes(code)){
        const d=['KeyA','ArrowLeft','KeyW','ArrowUp'].includes(code)?-1:1;
        focus=v.guest?1+((Math.max(focus,1)-1+d+2)%2):(Math.max(focus,0)+d+3)%3;mouse=null;
      }else errand(spots[Math.max(focus,v.guest?1:0)].id);
    }else if(!directions.includes(code)&&!answers.hidden)answers.firstElementChild?.click();
  }
  function framing(){
    if(putDown!==null)return [397,230,354,226];
    if(beat==='toTable')return [350,185,440,288];
    if(note!==null)return [291,173,286,193];
    if(v.byWindow&&v.atRain)return [292,141,401,249];
    if(beat==='window'||v.atRain)return [Math.max(337,lin.x-40),152,493,367];
    if(v.heated||v.guest&&hop!==null)return [400,177,537,423];
    if(bowl!==null||beat==='heat')return [clamp(lin.x,360,493),193,448,279];
    if(hop!==null)return [326,205,351,262];
    if(lap){
      const wide=abs(you.x-lin.x)>100;
      return [(you.x+lin.x)/2,190,wide?388:291,wide?247:180];
    }
    if(beat==='turn'||beat==='jump'||beat==='look')return [327,205,287,224];
    return [364,179,501,375];
  }
  function render(dt){
    visitCamera(dt,framing());
    const t=decreased.matches?1:now;
    visitRoom(t,1);visitBag(150,243,true);
    kitchen();
    for(const a of [lin,you]){
      pool(a.x,a.y,27,6,'#221328ae');
      if(a===lin&&lap){
        c.drawImage(art.friday,22*64,5*64,64,64,263,104,128,128);
      }else drawPerson(a,t);
    }
    if(phone!==null)handset();
    if(beat==='findRadio')stageCue('findRadio');
    drawPet(t);visitTable(1,1,!v.guest&&bowl!==null);
    dinner();
    if(beat==='toTable'){
      const x=you.x+17,y=you.y-46;
      rect('#8e503c',x,y,18,12);rect('#ffdfa2',x,y-1,18,11);
      rect('#d39570',x+8,y-1,1,11);
    }
    if(putDown!==null)paperOnTable(t);
    if(note!==null){
      const u=step(note,0,.68),p=step(receive,0,.35);
      const tuck=step(fold,.28,.53);
      const x=round(314-13*u-21*p-14*tuck),y=round(192-18*u+6*p+9*tuck);
      rect('#a6624c',x-8,y,17,12);rect('#ffdda5',x-8,y-2,16,12);
      rect('#d39570',x,y-2,1,12);rect('#6e5970',x-5,y+2,8,1);
    }
    present();hover.hidden=true;
    let active=null;
    if(beat==='idle'||beat==='free'){
      if(mouse&&!pointer){
        const p=project(mouse.x,mouse.y);
        active=spot(p.x,p.y);
      }else if(focus>=0)active=spots[focus];
      if(beat==='free'&&active&&((active.id==='cold'&&v.chilled)||(active.id==='vinyl'&&v.turned)))active=null;
      if(active){
        hover.hidden=false;hover.textContent=active.label;position(hover,active.x,active.y-18);
      }
    }
    canvas.style.cursor=tracing()?'crosshair':active||['camera','pen','pickup','reread'].includes(beat)?'pointer':'default';
    if(beat==='camera'||beat==='still')viewfinder();
    if(film!==null)repairFilm(playhead(),beat==='rewind',step(film,0,.46)-step(filmFade,0,.52));
    if(mapView){
      const u=step(unfold,0,.49)-step(paperFade,0,.51);
      const p=(v.route??0)/100;
      if(u>0)routeCard(beat==='ink'?mix(p,1,step(writing,0,due-writing)):p,mapView,u);
    }else if(receive!==null)housingCard(step(receive,.35,.54)-step(fold,0,.58));
  }
  function paperOnTable(t){
    const f=step(putDown,0,.56),p=step(fold,.28,.86);
    // He borrows a hardback from the low table as a writing surface.
    const book=round(428-67*f);
    pool(book+30,277,39,10,'#31152b82');
    rect('#362438',book,259,60,27);rect('#486070',book+1,260,58,24);
    rect('#e7b57e',book+3,281,56,3);rect('#789499',book+3,260,3,21);
    if(!v.pocketed){
      const x=round(mix(361,394,f)+p*40),y=round(mix(233,271,f)-p*55);
      const w=round(9+13*f-p*15);
      rect('#774337',x-w,y-8,2*w,18);rect('#ffd9a1',x-w,y-10,2*w,18);
      rect('#f7c887',x-1,y-10,2,18);
      if(!p&&f>.65){
        rect('#675066',x-16,y,13,1);rect('#675066',x-4,y-5,2,6);rect('#675066',x-3,y-6,12,1);
        if(v.route===100)rect('#b44642',x-3,y+1,17,2);
      }
    }
    const reach=step(pen,0,.79),rest=step(paperFade,0,.5)*Number(v.route===100);
    const px=round(432-68*reach+11*rest),py=round(283-47*reach+24*rest-10*sin(reach*Math.PI));
    if(beat==='pen')pool(px,py+7,22,15,'rgba(255,216,126,'+(.65+.2*sin(t*3))+')');
    c.save();c.translate(px,py);c.rotate(.68);
    if(reach<.02)rect('#31192875',0,-12,5,27);
    c.translate(0,16);c.scale(.78,.82);drawRoutePencil(c);
    c.restore();
  }
  function drawPet(t){
    if(lap){
      const f=shot===null?(sin(t*3)>.31?17:16):v.catPhoto==='yawn'&&now-shot<1.94?18:17;
      drawAdult(327,222,-1,f);return;
    }
    if(beat==='turn'){
      const turn=age()*Math.PI*4/2.24;
      drawAdult(327+12*sin(turn),217+4*Math.cos(turn),Math.cos(turn)<0?-1:1,Math.floor(age()*8)%4);
      return;
    }
    if(beat==='jump'||beat==='hop'){
      const up=beat==='jump',f=up?step(jump,0,.56):step(hop,0,.62);
      const x=up?mix(360,327,f):mix(327,355,f),y=up?mix(256,219,f):mix(219,271,f);
      drawAdult(x,y-(decreased.matches?0:22*sin(Math.PI*f)),up?-1:1,2);return;
    }
    pool(cat.x,cat.y,28,6,'#221328a1');
    const curled=putDown!==null&&now-putDown>.3;
    drawAdult(cat.x,cat.y,cat.dir,cat.move?Math.floor(cat.walk)%4:curled?31+Number(sin(t*1.6)>.35):hop!==null?14:1);
  }
  function handset(){
    const d=you.dir,back=beat==='returnPhone'?step(phoneBack,0,.78):0;
    const x=you.x+14*d,y=you.y-(you.move?44:44+10*step(phone,0,.55)-15*back);
    rect('#19172c',x-6,y-10,13,21);rect('#8b90a4',x-5,y-9,11,18);
    rect('#333347',x-4,y-8,9,16);rect('#b5edff',x-3,y-7,3,3);
  }
  function viewfinder(){
    const w=canvas.width,h=canvas.height,size=round(Math.min(w*.84,h*.71));
    const x=round((w-size)/2),y=round((h-size)/2-9);
    g.save();
    if(!decreased.matches)g.globalAlpha=beat==='camera'?step(phone,.7,.19):1-step(shot,1.03,.26);
    g.fillStyle='#110c1ce6';g.fillRect(0,0,w,h);
    g.fillStyle='#0c0915';g.fillRect(x-6,y-6,size+12,size+12);
    drawCatPhoto(g,x,y,size,expression());
    if(beat==='camera'){
      for(const a of [-1,1])for(const b of [-1,1]){
        const dx=x+size*(.5+.43*a),dy=y+size*(.5+.43*b);
        g.fillStyle='#fff3dadd';g.fillRect(dx,dy,-a*size*.065,-b*2);g.fillRect(dx,dy,-a*2,-b*size*.065);
      }
    }else{
      const f=step(shot,0,.24);
      g.strokeStyle='#fff2da';g.lineWidth=5;g.strokeRect(x-2,y-2,size+4,size+4);
      if(!decreased.matches){g.fillStyle='rgba(15,9,22,'+(.96*(1-f))+')';g.fillRect(x,y,size,size)}
    }
    g.restore();
  }
  function kitchen(){
    if(!v.guest&&oven!==null&&now-oven>.56){
      if(!v.heated)rect('#e98643',575,108,33,24);
      supperBowl(591,127);
      rect(v.heated?'#251730aa':'#8637384d',575,108,33,24);
      for(let i=0;i<8;i++)rect('#341b334d',576+i*4,108,1,24);
    }
    if(cold!==null&&!v.chilled){
      c.drawImage(art.cold,503,49);pool(540,167,100,126,'#9eddff35');
      const shift=step(cold,0,.67);
      rect('#8f7370',575,73,23,13);
      for(let i=0;i<2;i++){
        const x=580+i*13-shift*10;
        rect('#7f4846',x,75,7,10);rect('#ffc078',x+1,76,3,8);
      }
    }
  }
  function dinner(){
    const warm=step(oven,0,.57),lift=step(bowl,0,.57);
    if(bowl!==null&&warm<1){
      const x=mix(514,lin.x+24,lift),y=mix(294,lin.y-43,lift);
      supperBowl(mix(x,591,warm),mix(y,127,warm));
    }
    if(v.sticks){
      for(const x of [437,501])for(const dy of [0,3]){
        rect('#582f2e',x,299+dy,28,2);rect('#fed596',x,299+dy,27,1);
      }
    }
    soda(469,255,false,0);lid(469,301,false);
    if(v.guest&&!v.chilled){
      const put=step(cold,.16,.4);
      c.save();c.globalAlpha=1-put;soda(497,255,true,0);
      if(put){
        c.globalAlpha=put;soda(590,64,true,0,.6);
        stageCue('chill');
      }
      c.restore();
    }else if(!v.chilled){
      const pick=step(bottle,0,.55),put=step(cold,.72,.89);
      const x=mix(mix(497,lin.x+25,pick),594,put);
      const y=mix(mix(255,lin.y-66,pick),64,put);
      soda(x,y,true,0,1-put*.4);
    }
    lid(421,330);
    if(cover!==null){
      const a=v.heated||beat==='flip'||beat==='sleeve'||beat==='line'?lin:you,f=step(cover,.29,.68);
      c.save();c.translate(round(a.x-26),round(a.y-54));c.scale(Math.max(.08,abs(1-f*2)),1);
      rect('#e7b683',-14,-14,28,28);rect('#28203d',-12,-12,24,24);
      if(f<.5){
        pool(2,-2,8,8,'#ffd284ca');rect('#ffe9aa',0,-7,7,7);
        rect('#797da4',-9,5,18,2);rect('#ededcc',-7,3,4,4);
      }else for(let j=0;j<4;j++)rect('#e6c591',-8,-6+j*4,16-j*2,1);
      c.restore();
    }
  }
  if(preview==='lap')sit();
  else{
    Object.assign(you,actor(236,253,1));Object.assign(lin,actor(327,228,-1),{pose:7});
    Object.assign(cat,actor(327,219,-1));lap=true;
    if(['bakery','map','route'].includes(preview)){
      Object.assign(v,{heated:true,catPhoto:'yawn',atRain:true,turned:true,chilled:true});
      lap=false;bowl=oven=hop=now-6;cat.x=355;cat.y=304;cat.dir=1;
      Object.assign(lin,actor(326,228,-1));orient(lin,0,-1);
      label(text.rain,text.windowControls,text.supperClock);
      if(preview==='bakery')free();
      else{
        Object.assign(you,actor(256,229,1));face(lin,you);arm(you,Infinity);
        v.byWindow=v.housingNote=true;note=receive=now-4;reread();
        if(preview==='route'){
          note=null;putDown=pen=now-2;
          Object.assign(cat,actor(313,310,1));
          Object.assign(you,actor(338,273,1),{pose:6});Object.assign(lin,actor(445,255,-1));
          startRoute();
        }
      }
    }
    else if(preview==='repair'||preview==='rewind'){
      v.catPhoto='squint';you.x=264;you.y=240;pickup();
      if(preview==='rewind'){arm(you,Infinity);film=phone=now-8;rewind()}
    }
    else if(preview==='cat-photo'){arm(you,Infinity);phone=now-1;camera()}
    else{v.catPhoto='squint';leaveLap()}
  }
  return {tick,render,tap,key,trace,detailPoint:tracePoint,get tracing(){return tracing()},
    get speaking(){return canSkipLine()},get blocked(){return !answers.hidden}};
}

// Her own folded directions: the corner, the crossing and the bakery.
// Keep the ink legible even when the pixel stage is letterboxed.
function housingCard(u){
  if(u<=0)return;
  const w=canvas.width,h=canvas.height,scale=Math.min(w*.84/232,h*.49/134);
  g.save();g.globalAlpha=u;
  g.fillStyle='#150c2088';g.fillRect(0,0,w,h);
  g.translate(w/2,h*.41);g.rotate(-.035);g.scale(scale,scale*(.35+.65*u));
  g.fillStyle='#241526b0';g.fillRect(-114,-62,232,136);
  g.fillStyle='#d99d74';g.fillRect(-116,-66,232,134);
  g.fillStyle='#ffdfac';g.fillRect(-116,-67,232,133);
  g.fillStyle='#fff1c8';g.fillRect(-115,-66,229,130);
  for(let i=-2;i<=2;i++){
    g.fillStyle='#93708a24';g.fillRect(-114,16+i*19,226,.8);
  }
  g.fillStyle='#b675492a';g.fillRect(-3,-66,3,130);g.fillRect(-114,6,229,2);
  g.fillStyle='#fffce0';g.fillRect(0,-66,1,130);
  g.fillStyle='#393752';g.textBaseline='middle';g.textAlign='center';
  g.font='bold 17px "Kaiti SC","STKaiti",serif';
  g.fillText(visitText.address,-2,-42);
  function ink(points,color='#40506e',width=1.7){
    g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke();
  }
  ink([[-89,33],[-39,32],[-38,9],[-17,7]],'#647391',2);
  for(let i=0;i<5;i++)ink([[-13+i*5,3],[-12+i*5,11]],'#7f8491',2.4);
  ink([[13,6],[42,5],[42,-1],[60,-1],[55,-5],[60,-1],[56,3]]);
  ink([[-99,30],[-90,21],[-79,30],[-82,30],[-82,39],[-97,39],[-97,30],[-99,30]]);
  ink([[69,14],[69,-5],[94,-5],[94,14],[69,14]]);
  ink([[65,-5],[70,-13],[93,-13],[98,-5],[65,-5]],'#ad5643',2);
  for(let i=0;i<4;i++)ink([[73+i*6,-11],[72+i*6,-6]],'#bc674c',2);
  ink([[75,6],[78,2],[83,1],[88,4],[88,8],[76,8],[75,6]],'#a4573f',1.4);
  ink([[63,17],[68,19],[91,20],[100,15]],'#af4a45');
  for(const [x,y,r] of [[-38,24,14],[70,-5,10],[16,6,5]]){
    const stain=g.createRadialGradient(x,y,0,x,y,r);
    stain.addColorStop(0,'#52679935');stain.addColorStop(1,'#53649300');
    g.fillStyle=stain;g.fillRect(x-r,y-r,2*r,2*r);
  }
  g.restore();
}
