'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false});
const clamp=(n,min,max)=>Math.min(max,Math.max(n,min));
const {round,abs,sin}=Math;
const decreased=matchMedia('(prefers-reduced-motion: reduce)');
const art={},cam={x:320,y:180,w:640,h:360,zoom:1,manual:0},keys=new Set();
const pause=$('rest'),voice=$('voice'),answers=$('answers'),hint=$('hint'),hover=$('hover');
const nearby=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const box={x:394,y:266};
let now=0,game,you,lin,cat,actors,events=[],speaker,expires=0,showHintUntil=0;
let pointer=null,mouse=null,muted=false,last=0,acc=0;
const talk=()=>!answers.hidden||!$('naming').hidden;
const paused=()=>pause.open||document.hidden;
function later(delay,fn){events.push({time:now+delay,fn})}
function actor(x,y,dir){return {x,y,dir,heading:dir<0?1:3,move:null,pose:0,walk:0,grin:0}}
function init(){
  now=0;events=[];keys.clear();hide();pointer=null;mouse=null;
  game={intro:true,visits:{},name:'',bed:'',sleeping:false,sniff:false,light:true,fridge:false,
    record:false,dinner:'',handle:null,toy:null,idleAt:9,nextTrain:4,train:-10,ending:false,
    touched:false,ready:false,goal:0,lastAction:0,fidget:0};
  const narrow=innerWidth/innerHeight<1;
  you=actor(narrow?224:105,269,1);lin=actor(340,275,-1);lin.pose=3;
  cat=actor(narrow?269:180,267,1);
  actors=[you,lin,cat];cam.x=narrow?285:320;cam.zoom=1;cam.manual=0;
  $('dark').hidden=true;$('again').hidden=true;$('nightline').textContent='';
  $('clock').hidden=$('tools').hidden=false;
  $('nickname').value='';roomTone.music(false);
  announce(narrow?'点地面走动，点人或物互动。左右滑动看房间。':'点击地面走动，点击她或屋里的东西试试。',7);
  say(lin,'门，快关门。\n别让它溜了。',3.9);
  later(.45,()=>{if(game.intro)walk(cat,287,258,null,115)});
  later(4.1,()=>{if(game.intro)say(lin,'我先声明啊。\n是它自己跟着我上楼的。',5)});
  later(9.4,()=>{if(game.intro){game.intro=false;meow()}});
}
function announce(text,duration=3.6){
  hint.textContent=text;hint.hidden=!text||talk();showHintUntil=now+duration;
}
function hide(){
  voice.hidden=true;answers.hidden=true;answers.replaceChildren();$('naming').hidden=true;
  hint.hidden=true;hover.hidden=true;speaker=null;
}
function say(who,text,seconds=4.3){
  speaker=who;expires=now+seconds;voice.textContent=text;
  voice.hidden=false;voice.className=who===you?'me':'';
}
function choose(who,text,options){
  hide();say(who,text,Infinity);
  answers.hidden=false;
  for(const [label,fn] of options){
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{
      if(!b.isConnected)return;
      hide();game.lastAction=now;canvas.focus({preventScroll:true});fn();
    };
    answers.append(b);
  }
}
function meow(){
  roomTone.play('cat');cat.grin=now+.7;
  if(!talk()&&voice.hidden)say(cat,'喵。',1.4);
}
function smile(text){lin.grin=now+1.8;say(lin,text)}
function walk(a,x,y,then,speed=97){
  a.move={x,y,then,speed};
  if(a!==cat)a.pose=0;
  orient(a,x-a.x,y-a.y);
}
function updateActor(a,dt){
  if(!a.move)return;
  const m=a.move,dx=m.x-a.x,dy=m.y-a.y,d=Math.hypot(dx,dy);
  if(d<=dt*m.speed){
    a.x=m.x;a.y=m.y;a.move=null;
    if(m.then)m.then();
    return;
  }
  const step=dt*m.speed;
  a.x+=dx*step/d;a.y+=dy*step/d;
  if(a===cat)a.walk+=step/9;
  else stride(a,step);
}
// LPC direction order: north, west, south, east. Keep a horizontal sign for props.
function orient(a,dx,dy){
  if(dx)a.dir=dx<0?-1:1;
  a.heading=abs(dy)>abs(dx)?(dy<0?0:2):(a.dir<0?1:3);
}
function face(a,b){orient(a,b.x-a.x,0)}
function stride(a,pixels){
  const lastStep=Math.floor(a.walk/4);
  a.walk+=pixels/10;
  if(Math.floor(a.walk/4)!==lastStep)roomTone.play('walk');
}
function canReact(){return !game.ending&&!talk()&&!game.handle&&!game.intro}
function sitByCat(){
  const x=game.sleeping?339:336,y=game.sleeping?271:275;
  if(Math.abs(you.x-x)<38&&Math.abs(you.y-y)<33){
    lin.pose=3;face(lin,cat);return;
  }
  walk(lin,x,y,()=>{lin.pose=3;face(lin,cat)},72);
}
function closeCold(byLin){
  game.fridge=false;roomTone.play('door');
  if(byLin){
    lin.pose=2;orient(lin,1,0);lin.reach=now;
    if(voice.hidden)smile('你是不是想给整个城市降温？');
    game.idleAt=now+4;
  }
}
function ambient(){
  if(now>game.nextTrain){
    game.nextTrain=now+23+Math.random()*12;game.train=now;
    roomTone.play('train');
  }
  if(game.fridge&&!game.ending){
    const secs=now-game.opened;
    if(game.nag===0&&secs>4&&canReact()){
      game.nag++;say(lin,'冰箱。',2);face(lin,you);
    }else if(game.nag===1&&secs>8&&canReact()){
      game.nag++;say(lin,'……冰箱。',2);
    }else if(game.nag===2&&secs>12&&canReact()){
      game.nag++;walk(lin,482,232,()=>{if(game.fridge)closeCold(true)},93);
    }
    if(game.nag===3&&!lin.move&&game.fridge&&canReact())game.nag=2;
    return;
  }
  if(game.toy||!canReact()||lin.move||now<game.idleAt)return;
  game.idleAt=now+6+Math.random()*4;
  if(lin.x>410||lin.x<246){sitByCat();return}
  if(!game.sleeping&&!cat.move&&!game.ready){
    if(nearby(you,cat)>60){
      const points=[[254,246],[279,262],[273,282],[215,254]];
      const p=points[game.fidget++%4];
      walk(cat,...p,()=>face(cat,lin),53);
    }
    lin.pose=lin.pose===3?4:3;face(lin,cat);
  }else{lin.pose=3;face(lin,cat)}
  if(now-game.lastAction<9||!voice.hidden)return;
  if(!game.sleeping&&!game.bed){
    if(game.goal===0){say(lin,'别光看着呀，搭把手。\n沙发上那条毯子递我一下？',5);game.goal++}
    else if(game.goal===1){
      say(lin,'算了，我自己拿。你陪它玩一会儿。');
      walk(lin,305,232,()=>{lin.pose=2;orient(lin,1,0);lin.reach=now;
        later(1.3,()=>{if(!game.bed&&!game.ending){game.bed='毯子';settle();if(!lin.move)sitByCat()}})});
      game.goal++;
    }
  }else if(!game.name&&game.bed){
    say(lin,'小东西，过来……\n总不能一直叫你小东西吧？');
    announce('点小猫，给它取个名字。',4);
  }else if(game.sleeping){
    if(game.goal!==7){say(lin,'睡着了。过来，给你留了个位置。',5);game.goal=7}
    else announce('去林夏身边坐坐，或者再逛一会儿。');
  }
}
// A slack yarn toy. The kitten stalks a moving tip and pounces when it stops.
function startToy(){
  game.toy={x:cat.x+35,y:295,caught:0,next:now+.3};
  you.pose=4;
  say(lin,'绕个圈。它刚才把自己绕晕了。',3.2);
  announce('在地毯上移动或轻点，逗它玩。按空格也可以。',4);
  answers.hidden=false;
  const put=document.createElement('button');put.textContent='收起逗猫棒';
  put.onclick=stopToy;answers.append(put);
}
function aim(x,y){
  const toy=game.toy;
  if(toy.next===Infinity&&Math.hypot(x-cat.x,y-cat.y)>22)toy.next=now+.16;
  toy.x=clamp(x,153,406);toy.y=clamp(y,236,311);
}
function stopToy(){
  game.toy=null;cat.move=null;hide();game.lastAction=now;canvas.focus();
  if(!game.name)choose(lin,'看来还是你有办法。\n给这小家伙起个名字吧？',[
    ['我来取',nameIt],['你来取',()=>named('星期五')],['再想想',()=>say(lin,'嗯。还早。')]
  ]);
  else smile('好啦，'+game.name+'，今天放过这根线吧。');
}
function playToy(){
  const toy=game.toy;
  if(!toy||now<toy.next)return;
  face(you,toy);face(lin,cat);
  if(nearby(cat,toy)<17){
    cat.move=null;roomTone.play('fabric');cat.grin=now+.5;
    toy.caught++;toy.next=Infinity;
    if(toy.caught===1)smile('哎！抓到了！');
    if(toy.caught===3)smile('我忽然觉得……\n它好像住两晚也没关系。');
    return;
  }
  if(!cat.move||nearby(cat.move,toy)>14)walk(cat,toy.x,toy.y,null,132);
}
function drawToy(){
  const t=game.toy, x=you.x+you.dir*22, y=you.y-35;
  c.strokeStyle='#ffd982';c.beginPath();c.moveTo(x,y);c.lineTo(x+you.dir*25,y-35);c.stroke();
  c.strokeStyle='#f59a73';c.beginPath();c.moveTo(x+you.dir*25,y-35);
  c.quadraticCurveTo(t.x-9,t.y-3,t.x,t.y);c.stroke();
  rect('#823349',t.x-4,t.y-3,9,8);rect('#ff8069',t.x-3,t.y-3,7,6);rect('#ffd982',t.x-2,t.y-3,3,2);
}
function setBed(what){
  game.bed=what;roomTone.play('fabric');
  if(what==='围巾')smile('你的新围巾？\n明天全是毛，我可不管啊。');
  else smile('这条好。买回来我还没盖过呢。');
  settle();
}
function settle(){
  if(!game.name||!game.bed||game.ready)return;
  game.ready=true;cat.move=null;
  const moveIn=()=>{
    if(talk()||game.handle||game.toy){later(.5,moveIn);return}
    walk(cat,box.x,box.y-15,()=>{
      game.sleeping=true;face(lin,cat);
      if(!talk()&&voice.hidden)say(lin,'嘘……'+game.name+'睡着了。',3);
      if(!lin.move&&!game.fridge&&!talk())sitByCat();
      game.idleAt=now+5;
    },55);
  };
  later(2.6,moveIn);
}
function nameIt(){
  hide();$('naming').hidden=false;$('nickname').focus({preventScroll:true});
}
function named(value){
  game.name=value.trim()||'星期五';
  hide();canvas.focus({preventScroll:true});
  smile(game.name+'。\n'+game.name+'，回头。');
  face(cat,lin);meow();settle();
}
$('naming').onsubmit=e=>{e.preventDefault();named($('nickname').value)};
$('later').onclick=()=>{hide();say(lin,'行。小东西，先借你个小名。')};
function catTime(){
  you.pose=4;face(you,cat);cat.move=null;
  if(game.sleeping){
    choose(you,game.name+'把脸埋进了'+game.bed+'里。',[
      ['悄悄摸一下',()=>{roomTone.play('fabric');smile('你不是说，就看一眼吗？')}],
      ['挨着林夏坐下',sitTogether],['让它睡吧',()=>{you.pose=0}]
    ]);return;
  }
  face(cat,you);
  const actions=[
    [game.sniff?'挠挠下巴':'伸手给它闻闻',()=>{
      game.sniff=true;you.pose=6;
      if(!game.ready)walk(cat,you.x+you.dir*43,you.y-1,()=>{face(cat,you);meow()},47);
      smile(game.name?'刚有名字就不理我了？':'我蹲了半个钟头。\n你一伸手它就过来了？');
    }]
  ];
  if(!game.ready)actions.push(['挥挥逗猫棒',startToy]);
  if(!game.name)actions.push(['给它取名',nameIt]);
  if(!game.bed)actions.push(['拿围巾给它垫窝',()=>setBed('围巾')]);
  if(game.name)actions.push(['叫它一声',()=>{face(cat,you);meow();say(you,game.name+'？',2)}]);
  choose(cat,game.name?'喵呜。':'……喵？',actions);
}
function linTime(){
  face(lin,you);face(you,lin);lin.move=null;lin.pose=3;you.pose=3;
  if(!game.ready&&nearby(you,cat)<37)walk(cat,you.x-43*you.dir,you.y,()=>face(cat,you),73);
  if(game.sleeping){
    choose(lin,'小点声。'+game.name+'好不容易才睡着。',[
      ['挨着她坐下',sitTogether],['我再转转',()=>smile('顺手把灯调暗一点嘛。')]
    ]);return;
  }
  if(game.visits.lin===1){
    choose(lin,'我先声明，是它自己跟着我上楼的。\n就住今天一晚。',[
      ['上次那只你也这么说。',()=>smile('上次是两晚。\n我这回已经很克制了。')],
      ['那你怎么也淋湿了？',()=>say(lin,'伞给它了呀。\n……结果它怕伞，跑得比我还快。')],
      ['想好叫什么了吗？',()=>game.name?smile('不是说好了叫'+game.name+'吗？'):choose(lin,'今天星期五。要不……星期五？',[
        ['就叫星期五',()=>named('星期五')],['我有个主意',nameIt]
      ])]
    ]);return;
  }
  const opts=[];
  if(!game.bed)opts.push(['我去拿毯子',()=>say(lin,'沙发扶手旁边，红的那条。')]);
  if(!game.name)opts.push(['商量一下名字',nameIt]);
  opts.push(['你刚刚在看什么？',windowTime]);
  choose(lin,game.ready?'你看，它自己知道往哪儿钻。':'好啦，先帮我想想办法。',opts);
}
function windowTime(){
  face(lin,you);
  choose(lin,'你看见蓝招牌楼上那一扇窗没？\n我今天去看房了。',[
    ['又去看房了？',()=>say(lin,'没签呢。我就量了量阳台。\n刚好能放下两把躺椅。',6)],
    ['离车站是不是太近了？',()=>smile('是啊。但那边看得见天。\n不用伸着脖子从两栋楼中间找。')],
    ['那猫住哪儿？',()=>smile('阳台呀！我都量……\n不是，说好了只住一晚的。')]
  ]);
}
function fridge(){
  if(game.fridge){
    closeCold(false);say(lin,game.nag?'谢谢。终于。':'牛奶放上层，下面那个架子坏了。');
  }else{
    game.fridge=true;game.opened=now;game.nag=0;roomTone.play('door');
    say(lin,game.visits.fridge>2?'你又来了。':'牛奶给你买的。\n猫粮在茶几上，别拿反了。');
  }
}
function sofa(){
  if(!game.bed){choose(you,'洗过的毯子，还带着太阳晒过的味道。',[
    ['拿去垫纸箱',()=>setBed('毯子')],['还是用我的围巾',()=>setBed('围巾')]
  ]);return}
  if(game.sleeping)return sitTogether();
  say(lin,'你等一下，别坐。\n我好像把眼镜落在坐垫里面了。');
}
function carton(){
  if(game.sleeping)return catTime();
  if(!game.bed){
    choose(lin,'纸箱底下有点凉。',[
      ['把围巾铺进去',()=>setBed('围巾')],['去找毯子',()=>say(lin,'沙发上那条，借它睡一晚。')]
    ]);
  }else if(!game.name)choose(lin,'这算是有家了。门牌上写什么？',[['我来取名字',nameIt],['星期五',()=>named('星期五')]]);
  else say(you,game.name+'，这边。');
}
function sitTogether(){
  game.ending=true;keys.clear();cat.move=null;lin.move=null;
  if(game.fridge)closeCold(false);
  walk(lin,334,267,()=>{lin.pose=3;orient(lin,1,0)},88);
  walk(you,276,272,()=>{
    you.pose=3;orient(you,1,0);
    choose(lin,'你说，明天'+game.name+'还记得我们吗？',[
      ['猫哪有那么笨。',()=>goodnight('也是。它比你还记路。')],
      ['给它吃的就记得。',()=>goodnight('那你明天可得早起，别让它只记得我。')],
      ['不记得就再认识一次。',()=>goodnight('好啊。那明天，换你先跟它打招呼。')]
    ]);
  });
}
function goodnight(answer){
  game.memory=answer;lin.grin=now+3;say(lin,answer);
  later(3.3,()=>{
    choose(lin,'哎，明天早上吃什么？',[
      ['楼下那家馄饨。',()=>finish('馄饨')],['包子，两个。',()=>finish('包子')],['再睡一会儿吧。',()=>finish('赖床')],
      ['我还不想睡。',()=>{game.ending=false;game.lastAction=now;say(lin,'行。小声点，别吵醒它。')}]
    ]);
  });
}
function finish(dinner){
  game.dinner=dinner;
  say(lin,dinner==='赖床'?'那我晚一点叫你。':'好。\n那明天我叫你。');
  later(3.5,()=>{
    game.light=false;roomTone.play('click');hide();$('clock').hidden=$('tools').hidden=true;
    $('dark').hidden=false;
  });
  later(5.9,()=>{$('nightline').textContent='晚安，'+game.name+'。';roomTone.music(false)});
  later(7.3,()=>{$('again').hidden=false});
}
$('again').onclick=init;

