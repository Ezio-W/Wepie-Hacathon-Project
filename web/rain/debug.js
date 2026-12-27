'use strict';

const debugScenes=new Map([
  ['street','序幕 · 雨街'],
  ['phone','序幕 · 你今天好说话吗？'],
  ['landing','01 · 七号楼楼梯'],
  ['threshold','01 · 402 门前'],
  ['foyer','01 · 玄关'],
  ['kitten','01 · 六公里'],
  ['room','01 · 客厅'],
  ['names','01 · 客厅 · 给猫取名'],
  ['nest','01 · 客厅 · 给猫铺窝'],
  ['evening','01 · 唱片、冰箱与窗边'],
  ['bedtime','01 · 沙发和早餐'],
  ['switch','01 · 一个人关灯'],
  ['second-street','02 · 六年后 · 街口'],
  ['empty-door','02 · 六年后 · 402 门外'],
  ['empty-entry','02 · 一个人回家'],
  ['feed','02 · 喂六岁的猫'],
  ['quiet-room','02 · 独坐、唱片和窗边'],
  ['appointment','02 · 预约提醒'],
  ['garden','03 · 次日上午 · 花坛'],
  ['ward','03 · 上午观察室'],
  ['meeting','03 · 第一次会面 · 沙县小吃'],
  ['meeting-bun','03 · 第一次会面 · 包子'],
  ['meeting-sleep','03 · 第一次会面 · 赖床'],
  ['breakfast','03 · 同一顿早饭'],
  ['report','03 · 生活辅助与来电'],
  ['decision','03 · 第一次决定'],
  ['reason','04 · 她的那一边'],
  ['editor','04 · 共同查看'],
  ['memory-0','M1 · 厨房'],
  ['memory-1','M2 · 末班车'],
  ['memory-2','M3 · 卧室'],
  ['memory-3','M4 · 周六玄关'],
  ['memory-4','M5 · 阳台'],
  ['lin-decides','04 · 她的决定'],
  ['pick-photo','04 · 休息一下'],
  ['reunion','05 · 第二次会面 · 睡着了'],
  ['reunion-window','05 · 第二次会面 · 窗边'],
  ['reunion-nap','05 · 第二次会面 · 暂停作息，保留部分辅助'],
  ['photo-question','05 · 她接得上'],
  ['decision-two','05 · 第二次决定'],
  ['table','05 · 敲桌面 · 全部暂停'],
  ['table-mixed','05 · 敲桌面 · 保留部分辅助'],
  ['refusal','05 · 第二次决定 · 拒绝之后'],
  ['compare','05 · 核对记录'],
  ['statement','05 · 个人记录'],
  ['departure','05 · 散场'],
  ['invitation','05 · 薇π的消息'],
  ['crossing','06 · 周五过马路 · 蓝袋鱼干'],
  ['umbrellas','06 · 两把伞 · 包子'],
  ['takeout','06 · 沙县小吃 · 赖床'],
  ['access','06 · 七号楼门禁'],
  ['together','06 · 一起打开 402'],
  ['visit-entry','06 · 两个人的玄关'],
  ['visit-cat','06 · 六岁的证人'],
  ['visit-meal','06 · 先把袋子放好'],
  ['drinks','06 · 买一送一'],
  ['cap','06 · 找瓶盖'],
  ['torch','06 · 手机手电'],
  ['lap','06 · 猫自己跳上来'],
  ['cat-photo','06 · 拍猫'],
  ['repair','06 · 一起看修表'],
  ['rewind','06 · 装反了'],
  ['supper','06 · 拍完以后'],
  ['bakery','06 · 窗边的纸条'],
  ['map','06 · 重新看地图'],
  ['route','06 · 画看房路线'],
  ['album','06 · 猫照与晚饭的选择'],
  ['old-photos','06 · 我们俩的相簿'],
  ['selfie','06 · 挤一下'],
  ['hall','07 · 鞋带 · 还行'],
  ['hall-bad','07 · 鞋带 · 不太好'],
  ['answer','07 · 最后的回答'],
  ['yes','07 · 明天我去接你'],
  ['no','07 · 对不起'],
  ['rain-e','E · 六年后'],
  ['rain-c','C · 六年后'],
  ['ending-a','A · '+endingA.title],
  ['ending-b','B · '+endingB.title],
  ['ending-d','D · '+endingD.title]
]);

function debugMenu(jump){
  const dialog=document.getElementById('debugScenes');
  const picker=document.getElementById('debugScene');
  for(const [id,label] of debugScenes)picker.add(new Option(label,id));
  const form=picker.form;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!debugScenes.has(picker.value))return;
    dialog.close();
    jump(picker.value);
  });
  document.getElementById('closeDebug').onclick=()=>dialog.close();
  document.getElementById('openDebug').onclick=()=>dialog.showModal();
}

