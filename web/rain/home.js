'use strict';

const doorQuestion=homeText.doorQuestion;
const doorClock='22:46';

// Street → fourth floor → close-up. Only the two outside knocks are input;
// the answering knock is driven by the pausable game clock, never a third tap.
function walkHome(start='street'){
  const walker=actor(session.narrow?272:172,279,1);
  let scene='street',since=now,cut=null,goal=null,inside=false;
  let first=null,second=null,reply=null,opening=null,rattle=-10;
  let called=false,waitFrom=now,point=null,readSign=false;
  const locked=()=>!!cut||opening!==null;
  const ground=x=>scene==='street'?279-47*clamp((x-374)/56,0,1):
    295-10*clamp((x-206)/16,0,12);

  function change(next){
    cut={next,at:now};
    walker.move=null;keys.clear();pointer=null;
    hide();mouse=null;
  }
  function arrive(){
    scene=cut.next;game.place=scene==='landing'?homeText.building:homeText.doorstep;since=waitFrom=now;cut=null;goal=null;
    runLog.note('场景',game.place);
    cam.manual=0;
    if(scene==='landing'){
      walker.x=146;walker.y=ground(walker.x);
      roomTone.place('landing');
      roomTone.play('door');
      announce(homeText.stairs,4.5);
    }else{
      roomTone.place('threshold');
      roomTone.play('keys');
      rememberKnocks();
    }
  }
  function go(x,enter=false){
    walker.manual=false;
    inside=enter;
    goal=clamp(x,scene==='street'?58:129,scene==='street'?578:518);
    hint.hidden=true;
  }
  function target(x,y){
    if(scene==='street'){
      if(x>=347&&x<=510&&y>58&&y<286)return 'enter';
      if(x<246&&y>60&&y<235)return 'restaurant';
    }else if(scene==='landing'){
      if(x>404&&x<565&&y<225)return 'door';
      if(x>193&&x<410&&y>104&&y<331)return 'climb';
    }else{
      if(x>=353&&x<=420&&y>=132&&y<=246)return 'turnKey';
      if(x>224&&x<415&&y>5&&y<299)return 'knock';
    }
    return '';
  }
  function tap(x,y){
    if(locked()||y<0||y>360)return;
    const hit=target(x,y);
    if(scene==='threshold'){
      if(hit)touchDoor(hit==='turnKey',x,y);
    }else if(scene==='street'){
      if(hit==='enter')go(430,true);
      else if(hit==='restaurant'){
        readSign=true;
        say(walker,homeText.sign,4.8);
      }else if(y>172)go(x);
    }else if(hit==='door'||hit==='climb')go(494,true);
    else if(y>110)go(x);
  }
  function key(code){
    if(locked())return;
    if(directions.includes(code)){
      if(scene!=='threshold'){keys.add(code);goal=null;inside=false;cam.manual=0}
    }else if(['Space','Enter','KeyE'].includes(code)){
      if(scene==='threshold')touchDoor(reply!==null,306,157);
      else go(scene==='street'?430:494,true);
    }
  }
  function rememberKnocks(){
    const thought=first!==null?homeText.oneMore:homeText.remember;
    say({x:302,y:130},thought,3.6);
    voice.className='me';
  }
  function touchDoor(lock,x,y){
    waitFrom=now;
    if(reply!==null){
      if(lock){
        opening=now;roomTone.play('keys');hide();
        say({x:320,y:148},doorQuestion,2.25);voice.className='me';
        waitForLine(()=>now-opening<2.45);
      }else announce(homeText.keyInLock,2.3);
      return;
    }
    if(second!==null){
      if(!called){
        called=true;
        say({x:320,y:148},homeText.coming,2.3);
      }
      return;
    }
    if(lock){
      rattle=now;
      roomTone.play('keys');
      rememberKnocks();
      return;
    }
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
  function doorTime(){
    if(opening!==null){
      if(now-opening>=2.45)home=foyer(second-first,readSign);
      return;
    }
    if(second!==null&&reply===null&&now-second>=2.12){
      reply=waitFrom=now;
      roomTone.play('answer');
      announce(homeText.response,2.7);
      if(!called){
        say({x:302,y:130},homeText.surprised,2.6);
        voice.className='me';
      }
    }
    if(now-waitFrom>4&&(second===null||reply!==null)){
      announce(reply!==null?homeText.keyHint:first===null?homeText.knockHint:homeText.again,4);
      waitFrom=now+4;
    }
  }
  function move(dt){
    const down=(...codes)=>codes.some(k=>keys.has(k));
    const dir=Number(down('KeyW','KeyD','ArrowUp','ArrowRight'))-Number(down('KeyS','KeyA','ArrowDown','ArrowLeft'));
    const end=scene==='street'?430:494;
    const speed=scene==='street'?103:83;
    if(dir){
      goal=dir>0?end:(scene==='street'?58:129);
      inside=dir>0;
    }else if(walker.manual){goal=null;inside=false}
    walker.manual=!!dir;
    if(goal===null){walker.move=null;return}
    const delta=goal-walker.x;
    const step=clamp(delta,-speed*dt,speed*dt);
    walker.x+=step;walker.y=ground(walker.x);
    if(step){
      walker.move=true;orient(walker,step,0);
      if(inside&&scene==='street'&&walker.x>386)orient(walker,0,-1);
      stride(walker,abs(step)*(scene==='landing'?1.47:1.1));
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
    for(let i=0;i<255;i++){
      const y=(i*61+t*(i%2?238:187))%361,x=(i*109+640-y*.16)%640;
      rect(i%4?'#a2c9ff53':'#c1deff88',x,y,1,4);
      rect('#bdd2ff52',x-1,y+4,1,4);
    }
    for(let i=0;i<60;i++){
      const a=(t*1.5+i*.37)%1;
      if(a>.63)continue;
      const x=(i*139+31)%640,y=245+(i*37)%113;
      rect('#b2dfff80',x-a*13,y,2+a*5,1);
      rect('#a7d3ff80',x+a*9,y,2+a*5,1);
      if(a<.15)rect('#f0f6ffc9',x,y-2,1,2);
    }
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
      pool(430,206,43,86,'#ffba546b');
      for(let i=0;i<8;i++){
        const v=(t*16+i*9)%40;
        rect('#ffdcad70',111+i*3+sin(t*3+i+v*.13)*4,179-v,2,3);
      }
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
    if(second!==null){
      const step=clamp((now-second-1.18)*1.9,0,1);
      for(const x of [289,336]){
        rect('#722f22',x,295,25*step,5);
        pool(x+11,300,24*step,8,'#3a1e2af5');
      }
    }
    if(second===null||now-second<.65){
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
    const turn=opening!==null?clamp((now-opening)*3,0,1):0;
    const open=opening===null?0:clamp((now-opening-.32)*.49,0,1);
    const gap=round(64*open*open);
    if(gap){
      rect('#fff4c2',405-gap,15,gap,281);
      c.drawImage(art.threshold,235,15,170,281,235,15,170-gap,281);
      rect('#542739',405-gap,15,4,281);
      rect('#fec67b',409-gap,15,2,281);
    }
    const elapsed=now-(reply??rattle);
    const swing=decreased.matches?0:sin(elapsed*17)*Math.exp(-elapsed*3)*.56;
    // The key turns in the cylinder; its little fish charm swings freely.
    c.save();c.translate(385-gap*.88,175);c.rotate(swing-turn*1.1);
    rect('#382035',-2,-2,20,6);rect('#ffe494',-1,-2,17,3);
    rect('#f2ad51',6,0,3,5);rect('#fec570',1,0,3,3);
    for(const [radius,col] of [[9,'#432136'],[8,'#e4a156'],[6,'#ffedab'],[4,'#6c3437']]){
      c.fillStyle=col;c.beginPath();c.arc(21,0,radius,0,Math.PI*2);c.fill();
    }
    c.translate(23,6);c.rotate(turn*1.1-swing*1.7);
    rect('#302038',-1,0,2,14);rect('#e49852',0,1,1,11);
    rect('#38243b',-7,11,15,10);rect('#32788c',-6,12,13,8);
    rect('#81d1cf',-5,12,10,3);rect('#ffebad',-4,14,2,2);
    rect('#254860',7,13,3,6);rect('#7fc6c6',10,11,2,9);
    c.restore();
    if(reply!==null&&!gap)pool(395,176,23,25,'#ffc74b68');
    if(open>0){
      pool(399,150,155*open,280,'#ffcb76c9');
      rect('rgba(255,230,177,'+open*open+')',0,0,640,360);
    }
  }
  function overlay(){
    if(expires<=now)voice.hidden=true;
    if(!voice.hidden&&speaker)position(voice,speaker.x,speaker.y-(speaker===walker?125:0));
    if(showHintUntil<now)hint.hidden=true;
    const p=mouse&&!pointer&&!locked()?project(mouse.x,mouse.y):null;
    const title=p?homeText[target(p.x,p.y)]:'';
    canvas.style.cursor=title?'pointer':'crosshair';
    hover.hidden=!title||(scene==='threshold'&&(now-since<4||(second!==null&&reply===null)));
    if(!hover.hidden){hover.textContent=title;position(hover,p.x,p.y-12)}
    $('clock').querySelector('span').textContent=scene==='street'?'22:45':doorClock;
  }
  function tick(dt){
    if(cut){
      if(now-cut.at>.43)arrive();
    }else if(scene==='threshold')doorTime();
    else move(dt);
  }
  function render(dt){
    if(session.title){
      walker.x=canvas.clientWidth<canvas.clientHeight?360:342;
      walker.y=ground(walker.x);
      frame(dt);cam.x=clamp(398,cam.w/2,640-cam.w/2);
      outside(decreased.matches?1:performance.now()/1000);
      present();return;
    }
    const t=decreased.matches?1:now;
    frame(dt);
    if(scene==='threshold')door();else outside(t);
    if(!decreased.matches){
      const opacity=cut?clamp((now-cut.at)/.43,0,1):clamp(1-(now-since)/.5,0,1);
      if(opacity)rect('rgba(11,12,30,'+opacity+')',0,0,640,360);
    }
    present();overlay();
  }
  if(start!=='street'){
    cut={next:start};arrive();
  }else{
    roomTone.place(scene);
    announce(homeText.rain,6);
  }
  return {tick,tap,key,render,get betweenKnocks(){return first!==null&&second===null}};
}