// Bounds are in art pixels. The last two coordinates are the place to walk to.
function objects(){
  const area=(id,title,x,y,w,h,tx,ty,fn)=>({id,title,x,y,w,h,tx,ty,fn});
  const beside=a=>a.x+(you.x<a.x?-1:1)*(a===lin?66:49);
  return [
    area('cat',game.name||'小猫',cat.x-22,cat.y-34,44,41,beside(cat),cat.y+5,catTime),
    area('lin','林夏',lin.x-27,lin.y-(lin.pose>=3?82:100),54,lin.pose>=3?84:102,beside(lin),lin.y+12,linTime),
    area('box','纸箱',364,226,61,44,352,275,carton),
    area('fridge',game.fridge?'关上冰箱':'冰箱',499,46,game.fridge?102:77,170,530,236,fridge),
    area('couch',game.bed?'沙发':'沙发上的毯子',215,141,185,81,303,239,sofa),
    area('record',game.record?'停下唱片':'唱片机',403,130,58,54,433,239,()=>{
      game.record=!game.record;roomTone.play('click');roomTone.music(game.record);
      say(lin,game.record?'这张先别翻面。\n第一首我还没听够。':'嘘。现在听得见它打呼了。');
    }),
    area('lamp','落地灯',179,85,45,85,202,235,()=>{
      game.light=!game.light;roomTone.play('click');say(lin,game.light?'亮了。':'嗯，这样看得清外面。');
    }),
    area('table','茶几',421,260,147,57,467,258,()=>{
      roomTone.play('cup');
      if(!game.sleeping&&!game.ready){
        walk(cat,373,286,meow,80);
        smile('你摇一下袋子试试。\n……哎，好像不用了。');
      }else say(lin,'你那杯我没放糖。蓝的。');
    }),
    area('photos','拍立得',190,9,130,33,224,237,()=>{
      say(lin,'别揭啊。\n墙上那个洞，全靠这几张照片挡着。');
    }),
    area('coat','衣架',103,72,52,92,115,231,()=>{
      if(!game.bed)setBed('围巾');
      else say(lin,'我借你外套穿了一下。\n右边口袋里有半包糖，归你了。');
    }),
    area('door','玄关',18,37,89,169,77,240,()=>{
      roomTone.play('door');say(lin,'你才刚回来。\n……哦，锁门啊。');
    }),
    area('window','窗外',179,0,300,143,258,234,()=>{roomTone.play('rain');windowTime()}),
    area('plant','绿萝',132,149,54,68,154,246,()=>say(lin,'猫一直想啃它。\n明天换个高点的架子吧。')),
    area('kettle','水壶',576,96,60,60,592,236,()=>{roomTone.play('cup');say(lin,'水刚烧好。小心烫。')})
  ];
}
function hit(x,y){return objects().find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)}
function freeY(x,y){return clamp(y,x<190?227:236,x>414?265:320)}
function clearMovement(){
  game.handle=null;game.touched=true;game.intro=false;game.lastAction=now;keys.clear();
  game.idleAt=Math.max(game.idleAt,now+4);hide();you.pose=0;
}
function approach(o){
  clearMovement();game.handle=o.id;
  if(o.id==='lin')lin.move=null;
  if(o.id==='cat'&&!game.ready)cat.move=null;
  let x=clamp(o.tx,34,606),y=freeY(x,o.ty);
  if(abs(x-lin.x)<50&&abs(y-lin.y)<49)x=lin.x+(you.x<=lin.x?-60:60);
  if(o.id==='lin'&&!game.ready&&nearby(cat,{x,y})<43)x=cat.x+(x<lin.x?-52:52);
  if(abs(x-box.x)<27&&abs(y-box.y)<16)x=box.x+44;
  if(o.id==='box'&&!game.sleeping){x=435;y=261}
  if(o.id==='cat'&&game.sleeping){x=440;y=261}
  if(o.id==='couch'&&abs(x-cat.x)<40&&!game.sleeping)x=cat.x-50;
  if(o.id==='lin'&&game.sleeping)x=lin.x-66;
  cam.manual=0;
  walk(you,x,y,()=>{
    game.handle=null;game.visits[o.id]=(game.visits[o.id]||0)+1;
    face(you,{x:o.x+o.w/2});o.fn();
  },139);
}
function moveTo(x,y){
  clearMovement();x=clamp(x,27,611);y=freeY(x,y);
  game.mark={x,y,time:now};cam.manual=0;walk(you,x,y,null,137);
}
function project(x,y){
  const r=canvas.getBoundingClientRect();
  return {x:cam.x+(x-r.left-r.width/2)*cam.w/r.width,y:cam.y+(y-r.top-r.height/2)*cam.h/r.height};
}
function local(x,y){
  return [(x-cam.x+cam.w/2)*canvas.clientWidth/cam.w,(y-cam.y+cam.h/2)*canvas.clientHeight/cam.h];
}
function position(el,x,y){
  const [a,b]=local(x,y);
  const margin=el.offsetWidth/2+9;
  const left=clamp(a,margin,canvas.clientWidth-margin);
  el.style.left=left+'px';el.style.top=clamp(b,el.offsetHeight+9,canvas.clientHeight-20)+'px';
  el.style.setProperty('--tip',clamp(a-left+el.offsetWidth/2,14,el.offsetWidth-14)+'px');
}
canvas.onpointerdown=e=>{
  if(paused()||e.button!==0||game.ending)return;
  pointer={x:e.clientX,y:e.clientY,at:cam.x,down:e.pointerId};
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(e.pointerType==='mouse')mouse={x:e.clientX,y:e.clientY};
  if(game.toy){
    const p=project(e.clientX,e.clientY);
    if(p.y>193)aim(p.x,p.y);
    return;
  }
  if(!pointer||pointer.down!==e.pointerId)return;
  if(abs(e.clientX-pointer.x)>8&&cam.w<635){
    pointer.drag=true;cam.manual=now+4.5;
    cam.x=clamp(pointer.at+(pointer.x-e.clientX)*cam.w/canvas.clientWidth,cam.w/2,640-cam.w/2);
    mouse=null;
  }
};
canvas.onpointerleave=()=>mouse=null;
canvas.onpointercancel=()=>pointer=null;
canvas.onpointerup=e=>{
  const down=pointer;pointer=null;
  if(!down||down.drag||down.down!==e.pointerId||game.ending)return;
  const {x,y}=project(e.clientX,e.clientY);
  if(game.toy){aim(x,y);return}
  const o=hit(x,y);
  if(o)approach(o);else if(y>178)moveTo(x,y);
};
const directions=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'];
function nearest(){
  return objects().filter(o=>o.id!=='cat'||!game.sleeping).map(o=>{
    const x=o.x+o.w/2;
    return [o,Math.hypot(x-you.x,o.ty-you.y)];
  }).sort((a,b)=>a[1]-b[1])[0];
}
document.addEventListener('keydown',e=>{
  if(game.toy&&!paused()){
    if(e.key==='Escape'){stopToy();return}
    if(e.code==='Space'){e.preventDefault();aim(cat.x>290?216:367,245+Math.random()*57);return}
    if(directions.includes(e.code))return;
  }
  if(e.key==='Escape'&&!pause.open){
    if(!game.ending){
      if(talk()){hide();canvas.focus()}else $('pause').click();
    }
    return;
  }
  if(paused()||game.ending||!$('naming').hidden||e.target.tagName==='BUTTON')return;
  if(directions.includes(e.code)){
    e.preventDefault();if(e.repeat)return;
    if(!keys.size){clearMovement();you.move=null}
    cam.manual=0;keys.add(e.code);
  }
  if((e.code==='KeyE'||e.key==='Enter')&&!e.repeat){
    e.preventDefault();
    if(talk())answers.querySelector('button')?.focus();else approach(nearest()[0]);
  }
});
document.addEventListener('keyup',e=>keys.delete(e.code));
function steer(dt){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  const y=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  if(!x&&!y)return;
  const speed=dt*124/(Math.hypot(x,y)||1);
  you.x=clamp(you.x+x*speed,27,610);you.y=freeY(you.x,you.y+y*speed);
  orient(you,x,y);
  stride(you,dt*124);
  game.lastAction=now;
}
function fit(dt){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
  const close=game.ending?1.47:(talk()?1.12:1);
  const ease=decreased.matches?1:1-Math.exp(-dt*4.5);
  cam.zoom+=(close-cam.zoom)*ease;
  cam.w=Math.max(226,Math.min(640,360*ratio)/cam.zoom);cam.h=cam.w/ratio;
  let x=game.ending?333:you.x;
  if(!game.touched)x=ratio<1?285:320;
  else if(game.toy)x=clamp((cat.x+you.x)/2,240,330);
  else if(speaker&&speaker!==you&&cam.manual<now)x=you.x*.5+speaker.x*.5;
  if(cam.manual<now)cam.x+=(x-cam.x)*ease;
  cam.x=clamp(cam.x,cam.w/2,640-cam.w/2);
  cam.y=clamp(180+(cam.zoom-1)*65,Math.min(180,cam.h/2),Math.max(180,360-cam.h/2));
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.imageSmoothingEnabled=false}
}
function overlays(){
  if(expires<=now)voice.hidden=true;
  if(!voice.hidden&&speaker){
    let h=speaker===cat?42:(speaker.pose>=3?92:111);
    for(const a of [lin,you]){
      if(abs(a.x-speaker.x)<82)h=Math.max(h,speaker.y-a.y+(a.pose>=3?92:111));
    }
    position(voice,speaker.x,speaker.y-h);
  }
  if(showHintUntil<now)hint.hidden=true;
  let active=null;
  if(mouse&&!pointer&&!game.ending&&!talk()){
    const p=project(mouse.x,mouse.y);
    active=hit(p.x,p.y);
    if(active){
      hover.textContent=active.title;hover.hidden=false;
      position(hover,p.x,p.y-(mouse.y<65?-26:10));
    }
  }
  if(!active&&keys.size&&!game.ending){
    const [o,dist]=nearest();
    if(dist<56){active=o;hover.hidden=false;hover.textContent='E　'+o.title;position(hover,you.x,you.y+31)}
  }
  hover.hidden=!active;canvas.style.cursor=active?'pointer':'crosshair';
}
function pauseGame(){
  if(pause.open||!$('dark').hidden)return;
  keys.clear();pointer=null;pause.showModal();roomTone.stop(true);
}
$('pause').onclick=pauseGame;
$('resume').onclick=()=>pause.close();
$('restart').onclick=()=>{pause.close();init()};
pause.onclose=()=>{roomTone.stop(false);canvas.focus({preventScroll:true})};
$('sound').onclick=()=>{
  muted=!muted;roomTone.mute(muted);$('sound').classList.toggle('off',muted);
  $('sound').ariaLabel=$('sound').title=muted?'打开声音':'静音';canvas.focus();
};
document.addEventListener('pointerdown',roomTone.wake);
document.addEventListener('keydown',roomTone.wake);
document.addEventListener('visibilitychange',()=>{keys.clear();roomTone.stop(paused())});
window.addEventListener('blur',()=>keys.clear());

