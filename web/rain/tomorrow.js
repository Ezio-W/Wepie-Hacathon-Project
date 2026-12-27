'use strict';

// 07.1. Both answers happen in the same foyer, under the same light.
function lastQuestion(preview='hall'){
  const v=game.visit,text=tomorrowText;
  const time=v.hallTime||'21:36',label='周五　'+time;
  const s=rainSequence(text.hall,label,text.controls);
  let handset=null,reopenAttachment=false;
  const replayAttachment=()=>session.restoring&&session.frame<=session.archiveThrough;
  const {set,wait,ask,lines,one,tween}=s;
  const start=now;
  let hand=null,first=null,lace=null,knot=null,second=null,up=null,turn=null;
  let door=null,close=null,phone=false,sent=null,roll=null,dark=null;
  const step=(at,delay=0,seconds=.55)=>at===null?0:easeInOut((now-at-delay)/seconds);
  roomTone.place('room');you=actor(595,321,-1);lin=actor(500,306,-1);cat=actor(627,334,-1);
  actors=[you,lin,cat];
  function enter(){
    chapter(text.hall,time);
    walk(lin,287,315,()=>{
      face(lin,you);roomTone.play('page');set('fold',.8,give);
    },89);
    walk(you,559,315,()=>{
      face(you,lin);walk(you,378,315,()=>face(you,lin),94);
    },87);
  }
  function give(){
    hand=now;roomTone.play('fabric');
    set('hand',1.18,()=>lines(text.bye,()=>{
      posture(lin,6);first=now;roomTone.play('fabric');
      set('shoe',1.35,()=>lines(v.guest?text.leaving:text.morning,unlace));
    }));
  }
  function unlace(){
    lace=now;roomTone.play('fabric');
    set('undo',.89,()=>lines(v.guest?text.askAgain:text.lastWeek,()=>{
      knot=now;roomTone.play('fabric');
      set('knot',1.26,()=>one('薇π',text.fear,()=>{
        set('silence',1.85,()=>one('薇π',text.years,remember));
      }));
    }));
  }
  function remember(){
    turn=now;const earlier=text[game.firstAnswer==='notGood'?'notGood':'fine'];
    set('look',.69,()=>lines([...(v.cilantro?[['薇π',text.herb,2.7]]:[]),...text.different,...earlier],shoes));
  }
  function shoes(){
    second=now;roomTone.play('fabric');
    if(v.guest){
      const nest=game.bed==='围巾'?text.scarf:text.blanket;
      set('second',1.22,()=>lines([...text.paper,['薇π',nest,3.4]],()=>{
        set('paperPause',1.2,()=>lines(text.invite,()=>{
          up=now;posture(lin,0);roomTone.play('fabric');
          set('rise',.85,()=>one('薇π',text.like,()=>set('hold',1.45,question),3.1));
        }));
      }));
      return;
    }
    set('second',1.22,()=>lines(text.plan,()=>{
      set('clock',2.4,()=>lines(text.tomorrow,()=>{
        up=now;posture(lin,0);roomTone.play('fabric');
        set('rise',.85,()=>one('薇π',text.together,()=>set('hold',1.45,question),3.1));
      }));
    }));
  }
  function question(){
    roomTone.play('fabric');
    ask('answer',[[text.yes,()=>answer('E')],[text.no,()=>answer('C')]]);
    // No preselection. Even E/Enter must wait for a deliberate direction.
    answers.dataset.prompt='final';
    say(lin,v.guest?text.begin:text.ask,Infinity);
    if(!session.restoring)canvas.focus({preventScroll:true});
  }
  function answer(branch){
    v.finalAnswer=branch;
    if(branch==='E'){
      one('你',text.yes,()=>lines(endingE.sure,()=>{
        lin.pose=2;lin.reach=now+1.25;
        set('still',1.68,()=>{lin.pose=0;lines(endingE.when,open)});
      }));
    }else{
      one('你',text.no,()=>set('wait',1.78,()=>one('薇π',fridayC.ok,()=>{
        roomTone.play('fabric');
        set('strap',1.24,()=>lines(fridayC.sorry,()=>{
          walk(lin,264,302,()=>{
            orient(lin,0,-1);
            one('你',fridayC.remember,()=>{
              face(lin,you);
              lines(v.pocketed?fridayC.route:fridayC.oldRoute,open);
            });
          },49);
          set('leaving');
        }));
      })));
    }
  }
  function open(){
    orient(lin,0,-1);door=now;roomTone.play('door');roomTone.place('hall');
    set('open',.83,()=>{
      set('step');
      walk(lin,296,269,()=>{
        face(lin,you);
        const yes=v.finalAnswer==='E';
        if(!v.pairPhoto){
          lines([...(yes?endingE.still.slice(0,2):[]),['薇π',text.catOnly,3.3]],leave);
        }else lines(yes?endingE.still:fridayC.photos,leave);
      },62);
    });
  }
  function leave(){
    set('leave');
    walk(lin,323,231,()=>{
      close=now;roomTone.play('door');
      set('close',1,()=>{
        if(v.finalAnswer==='C'){
          roll=now;roomTone.play('capRoll');v.cap='hall';
        }
        set('takeOut',1.33,select);
      });
    },51);
  }
  function select(){
    you.pose=2;you.reach=Infinity;phone=true;roomTone.play('click');
    if(v.guest){
      set('photos');
      const prints=[];
      handset=streetPhone(()=>{
        handset=null;phone=false;you.pose=0;
        if(v.finalAnswer==='E')laterYears();
        else if(replayAttachment())attachment();
        else switchOff();
      },()=>false,null,{
        time,
        open({photo,options}){
          prints.push(photo(text.catAlt,108,108,ctx=>drawCatPhoto(ctx,0,0,108,v.catPhoto),'pending'));
          if(v.pairPhoto)prints.push(photo(text.pairAlt,120,120,ctx=>pairPhoto(ctx,0,0,120),'pending'));
          options('send',[['send',v.pairPhoto?text.sendBoth:text.sendOne]]);
        },
        answer(phase,id,{send,status,options}){
          if(phase!=='send'||id!=='send')return;
          v.sent=[v.catPhoto,v.pairPhoto].filter(Boolean);
          roomTone.play('click');
          const deliver=()=>{
            prints.shift().classList.replace('pending','outgoing');
            roomTone.play('message');
            if(prints.length)send(null,[],.37,deliver);
            else{
              status(text.sent);
              options('close',[['close',text.putDown]]);
            }
          };
          send(null,[],.64,deliver);
        }
      });
      handset.open(true);return;
    }
    wait('send',text.send,send,()=>true);
  }
  function send(){
    v.sent=[v.catPhoto,v.pairPhoto];sent=now;
    roomTone.play('click');
    set('sent',.64,()=>{
      roomTone.play('message');set('chime',.37,()=>{
        roomTone.play('message');set('quiet',1.48,()=>{
          if(v.finalAnswer==='C'&&replayAttachment()&&session.frame>=session.archiveFrame)attachment();
          else{
            phone=false;you.pose=0;
            if(v.finalAnswer==='E')laterYears();
            else switchOff();
          }
        });
      });
    });
  }
  // Replay only: keep old input IDs and timing until the saved cutoff.
  function attachment(){
    phone=true;you.pose=2;you.reach=Infinity;
    v.archive??={read:false};
    if(v.guest){
      const a=archiveText;
      set('file');
      const icon=ctx=>{
        ctx.fillStyle='#203c4c';ctx.fillRect(0,0,26,26);
        ctx.fillStyle='#9be9d5';ctx.fillRect(10,4,6,18);ctx.fillRect(4,10,18,6);
      };
      handset=streetPhone(()=>{handset=null},()=>false,null,{
        contact:a.again,avatar:icon,time,
        open({options}){
          const card=document.createElement('article');
          const date=document.createElement('small'),title=document.createElement('strong');
          date.textContent=a.pass+'\n'+a.meeting;title.textContent=a.attachment;
          card.append(date,title,a.author+'\n'+a.permission);$('phoneThread').append(card);
          options('file',[['read',a.open],['skip',a.later]]);
        },
        answer(phase,id,{dismiss}){
          dismiss();phone=false;
          if(id==='read')playArchive();else switchOff();
        }
      });
      handset.open(true);return;
    }
    ask('attachment',[[archiveText.open,()=>playArchive()],[archiveText.later,switchOff]]);
    canvas.setAttribute('aria-label',[archiveText.pass,archiveText.meeting,archiveText.attachment,
      archiveText.author,archiveText.permission].join('。'));
  }
  function playArchive(){
    const hall=home;
    set('reading');
    openHistory('archive',()=>{
      home=hall;roomTone.place('room');s.label(text.hall,label);
      game.chapterAt=now-4;phone=true;you.pose=2;you.reach=Infinity;
      blendShot(.62);set('returned',1.05,switchOff);
    });
  }
  function switchOff(reopen=replayAttachment()){
    phone=false;you.pose=0;canvas.setAttribute('aria-label',text.controls);
    // Off remains item zero for saves recorded before the attachment existed.
    const options=[[text.off,extinguish]];
    reopenAttachment=reopen&&!v.archive?.read;
    if(reopenAttachment)options.push([archiveText.again,attachment]);
    ask('light',options,(x,y)=>{if(x>400&&x<507&&y>78&&y<182)extinguish()});
  }
  function retireAttachment(){
    if(!['file','attachment','returned'].includes(s.beat)&&!(s.beat==='light'&&reopenAttachment))return false;
    if(s.beat==='file')handset?.act('skip');
    switchOff(false);
    return true;
  }
  function extinguish(){
    orient(you,1,0);set('reach');
    walk(you,421,301,()=>{
      you.pose=2;you.reach=now;
      set('click',.48,()=>{
        dark=now;roomTone.play('click');set('off',1.4,laterYears);
      });
    },60);
  }
  function laterYears(){
    blendShot(1.06);home=afterSixYears();
  }
  function render(dt){
    const t=decreased.matches?1:now;
    const wide=step(start,0,2.4);
    const clock=s.beat==='clock'?tween(0,.68)-tween(1.62,.7):0;
    const intro=preview==='hall'?1-wide:0;
    const light=['light','reach','click','off'].includes(s.beat);
    const wideDoor=door!==null&&close===null;
    // Make room for the handset on the right before it slides into view.
    const readingPhone=v.guest&&(s.beat==='takeOut'||phone)&&canvas.clientWidth>canvas.clientHeight;
    visitCamera(dt,[readingPhone?426:light?406:346+118*intro+119*clock,light?208:235-135*clock,
      (light?473:427)+94*intro-193*clock,(light?290:268)+86*intro-76*clock]);
    if(cam.h<360&&!light)cam.y=Math.max(cam.y,318-.31*cam.h-137*clock);
    c.drawImage(art.inside,0,0);drawFoyerTowel(false);
    if(v.guest){
      c.save();c.translate(598,311);c.scale(1,.76);foldedUmbrella(0,0,.09);c.restore();
    }else foldedUmbrella(147,311,-.09,true);
    const gap=step(door,0,.82)-step(close,0,.89);
    if(gap>0)openFoyer(gap);
    // The wall clock is part of the set, not a flash-forward subtitle.
    if(!v.guest){
      rect('#532739',433,89,74,30);rect('#733b3b',435,91,70,26);rect('#301f30',438,94,64,20);
      c.font='bold 16px monospace';c.fillStyle='#ffe6a1';c.fillText(time,445,110);
    }
    rect('#733937',435,133,13,18);rect('#ffce96',436,134,11,15);rect('#aa6440',438,141,7,2);
    if(s.beat==='light')pool(442,141,27,32,'#ffcf82ce');
    if(close===null||gap>0){
      c.save();
      const duck=decreased.matches?0:step(first,.35,.59)-step(turn,0,.62)+step(second,0,.36)-step(second,.82,.4);
      const away=step(door,.82,1.1)*.07+clamp((269-lin.y)/38,0,1)*.19;
      if(wideDoor||close!==null){
        c.beginPath();c.rect(236,12,166*gap,348);c.clip();
      }
      // Leave her shoes where she put them. The sprite masks the change.
      for(const [i,at] of [first,second].entries()){
        const u=step(at,.28,.42);
        if(u>=1)continue;
        const x=262+i*17,y=327;
        c.save();c.globalAlpha=1-u;
        rect('#2a1b2b',x-9,y-8,18,10);rect('#914c39',x-8,y-7,16,7);
        rect('#d88553',x-7,y-7,12,3);rect('#f0cf9b',x-8,y,16,1);
        for(let j=0;j<3;j++)rect('#f7d994',x-4+j*3,y-7,1,3);
        c.restore();
      }
      const carried=v.guest?step(up,.08,.35):step(hand,.23,.42);
      if(carried<1){
        c.save();c.globalAlpha=1-carried;
        c.translate(v.guest?240:you.x-26,311);c.scale(1,.76);
        foldedUmbrella(0,0,v.guest?-.09:.09,!!v.guest);c.restore();
      }
      pool(lin.x,lin.y,29,6,'#28152abb');
      c.save();c.translate(lin.x,lin.y+round(2*duck));c.scale(1.36-away,1.36-away);c.translate(-lin.x,-lin.y);
      drawPerson(lin,t);c.restore();
      c.save();c.globalAlpha=carried;
      c.translate(round(lin.x+24-away*21),round(lin.y-2));
      c.scale(.85-away,.64-away*.5);foldedUmbrella(0,0,.09,!!v.guest);
      if(s.beat==='hand')stageCue(v.guest?'shoes':'umbrella');
      if(v.guest&&s.beat==='rise')stageCue('takeUmbrella');
      if(['undo','knot','still','strap'].includes(s.beat))stageCue(s.beat);
      c.restore();
      if(v.stayed===false){
        const put=step(hand,0,.44)-step(up,.05,.4);
        c.save();c.globalAlpha=1-put;
        visitBag(lin.x-22,lin.y-53+9*put,false,true);
        if(put){c.globalAlpha=put;visitBag(328,289,false,true)}
        c.restore();
      }
      if(s.beat==='paperPause')stageCue('foldedNote');
      if(s.beat==='fold'){
        const f=tween(.15,.5);
        rect('#ffd891',lin.x+15,lin.y-73+24*f,14-10*f,10-6*f);
      }
      c.restore();
    }
    pool(you.x,you.y,32,7,'#24162faa');
    c.save();c.translate(you.x,you.y);c.scale(1.36,1.36);c.translate(-you.x,-you.y);
    drawPerson(you,t);c.restore();
    if(phone&&!v.guest)smallPhone(you.x-19,you.y-64);
    if(roll!==null){
      const f=step(roll,0,1.17);
      lid(629-245*f,334-9*f-6*abs(sin(f*Math.PI*4))*(1-f),true,f*22);
    }
    if(intro||dark!==null)rect('rgba(9,12,34,'+(.73*(1-step(start,.26,.53))+.87*step(dark,0,.87))+')',0,0,640,360);
    present();hover.hidden=true;canvas.style.cursor=['light','send'].includes(s.beat)?'pointer':'default';
    if(s.beat==='attachment')albumScreen(()=>{
      const a=archiveText;
      g.fillStyle='#1d2637';g.fillRect(-119,-73,238,146);
      albumLabel(a.pass,0,-51,12);albumLabel(a.meeting,0,-32,10,'#adbfcc');
      g.fillStyle='#e9ddc3';g.fillRect(-109,-19,218,83);
      g.fillStyle='#b78254';g.fillRect(-109,-19,218,3);
      albumLabel(a.attachment,0,4,11,'#443039');
      albumLabel(a.author,0,29,12,'#643e2d');albumLabel(a.permission,0,49,10,'#584944');
    },true);
    else if(phone&&!handset&&s.beat!=='returned')albumScreen(()=>{
      photoPair(v,sent!==null);
      albumLabel(text.thread,0,-66,10);
    },true);
  }
  if(preview==='hall')enter();
  else{
    Object.assign(lin,actor(287,315,1));Object.assign(you,actor(378,315,-1));
    hand=first=knot=second=up=now-8;
    if(preview==='answer')question();
    else answer(preview==='yes'?'E':'C');
  }
  s.observe(()=>handset?.tick());
  const api=s.api(render);
  api.retireAttachment=retireAttachment;
  Object.defineProperty(api,'phone',{get:()=>handset});
  return api;
}

function openFoyer(gap){
  const width=round(166*gap);
  if(width<1)return;
  c.save();c.beginPath();c.rect(236,15,168,281);c.clip();
  c.drawImage(art.landing,192,6,168,281,236,15,168,281);
  rect('#22214055',236,15,168,281);
  rect('#27223c',236,275,168,21);
  for(let i=0;i<168-width;i++){
    const u=i/(168-width),inset=round((1-u)*gap*24);
    c.drawImage(art.inside,236+Math.floor(u*168),15,1,281,236+width+i,15+inset,1,281-inset*2);
  }
  rect('#703f36',236+width,15+24*gap,4,281-48*gap);
  c.restore();
  pool(266,295,97*gap,25,'#afc4ea44');
}
