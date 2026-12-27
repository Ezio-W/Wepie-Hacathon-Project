'use strict';

const doorQuestion=homeText.doorQuestion;
const doorClock='22:46';

// Both Fridays share the walk and camera. Only the first has a timed reply.
function walkHome(start='street',returning=false){
  const walker=actor(session.narrow?272:172,279,1);
  const back=returning?returnTrip():null;
  walker.autumn=returning;
  let scene='street',since=now,cut=null,goal=null,inside=false;
  let first=null,second=null,reply=null,opening=null;
  let gentleOpening=false;
  let called=false,thoughtDue=null,waitFrom=now,point=null,readSign=false,streetNext=null;
  const chat=start==='street'&&!session.title&&(session.streetChat||returning);
  let resuming=false;
  const phone=chat?streetPhone(()=>{
    streetNext=null;walker.move=null;
    if(walker.manual)goal=null;
    walker.manual=false;
    if(back){game.returnNight.read=true;return}
    resuming=true;streetLines(homeText.wondering);
  },()=>walker.x>320,back?homeText.returnTrip:null):null;
  const locked=()=>!!cut||opening!==null||phone?.active||back?.looking;
  const ground=x=>scene==='street'?279-47*clamp((x-374)/56,0,1):
    295-10*clamp((x-206)/16,0,12);

  function change(next){
    streetNext=null;
    if(scene==='street'&&phone)$('controls').textContent=nightLabels[1];
    cut={next,at:now};
    walker.move=null;keys.clear();pointer=null;
    hide();mouse=null;
  }
  function arrive(){
    scene=cut.next;game.place=scene==='landing'?homeText.building:homeText.doorstep;since=waitFrom=now;cut=null;goal=null;
    if(back)game.place=homeText.returnTrip[scene];
    runLog.note('场景',game.place);
    cam.manual=0;
    if(scene==='landing'){
      walker.x=146;walker.y=ground(walker.x);
      roomTone.place('landing');
      roomTone.play('door');
      if(back)roomTone.play('television');
      announce(homeText.stairs,4.5);
    }else if(back){
      roomTone.place('hall');
      $('controls').textContent=homeText.returnTrip.doorControls;
      canvas.setAttribute('aria-label',homeText.returnTrip.doorControls);
    }else{
      roomTone.place('threshold');
      rememberKnocks();
    }
  }
  function go(x,enter=false){
    walker.manual=false;
    inside=enter;
    goal=clamp(x,scene==='street'?58:129,scene==='street'?578:518);
    hint.hidden=true;
  }
  const onDoor=(x,y)=>x>224&&x<415&&y>5&&y<299;
  const onOldLock=(x,y)=>x>=353&&x<=420&&y>=132&&y<=246;
  const canOpen=(x,y)=>!locked()&&(
    (scene==='threshold'&&(session.arrival||reply!==null)&&onDoor(x,y))||
    (scene==='street'&&phone?.pending&&target(x,y)==='enter')
  );
  function target(x,y){
    if(scene==='street'){
      if(back&&x>383&&x<457&&y>=0&&y<48)return 'window';
      if(x>=347&&x<=510&&y>58&&y<286)return 'enter';
      if(x<246&&y>60&&y<235)return back?'shop':'restaurant';
    }else if(scene==='landing'){
      if(x>404&&x<565&&y<225)return 'door';
      if(x>193&&x<410&&y>104&&y<331)return 'climb';
    }else{
      if(onDoor(x,y))return back?back.target(x,y):reply===null?'knock':'openDoor';
    }
    return '';
  }
  function streetLines(turns,i=0){
    const [role,text,seconds]=turns[i];
    say(walker,text,seconds,role);
    streetNext=i+1<turns.length?()=>streetLines(turns,i+1):null;
    setLineAdvance(streetNext);
  }
  function tap(x,y){
    if(locked()||y<0||y>360)return;
    const hit=target(x,y);
    if(scene==='threshold'){
      if(back){
        if(hit==='openDoor')openDoor();
        else if(hit)touchDoor(x,y);
        return;
      }
      // Older journals distinguish the key hotspot from the door panel.
      if(session.oldDoorInput&&onOldLock(x,y)){
        waitFrom=now;
        if(reply!==null)openDoor();
        else if(second!==null)touchDoor(x,y);
        else rememberKnocks();
      }else if(hit){
        if(session.oldDoorInput&&reply!==null){waitFrom=now;announce(homeText.openHint,2.3)}
        else touchDoor(x,y);
      }
    }else if(scene==='street'){
      if(hit==='enter')go(430,true);
      else if(hit==='shop'||hit==='window'){
        goal=null;inside=false;walker.move=null;walker.manual=false;
        back.inspect(hit);
      }
      else if(hit==='restaurant'){readSign=true;streetLines(homeText.sign)}
      else if(y>172)go(x);
    }else if(hit==='door'||hit==='climb')go(494,true);
    else if(y>110)go(x);
  }
  function key(code){
    if(locked())return;
    if(directions.includes(code)){
      if(scene!=='threshold'){keys.add(code);goal=null;inside=false;cam.manual=0}
      else if(back)back.focus(code);
    }else if(['Space','Enter','KeyE'].includes(code)){
      if(scene==='threshold'&&back&&back.handle)openDoor();
      else if(scene==='threshold')touchDoor(306,157);
      else if(back&&scene==='street'&&code==='Space')tap(walker.x<275?120:420,walker.x<275?110:15);
      else go(scene==='street'?430:494,true);
    }
  }
  function rememberKnocks(){
    const thought=first!==null?homeText.oneMore:homeText.remember;
    say('我',thought,3.6);
  }
  function openDoor(){
    opening=now;gentleOpening=!back&&relaxedPacing();roomTone.play('door');hide();
    if(back){back.open();return}
    if(session.arrival){
      game.openDelay=round((opening-reply)*1000)/1000;
      runLog.note('回敲至开门',round(game.openDelay*1000)+' ms');
      return;
    }
    say(you,doorQuestion,2.25);
    waitForLine(()=>now-opening<2.45);
  }
  function touchDoor(x,y){
    waitFrom=now;
    if(back){
      point={x,y,at:now};back.knock();return;
    }
    if(reply!==null){
      openDoor();
      return;
    }
    if(second!==null){
      if(!called){
        called=true;
        if(session.arrival)roomTone.play('knock');
        say(lin,homeText.coming,2.3);
      }
      return;
    }
    if(session.arrival)hide();
    point={x,y,at:now};
    roomTone.play('knock');
    if(first===null){
      first=now;announce(homeText.first,1.5);
    }else{
      second=now;
      runLog.note('敲门间隔',Math.round((second-first)*1000)+' ms');
      roomTone.place('quiet');
      announce(homeText.second,1.45);
    }
  }
  const openingDelay=()=>!session.arrival?2.45:back||!revisedHome()?1.45:gentleOpening?.84:.42;
  function doorTime(){
    if(opening!==null){
      if(now-opening>=openingDelay()){
        if(session.arrival)blendShot(back?.45:.68);
        if(back){enterEmptyHome();return}
        home=foyer(round((second-first)*1000)/1000,readSign);
      }
      return;
    }
    if(back){back.wait();return}
    if(second!==null&&reply===null&&now-second>=2.12){
      reply=waitFrom=now;
      roomTone.play('answer');
      if(session.arrival){
        announce(homeText.response,1.6);
        thoughtDue=called?Math.max(now+.55,expires):now+.55;
      }else{
        announce(homeText.response+'\n'+homeText.openHint,4);
      }
      if(!session.arrival&&!called){
        say(you,homeText.surprised,2.6);
      }
    }
    if(thoughtDue!==null&&now>=thoughtDue){
      thoughtDue=null;say('我',homeText.surprised,2.6);
    }
    if(now-waitFrom>4&&(second===null||reply!==null)){
      announce(reply!==null?homeText.openHint:first===null?homeText.knockHint:homeText.oneMore,4);
      waitFrom=now+4;
    }
  }
  function move(dt){
    const down=(...codes)=>codes.some(k=>keys.has(k));
    const dir=Number(down('KeyW','KeyD','ArrowUp','ArrowRight'))-Number(down('KeyS','KeyA','ArrowDown','ArrowLeft'));
    const end=scene==='street'?430:494;
    const speed=!back&&relaxedPacing()?(scene==='street'?94:77):(scene==='street'?103:83);
    if(dir){
      goal=dir>0?end:(scene==='street'?58:129);
      inside=dir>0;
    }else if(walker.manual){goal=null;inside=false}
    walker.manual=!!dir;
    if(goal===null){walker.move=null;return}
    // A fast walk can reach the awning before the two vibrations. Don't
    // keep stepping in place (or playing footsteps) while waiting there.
    if(back&&scene==='street'&&inside&&walker.x===397&&phone.quiet){
      walker.manual=false;return;
    }
    const delta=goal-walker.x;
    const step=clamp(delta,-speed*dt,speed*dt);
    walker.x+=step;walker.y=ground(walker.x);
    if(step){
      walker.move=true;orient(walker,step,0);
      if(inside&&scene==='street'&&walker.x>386)orient(walker,0,-1);
      stride(walker,abs(step)*(scene==='landing'?1.47:1.1));
    }
    if(scene==='street'&&phone?.pending&&inside&&walker.x>=397){
      // Stop under the awning, keeping the destination behind the chat.
      walker.move=null;walker.manual=false;
      if(back&&phone.quiet){walker.x=397;walker.y=ground(397);return}
      streetNext=null;phone.open();return;
    }
    if(abs(delta)<=speed*dt){
      walker.move=null;goal=null;
      if(inside)change(scene==='street'?'landing':'threshold');
    }
  }

  // Keep the destination ahead of the player in the portrait crop.
  function frame(dt){
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
    cam.w=Math.max(226,Math.min(640,360*ratio));cam.h=cam.w/ratio;
    const end=scene==='street'?430:494;
    const lead=Math.min(65,Math.max(0,(end-walker.x)/2));
    const center=scene==='threshold'?320:walker.x+lead;
    if(scene==='threshold'||cam.manual<now||walker.move){
      cam.x+=(center-cam.x)*(now-since<.1||decreased.matches?1:1-Math.exp(-7*dt));
    }
    cam.x=clamp(cam.x,cam.w/2,640-cam.w/2);
    cam.y=180;
    if(chat&&scene==='street'&&now<1.8&&!decreased.matches&&(!session.debugScene||back)&&!walker.move&&!phone.active&&!back?.looking){
      const zoom=1-easeInOut((now-.2)/1.6);
      cam.w/=1+.48*zoom;cam.h=cam.w/ratio;
      cam.x=clamp(cam.x+(428-cam.x)*zoom,cam.w/2,640-cam.w/2);
      cam.y-=Math.max(0,180-cam.h/2)*zoom;
    }
    if(back?.looking)back.frame(ratio,center);
  }
  function umbrella(x,y){
    // Chipped lacquer, a curved handle, and a small bead of rain on each rib.
    rect('#231932',x-2,y-34,3,12);
    const span=[0,4,11,17,22,27,31,34,36,38,39,40];
    for(let i=0;i<span.length;i++){
      const s=span[i],v=y-27+i*2;
      rect('#3a1b3b',x-s-2,v,s*2+4,2);
      rect('#c83350',x-s,v,s*2,2);
      rect('#8a2649',x+Math.floor(s*.56),v,Math.ceil(s*.44),2);
      rect('#ee5b5a',x-s,v,Math.floor(s*.45),2);
      rect('#ff9684',x-s,v,3,1);
      rect('#ff7666',x-Math.floor(s*.5),v,1,2);
    }
    for(let i=-2;i<2;i++){
      for(let j=0;j<20;j++){
        const u=x+20*i+j,h=round(6-4*sin(j*Math.PI/20));
        rect(['#ea5354','#cb354c','#bc304e','#842041'][i+2],u,y-4,1,h);
        rect('#441734',u,y-4+h,1,2);
      }
      rect('#acb5ed',x+i*20,y+3,1,2);
    }
    rect('#ffccb0',x-8,y-25,10,1);
  }
  function rain(t){
    fallingRain(c,t,0,0,640,360,{count:222});
    pavementRain(c,t,248,{count:52});
  }
  function outside(t){
    const street=scene==='street';
    const x=round(walker.x),y=round(walker.y);
    // Fold the umbrella under the awning. On the stairs it stays by his
    // right hand rather than vanishing when he turns away from the camera.
    const fold=street?easeInOut((x-362)/36):1;
    const holding=street&&fold<.86;
    const bob=walker.move&&Math.floor(walker.walk)%4===1?1:0;
    c.drawImage(art[scene],0,0);
    if(street){
      if(back)back.shop(t);
      if(chat){
        // A warm square behind the upper window, above the entrance.
        rect('#ffc379',402,1,35,22);rect('#ffdfa0',405,8,29,15);
        rect('#58394a',418,0,3,24);rect('#392538',400,22,39,3);
        pool(419,10,56,44,'#ffbb6066');
      }
      pool(430,206,43,86,'#ffba546b');
      if(!back)for(let i=0;i<8;i++){
        const v=(t*16+i*9)%40;
        rect('#ffdcad70',111+i*3+sin(t*3+i+v*.13)*4,179-v,2,3);
      }
      if(back?.across){back.storefront();rain(t);return}
    }else pool(431,47,50,46,'#ffb44542');
    pool(x,y,29,6,'#080b21dc');
    c.save();c.translate(x,y);c.scale(.84,.84);c.translate(-x,-y);
    drawPerson(walker,t,holding);
    c.restore();
    const dir=walker.dir;
    const hand=round(x+dir*(17-4*fold));
    c.save();c.translate(hand,y-36+bob);
    c.rotate(dir*Math.PI*.93*fold);c.scale(1,1-.56*fold);
    const width=1-.87*fold;
    c.strokeStyle='#251c32';c.lineWidth=2;
    c.beginPath();c.moveTo(-4*dir*width,-55);c.lineTo(2*dir,0);
    c.lineTo(-2*dir,1);c.stroke();
    c.scale(width,1);
    umbrella(-4*dir,-43);
    c.restore();
    if(street)rain(t);
    else c.drawImage(art.railing,0,0);
  }
  function door(){
    c.drawImage(art.threshold,0,0);
    if(session.arrival&&!decreased.matches){
      const hit=reply??point?.at;
      if(hit!=null&&now-hit<.23){
        const shift=round(2*sin((now-hit)*55)*(1-(now-hit)/.23));
        c.drawImage(art.threshold,235,15,170,281,235+shift,15,170,281);
      }
    }
    if(second!==null&&(!session.arrival||opening===null)){
      const step=clamp((now-second-1.18)*1.9,0,1);
      for(const x of [289,336]){
        rect('#722f22',x,295,25*step,5);
        pool(x+11,300,24*step,8,'#3a1e2af5');
      }
    }
    if(back&&opening===null)back.scratches();
    if(!back&&(second===null||now-second<.65)){
      c.save();
      if(second!==null&&!decreased.matches)c.globalAlpha=clamp((.65-now+second)/.35,0,1);
      for(let i=0;i<2;i++){
        const x=291+i*22,filled=(i===0?first:second)!==null;
        pool(x,155,13,13,filled?'#ffbb5cc9':'#51212988');
        c.beginPath();c.arc(x,155,5,0,Math.PI*2);
        c.strokeStyle='#ffe4b8dc';c.lineWidth=1.5;c.stroke();
        if(filled){c.fillStyle='#fff0b9';c.fill()}
      }
      c.restore();
    }
    if(point&&now-point.at<.48&&!decreased.matches){
      const u=(now-point.at)/.48;
      c.strokeStyle='rgba(255,217,167,'+(1-u)+')';
      c.beginPath();c.arc(point.x,point.y,5+u*18,0,Math.PI*2);c.stroke();
    }
    if(opening!==null){
      if(back)drawOpeningDoor(now-opening);
      else if(!decreased.matches)doorLight((now-opening)/openingDelay());
    }
  }
  function overlay(){
    if(expires<=now)voice.hidden=true;
    if(showHintUntil<now)hint.hidden=true;
    const p=mouse&&!pointer&&!locked()?project(mouse.x,mouse.y):null;
    const id=p?target(p.x,p.y):'';
    const title=homeText[id]||(back&&homeText.returnTrip[id]);
    canvas.style.cursor=title?'pointer':'crosshair';
    hover.hidden=!title||(scene==='threshold'&&(now-since<4||(second!==null&&reply===null)));
    if(!hover.hidden){hover.textContent=title;position(hover,p.x,p.y-12)}
    if(back&&scene==='threshold')back.cue(now-waitFrom,opening!==null);
    $('clock').querySelector('span').textContent=scene==='street'?'22:45':doorClock;
  }
  function tick(dt){
    if(streetNext&&now>=expires)streetNext();
    if(scene==='street'&&phone){
      if(phone.active){back?.cancelLook();phone.tick();return}
      if(back?.looking)return;
      if(phone.quiet&&(back?now>=3:session.debugScene==='phone'?now>=.35:now>=1.5&&voice.hidden))phone.notify();
      if(resuming){
        if(!voice.hidden&&expires>now&&inside)return;
        resuming=false;
      }
    }
    if(cut){
      if(now-cut.at>.43)arrive();
    }else if(scene==='threshold')doorTime();
    else move(dt);
  }
  function render(dt){
    if(session.title){
      walker.x=canvas.clientWidth<canvas.clientHeight?360:342;
      walker.y=ground(walker.x);
      frame(dt);cam.x=clamp(canvas.clientWidth<canvas.clientHeight?302:398,cam.w/2,640-cam.w/2);
      outside(decreased.matches?1:performance.now()/1000);
      present();return;
    }
    const t=decreased.matches?1:now;
    frame(dt);
    if(scene==='threshold')door();else outside(t);
    if(back?.looking)back.turn();
    if(!decreased.matches){
      const fromCard=scene==='street'&&(back?game.returnNight.afterCard:session.cardsFrom===0&&!session.debugScene);
      const opacity=cut?clamp((now-cut.at)/.43,0,1):fromCard?0:clamp(1-(now-since)/.5,0,1);
      if(opacity)rect('rgba(11,12,30,'+opacity+')',0,0,640,360);
    }
    present();overlay();
  }
  if(start!=='street'){
    cut={next:start};arrive();
  }else{
    roomTone.place(scene);
    if(back){
      roomTone.play('traffic');
      $('controls').textContent=homeText.returnTrip.controls;
      canvas.setAttribute('aria-label',homeText.returnTrip.controls);
    }else{
      if(phone)$('controls').textContent=nightLabels[1]+' '+homeText.phone.controls;
      if(!session.title&&(session.cardsFrom>0&&!session.debugScene||session.debugScene==='street'))streetLines(homeText.rain);
    }
  }
  return {tick,tap,key,render,canOpen,phone,
    beginRain(){streetLines(homeText.rain)},
    get blocked(){return scene==='threshold'&&opening===null&&(session.arrival||first!==null&&second===null)}};
}

