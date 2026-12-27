'use strict';

// Both photographs are drawn locally, in the same ink scale as the street.
function wetPuppy(g=canvas.getContext('2d')){
  g.save();g.translate(-68,-47);
  const b=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  b('#755056',0,0,136,85);
  for(let i=0;i<7;i++){
    b('#a56853',0,13*i,136,2);b('#503643',0,13*i+11,136,2);
    b('#5c3743',i*47%128,13*i,2,12);
  }
  for(const x of [8,32]){
    b('#533549',x-2,11,22,45);b('#34263a',x,8,18,45);
    b('#bf7958',x+2,10,14,39);b('#713946',x+4,13,10,16);
    b('#6f4948',x+2,37,14,13);b('#f1b685',x+2,49,14,2);
    for(let j=0;j<3;j++)b('#ffd1a3',x+4,29+j*3,10,1);
    for(let j=0;j<6;j++)b('#95bdce',x+5+j*11%11,36+j*7%12,2,1);
  }
  for(let i=0;i<16;i++)b('#b5d5e188',7+(i*83)%112,57+(i*7)%24,4+i%7,1);
  const ink={
    x:'#322133',r:'#814039',a:'#b96a42',f:'#f5bc77',w:'#ffe2ad',b:'#25557a',
    c:'#57a9cf',d:'#97deed',o:'#171324',p:'#e78b79'
  };
  const rows=[
    '        xxxxxxx','      xxwwwwfffxx','    xxaaawwwfffafxx','   xraaaaawwfffaaaax',
    '  xraafffawwffaffaarx','  xraffaffwwfffaffarx','  xraffoafwwffaoafarx',
    '  xrrafwwwwwwwwwwarrx','   xrawwwwoooowwwarx','    xxwwwwwoowwwwxx',
    '      xwwwwppwwwx','     xbxxwwwwwxxbcx','    xbcdccccccccdcbx',
    '   xbcdccbbdbbccddcbx','   xbdccbwwwwwxbcccbx','  xbdccbxwwwwwaxbcccbx',
    '  xbccbxarwwwaarxbccbx',' xbccbxfarwwwaaraxbccbx',' xbbbxwfaxxxxxafwxbbbbx',
    '  xxxxwwwwxxxwwwwxxxxx','      xxxx   xxxx'
  ];
  rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(ink[k])b(ink[k],50+3*i,12+3*j,3,3)}));
  for(const x of [71,95])b('#fff7da',x,30,1,1);
  g.restore();
}
function bakeryWindow(g=canvas.getContext('2d')){
  g.save();g.translate(-83,-54);g.imageSmoothingEnabled=false;
  g.drawImage(art.city,94,67,188,117,0,0,166,108);
  g.fillStyle='#abd8d888';g.fillRect(0,0,166,108);
  for(const x of [0,82,161]){
    g.fillStyle='#52333b';g.fillRect(x,0,5,108);g.fillStyle='#ce9262';g.fillRect(x+3,0,2,104);
  }
  for(let i=0;i<58;i++){
    g.fillStyle='#fffceb88';g.fillRect((i*57)%160,3+i*173%84,1,i%3+1);
  }
  g.fillStyle='#743e37';g.fillRect(0,89,166,20);g.fillStyle='#ffa863';g.fillRect(0,89,166,4);
  for(let j=0;j<3;j++){
    const x=22+j*20,y=42+7*(j%2);
    g.fillStyle='#395349';g.fillRect(x,y,2,39);
    for(let i=0;i<4;i++){g.fillStyle=i%2?'#628955':'#405f4c';g.fillRect(x-(i%2?0:9),y+15+5*i,11,4)}
    g.fillStyle='#ba5841';g.fillRect(x-7,y-4,16,10);g.fillRect(x-4,y-7,10,16);
    g.fillStyle='#ffd754';g.fillRect(x-3,y-2,6,6);
  }
  g.fillStyle='#663135';g.fillRect(20,76,52,20);g.fillStyle='#dd8358';g.fillRect(18,74,56,6);
  g.save();g.translate(119,71);g.rotate(-.14);g.scale(.27,.27);routeCardOnPaper(g);g.restore();
  g.restore();
}
// The route on her sill keeps the same turn, crossing and red correction.
function routeCardOnPaper(g){
  g.fillStyle='#ffdf9f';g.fillRect(-110,-60,220,120);
  for(const [a,b,w,h] of [[-92,30,54,4],[-43,3,4,30],[-42,3,38,4],[7,0,62,4]]){
    g.fillStyle='#575477';g.fillRect(a,b,w,h);
  }
  g.strokeStyle='#b14c34';g.lineWidth=5;g.beginPath();
  for(const p of bakeryPath)g.lineTo(...p);g.stroke();
  g.fillStyle='#a94d36';g.fillRect(70,-10,27,26);g.fillRect(-74,-39,91,4);g.fillRect(-74,-28,62,3);
}

