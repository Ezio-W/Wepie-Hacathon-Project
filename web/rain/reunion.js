'use strict';

// This pair of taps is private to the table. The rhythm recorded outside
// 402 stays untouched, even if the player waits a long time between taps.
function secondMeeting({xu,ask,drawVisitor,photo,lines,train,playTake,revise,start}){
  const night=$('night'),clock=$('clock');
  let scene,since,first=null,second=null,reply=null,lightsOut=null;
  let lamp=300,chairAt=null,chairBack=null,coatAt=null;
  const age=()=>now-since;
  const ramp=(at,duration)=>at===null?0:clamp((now-at)/duration,0,1);
  function change(name){
    // Follow the photograph down to the table and back to the two chairs.
    // Don't dissolve between consecutive actions within the same close-up.
    if(['table','decision','pen','today','signed'].includes(name))blendShot(.46);
    scene=night.dataset.meeting=name;since=now;pointer=mouse=null;hide();
    night.toggleAttribute('data-private-call',['decision','compare','terms','agree'].includes(name));
  }
  function action(label){
    canvas.setAttribute('aria-label',label+reunionText.keyboard);
  }
  function knock(){
    if(second!==null||age()<.35)return;
    if(first!==null&&now-first<.12)return;
    hide();roomTone.play('tap');
    if(first===null){
      first=now;
      later(4,()=>{if(second===null)announce(reunionText.second,Infinity)});
      return;
    }
    second=now;
    later(.36,()=>{reply=now;roomTone.play('reply')});
    later(.93,()=>{
      change('reply');
      say({x:366,y:231},reunionText.comeIn,Infinity);
      action(reunionText.hand);
      afterLine(1.35,()=>showAnswers([[reunionText.back,decision]]));
    });
  }
  function decision(){
    change('decision');clock.textContent=reunionText.privateCall;
    roomTone.play('fabric');
    if(game.optimized.length){
      later(.8,()=>ask(reunionText.customDecision,[
        [reunionText.accept,today],[reunionText.revise,revise]
      ]));
      return;
    }
    later(.8,()=>ask(reunionText.decision,[
      [reunionText.accept,accept],[reunionText.reject,compare]
    ]));
  }
  // The memory is intact. What changes is which habits he chose for her.
  function today(){
    change('terms');
    const order=[game.question,...recollections.keys()];
    const kept=order.find(i=>!game.optimized.includes(i));
    const changed=order.find(i=>game.optimized.includes(i));
    xu(endingD.form,4.6);
    afterLine(4.8,()=>{
      clock.textContent=reunionText.clock;roomTone.play('page');
      night.removeAttribute('data-private-call');
      lines([
        [lin,recollections[kept].keptLine,4.4],
        [lin,recollections[changed].changedLine,4.4],
        [you,endingD.change,3.2],
        [lin,endingD.pen,2.8]
      ],()=>{
        change('pen');chapter(endingD.application,'05:31');
        action(endingD.givePen);
        $('controls').textContent=endingD.controls;
        later(2,()=>{if(scene==='pen')announce(endingD.hint,Infinity)});
      });
    });
  }
  function lendPen(){
    change('writing');roomTone.play('fabric');
    later(1.15,()=>roomTone.play('page'));
    later(3.1,()=>{
      change('today');
      lines([
        [you,endingD.unchanged,2.6],
        [lin,endingD.lastLine,3.1],
        [you,endingD.expires,2.4],
        [lin,endingD.agree,3.8],
        [you,endingD.tomorrow,2.6],
        [lin,endingD.askAgain,4.3]
      ],()=>{
        change('signed');clock.hidden=true;game.place=endingD.title;
        action(endingD.back);announce(endingD.returnHint,Infinity);
      });
    });
  }
  function compare(){
    change('compare');
    xu(reunionText.compare,5);
    afterLine(5.1,openComparison);
  }
  function openComparison(){
    reviewDifferences(playTake,lookAgain,finishReview);
  }
  function lookAgain(){
    change('again');game.lookedAgain=true;clock.textContent=reunionText.clock;
    lines([[lin,reunionText.what,2.4],[you,reunionText.blurred,2.9]],()=>{
      change('closer');roomTone.play('fabric');
      later(.85,()=>choose(lin,reunionText.closer,[[reunionText.clear,()=>{
        lines([[you,reunionText.clear,2.3],[lin,reunionText.yes,2.1]],()=>{
          showAnswers([[reunionText.acceptHer,accept],[reunionText.refuse,finishReview]]);
        });
      }]]));
    });
  }
  function finishReview(){
    change('closed');clock.textContent=reunionText.ward;
    later(.85,()=>patientStatement());
  }
  function accept(){
    change('agree');
    xu(endingB.agreed,5.5);
    afterLine(5.6,()=>{
      change('switch');clock.textContent=reunionText.clock;roomTone.play('click');
      action(endingB.switchHint);
      later(3,()=>{if(scene==='switch')announce(endingB.lights,Infinity)});
    });
  }
  function turnOff(){
    change('yesterday');lightsOut=now;roomTone.play('click');
    const line=game.firstAnswer==='fine'?endingB.doubt:endingB.badDay;
    later(1.1,()=>lines([[lin,line,3.9]],()=>{
      choose(lin,endingB.ask,[[endingB.yes,()=>{
        lines([[you,endingB.yes,1.65]],()=>choose(lin,endingB.howLong,[[endingB.years,sixYears]]));
      }]]);
    }));
  }
  function sixYears(){
    change('years');say(you,endingB.years,2.9);
    later(1.65,train);
    timedLine(5.25,()=>lines([
      [lin,endingB.tell,3.45],
      [you,endingB.start,2],
      [lin,endingB.wait,3],
      [lin,endingB.yesterday,2.6]
    ],()=>choose(lin,endingB.question,[
      [endingB.shaxian,()=>dinner(true)],[endingB.skipped,()=>dinner(false)]
    ])));
  }
  function dinner(ate){
    change('dinner');
    lines(ate?[
      [you,endingB.shaxian,2.8],
      [lin,endingB.open,2.3],
      [you,endingB.moved,2.8],
      [lin,endingB.remember,3],
      [you,endingB.cilantro,4.1],
      [lin,endingB.me,3],
      [you,endingB.yes,2.2],
      [lin,endingB.wrong,3.8]
    ]:[
      [you,endingB.skipped,2.6],
      [lin,endingB.when,2.2],
      [you,endingB.four,3.3],
      [lin,endingB.then,2],
      [you,endingB.appointment,3],
      [lin,endingB.restaurant,4.3],
      [you,endingB.moved,2.8],
      [lin,endingB.cross,3.4]
    ],offerCoat);
  }
  function offerCoat(){
    change('standing');chairAt=now;roomTone.play('fabric');
    walk(lin,333,266,()=>{
      face(lin,you);lin.pose=2;lin.reach=Infinity;
      change('coat');action(endingB.coat);
      showAnswers([[endingB.coat,takeCoat]]);
    },39);
  }
  function takeCoat(){
    change('before');coatAt=now;roomTone.play('fabric');
    walk(you,272,265,()=>{
      face(you,lin);lin.pose=0;
      lines([[you,endingB.previous,2.45],[lin,endingB.what,2.2],[you,endingB.askAgain,3.7]],()=>{
        chairBack=now;roomTone.play('fabric');
        later(1,()=>{
          change('sit');action(endingB.sit);
          choose(lin,endingB.yesAsk,[[endingB.sit,sit]]);
        });
      });
    },44);
  }
  function sit(){
    change('return');roomTone.play('fabric');
    let waiting=2;
    for(const [person,x] of [[you,244],[lin,355]]){
      walk(person,x,247,()=>{
        face(person,person===lin?you:lin);posture(person,7);
        if(--waiting===0){
          change('last');
          later(1.6,()=>{
            say(lin,endingB.finalQuestion,4.7);
            waitForLine(()=>scene==='last');
          });
          later(6.5,()=>{
            clock.hidden=true;
            change('fade');
            later(3,()=>{
              change('end');announce(endingB.returnHint,Infinity);
              action(endingB.back);
            });
          });
        }
      },37);
    }
  }

  function target(x,y){
    if(scene==='pen'&&x>365&&x<430&&y>129&&y<271)return {label:endingD.give,act:lendPen};
    if(scene==='signed')return {label:'',act:completeGame};
    if(scene==='table'&&second===null&&y>108&&y<312)return {label:age()>4?reunionText.knock:'',act:knock};
    if(scene==='reply'&&age()>1.3&&x>306&&x<467&&y>100&&y<229)return {label:reunionText.back,act:decision};
    if(scene==='switch'&&abs(x-300)<42&&y>164&&y<268)return {label:endingB.switchOff,act:turnOff};
    if(scene==='coat'&&abs(x-303)<38&&y>183&&y<277)return {label:endingB.coat,act:takeCoat};
    if(scene==='sit'&&x>203&&x<391&&y>165&&y<266)return {label:endingB.sit,act:sit};
    if(scene==='end')return {label:'',act:completeGame};
  }
  function key(code){
    if(directions.includes(code))return;
    if(scene==='pen')lendPen();
    else if(scene==='signed')completeGame();
    else if(scene==='table')knock();
    else if(scene==='reply'&&age()>1.3)decision();
    else if(scene==='switch')turnOff();
    else if(scene==='coat')takeCoat();
    else if(scene==='sit')sit();
    else if(scene==='end')completeGame();
    else if(talk())answers.querySelector('button')?.focus();
  }
  function camera(){
    if(['table','reply','pen','writing','signed'].includes(scene))return {x:320,zoom:1.4};
    if(scene==='switch')return {x:300,y:201,zoom:1.96};
    if(['return','last','fade','end'].includes(scene))return {x:300,y:148,zoom:1.32};
    return {x:300,y:180,zoom:1.66};
  }
  function hand(x,y,girl,at){
    const delta=at===null?10:now-at;
    const impact=delta<.23?1-delta/.23:0;
    const lift=girl&&second!==null?1-ramp(second,.36):0;
    const dy=decreased.matches?0:round(12*impact-7*lift);
    const sign=girl?-1:1;
    pool(x-sign*72,y+14,106,18,'#4c314caa');
    pool(x-sign*5,y+10,20,5,'#6c374c87');
    const scale=clamp(cam.w/350,.68,1);
    c.save();c.translate(round(x),round(y)+dy);c.scale(sign*scale,scale);
    c.drawImage(art.sleeves,0,girl?100:0,250,100,-244,-62,250,100);
    c.restore();
    if(delta<.56){
      c.strokeStyle='rgba(255,252,211,'+(1-delta/.56)+')';
      c.lineWidth=2;c.beginPath();
      c.ellipse(x,y+12,6+delta*58,2+delta*24,0,0,Math.PI*2);c.stroke();c.lineWidth=1;
    }
  }
  function table(t){
    c.drawImage(art.table,0,0);
    c.save();c.translate(Math.max(199,cam.x-cam.w/2+10),241);c.rotate(.07);
    rect('#704959',0,1,100,56);rect('#fff5db',0,0,100,55);
    c.drawImage(photo,4,3,92,46);c.restore();
    const fidget=first===null?3*sin(t*2.5):0;
    hand(381+fidget-51*ramp(second,.32),168+fidget,true,reply);
    hand(293,213,false,second??first);
  }
  function agreement(t){
    c.drawImage(art.table,0,0);
    const elapsed=scene==='signed'?4:scene==='writing'?age():0;
    const progress=(start,duration)=>clamp((elapsed-start)/duration,0,1);
    c.save();
    c.font='12px "PingFang SC",sans-serif';
    function ink(text,x,y,color='#415563'){
      c.fillStyle=color;c.fillText(text,x,y);
    }
    pool(309,218,124,95,'#29213477');
    rect('#56394566',235,97,144,174);rect('#ddc8a9',231,93,144,174);
    rect('#fff1d7',231,91,144,173);rect('#54727a',231,91,144,4);
    for(let y=100;y<264;y+=4)rect('#c0a28313',231,y,144,1);
    ink(endingD.application,242,113);ink('0471',333,113,'#7c8886');
    rect('#bcb7a3',242,119,122,1);
    ink(endingD.original,297,135);ink(endingD.optimized,335,135);
    recollections.map(item=>item.trait).forEach((name,i)=>{
      const y=152+17*i;
      ink(name,241,y);
      for(const x of [310,347]){
        rect('#9ba39b',x-5,y-9,10,10);rect('#fff1d7',x-4,y-8,8,8);
      }
      const x=game.optimized.includes(i)?347:310;
      for(let j=0;j<11;j++)rect('#365576',x-5+j,y-2-abs(j-3),2,2);
    });
    rect('#bcb7a3',242,228,122,1);
    ink(endingD.valid,241,249);ink(endingD.permanent,297,249);
    const strike=progress(1,.42),write=progress(1.65,.75);
    for(let i=0;i<32*strike;i++)rect('#aa4738',294+i,246-i*.12,2,2);
    c.save();c.beginPath();c.rect(329,231,36*write,26);c.clip();
    c.font='bold 15px "Kaiti SC",serif';ink(endingD.title,331,250,'#a14436');c.restore();
    const reach=progress(.32,.65),away=progress(2.42,.4);
    const x=390-96*reach+32*strike+36*write+32*away;
    const y=242+4*reach-4*strike+6*write-25*away;
    if(scene==='pen')pool(395,205,28,66,'rgba(255,207,110,'+(.55+.18*sin(t*4))+')');
    c.translate(round(x),round(y));c.rotate(.15+.5*(reach-away));
    rect('#48243655',-2,-86,9,82);rect('#482838',-4,-89,8,82);
    rect('#b24f3e',-3,-82,6,75);rect('#ffad74',-2,-82,2,75);
    rect('#efb278',-3,-88,6,6);rect('#4d3640',-4,-83,8,2);
    for(let i=0;i<7;i++)rect(i<5?'#ebc48e':'#973b30',-3+(i>>1),-7+i,7-2*(i>>1),1);
    c.restore();
    if(scene==='writing'&&!decreased.matches){
      const slide=1-progress(0,.32)+progress(2.82,.28);
      c.save();c.translate(round(x+9+180*slide),round(y-19-68*slide));
      c.rotate(-.42);c.scale(-.69,.69);
      c.drawImage(art.sleeves,0,100,16,100,-429,-62,186,100);
      c.drawImage(art.sleeves,0,100,250,100,-244,-62,250,100);
      c.restore();
    }
  }
  function desk(t){
    if(scene==='closer')lamp=300+12*ramp(since,.65);
    if(scene==='closed'||scene==='agree')lamp=300+(game.lookedAgain?12*(1-ramp(since,.65)):0);
    const power=1-ramp(lightsOut,.6);
    pool(300,252,40,10,'#26314b87');
    for(const x of [278,317]){
      rect('#27364c',x,214,5,38);rect('#839eae',x+1,222,2,26);
    }
    rect('#27384c',272,211,56,12);rect('#ceb699',272,210,56,5);
    rect('#f8ecdb',274,207,52,5);rect('#648297',274,217,52,3);
    rect('#15233b',292,222,16,6);rect(power?'#ffb863':'#55748b',295,224,10,2);
    if(scene==='switch')pool(300,224,20,12,'rgba(255,194,101,'+(.6+.26*sin(t*4))+')');
    const x=round(lamp);
    rect('#66464c',x-9,205,18,3);rect('#bb895c',x-7,204,14,2);
    rect('#634555',x-2,184,4,21);rect('#efbe77',x-1,184,2,20);
    for(let i=0;i<15;i++){
      const w=8+Math.floor(i*.38);
      rect('#765259',x-w,175+i,2*w,1);
      rect(power?'#ffbd61':'#b6a397',x-w+1,175+i,2*w-2,1);
      for(let j=-1;j<=1;j++)rect(power?'#ffe3a0':'#e1d6c3',x+round(w*j*.55),175+i,2,1);
    }
    rect(power?'#fffac6':'#807484',x-13,190,26,2);
    if(power){
      pool(x,190,67,60,'rgba(255,171,66,'+(.44*power)+')');
      pool(x,190,23,19,'rgba(255,246,152,'+(.72*power)+')');
    }
  }
  function coat(x,y){
    x=round(x);y=round(y);
    for(let j=0;j<36;j++){
      const w=10+Math.min(4,j>>1);
      rect('#17223b',x-w,y+j,w*2,1);
      rect('#335673',x-w+2,y+j,w*2-4,1);
      rect('#5e8195',x-8,y+j,2,1);
      rect('#203652',x+4,y+j,5,1);
      if(j<10)rect('#a0bcca',x-9+j,y+j,3,1);
      if(j%8===3)rect('#e8ba7d',x-2,y+j,2,2);
    }
    rect('#17223b',x-12,y+35,25,2);
  }
  function room(t){
    if(chairAt!==null){
      const offset=round(12*(ramp(chairAt,.65)-ramp(chairBack,.65)));
      c.drawImage(art.chair,0,0,83,95,302,174,83,95);
      c.drawImage(art.chair,84,0,84,95,302+offset,174,84,95);
      c.drawImage(art.meeting,380,222,20,71,380,222,20,71);
    }
    if(scene==='last'||scene==='fade'){
      c.save();c.globalAlpha=.48*ramp(chairBack,2);
      for(const a of [you,lin]){
        c.drawImage(art.friday,20*64,a===lin?256:0,64,64,a.x-64,20,128,128);
      }
      c.restore();
      rect('#b4d7e633',188,30,220,112);
      c.drawImage(art.meeting,323,30,6,115,323,30,6,115);
    }
    rect('#23375722',0,0,640,360);
    desk(t);drawVisitor(you,t);drawVisitor(lin,night.hasAttribute('data-private-call')?1:t);
    if(scene==='coat'){
      const f=easeInOut(age()/.28);
      c.save();c.globalAlpha=f;coat(324-19*f,217+6*f);c.restore();
    }
    if(coatAt!==null)coat(305+(you.x+14-305)*ramp(coatAt,.6),you.y-43);
    if(lightsOut!==null)rect('rgba(34,54,85,'+(.14*ramp(lightsOut,1))+')',0,0,640,360);
    if(scene==='fade'||scene==='end')rect('rgba(23,19,33,'+(scene==='end'?1:clamp(age()/2.8,0,1))+')',0,0,640,360);
  }
  function draw(t){
    if(['pen','writing','signed'].includes(scene))agreement(t);
    else if(scene==='table'||scene==='reply')table(t);
    else room(t);
  }
  function dispose(){
    delete night.dataset.meeting;
    night.removeAttribute('data-private-call');
  }
  $('controls').textContent=reunionText.controls;
  if(start==='compare'){
    change('compare');clock.textContent=reunionText.privateCall;openComparison();
  }else if(start==='statement'){
    change('closed');clock.textContent=reunionText.ward;patientStatement();
  }else if(start==='ending-b')accept();
  else if(start==='ending-d')today();
  else{
    change('table');action(reunionText.table);
    later(4,()=>{
      if(scene==='table'&&first===null)announce(reunionText.knock,Infinity);
    });
  }
  return {camera,draw,target,tap:(x,y)=>target(x,y)?.act(),key,dispose,
    get touchable(){return ['reply','coat','sit'].includes(scene)}};
}