const stage=document.createElement('canvas');stage.width=640;stage.height=360;
const c=stage.getContext('2d');c.imageSmoothingEnabled=false;
function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function pool(x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h);
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
}
function sprite(i,x,y,dir=1){
  c.save();c.translate(round(x),round(y));c.scale(dir,1);
  c.drawImage(art.cast,i%8*80,Math.floor(i/8)*104,80,104,-40,-100,80,104);c.restore();
}
function city(time){
  rect('#1e1a34',0,0,640,360);c.drawImage(art.city,128,0);
  for(let i=1;i<52;i++){
    if(sin(time*.9+i*813)>.6)rect(i%2?'#f6be8f':'#72d4ff',174+i*51%318,52+i*23%66,2,1);
  }
  const travel=(now-game.train)/5;
  if(travel>=0&&travel<1&&!decreased.matches){
    for(let i=0;i<6;i++){
      const x=round(515-690*travel+i*44);
      rect('#1c2549',x,108,43,10);rect('#97b8ca',x+1,108,41,7);
      rect('#ef8684',x,115,43,1);
      for(let j=3;j<40;j+=5)rect('#ffe1b2',x+j,109,4,4);
      if(!i){rect('#fffbe7',x,113,2,2);pool(x,113,18,9,'#ffce956b')}
    }
  }
  for(let i=0;i<200;i++){
    let y=(i*89+time*(123+i%19*3))%173;
    let x=166+(i*197)%350-y*.135;
    rect('#bcdeff51',x,y,1,3+i%5);rect('#d9f3ff42',x-1,y+4,1,3);
  }
  for(let i=0;i<106;i++){
    const y=(7+i*53+time*(i%5?0:9))%158,x=161+(i*137)%320;
    rect('#96d5fd77',x,y,1,2);rect('#d5ecff74',x,y+1,1,1);
    if(i%5===0)rect('#d3effe3c',x,y-7,1,7);
  }
}
function drawActor(a,t){
  const walking=a.move||(a===you&&keys.size),pellet=a===cat;
  const blink=(t+(a===lin?1:0))%4<.17;
  const smile=now<a.grin;
  if(pellet){
    sprite(walking?33+Math.floor(a.walk)%2:smile?35:blink?37:32,a.x,a.y,a.dir);
  }else{
    drawPerson(a,walking,blink,smile,t);
  }
}
// Atlas layout in tools/pack_lpc.py. Ground contact is row 62 for both people.
function drawPerson(a,walking,blink,smiling,t){
  let frame;
  const seated=a.pose>=3;
  if(walking)frame=Math.floor(a.walk)%8;
  else if(seated){
    frame=smiling?15:blink?14:a.pose===3?13:12;
  }else if(a.pose===2&&now-a.reach<.5){
    frame=now-a.reach<.15?16:17;
  }else{
    frame=smiling?11:blink?10:sin(t*2.2+(a===lin?2:0))>.45?9:8;
  }
  const heading=seated?(a.dir<0?1:3):a.heading;
  const row=(a===lin?4:0)+heading;
  c.drawImage(art.lpc,frame*64,row*64,64,64,round(a.x)-64,round(a.y)-124,128,128);
}
function draw(){
  const t=decreased.matches?1:now;
  city(t);c.drawImage(art.room,0,0);
  if(game.bed!=='毯子')c.drawImage(art.quilt,306,159);
  if(!game.light){
    rect('#10173394',0,0,640,360);
    pool(312,69,180,80,'#82c0ff51');
    pool(310,164,140,128,'#657dec3d');
  }else pool(202,121,70,56,'#ffb8381d');
  if(game.fridge){
    c.drawImage(art.cold,503,49);pool(540,167,100,126,'#9eddff35');
    pool(534,235,81,26,'#bdeaff51');
  }
  if(game.record){
    rect('#ffc155',447,148,2,1);
    for(let i=0;i<3;i++){
      const phase=(t*.4+i/3)%1;
      rect('#ffcf8a',425+sin(phase*4)*8+i*4,136-phase*17,2,2);
    }
  }
  for(let i=0;i<32;i++){
    const x=207+sin(i+2*t/7)*57;
    const y=121+(i*23+t*4)%77;
    rect('#ffdf984f',x,y,1,1);
  }
  if(game.mark&&now-game.mark.time<.55){
    const f=1-(now-game.mark.time)/.55;
    c.strokeStyle='rgba(255,224,177,'+f+')';c.beginPath();c.ellipse(game.mark.x,game.mark.y,10-7*f,4-2*f,0,0,Math.PI*2);c.stroke();
  }
  for(const a of [...actors,box]){
    if(a===cat&&game.sleeping)continue;
    const width=a===cat?24:a===box?41:32;
    pool(a.x,a.y,width,8,'#210f26b5');pool(a.x,a.y-1,width*.82,5,'#1e0c1fa6');
  }
  const items=[...actors,box].sort((a,b)=>a.y-b.y);
  for(const a of items){
    if(a===box){
      sprite(game.bed?39:38,a.x,a.y);
      if(game.sleeping){
        sprite(36,a.x,a.y-16+(sin(t*2)>.55?1:0),-1);
        rect('#cb764b',a.x-14,a.y-18,31,2);
      }
    }
    else if(a===cat&&game.sleeping)continue;
    else drawActor(a,t);
  }
  if(game.toy)drawToy();
  c.drawImage(art.near,0,0);
  g.imageSmoothingEnabled=false;
  g.fillStyle='#171321';g.fillRect(0,0,canvas.width,canvas.height);
  g.drawImage(stage,cam.x-cam.w/2,cam.y-cam.h/2,cam.w,cam.h,0,0,canvas.width,canvas.height);
}
function tick(stamp){
  const dt=Math.min((stamp-last)/1000,.08);last=stamp;
  if(!paused()){
    now+=dt;acc+=dt;
    if(acc>1/45){
      for(const ev of events.filter(ev=>ev.time<=now)){
        events.splice(events.indexOf(ev),1);ev.fn();
      }
      steer(acc);playToy();actors.forEach(a=>updateActor(a,acc));ambient();roomTone.tick();
      fit(acc);draw();overlays();
      if(!decreased.matches)$('clock').querySelector('span').textContent='22:'+Math.min(59,47+Math.floor(now/60));
      acc=0;
    }
  }
  requestAnimationFrame(tick);
}
Promise.all(['city','room','near','cast','lpc','cold','quilt'].map(key=>{
  const img=new Image();art[key]=img;img.src='rain/'+key+'.png';return img.decode();
})).then(()=>{init();requestAnimationFrame(tick)}).catch(()=>{
  hint.textContent='房间画面未能载入。请确认 rain 文件夹和 rain.html 在一起，再刷新。';
});
