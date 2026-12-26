'use strict';

// Saved games are a compact journal of game actions, not DOM snapshots. At
// load, the same clock rebuilds pending callbacks, actors and memory takes
// silently, without drawing the intervening scenes or advancing real time.
const session={title:true,restoring:false,debugScene:null,frame:0,actions:[],narrow:false,seed:1};
const savePrefix='fridayRain.v1.',fallback=new Map();
const menuOpen=()=>pause.open||$('saves').open||$('confirm').open||$('runtimeLog').open||$('debugScenes').open;
let queued=false,temporary=false;
function storyRandom(){
  session.seed=(Math.imul(session.seed,1664525)+1013904223)>>>0;
  return session.seed/4294967296;
}
function chapter(place,time){
  game.place=place;game.chapterAt=now;
  $('chapter').textContent=time+'　／　'+place;
  runLog.note('场景',place+' '+time);
}
function renderChapter(){
  const age=now-game.chapterAt,el=$('chapter');
  el.hidden=!(age>=0&&age<3.3)||!$('dark').hidden;
  $('clock').classList.toggle('introClock',!el.hidden);
  el.style.opacity=decreased.matches?1:clamp(Math.min(age*4,(3.3-age)*1.5),0,1);
}
function locationName(){
  if($('night').dataset.playback==='bookmark')return '0192 · 未读';
  if($('historyFile').open)return $('pastTitle').textContent;
  if($('records').open)return '人格重建 · '+$('place').textContent;
  if($('review').open)return $('reviewTitle').textContent;
  if($('file').open)return '回访记录';
  if(!$('reverse').hidden||!$('memoryDate').hidden)return '402 · 门内';
  return game.place;
}
function readSlot(key){
  let raw;
  try{raw=fallback.has(key)?fallback.get(key):localStorage.getItem(savePrefix+key)}
  catch(error){
    if(!temporary)runLog.error('无法读取本地存档',error);
    temporary=true;
  }
  if(!raw)return null;
  try{
    const data=JSON.parse(raw);
    if(data.version===1&&Array.isArray(data.actions)&&Number.isSafeInteger(data.frame)&&data.frame>=0)return data;
  }catch{}
  runLog.error('存档格式无效',String(key));
  return {invalid:true};
}
function writeSlot(key,data){
  const raw=data?JSON.stringify(data):null;
  try{
    if(raw)localStorage.setItem(savePrefix+key,raw);
    else localStorage.removeItem(savePrefix+key);
    fallback.delete(key);
  }catch(error){
    if(!temporary)runLog.error('只能临时保存 '+key,error);
    fallback.set(key,raw);temporary=true;
  }
  if(key!=='auto')runLog.note(data?'写入存档':'删除存档',String(key));
}
function snapshot(){
  const {frame,actions,narrow,initial,legacy}=session;
  return {version:1,frame,actions,narrow,initial,legacy,walkIn:!session.shortApproach,oldBeats:session.oldBeats,place:locationName(),date:Date.now(),
    nickname:$('naming').hidden?'':$('nickname').value,
    draft:$('review').open&&!$('patient').hidden&&!$('statement').hidden?$('statement').value:'',
    pan:cam.manual>now?[cam.x,cam.manual]:null,music:game.record?roomTone.position():0,
    scroll:document.querySelector('dialog.sheet[open]')?.scrollTop||0};
}
function autoSave(){
  if(session.title||session.restoring||session.debugScene)return;
  writeSlot('auto',snapshot());
}
function saveMessage(){
  if(session.debugScene)return '调试试玩 · 不保存进度';
  return temporary?'浏览器未允许本地保存，进度只保留到本页关闭。':'已自动保存 · '+locationName();
}
function logAction(kind,...args){
  if(session.title||session.restoring)return;
  runLog.action(kind,args[0],args[1]);
  if(session.debugScene)return;
  const prev=session.actions.at(-1);
  if(prev&&prev[0]===session.frame&&prev[1]===kind&&['aim','wait','range','split'].includes(kind)&&
    (kind!=='range'||prev[2]===args[0]))session.actions.pop();
  session.actions.push([session.frame,kind,...args]);
  // Wait for the action to finish before committing the checkpoint.
  if(!queued){
    queued=true;
    setTimeout(()=>{queued=false;autoSave()},0);
  }
}
// Resolve story dialogs synchronously. A browser's deferred 'close' event
// could otherwise fire in a different scene (or even a newly loaded save).
function closePage(dialog,value=''){
  dialog.close(value);dialog.finish?.();
}
const groups=['answers','file','records','review','historyFile','reverse','report'];
// Append new editor controls after the legacy buttons in the save journal.
// In particular, an old "back" click must never become "keep optimization".
function groupButtons(id){
  const buttons=[...$(id).querySelectorAll('button')];
  return id==='records'?buttons.sort((a,b)=>a.hasAttribute('data-extra')-b.hasAttribute('data-extra')):buttons;
}
function captureChoice(e){
  const b=e.target.closest('button');
  if(!b||session.title||session.restoring||menuOpen()||b.matches('.restartLink'))return;
  if(b.id==='later'){logAction('later');return}
  if(b.id==='putBack'){logAction('briefing');return}
  const id=groups.find(id=>$(id).contains(b));
  if(!id)return;
  const draft=id==='review'&&!$('patient').hidden&&!$('statement').hidden&&b===$('reviewActions').firstElementChild
    ?$('statement').value:'';
  logAction('choice',id,groupButtons(id).indexOf(b),draft);
}
function replay([,kind,a,b,draft]){
  const slider=()=>$('traits').children[a].querySelector('input');
  switch(kind){
    case 'tap':worldTap(a,b,draft,true);break;
    case 'key':control(a,true);break;
    case 'mopTap':worldTap(a,b);break;
    case 'mopKey':control(a);break;
    case 'up':keys.delete(a);break;
    case 'release':keys.clear();break;
    case 'aim':aim(a,b);break;
    case 'name':named(a);break;
    case 'later':$('later').click();break;
    case 'skipLine':skipLine();break;
    case 'briefing':$('putBack').click();break;
    case 'choice':{
      if(!groups.includes(a))throw Error('Unknown button group');
      // Earlier saves closed this file before the two questions were added.
      if(a==='file'&&b===0&&$('file').open){closePage($('file'),'legacy');break}
      if(draft)$('statement').value=draft;
      // Old journals can still contain the removed fourth breakfast choice.
      if(a==='answers'&&b===3&&!answers.hidden&&answers.dataset.prompt==='breakfast'){
        hide();canvas.focus({preventScroll:true});stayUp();break;
      }
      if(a==='answers'&&answers.hidden&&clinic?.restoreWardReply(b))break;
      const button=groupButtons(a)[b];
      if(!button||button.disabled||button.closest('[hidden]'))throw Error('Missing choice: '+a+' '+b);
      button.click();break;
    }
    case 'select':slider().onfocus();break;
    case 'range':slider().value=b;slider().oninput();break;
    case 'enter':slider().value=slider().min;slider().onchange();break;
    case 'split':$('split').value=a;$('split').oninput();break;
    case 'verify':$('split').onchange();break;
    case 'wait':$('waitTime').value=a;$('waitTime').oninput();break;
    case 'black':$('historyFile').onclick();break;
    default:throw Error('Unknown action');
  }
}
function beginSession(data=null,debugScene=null){
  runLog.note(debugScene?'调试跳转':data?'读取存档':'开始游戏',debugScenes.get(debugScene)||(data?'目标帧 '+data.frame:''));
  session.restoring=true;session.title=false;
  const initial=data?.initial??Math.floor(Math.random()*4294967296);
  Object.assign(session,{frame:0,actions:[],initial,seed:initial,narrow:data?.narrow??(innerWidth<innerHeight),legacy:data?.legacy,debugScene});
  session.shortApproach=!!data&&!data.walkIn;
  // Only replay choices already made in the shorter breakfast / first visit
  // on the old timing. New choices after loading use the longer scenes.
  session.oldBeats=data?.oldBeats??data?.actions.length??0;
  $('title').hidden=true;canvas.tabIndex=0;
  roomTone.stop(true);
  try{
    resetWorld();chapter('回家','22:45');
    if(debugScene)jumpToScene(debugScene);
    else if(data){
      if(data.legacy){
        const {question,statement,knockGap}=data.legacy;
        Object.assign(game,{question,statement,knockGap});openHistory('bookmark');
      }
      function seek(frame){
        if(!Number.isSafeInteger(frame)||frame<session.frame||frame>data.frame||frame>40*86400)
          throw Error('Invalid save time');
        while(session.frame<frame)advance();
      }
      for(const [index,action] of data.actions.entries()){
        seek(action[0]);
        session.oldChoice=index<session.oldBeats;
        try{replay(action)}finally{session.oldChoice=false}
      }
      seek(data.frame);session.actions=data.actions;
      if(game.place===clinicText.ward||!clinic)session.shortApproach=false;
      if(data.pan)[cam.x,cam.manual]=data.pan;
      $('nickname').value=data.nickname||'';$('statement').value=data.draft||'';
    }
    if(!reading()&&!$('file').open&&$('naming').hidden&&$('reverse').hidden)canvas.focus({preventScroll:true});
    renderWorld(2);
    session.restoring=false;
    runLog.note('就绪','seed='+initial+' 操作数='+session.actions.length);
    if(reading()){
      recordClock?.(0);
      document.querySelector('dialog.sheet[open]').scrollTop=data?.scroll||0;
    }
    releaseKeys();
    roomTone.seek(data?.music||0);roomTone.stop(false);
    autoSave();
    if(!debugScene&&!temporary)forgetUnread();
  }catch(error){
    runLog.error('还原游戏失败',error);
    session.restoring=false;console.error(error);
    titleScreen(debugScene?'无法跳转到这个场景。':'无法还原这个存档。原记录已保留，请选择其他存档。');
  }
}
function describe(data){
  if(!data)return '空白';
  if(data.invalid)return '无法读取';
  const stamp=new Date(data.date);
  const fmt=n=>String(n).padStart(2,'0');
  return data.place+'　'+fmt(stamp.getMonth()+1)+'/'+fmt(stamp.getDate())+' '+fmt(stamp.getHours())+':'+fmt(stamp.getMinutes());
}
function titleScreen(error=''){
  session.title=true;session.actions=[];session.legacy=null;session.debugScene=null;session.narrow=innerWidth<innerHeight;
  runLog.note('进入标题');
  resetWorld();hide();canvas.tabIndex=-1;
  $('clock').hidden=$('tools').hidden=true;
  $('title').hidden=false;roomTone.stop(false);
  const saved=readSlot('auto');
  const resume=saved&&!saved.invalid;
  $('continue').hidden=$('where').hidden=!resume;
  $('where').textContent=resume?describe(saved):'';
  $('continue').onclick=()=>beginSession(readSlot('auto'));
  $('start').textContent=(saved||readSlot('finished'))?'重新开始':'开始游戏';
  $('start').onclick=saved?requestRestart:()=>beginSession();
  $('loadTitle').hidden=![1,2,3].some(i=>readSlot(i));
  $('notice').textContent=error||(saved?.invalid?'自动存档无法读取。':temporary?saveMessage():'');
  $(resume?'continue':'start').focus({preventScroll:true});home.render(1);
}
function completeGame(){
  if(session.restoring)return;
  if(session.debugScene){titleScreen();return}
  writeSlot('auto',null);forgetUnread();
  writeSlot('finished',{version:1,frame:0,actions:[]});
  titleScreen();
}
function confirmAction(text,info,label,fn){
  const dialog=$('confirm');
  $('confirmText').textContent=text;$('confirmInfo').textContent=info;
  $('proceed').textContent=label;
  $('proceed').onclick=()=>{dialog.close();fn()};
  dialog.showModal();
}
function requestRestart(){
  if(session.restoring)throw Error('Unexpected restart');
  if(session.debugScene){beginSession(null,session.debugScene);return}
  confirmAction('清除本次记录，重新开始？','本局自动存档和自述会清除，手动存档保留。','重新开始',()=>{
    forgetUnread();writeSlot('auto',null);beginSession();
  });
}
function showSlots(saving){
  if(session.debugScene)return;
  const list=$('slots');list.replaceChildren();
  $('slotTitle').textContent=saving?'保存游戏':'读取存档';
  $('slotHelp').textContent=temporary?saveMessage():'记录只保存在当前浏览器，包含本局填写的自述。';
  for(const key of saving?[1,2,3]:['auto',1,2,3]){
    const data=readSlot(key),button=document.createElement('button');
    const name=key==='auto'?'自动存档':'存档 0'+key;
    const detail=document.createElement('small');detail.textContent=describe(data);
    button.append(name,detail);button.disabled=!saving&&(!data||data.invalid);
    function save(){
      writeSlot(key,snapshot());$('saves').close();
      $('saveStatus').textContent=temporary?saveMessage():'已保存到'+name+' · '+locationName();
    }
    button.onclick=()=>{
      if(saving){
        if(data)confirmAction('覆盖'+name+'？',describe(data),'覆盖',save);
        else save();
      }else if(session.title)beginSession(data);
      else confirmAction('读取'+name+'？','当前自动进度将被替换，手动存档不变。','读取',()=>beginSession(data));
    };
    const row=document.createElement('div');row.append(button);list.append(row);
    if(!saving&&key!=='auto'&&data){
      const remove=document.createElement('button');remove.className='deleteSlot';
      remove.textContent='删除';remove.setAttribute('aria-label','删除'+name);
      remove.onclick=()=>confirmAction('删除'+name+'？','只删除此存档，不影响本局进度。','删除',()=>{
        writeSlot(key,null);showSlots(false);
        $('loadTitle').hidden=![1,2,3].some(i=>readSlot(i));
      });
      row.append(remove);
    }
  }
  if(!$('saves').open)$('saves').showModal();
}
function bootSession(){
  const scene=new URLSearchParams(location.search).get('scene');
  const debugScene=debugScenes.has(scene)?scene:null;
  const legacy=debugScene?null:legacyBookmark();
  if(legacy&&!readSlot('auto')){
    writeSlot('auto',{version:1,frame:0,actions:[],legacy,place:'0192 · 未读',date:Date.now()});
  }
  $('file').oncancel=e=>{e.preventDefault();$('putBack').click()};
  $('restart').onclick=requestRestart;
  $('toTitle').onclick=()=>{autoSave();titleScreen()};
  $('saveGame').onclick=()=>showSlots(true);
  $('loadTitle').onclick=$('loadGame').onclick=()=>showSlots(false);
  $('cancel').onclick=()=>$('confirm').close();
  $('closeSaves').onclick=()=>$('saves').close();
  debugMenu(scene=>beginSession(null,scene));
  document.addEventListener('click',captureChoice,true);
  for(const id of ['nickname','statement'])$(id).addEventListener('input',autoSave);
  if(debugScene)beginSession(null,debugScene);
  else titleScreen();
}
