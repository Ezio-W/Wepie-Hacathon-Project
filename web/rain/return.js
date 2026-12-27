'use strict';

// 02.1–02.2. Only the local clock restarts. The journal frame, answers,
// first Friday's two intervals and the cat's name belong to the whole game.
function secondStreet(start='street',afterCard=false){
  now=0;events=[];hide();keys.clear();mouse=pointer=null;
  shotBlend=null;cam.manual=0;cam.zoom=1;cam.x=session.narrow?285:320;
  game.masterOff=false;
  game.returnNight={read:start!=='street',knocks:[],opened:false};
  $('dark').hidden=$('roomTip').hidden=true;
  $('clock').hidden=$('tools').hidden=false;
  if(start==='street')chapter(homeText.returnTrip.street,homeText.returnTrip.date);
  else $('chapter').hidden=true;
  if(afterCard){
    game.returnNight.afterCard=true;
    $('chapter').textContent=roomText.sixYears;$('chapter').classList.add('sixDays');
    const stamp=document.createElement('time');
    stamp.textContent='2098.11.07　周五';
    $('clock').replaceChildren(stamp,document.createElement('span'));
  }
  home=walkHome(start,true);
}

function enterEmptyHome(){
  hide();keys.clear();pointer=mouse=null;
  if(session.returnRevision>=2)home=emptyHome();
  else resumeOldVisit();
}
function resumeOldVisit(){
  home=null;roomTone.place('clinic');clinic=morningVisit();
}

function returnTrip(){
  const night=game.returnNight;
  let look=null,at=0,fromX=0,focus='openDoor',focused=false,hushed=false;
  const elapsed=()=>now-at;
  const looking=()=>look&&elapsed()<(look==='shop'?5.15:2.8);
  const across=()=>look==='shop'&&elapsed()>=2.4&&elapsed()<4.45;
  function inspect(id){
    hide();keys.clear();pointer=mouse=null;cam.manual=0;
    look=id;at=now;fromX=cam.x;
    if(id==='shop')night.sawShop=true;
    else night.sawWindow=true;
  }
  function frame(ratio,center){
    const t=elapsed();
    const beat=(start,span)=>decreased.matches?Number(t>=start+span/2):easeInOut((t-start)/span);
    const mix=(a,b,f)=>a+(b-a)*f;
    const startX=mix(fromX,center,beat(.8,1));
    let x,y,w;
    if(look==='window'){
      const f=beat(0,.7)-beat(2.05,.75);
      x=mix(startX,419,f);y=mix(180,42,f);w=mix(cam.w,ratio<1?110:190,f);
    }else if(across()){
      // A matched cut from the upside-down lettering to the new awning.
      x=127;y=mix(96,119,beat(2.4,.88));w=mix(205,248,beat(2.4,.88));
    }else{
      const f=beat(0,.65)-beat(4.45,.7),pan=beat(1.1,1.22)-beat(4.45,.7);
      x=mix(startX,128,f)+28*pan;
      y=mix(180,108,f)+220*pan;
      w=mix(cam.w,ratio<1?205:295,f)-(ratio<1?89:72)*pan;
    }
    cam.w=w;cam.h=w/ratio;
    cam.x=clamp(x,w/2,640-w/2);
    cam.y=cam.h>360?180:clamp(y,cam.h/2,360-cam.h/2);
  }
  function turn(){
    if(look!=='shop'||decreased.matches)return;
    const d=Math.min(abs(elapsed()-2.4),abs(elapsed()-4.45));
    if(d<.26)rect('rgba(26,24,49,'+(1-easeInOut(d/.26))+')',0,0,640,360);
  }
  function shop(t){
    c.drawImage(art.lateShop,0,0);
    // The sign is now behind the camera. Ripples break up the upside-down
    // reflection, which lies just past the curb, not on the pavement.
    pool(161,345,175,32,'#d7334d4d');
    c.save();
    for(let i=0;i<34;i++){
      const u=round(1.4*sin(i*1.3+t*3)+1.8*sin(t+i*.55));
      c.globalAlpha=.52+.21*sin(i*7.4+t*4);
      c.drawImage(art.street,4,109-Math.floor(i*1.28),240,1,42+u-i*.4,323+i,218+i,1);
    }
    c.restore();
    for(let j=0;j<50;j++){
      const x=49+j*137%215,y=323+j*13%34;
      rect(j%3?'#3427488a':'#f7937977',x+sin(t*3+j)*2,y,4+j%13,1);
    }
  }
  function storefront(){
    c.drawImage(art.street,0,0);
    // A new burgundy awning below the familiar sign.
    for(let j=0;j<29;j++){
      rect(j===28?'#47162d':j<21?'#94243c':'#6e1e37',8-j/3,110+j,232+j*.65,1);
      if(j===20||j===24)rect('#ffc880',3,110+j,241,1);
    }
    for(let j=0;j<12;j++)rect('#b53542',12+j*20,111,2,19);
  }
  function scratches(){
    for(let j=0;j<3;j++)for(let i=0;i<15-j*2;i++){
      const x=386+j*4-Math.floor(i/3),y=248+j*4+i;
      rect('#753936',x,y,1,1);rect('#f2ad6e',x+1,y,1,1);
    }
  }
  function knock(){
    hide();focused=false;night.knocks.push(now);roomTone.play('knock');
    if(night.knocks.length===2){hushed=true;roomTone.place('hush')}
  }
  function wait(){
    // Restore the hallway just after the instant of the old answering tap.
    // There is no reply event, no third input gate and no automatic entry.
    if(hushed&&now-night.knocks[1]>=2.3){hushed=false;roomTone.place('hall')}
  }
  function cue(idle,opening){
    hover.hidden=true;
    if(opening||(!focused&&idle<4))return;
    hover.hidden=false;hover.textContent=homeText[focus];
    if(focus==='openDoor')position(hover,374,136);
    else position(hover,303,153);
  }
  return {inspect,frame,turn,shop,storefront,scratches,knock,wait,cue,
    get looking(){return looking()},
    get across(){return across()},
    get handle(){return focus==='openDoor'},
    cancelLook(){look=null},
    target(x,y){return x>=343&&y>=103&&y<=200?'openDoor':'knock'},
    focus(code){
      focus=['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(code)?'knock':'openDoor';
      focused=true;
    },
    open(){
      night.opened=true;night.entryAt=now;
      roomTone.place('room');
    }
  };
}
