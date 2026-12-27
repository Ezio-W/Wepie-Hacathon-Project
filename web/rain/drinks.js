'use strict';

// The third Friday. Only the player's choice and the path of the lamp
// enter the journal. All prop motion is driven by the same clock as walking.
function fridayDrinks(preview='drinks'){
  const v=game.visit,text=visitText,start=preview==='drinks'?now:now-24;
  const mix=(a,b,u)=>a+(b-a)*u;
  const step=(at,delay,span)=>at===null?0:easeInOut((now-at-delay)/span);
  let beat,due,next,since,chosen=null,pass=null,returned=null,edge=null,roll=null;
  let search=null,found=null,second=null,rollingOut=null,seated=null,exit=null;
  let lamp=356,target=lamp;
  const age=()=>now-since;
  const capX=293;
  const clampBeam=x=>clamp(round(x),224,377);
  function set(id,seconds=Infinity,done=null){
    beat=id;since=now;due=now+seconds;next=done;
    hide();keys.clear();pointer=mouse=null;cam.manual=0;
  }
  function label(place,controls){
    game.place=$('pauseTitle').textContent=place;
    $('controls').textContent=controls;canvas.setAttribute('aria-label',controls);
    $('clock').textContent=text.dinner;$('clock').hidden=false;
  }
  function lines(script,done,i=0){
    if(i===script.length){done();return}
    const [name,words,seconds]=script[i],more=()=>lines(script,done,i+1);
    set('line',seconds+.18,more);say(name,words,seconds);setLineAdvance(more);
  }
  function extend(a,span){
    a.pose=2;a.reach=now+span-.5;
  }
  function offer(){
    label(text.drinks,text.drinkControls);
    walk(you,441,273,()=>face(you,lin),48);
    walk(lin,523,273,()=>{face(lin,you);extend(lin,1.3)},56);
    set('bottles',.97,()=>{
      roomTone.play('tap');
      set('second',.58,()=>{
        roomTone.play('tap');lines(v.guest?text.spare:text.offer,()=>{
          set('pick');showAnswers([[text.yellow,()=>pick('yellow')],[text.white,()=>pick('white')]]);
        });
      });
    });
  }
  function pick(color){
    v.drink=color;chosen=now;
    extend(you,3.4);extend(lin,3.4);
    set('open',.66,()=>{
      roomTone.play('uncap');
      set('open',.34,()=>{
        roomTone.play('uncap');
        if(v.guest){
          set('sip',1.2,()=>{
            lin.pose=you.pose=0;
            lines(color==='yellow'?text.mint:text.taste,exchange);
          });
          return;
        }
        set('toast',.57,()=>{
          roomTone.play('cup');
          set('sip',2.13,()=>{
            lin.pose=you.pose=0;
            lines(color==='yellow'?text.mint:text.taste,exchange);
          });
        });
      });
    });
  }
  function exchange(){
    pass=now;roomTone.play('slide');extend(lin,1);extend(you,1);
    if(v.drink==='yellow'){
      set('trade',1.2,afterTaste);
    }else{
      set('try',.8,()=>{
        extend(you,1.38);
        set('sip',1.46,()=>lines(text.tryIt,()=>{
          returned=now;extend(you,.8);extend(lin,.8);
          roomTone.play('slide');set('return',.92,afterTaste);
        }));
      });
    }
  }
  function afterTaste(){
    you.pose=lin.pose=0;
    lines(text.newFlavor,toEdge);
  }
  function toEdge(){
    edge=now;
    walk(lin,476,268,()=>{orient(lin,-1,0);extend(lin,1.25)},83);
    walk(you,388,264,()=>orient(you,1,0),75);
    walk(cat,387,333,()=>orient(cat,1,0),68);
    set('edge',1.24,()=>{
      roomTone.play('tap');
      set('paw',.69,()=>{
        roll=now;roomTone.play('capRoll');
        set('roll',.55,()=>{
          walk(cat,328,249,()=>orient(cat,-1,0),132);
          set('chase',1.18,find);
        });
      });
    });
  }
  function find(){
    label(text.sofa,text.searchControls);
    v.cap='sofa';lin.pose=0;face(you,cat);face(lin,cat);
    set('find');showAnswers([[text.findCap,look]]);
  }
  function look(){
    search=now;set('look');roomTone.play('paws');
    walk(cat,343,238,()=>orient(cat,-1,0),66);
    walk(lin,412,267,()=>{orient(lin,-1,0);extend(lin,Infinity)},64);
    walk(you,328,258,()=>walk(you,239,254,()=>{
      orient(you,1,0);posture(you,6);roomTone.play('fabric');
      set('phone',.78,light);
    },99),97);
  }
  function light(){
    set('light');roomTone.play('click');
    announce(text.sweep,Infinity);showAnswers([[text.help,()=>{target=capX;set('auto')}]]);
  }
  function aim(x){
    if(beat!=='light')return;
    const dest=clampBeam(x);
    if(dest===target)return;
    logAction('beam',dest);target=dest;
  }
  function strike(){
    found=now;lamp=capX;v.cap='paw';
    set('pounce');roomTone.play('paws');
    walk(cat,322,239,()=>{
      roomTone.play('tap');
      set('glare',.58,()=>lines(text.eyes,otherSide));
    },105);
  }
  function otherSide(){
    second=now;roomTone.play('fabric');
    walk(you,252,265,()=>{orient(you,1,0);posture(you,6)},46);
    walk(lin,388,265,()=>{
      orient(lin,-1,0);posture(lin,6);
      set('kneel',.58,()=>{
        rollingOut=now;roomTone.play('capRoll');set('out',.42,()=>{
          walk(cat,320,274,()=>{
            seated=now;v.cap='cat';roomTone.play('tap');
            set('sit',.71,()=>{
              roomTone.play('fabric');
              set('stop',1.23,()=>lines(text.keeps,release));
            });
          },88);
        });
      });
    },54);
    set('opposite');
  }
  function release(){
    exit=now;set('rise',.56,()=>{
      roomTone.play('capRoll');
      walk(cat,370,315,()=>{
        orient(cat,1,0);set('pause',.76,finish);
      },86);
      set('away');
    });
  }
  function finish(){
    v.cap='table';
    if(session.frame>=session.photoFrame){home=catEvening();return}
    set('ready');
    showAnswers([[reunionText.visit.legacy,()=>{hide();openHistory('bookmark')}]]);
  }
  function tick(dt){
    if(beat==='ready'&&session.frame>=session.photoFrame){home=catEvening();return}
    if(next&&now>=due)next();
    if(home?.tick!==tick)return;
    for(const a of actors)updateActor(a,dt);
    if(beat==='light'||beat==='auto'){
      lamp+=clamp(target-lamp,-dt*194,dt*194);
      if(abs(lamp-capX)<10)strike();
    }
  }
  function tap(x,y){
    if(beat==='pick'&&x>=450&&x<=518&&y>=235&&y<=300)pick(x<483?'yellow':'white');
    else if(beat==='find'&&x>=199&&x<=411&&y>=145&&y<=250)look();
  }
  function key(code){
    if(beat==='light'&&directions.includes(code)){
      const dir=['KeyA','ArrowLeft','KeyW','ArrowUp'].includes(code)?-1:1;
      target=clampBeam(target+dir*15);
    }else if(!directions.includes(code)&&!answers.hidden)answers.firstElementChild?.click();
  }
  function framing(){
    if(roll!==null){
      const chase=step(roll,0,1.22),focus=step(search,.24,1.7),out=step(second,.25,1),wide=step(exit,0,1.55);
      return [437-94*chase-22*focus+25*wide,249-26*chase-17*focus+29*out+12*wide,
        343+57*chase-98*focus+30*out+66*wide,235+75*chase-74*focus+32*wide];
    }
    const zoom=step(start,.15,1.29),close=beat==='pick'?easeInOut(age()/.56):0;
    const widen=step(edge,0,1.12);
    return [457+26*zoom-46*widen,205+32*zoom+3*close+12*widen,
      453-123*zoom-46*close+13*widen,317-128*zoom-20*close+46*widen];
  }
  function render(dt){
    visitCamera(dt,framing());
    const t=decreased.matches?1:now;
    visitRoom(t,1);visitBag(150,243,true);
    if(roll!==null)sofa();
    const behind=cat.y<you.y&&seated===null;
    if(behind)pet(t);
    for(const a of [you,lin]){
      pool(a.x,a.y,27,6,'#221328ae');drawPerson(a,t);
    }
    visitTable(1,1);bottles(t);
    if(search!==null)torch();
    const front=exit!==null&&now-exit>.6;
    if(!front)looseCap();
    if(!behind)pet(t);
    if(front)looseCap();
    if(beat==='stop')stageCue('stop');
    if(!v.guest&&(beat==='toast'||(beat==='sip'&&age()<1.2&&pass===null)))stageCue('toast');
    if(v.guest&&beat==='sip'&&pass===null)stageCue('scent');
    if(beat==='trade')stageCue('trade');
    hover.hidden=true;canvas.style.cursor=beat==='light'?'crosshair':!answers.hidden?'pointer':'default';
    present();
  }
  function bottles(t){
    const slide=step(pass,0,.79),back=step(returned,0,.76);
    const swap=v.drink==='white'?slide-back:1-slide;
    for(const yellow of [true,false]){
      const setDown=step(start,yellow ? .42 : 1,.54);
      if(!setDown)continue;
      const first=yellow===(v.drink==='yellow');
      const toast=v.guest?0:step(chosen,1.12,.44)-step(chosen,1.68,.38);
      const left=yellow?swap:1-swap,dir=2*left-1,side=mix(497,469,left);
      const x=side+dir*6*toast,y=255-3*toast+(yellow?-5:5)*4*left*(1-left);
      const opened=step(chosen,first ? .6 : .94,.31);
      c.save();c.globalAlpha=setDown;
      pool(x,289,12,4,'#37182c9c');
      soda(x,y,yellow,dir*toast*.14);
      c.restore();
      if(!opened){
        if(beat==='pick')pool(x,y,18+sin(t*4)*2,14,yellow?'#ffea62ed':'#fff8e8df');
        lid(x,y,yellow);
      }else if(!yellow||roll===null){
        const move=yellow?step(edge,.16,1.1):0;
        const cap=mix(mix(x,side,opened),423,move);
        lid(cap,mix(y,301,opened)-sin(opened*Math.PI)*11-sin(move*Math.PI)*43,yellow);
      }
    }
  }
  function looseCap(){
    if(roll===null||v.cap==='sofa')return;
    if(v.cap==='paw'&&rollingOut===null){
      const p=step(found,.16,.31);
      lid(capX+8*p,221+9*p,true,p*4);return;
    }
    if(second===null){
      const f=step(roll,0,1.42),fall=step(roll,.08,.29),run=step(roll,.37,1.05);
      const y=301+29*fall-109*run-abs(sin(run*3*Math.PI))*(1-run)*10;
      lid(mix(423,capX,f),y,true,f*19);return;
    }
    if(rollingOut===null)return;
    const out=step(rollingOut,0,.84),away=step(exit,.54,1.13);
    lid(mix(capX+8,320,out)+101*away,230+45*out+55*away,true,Math.PI*(out*4+away*8));
  }
  function pet(t){
    let frame=cat.move?Math.floor(cat.walk)%4:sin(t*3)>.48?11:1;
    if(beat==='paw'||(roll!==null&&now-roll<.28))frame=12;
    if(found!==null&&second===null&&!cat.move)frame=age()<.52&&beat==='glare'?8:1;
    if(seated!==null&&(exit===null||now-exit<.38))frame=sin(t*3)>.86?15:14;
    pool(cat.x,cat.y,30,6,'#281329b0');drawAdult(cat.x,cat.y,cat.dir,frame);
  }
  function sofa(){
    if(beat==='find'){
      for(const x of [221,391])pool(x,220,19,10,'#ffe187b0');
    }
    if(beat==='light'||beat==='auto'){
      rect('#29192a',237,217,139,10);
      rect('#472638',238,226,137,1);
      for(let i=0;i<18;i++)rect('#573339',240+7*i,222+i*17%4,3,1);
      rect('#876039',capX-4,221,9,2);
    }
  }
  function torch(){
    const on=step(search,1.24,.49)-step(second,0,.5);
    if(!on)return;
    const glare=step(found,.25,.39)-step(found,1.42,.93);
    const x=mix(lamp,252,glare),y=221-15*glare;
    const sx=lin.x-16,sy=lin.y-44;
    c.save();c.globalAlpha=on;
    rect('#15172a66',0,0,640,360);
    c.fillStyle='#ffedc44a';c.beginPath();c.moveTo(sx,sy);c.lineTo(x-24,y-10);
    c.lineTo(x-20,y+12);c.lineTo(x+24,y+10);c.closePath();c.fill();
    pool(x,y,39,22,'#fff5bdbb');pool(x,y,23,12,'#ffedbca6');
    if((beat==='light'||beat==='auto')&&abs(lamp-capX)<26)lid(capX,221,true);
    rect('#191726',sx-3,sy-4,11,19);rect('#657289',sx-2,sy-3,9,16);
    rect('#393247',sx-1,sy-2,6,6);rect('#ffffff',sx,sy,3,3);
    pool(sx,sy,12,12,'#fff5cfda');
    c.restore();
  }
  if(preview==='drinks')offer();
  else{
    v.drink='yellow';chosen=now-20;pass=now-12;edge=now-7;roll=now-5;
    Object.assign(you,actor(388,264,-1));Object.assign(lin,actor(476,268,-1));
    Object.assign(cat,actor(328,249,-1));find();
    if(preview==='torch')look();
  }
  return {render,tick,tap,key,aim,get sweeping(){return beat==='light'},
    get speaking(){return canSkipLine()},get blocked(){return !answers.hidden}};
}

