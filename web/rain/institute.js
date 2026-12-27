'use strict';

// 02.4 · Forty minutes pass on the lip of the same planter. Scene time,
// posture, door travel and the cut to 09:00 all share the journal clock.
function instituteArrival(){
  const text=roomText.empty,night=game.returnNight,start=now;
  let seated=null,late=null,door=null,entered=null;
  hide();keys.clear();mouse=pointer=null;
  roomTone.place('garden');
  chapter(text.morning,text.morningTime);
  $('chapter').textContent=text.morningTime+(session.narrow?'\n':'　／　')+text.morning;
  $('clock').hidden=false;$('clock').textContent='周六　08:18';
  $('pauseTitle').textContent=text.morning;
  $('controls').textContent=text.entering;canvas.setAttribute('aria-label',text.entering);
  $('night').classList.add('dawn');
  you=actor(476,257,1);you.autumn=true;actors=[you];
  orient(you,0,-1);
  const age=()=>now-start;
  function tick(dt){
    updateActor(you,dt);
    if(you.move)return;
    if(entered!==null){
      if(now-entered>.72){
        blendShot(.76);you.autumn=false;actors=[you,lin,cat];
        home=null;roomTone.place('clinic');clinic=morningVisit();
      }
    }else if(door!==null){
      if(now-door>.62)walk(you,476,195,()=>{entered=now},63);
    }else if(late!==null){
      if(now-late>2.45){
        night.soil=true;
        walk(you,476,257,()=>{
          orient(you,0,-1);
          walk(you,476,232,()=>{
            you.pose=2;you.reach=door=now;roomTone.play('slide');
          },69);
        },94);
      }
    }else if(seated!==null){
      if(now-seated>2.05){
        blendShot(1.05);late=now;
        chapter(text.bench,'08:58');$('clock').textContent='周六　08:58';
      }
    }else if(age()>=3.35){
      walk(you,223,253,()=>{
        orient(you,1,0);posture(you,7);roomTone.play('fabric');seated=now;
      },98);
    }else if(age()>1.68&&age()<2.84){
      orient(you,-1,0);you.pose=2;you.reach=now-.24;
    }else you.pose=0;
  }
  function render(dt){
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
    const time=age(),watch=you.pose===2&&door===null;
    const zoom=1+.22*easeInOut((time-1)/2)+(late===null?0:.29);
    cam.w=clamp(360*ratio,208,640)/zoom;cam.h=cam.w/ratio;
    const lead=12-26*easeInOut((time-1.5)/.55)+(seated===null?0:26*easeInOut((now-seated)/.65));
    cam.x=clamp(you.x+lead,cam.w/2,640-cam.w/2);
    cam.y=clamp(153+33*easeInOut((time-1)/2),Math.min(180,cam.h/2),Math.max(180,360-cam.h/2));
    instituteFacade(door===null?0:easeInOut((now-door)/.72));
    const shift=late===null?0:easeInOut((now-late)/1.8);
    // The tree shadows and sunlight advance across the paving during the cut.
    for(let i=0;i<141;i++){
      const x=102+i*1.25+shift*79;
      rect('#614d6347',x,219+i,35+i*.25,1);
      if(i>50)rect('#b8844942',x+76,219+i,230,1);
    }
    pool(you.x+9,you.y,39,6,'#4a394667');
    drawPerson(you,decreased.matches?1:time);
    if(watch)stageCue('watch');
    if(night.soil&&you.x>259&&you.heading===3){
      for(const [x,y] of [[-10,-24],[-8,-21],[-12,-20]])rect('#95664c',you.x+x,you.y+y,2,2);
    }
    if(!decreased.matches)for(let i=0;i<9;i++){
      const f=(time*.14+i*.37)%1;
      const x=61+(i*43)%236+77*f+14*sin(f*12+i);
      rect('#be7748',x,f*301,4,2);rect('#ffcf69',x+1,f*301-1,3,2);
    }
    if(entered!==null||time<1){
      const opacity=entered===null?1-easeInOut(time):easeInOut((now-entered)/.75)*.73;
      rect('rgba('+(entered===null?'12,11,25,':'233,228,209,')+opacity+')',0,0,640,360);
    }
    hover.hidden=true;canvas.style.cursor='default';present();
  }
  return {tick,render,key(){},tap(){}};
}

function instituteFacade(f){
  c.drawImage(art.institute,0,0);
  const gap=round(55*f);
  if(gap){
    rect('#37475a',407,84,139,129);rect('#b5b9ae',432,94,88,99);
    rect('#ffeccc',442,102,68,91);rect('#dcbb90',407,193,139,20);
    rect('#fff5ca',407,208,139,3);
    for(const side of [-1,1]){
      const x=side<0?407:477+gap;
      c.drawImage(art.institute,x-side*gap,84,69-gap,129,x,84,69-gap,129);
    }
  }
  for(const side of [-1,1]){
    const x=476+side*(9+gap);
    rect('#384453',x-2,141,5,36);rect('#ffddb2',x,141,2,33);
  }
}