// Keep the first visit outside until the dissolve reveals the next shot.
function doorLight(phase){
  const u=easeInOut(clamp((phase-.06)/.94,0,1));
  if(u<=0)return;
  // Start at the seam, then let the soft spill fill the lens before the cut.
  // The exterior remains the only scene drawn during this beat.
  c.save();c.translate(402,168);c.scale(1,1.35-.25*u);
  const light=c.createRadialGradient(0,0,0,0,0,46+498*u);
  light.addColorStop(0,`rgba(255,235,193,${.78*u})`);
  light.addColorStop(.26,`rgba(252,207,145,${.55*u})`);
  light.addColorStop(.62,`rgba(231,153,83,${.25*u})`);
  light.addColorStop(1,'rgba(231,153,83,0)');
  c.fillStyle=light;c.fillRect(-402,-168,640,360);c.restore();
}

// Later visits still reveal the cabinet and its single towel.
function drawOpeningDoor(elapsed){
  const turn=decreased.matches?1:easeInOut((elapsed-.08)/1.12);
  const gap=round(163*turn);
  if(!gap)return;
  // See the actual shoe cabinet and towel through the widening gap.
  c.save();c.beginPath();c.rect(235,15,170,281);c.clip();
  c.translate(-122,0);
  c.drawImage(art.inside,0,0);
  c.drawImage(art.inside,429,0,40,160,357,0,41,287);
  drawFoyerTowel(false);
  pool(444,110,130,190,'#ffda82a5');
  c.restore();
  for(let i=0;i<170-gap;i++){
    const u=i/(170-gap),inset=round(u*turn*30);
    c.drawImage(art.threshold,235+Math.floor(u*170),15,1,281,235+i,15+inset,1,281-2*inset);
  }
  rect('#542739',405-gap,15+30*turn,4,281-60*turn);
  rect('#fec67b',408-gap,15+30*turn,1,281-60*turn);
  pool(380,292,102*turn,36,'#ffb34b9e');
}