// A friend's message and a public post are different screens, not two
// messages in a single conversation. Neither post nor photo needs a reply.
function epiloguePhone(yes,ep,done){
  const text=tomorrowText;
  const shared=!yes&&session.frame>=session.sharedEveningFrame;
  const showFeed=options=>options('feed',[['photo',fridayC.shared],['home',text.building]]);
  const reply=yes?endingE.replies[game.phoneReply]||endingE.replies.depends:fridayC.play;
  const ball=ctx=>{
    ctx.fillStyle='#19314a';ctx.fillRect(0,0,26,26);
    for(let y=-10;y<=10;y++){
      const w=round(Math.sqrt(106-y*y));
      for(let x=-w;x<=w;x++){
        const seam=x===1||y===-1||abs(x)===round(6+.05*y*y);
        ctx.fillStyle=seam?'#592e39':x-y>10?'#ffcc77':y-x>7?'#bd5936':'#ed8c45';
        ctx.fillRect(13+x,13+y,1,1);
      }
    }
  };
  return streetPhone(done,()=>false,null,{
    time:'22:45',contact:yes?text.thread:fridayC.friend,avatar:yes?null:ball,
    open({message,photo,options}){
      message(yes?homeText.phone.question:fridayC.court);
      if(yes)photo(endingE.puppyAlt,136,85,ctx=>{ctx.translate(68,47);wetPuppy(ctx)});
      options('reply',[['send',reply]]);
    },
    answer(phase,id,{send,message,options,page,photo,dismiss}){
      if(phase==='reply'){
        ep.reply=reply;roomTone.play('click');
        send(reply,yes?[endingE.come]:[],1.12,()=>{
          if(yes){
            roomTone.play('message');
            options('close',[['close',text.putDown]]);
          }else if(shared){
            roomTone.play('message');message(fridayC.watch);
            options('watch',[['fixed',fridayC.fixed]]);
          }else showFeed(options);
        });
      }else if(phase==='watch'&&id==='fixed'){
        roomTone.play('click');message(fridayC.fixed,true);showFeed(options);
      }else if(id==='home')dismiss();
      else if(id==='photo'){
        ep.photo=true;roomTone.play('page');page(fridayC.post);
        photo(fridayC.windowAlt,166,108,ctx=>{ctx.translate(83,54);bakeryWindow(ctx)},'post');
        const caption=document.createElement('article');
        caption.textContent=fridayC.upstairs.map(line=>line[1]).join('\n');
        $('phoneThread').append(caption);
        options('close',[['close',text.building]]);
        $('phoneThread').scrollTop=0;
      }
    }
  });
}