// Only supply defaults for state the skipped scenes would have established.
function jumpToScene(scene){
  const gap=.65;
  if(['landing','threshold','foyer','kitten'].includes(scene))game.phoneReply='depends';
  switch(scene){
    case 'street':
    case 'phone':return;
    case 'album':case 'old-photos':case 'selfie':
    case 'hall':case 'hall-bad':case 'answer':case 'yes':case 'no':
    case 'rain-e':case 'rain-c':{
      const v={entered:true,confirmed:true,carried:true,cilantro:true,picky:true,guest:true,
        catPhoto:scene==='selfie'?'yawn':'squint',cap:'table',drink:'yellow',
        rewound:true,route:100,pocketed:true,chilled:true};
      Object.assign(game,{knockGap:gap,openDelay:.7,name:roomText.friday,bed:'围巾',namedBy:'lin',
        dinner:'沙县小吃',question:0,statement:'',optimized:[],reviewed:[0,1,2,3,4],
        returnNight:{fed:true},visit:v,firstAnswer:scene==='hall-bad'?'notGood':'fine',
        phoneReply:scene==='hall-bad'?'money':scene==='answer'?'easy':'depends'});
      you=actor(338,273,1);lin=actor(445,255,-1);cat=actor(313,310,1);actors=[you,lin,cat];
      if(['album','old-photos','selfie'].includes(scene)){home=fridayAlbum(scene);return}
      v.stayed=scene!=='hall-bad';v.hallTime=v.stayed?'19:42':'18:52';
      if(v.stayed){v.pairTaken=true;v.pairPhoto=albumText.dates[3]}
      if(scene.startsWith('rain-')){
        v.finalAnswer=scene==='rain-e'?'E':'C';v.sent=[v.catPhoto,v.pairPhoto];
        home=afterSixYears();return;
      }
      home=lastQuestion(scene==='hall-bad'?'hall':scene);return;
    }
    case 'bakery':
    case 'map':
    case 'route':
    case 'repair':
    case 'rewind':
    case 'lap':
    case 'cat-photo':
    case 'supper':
    case 'drinks':
    case 'cap':
    case 'torch':
    case 'visit-entry':
    case 'visit-cat':
    case 'visit-meal':
      Object.assign(game,{knockGap:gap,openDelay:.7,name:scene==='visit-cat'?'小满':roomText.friday,
        bed:scene==='visit-cat'?'毯子':'围巾',namedBy:'lin',dinner:'沙县小吃',
        question:0,statement:'',optimized:[],reviewed:[0,1,2,3,4],returnNight:{fed:true},
        visit:{entered:true,confirmed:true,carried:true,cilantro:true,picky:scene!=='visit-cat'}});
      home=visitHome(scene);return;
    case 'crossing':
    case 'umbrellas':
    case 'takeout':
    case 'access':
    case 'together':
      Object.assign(game,{knockGap:gap,openDelay:.7,name:roomText.friday,bed:'围巾',namedBy:'lin',
        dinner:scene==='umbrellas'?'包子':scene==='takeout'?'赖床':'沙县小吃',
        question:0,statement:'',optimized:[],reviewed:[0,1,2,3,4],returnNight:{fed:true},
        visit:{confirmed:true,picky:scene==='crossing'||scene==='together',
          cilantro:scene==='access'||scene==='together'}});
      home=fridayWalk(scene);return;
    case 'second-street':
    case 'empty-door':
    case 'empty-entry':
    case 'feed':
    case 'quiet-room':
    case 'appointment':
    case 'garden':
      Object.assign(game,{knockGap:gap,openDelay:1.2,phoneReply:'depends',name:roomText.friday,
        bed:'围巾',namedBy:'lin',metKitten:true,dinner:'包子',catAnswer:'again',memory:roomText.sayHello});
      if(!['empty-door','second-street'].includes(scene)){
        game.returnNight={read:true,knocks:[],opened:true,entryAt:0};
        if(scene==='garden'){
          Object.assign(game.returnNight,{fed:true,confirmed:true,lightOff:true});
          home=instituteArrival();
        }else home=emptyHome(scene==='empty-entry'?false:scene);
      }else secondStreet(scene==='empty-door'?'threshold':'street');
      return;
    case 'landing':
    case 'threshold':home=walkHome(scene);return;
    case 'foyer':home=foyer(gap,false);return;
    case 'kitten':enterRoom(gap,false,true);return;
    case 'names':
    case 'nest':
    case 'evening':
    case 'bedtime':
    case 'switch':
      enterRoom(gap,false,true);
      home.releaseForPreview();
      if(['evening','bedtime','switch'].includes(scene)){
        Object.assign(game,{name:roomText.friday,namedBy:'lin',bed:'围巾',ready:true,sleeping:true,nestComplete:true,touched:true});
        Object.assign(cat,{x:box.x,y:box.y-15});
        Object.assign(you,actor(381,282,1));
        Object.assign(lin,actor(300,241,1));
        if(scene==='evening')announce(roomText.view.debug,6);
        else{
          game.windowSeen=true;
          if(scene==='bedtime')sofaVisit();
          else{
            Object.assign(game,{dinner:'包子',catAnswer:'again',memory:roomText.sayHello,
              bedroomOpened:-4,bedroomClosing:-2,bedroomShut:-1});
            Object.assign(you,actor(273,218,1),{pose:7});
            soloRoom();
          }
        }
      }
      if(scene==='nest'){
        Object.assign(game,{name:roomText.friday,namedBy:'lin'});
        announce(roomText.nest.hint,6);
      }
      return;
    case 'room':enterRoom(gap,false);return;
  }
  home=null;
  Object.assign(game,{knockGap:gap,readSign:false,name:roomText.friday,dinner:'沙县小吃',bed:'围巾',
    firstAnswer:'fine',question:0,optimized:[],reviewed:[0,1,2,3,4],statement:''});
  if(scene==='meeting')Object.assign(game,{readSign:true,fridgeJoke:true});
  if(scene==='meeting-bun'||scene==='meeting-sleep'){
    const bun=scene==='meeting-bun';
    Object.assign(game,{dinner:bun?'包子':'赖床',name:bun?'橘子':'年糕',bed:bun?'毯子':'围巾',blueTowel:bun});
    scene='meeting';
  }
  if(scene==='reunion-window'||scene==='table-mixed'){
    game.optimized=[2,3];game.question=2;
    scene=scene==='table-mixed'?'table':'reunion';
  }
  if(scene==='reunion-nap'){
    game.optimized=[1,3];game.question=1;scene='reunion';
  }
  roomTone.place('clinic');
  clinic=morningVisit(scene);
}