// Coordinates are registered at the mouth so the same bottle can be
// opened and exchanged without leaving the tabletop.
function soda(x,y,mint,angle,scale=1){
  c.save();c.translate(round(x),round(y));c.rotate(angle);c.scale(scale,scale);
  rect('#392638',-4,0,9,13);rect('#382538',-7,10,15,24);
  rect('#352436',-6,33,13,2);rect('#f7edc3',-3,1,7,11);
  rect('#e5dcba',-5,9,11,23);rect('#acbbaf',-6,12,13,20);
  rect(mint?'#388f83':'#c07656',-5,12,11,20);
  rect(mint?'#79d5a1':'#ffa871',-5,13,8,17);
  rect('#fff3ce',-6,17,13,10);rect('#cfac84',-6,26,13,1);
  rect(mint?'#227466':'#b44f43',-3,20,6,4);
  rect(mint?'#73b86e':'#e68b38',-1,19,4,4);
  rect('#fffde2',-2,3,1,6);rect('#fffce6',-5,12,1,13);
  rect('#fff7d0',-4,30,5,1);c.restore();
}
function lid(x,y,yellow=true,angle=0){
  c.save();c.translate(round(x),round(y));c.rotate(angle);
  rect('#432634',-6,-4,13,8);rect(yellow?'#d88c19':'#9d9ca9',-5,-3,11,6);
  rect(yellow?'#ffdd39':'#fffef2',-5,-3,11,4);
  rect(yellow?'#fff597':'#ffffff',-4,-3,7,1);
  for(let j=0;j<3;j++)rect(yellow?'#f7bc2a':'#d4d3dc',-4+j*3,0,1,3);
  c.restore();
}