function afterSixYears(){
  const v=game.visit,text=tomorrowText,yes=v.finalAnswer==='E',ending=yes?endingE:fridayC;
  const s=rainSequence(text.rain,text.date,homeText.controls);
  const {set,wait,ask,lines,one,tween,label}=s;
  const ep=v.epilogue={knocks:[],photo:false};
  const back=returnTrip();
  let location='street',panel='',bag=null,opened=null,doorTap=null,replied=null,pet=null;
  let scratch=null,fade=null,caption=null;
  const modern=v.guest||session.frame>=session.guestFrame;
  let phone=null;
  const step=(at,d=.0,len=.55)=>at===null?0:easeInOut((now-at-d)/len);
  you=actor(164,277,1);you.autumn=true;actors=[you];
  if(!yes&&modern){you.x=122;you.y=227;orient(you,0,1)}
  roomTone.place('street');roomTone.play('traffic');
  chapter(text.rain,text.six);$('chapter').textContent=text.six;$('chapter').classList.add('sixDays');
  set('years',3.45,()=>{
    if(yes)buzz();
    else if(modern){
      roomTone.play('slide');
      set('shop',.65,()=>{
        bag=now;roomTone.play('page');set('outside');
        walk(you,122,257,()=>{
          roomTone.play('fabric');
          walk(you,164,277,()=>set('bag',.52,buzz),51);
        },45);
      });
    }else{
      roomTone.play('slide');set('shop',1.08,()=>{
        bag=now;roomTone.play('page');set('bag',1.15,buzz);
      });
    }
  });
  function buzz(){
    if(modern){
      set('phone');
      phone=epiloguePhone(yes,ep,()=>{
        phone=null;
        roomTone.play('fabric');
        if(yes)one('我','……',street);else walkBack();
      });
      phone.notify();return;
    }
    roomTone.play('buzz');
    if(yes){
      panel='alert';wait('alert',homeText.phone.open,()=>{panel='dog';reply()},()=>true);
    }else{
      panel='court';reply();
    }
  }
  function reply(){
    const words=yes?endingE.replies[game.phoneReply]||endingE.replies.depends:fridayC.play;
    wait('reply',words,()=>{
      ep.reply=words;roomTone.play('click');
      set('out',1.1,()=>{
        roomTone.play('message');
        if(yes){
          panel='come';set('come',2.43,()=>{
            panel='';one('我','……',street);
          });
        }else{
          panel='feed';
          ask('feed',[[fridayC.photo,()=>{
            panel='window';ep.photo=true;
            lines(fridayC.upstairs,()=>{panel='';street()});
          }],[text.building,walkBack]]);
        }
      });
    });
  }
  function street(){wait('street',text.building,walkBack,(x,y)=>x>320&&x<535&&y<304)}
  function walkBack(){
    panel='';set('walk');
    walk(you,372,277,()=>walk(you,430,232,stairs,76),82);
  }
  function stairs(){
    blendShot(.58);location='stairs';roomTone.play('door');roomTone.place('landing');
    label(homeText.building,'22:46');you.x=146;you.y=295;
    wait('stairs',text.stairs,()=>{
      set('climb');
      walk(you,209,295,()=>walk(you,404,176,()=>walk(you,489,176,door,88),100),92);
    },(x,y)=>x>190&&y<330);
  }
  function door(){
    location='door';blendShot(.57);roomTone.place('hall');label(text.door,'22:46');
    if(yes){
      set('meow',1,()=>{
        roomTone.play('cat');one('薇π',endingE.quiet,ready,1.9);
      });
    }else set('arrive',.67,ready);
  }
  function ready(){
    const n=ep.knocks.length;
    const options=yes?[[n?endingE.more:text.knock,knock]]:
      [[n?text.open:fridayC.direct,enter],[text.knock,knock]];
    ask('door',options,(x,y)=>{
      if(x<222||x>423||y<4||y>300)return;
      if(!yes&&x>342&&y>115&&y<218)enter();else knock();
    });
  }
  function knock(){
    if(s.beat!=='door')return;
    doorTap=now;roomTone.play('knock');ep.knocks.push(now);
    if(ep.knocks.length===2){
      roomTone.place('hush');
      if(yes){
        set('listen',1.55,()=>{
          replied=now;roomTone.play('answer');set('replyTap',1.23,end);
        });
        return;
      }
      scratch=now+2.12;
    }
    ready();
  }
  function enter(){
    scratch=null;opened=now;roomTone.play('door');
    set('open',1.3,()=>{
      location='inside';blendShot(.57);roomTone.place('room');label(text.hall,'22:47');
      you=actor(305,309,1);you.autumn=true;cat=actor(641,321,-1);actors=[you,cat];
      bag=null;set('carry');
      walk(you,415,308,()=>{
        bag=now;roomTone.play('page');
        set('down',.86,()=>{
          orient(you,1,0);posture(you,6);set('crouch',.89,()=>{
            roomTone.play('paws');set('approach');
            const nuzzle=()=>{
              pet=now;roomTone.play('fabric');set('nudge',1.4,()=>one('你',fridayC.home,end,2.8));
            };
            if(!modern){walk(cat,478,319,nuzzle,32);return}
            walk(cat,533,319,()=>{
              orient(cat,-1,0);
              set('pause',.64,()=>{set('approach');walk(cat,478,319,nuzzle,27)});
            },36);
          });
        });
      },74);
    });
  }
  function end(){
    $('clock').hidden=true;fade=now;roomTone.place('quiet');
    set('fade',1.5,()=>{
      game.place=ending.label+' · '+ending.title;
      caption=now;showEndingText(v.guest&&!v.pairPhoto?{...ending,description:ending.single}:ending);
      canvas.setAttribute('aria-label',text.title+'。'+game.place+'。'+text.back);
      set('caption',1.21,()=>{set('end');announce(text.back,Infinity)});
    });
  }
  function drawStreet(t){
    c.drawImage(art.laterStreet,0,0);
    rect('#ffc379',402,1,35,22);rect('#58394a',418,0,3,24);pool(419,10,56,44,'#ffbb6066');
    pool(430,206,43,86,'#ffba546b');
    for(let i=0;i<28;i++){
      const x=31+(179*i)%190;
      rect(i%3?'#7fddc85e':'#edbc8544',x+3*sin(4*t+i),252+i*13%106,7+i%18,1);
    }
    const glass=yes?0:s.beat==='shop'?tween(0,.63):bag===null?0:1-step(bag,.39,.72);
    const fold=Math.max(easeInOut((you.x-364)/52),!yes&&modern?1-step(bag,.57,.65):0);
    const x=round(you.x),y=round(you.y);
    if(y>240)shopDoor(glass);
    pool(x,y,24,5,'#14122abb');
    if(y>250){
      c.save();c.translate(x,y+2);c.scale(.84,-.39);c.globalAlpha=.14;
      c.translate(-x,-y);drawPerson(you,t);c.restore();
    }
    c.save();c.translate(x,y);c.scale(.84,.84);underUmbrella(you,t,fold);c.restore();
    if(!yes&&(modern||bag!==null))feedBag(x-15,y-36,.75);
    if(y<=240)shopDoor(glass);
    if(s.beat==='outside')stageCue('groceries');
    fallingRain(c,t,0,0,640,360,{count:196,wind:-.15});
    pavementRain(c,t,253,{count:46});
  }
  function shopDoor(glass){
    const left=94-round(57*glass);
    rect('#529aa3a6',left,129,58,100);
    for(const u of [left,left+55]){
      rect('#223048',u,128,3,101);rect('#86aea4',u,129,1,99);
    }
    rect('#1d2b42',left,223,58,6);rect('#789896',left,223,58,2);
    rect('#326371',left+3,168,52,6);rect('#9be2c8',left+3,169,52,1);
    rect('#d0efe060',left+5,137,3,78);
    rect('#cbddca',left+48,165,2,19);
  }
  function feedBag(x,y,scale=1){
    c.save();c.translate(round(x),round(y));c.scale(scale,scale);
    rect('#321d31',-12,0,24,38);rect('#7f473d',-14,6,28,31);
    rect('#e18248',-12,5,24,30);rect('#ffbe75',-11,6,18,28);
    rect('#753a3b',-12,2,24,4);rect('#ffd48d',-11,1,22,2);
    rect('#fff1bd',-10,12,20,15);rect('#9a503e',-5,17,10,7);
    for(const u of [-5,3]){
      rect('#9a503e',u,15,2,3);rect('#ffeac0',u+(u<0?2:-1),19,1,1);
    }
    rect('#713f38',-4,29,8,1);rect('#ffd892',-10,33,18,1);
    c.restore();
  }
  function drawInside(t){
    c.drawImage(art.inside,0,0);drawFoyerTowel(false);
    foldedUmbrella(236,312,-.09);
    // Inside, show what he sees rather than the protagonist or his hands.
    const down=step(bag,.12,.42);
    if(down>0){
      c.save();c.globalAlpha=down;
      rect('#5e302a',453,164,31,3);feedBag(468,128);c.restore();
    }
    if(s.beat==='down')stageCue('foodShelf');
    if(['crouch','approach','pause'].includes(s.beat)||pet!==null){
      const x=cat.x,y=cat.y;
      pool(x,y,29,6,'#211829ab');
      c.save();c.translate(round(x),round(y));c.scale(1,.94);
      drawAdult(0,0,-1,cat.move?Math.floor(cat.walk)%4:4);c.restore();
      if(s.beat==='nudge')stageCue('catAtDoor');
      if(s.beat==='approach'&&cat.x>568)stageCue('waitForCat');

    }
  }
  function render(dt){
    const t=decreased.matches?1:now;
    const frame=location==='street'?[Math.max(214,you.x+30),160,548,312]:
      location==='stairs'?[you.x+25,Math.max(152,you.y-52),435,228]:
      location==='door'?[320,178,594,282]:[489,239,392,261];
    visitCamera(dt,frame);
    if(location==='inside'&&cam.h<360){
      const near=step(pet,0,1.25);
      cam.y=clamp(221+near*(cam.h<205?36:22),cam.h/2,360-cam.h/2);
    }
    if(location==='street')drawStreet(t);
    if(location==='stairs'){
      c.drawImage(art.landing,0,0);pool(you.x,you.y,24,6,'#20132788');drawPerson(you,t);
      c.save();c.translate(round(you.x+16),round(you.y));c.scale(.58,.38);foldedUmbrella(0,0,.09);c.restore();
      if(!yes)feedBag(you.x-12,you.y-37,.83);
      c.drawImage(art.railing,0,0);
    }
    if(location==='door'){
      c.drawImage(art.threshold,0,0);back.scratches();
      const at=replied??doorTap;
      if(at!==null&&now-at<.51){
        const u=easeInOut((now-at)/.51);
        c.strokeStyle='rgba(255,229,159,'+(1-u)+')';c.lineWidth=2;c.beginPath();
        c.arc(replied===null?302:350,153,9+u*31,0,Math.PI*2);c.stroke();
      }
      if(opened!==null)drawOpeningDoor(now-opened);
    }
    if(location==='inside')drawInside(t);
    if(fade!==null)rect('rgba(6,8,16,'+step(fade,0,1.47)+')',0,0,640,360);
    present();hover.hidden=true;canvas.style.cursor=answers.hidden?'default':'pointer';
    if(panel)albumScreen(message,true);
    if(caption!==null){
      g.fillStyle='#060810';g.fillRect(0,0,canvas.width,canvas.height);
    }
  }
  function message(){
    if(panel==='window'){bakeryWindow();return}
    g.fillStyle='#202134';g.fillRect(-115,-75,230,150);
    albumLabel(yes?text.thread:fridayC.friend,0,-59,11);
    g.fillStyle='#343b52';g.fillRect(-103,-54,206,1);
    if(yes){
      if(panel!=='alert'){g.save();g.translate(0,6);g.scale(.88,.88);wetPuppy();g.restore()}
      albumLabel(homeText.phone.question,0,panel==='alert'?4:-42,10);
      if(ep.reply)albumLabel(ep.reply,34,50,10,'#a9dfc7');
      if(panel==='come')albumLabel(endingE.come,-51,66,10);
    }else{
      albumLabel(fridayC.court,0,-28,11);
      if(ep.reply)albumLabel(ep.reply,45,-5,10,'#a9dfc7');
      if(panel==='feed'){
        g.fillStyle='#37314a';g.fillRect(-105,9,210,58);
        g.save();g.translate(-61,38);g.scale(.46,.46);bakeryWindow();g.restore();
        albumLabel(fridayC.shared,38,41,10);
      }
    }
  }
  function key(code){
    if(s.beat==='end'&&!directions.includes(code))completeGame();
  }
  const api=s.api(render,key),press=api.tap;
  Object.defineProperty(api,'phone',{get:()=>phone});
  api.tap=(x,y)=>{if(s.beat==='end')completeGame();else press(x,y)};
  // The shared update checks scene ownership. Check the scratch on this
  // scene's own clock, not from draw, so muted and restored runs agree.
  s.observe(()=>{
    phone?.tick();
    if(location==='stairs')you.y=295-119*clamp((you.x-209)/195,0,1);
    if(scratch===null||now<scratch||s.beat!=='door')return;
    scratch=null;ep.scratched=true;roomTone.place('hall');roomTone.play('scratch');
    hint.textContent=fridayC.scratch;hint.hidden=false;showHintUntil=now+2.4;
  });
  return api;
}
