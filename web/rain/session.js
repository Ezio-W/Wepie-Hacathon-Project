'use strict';

// Saved games are a compact journal of game actions, not DOM snapshots. At
// load, the same clock rebuilds pending callbacks, actors and memory takes
// silently, without drawing the intervening scenes or advancing real time.
const session={title:true,restoring:false,debugScene:null,frame:0,actions:[],narrow:false,seed:1};
const savePrefix='fridayRain.v1.',fallback=new Map();
const menuOpen=()=>pause.open||$('newPlayer').open||$('saves').open||$('confirm').open||$('runtimeLog').open||$('debugScenes').open||$('transcript').open;
let queued=false,temporary=false;
function storyRandom(){
  session.seed=(Math.imul(session.seed,1664525)+1013904223)>>>0;
  return session.seed/4294967296;
}
function chapter(place,time){
  game.place=place;game.chapterAt=now;
  $('chapter').classList.remove('sixDays');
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
  if($('records').open)return memoryText.title+' · '+$('place').textContent;
  if($('review').open)return $('reviewTitle').textContent;
  if($('file').open)return clinicText.fileTitle;
  if(game.visit)return game.place;
  if(home?.phone?.active&&game.returnNight?.reminded)return game.returnNight.confirmed?roomText.empty.appointment.pass:roomText.empty.appointment.subject;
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
// Old journals have the longer door cue, left-hand mop and faster cat.
function revisedHome(){return session.frame>=session.homeFrame}
function relaxedPacing(){return session.frame>=session.pacingFrame}
function simplifiedStaging(){return session.frame>=session.stagingFrame}
function snapshot(){
  const {frame,actions,narrow,initial,legacy}=session;
  return {version:1,frame,actions,narrow,initial,legacy,walkIn:!session.shortApproach,oldBeats:session.oldBeats,
    streetChat:session.streetChat,arrival:session.arrival,roomRevision:session.roomRevision,returnRevision:session.returnRevision,
    pacingFrame:session.pacingFrame,
    stagingFrame:session.stagingFrame,
    visitRevision:session.visitRevision,wardRevision:session.wardRevision,meetingRevision:session.meetingRevision,
    assistanceFrame:session.assistanceFrame,tableFrame:session.tableFrame,secondFrame:session.secondFrame,
    memoryRevision:session.memoryRevision,
    reunionRevision:session.reunionRevision,reviewRevision:session.reviewRevision,
    endingBFrame:session.endingBFrame,
    endingBTalkFrame:session.endingBTalkFrame,
    endingConfirmFrame:session.endingConfirmFrame,
    manualDialogueFrame:session.manualDialogueFrame,
    autoOpeningMessagesFrame:session.autoOpeningMessagesFrame,
    shelfSleeveFrame:session.shelfSleeveFrame,
    reunionTopicFrame:session.reunionTopicFrame,tableEchoFrame:session.tableEchoFrame,
    microwaveRecallFrame:session.microwaveRecallFrame,
    crossingFrame:session.crossingFrame,visitHomeFrame:session.visitHomeFrame,fridayFrame:session.fridayFrame,
    guestFrame:session.guestFrame,
    sharedEveningFrame:session.sharedEveningFrame,
    albumFrame:session.albumFrame,archiveFrame:session.archiveFrame,archiveThrough:session.archiveThrough,cardsFrom:session.cardsFrom,
    drinkFrame:session.drinkFrame,photoFrame:session.photoFrame,homeFrame:session.homeFrame,keyActions:session.keyActions,place:locationName(),date:Date.now(),
    heroName:session.heroName,
    nickname:$('naming').hidden?'':$('nickname').value,
    draft:$('review').open&&!$('patient').hidden&&!$('statement').hidden?$('statement').value:'',
    pan:cam.manual>now?[cam.x,cam.manual]:null,music:game.record?roomTone.position():0,
    scroll:document.querySelector('dialog.sheet[open]')?.scrollTop||0};
}
function autoSave(){
  if(session.title||session.restoring||session.debugScene||session.recap)return;
  writeSlot('auto',snapshot());
}
function saveMessage(){
  if(session.recap)return '章节回看 · 不保存进度';
  if(session.debugScene)return '调试试玩 · 不保存进度';
  return temporary?'浏览器未允许本地保存，进度只保留到本页关闭。':'已自动保存 · '+locationName();
}
function logAction(kind,...args){
  if(session.title||session.restoring)return;
  runLog.action(kind,args[0],args[1]);
  if(session.debugScene||session.recap)return;
  const prev=session.actions.at(-1);
  if(prev&&prev[0]===session.frame&&prev[1]===kind&&['aim','wait','range','split','prop','beam'].includes(kind)&&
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
  if(!b||session.title||session.restoring||menuOpen()||b.matches('.restartLink')||(!session.memoryRevision&&b.matches('#recordActions .contrast')))return;
  if(b.id==='later'){logAction('later');return}
  if(b.id==='putBack'){logAction('briefing');return}
  const id=groups.find(id=>$(id).contains(b));
  if(!id)return;
  const draft=id==='review'&&!$('patient').hidden&&!$('statement').hidden&&b===$('reviewActions').firstElementChild
    ?$('statement').value:'';
  logAction('choice',id,groupButtons(id).indexOf(b),draft);
}
function retireCAttachment(){
  clinic?.retireAttachment?.();
  return home?.retireAttachment?.()||false;
}
function replay([,kind,a,b,draft]){
  const slider=()=>$('traits').children[a].querySelector('input');
  switch(kind){
    case 'tap':worldTap(a,b,draft,true);break;
    case 'phone':home.phone.act(a);break;
    case 'retireAttachment':retireCAttachment();break;
    case 'needleEnd':restNeedle();break;
    case 'silentSide':game.returnNight.silentAt=now;break;
    case 'key':control(a,true);break;
    case 'mopTap':worldTap(a,b);break;
    case 'mopKey':control(a);break;
    case 'up':keys.delete(a);break;
    case 'release':keys.clear();break;
    case 'aim':aim(a,b);break;
    case 'beam':home.aim(a);break;
    case 'trace':home.trace(a);break;
    case 'name':named(a);break;
    case 'later':$('later').click();break;
    case 'skipLine':skipLine();break;
    case 'skipAct':finishAct();break;
    case 'reveal':revealLine(reading()?recordCaption():voice);break;
    case 'readNext':readNextLine();break;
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
    case 'prop':recordClock.scrub(a);break;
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
function beginSession(data=null,debugScene=null,recap=null,heroName=''){
  runLog.note(debugScene?'调试跳转':data?'读取存档':'开始游戏',debugScenes.get(debugScene)||(data?'目标帧 '+data.frame:''));
  session.restoring=true;session.title=false;
  // The name belongs to this journal, not the browser (or the cat).
  session.heroName=typeof data?.heroName==='string'?data.heroName:heroName;
  session.recap=recap;session.chapters={};session.replayed=0;
  session.cardsFrom=data?.cardsFrom??(data?data.frame+1:0);
  const initial=data?.initial??Math.floor(Math.random()*4294967296);
  Object.assign(session,{frame:0,actions:[],initial,seed:initial,narrow:data?.narrow??(innerWidth<innerHeight),legacy:data?.legacy,debugScene});
  session.shortApproach=!!data&&!data.walkIn;
  // A street journal from before the phone scene must still reach the stairs
  // on the same frame, including after the player saves it again.
  session.streetChat=data?!!data.streetChat:!debugScene||['phone','street'].includes(debugScene);
  // The visit reuses the street, foyer and living-room names. A journal
  // that already closed the ward file isn't an early save in those rooms.
  const leftFile=data?.actions.some(([,kind,id])=>kind==='briefing'||(kind==='choice'&&id==='file'));
  // Keep the shorter foyer and living-room timings for journals that have
  // already reached the door. Street-only saves can still see the new arrival.
  session.arrival=!data||(data.arrival??(session.streetChat&&['雨街',homeText.building].includes(data.place)));
  // New menus change the meaning of recorded answer indices. Only upgrade
  // pre-room saves; a journal already in the room keeps its original menus.
  const beforeRoom=!leftFile&&['雨街',homeText.building,homeText.doorstep,homeText.foyer].includes(data?.place);
  session.roomRevision=!data||session.arrival&&beforeRoom?4:(data.roomRevision??0);
  // A v4 living-room journal can continue into the second rain. Do not
  // reinterpret a single click already made in the previous clinic exit.
  const beforeEmpty=!leftFile&&(beforeRoom||data?.place===roomText.place||
    ['street','landing','threshold'].some(k=>data?.place===homeText.returnTrip[k]));
  session.returnRevision=!data||(beforeEmpty&&data.returnRevision!==0)?3:(data.returnRevision??0);
  // Once in the ward, even the first walk to the file has recorded timing.
  const empty=roomText.empty;
  const beforeVisit=!leftFile&&(beforeEmpty||[empty.entry,empty.room,empty.appointment.subject,
    empty.appointment.pass,empty.morning,'人类连续性研究所',empty.bench].includes(data?.place));
  session.visitRevision=data?.visitRevision??(!data||beforeVisit?1:0);
  // The new questions start on the first file close. A save still reading
  // the page can use them; an answer already recorded needs the old clock.
  session.wardRevision=data?.wardRevision??(session.visitRevision&&!leftFile?1:0);
  // The greeting begins on entry, before the first click on a chair.
  session.meetingRevision=data?.meetingRevision??(session.visitRevision&&
    (!data||beforeVisit||[clinicText.ward,clinicText.fileTitle].includes(data.place))?1:0);
  // Only the first terminal connection changes the report's button order.
  session.assistanceFrame=data?.assistanceFrame??(data?data.frame+1:0);
  // The old per-strip buttons are part of the recorded input order.
  session.tableFrame=data?.tableFrame??(data?data.frame+1:0);
  // Until the 09:30 doorway opens the previous journal has no chair inputs.
  session.secondFrame=data?.secondFrame??(data?data.frame+1:0);
  // The shared-screen cut changes the frame of the first slider input.
  session.memoryRevision=data?.memoryRevision??(!data||beforeVisit||
    [clinicText.ward,clinicText.fileTitle].includes(data.place)?1:0);
  // Rebuild old visits on their original clock. A save made before the
  // second entrance can still use the new choreography after restoration.
  session.reunionRevision=data?.reunionRevision??(data?0:1);
  session.endingBFrame=data?.endingBFrame??(data?data.frame+1:0);
  session.endingBTalkFrame=data?.endingBTalkFrame??(data?data.frame+1:0);
  session.endingConfirmFrame=data?.endingConfirmFrame??(data?data.frame+1:0);
  session.manualDialogueFrame=data?.manualDialogueFrame??(data?data.frame+1:0);
  session.autoOpeningMessagesFrame=data?.autoOpeningMessagesFrame??(data?data.frame+1:0);
  session.shelfSleeveFrame=data?.shelfSleeveFrame??(data?data.frame+1:0);
  session.reunionTopicFrame=data?.reunionTopicFrame??(data?data.frame+1:0);
  session.microwaveRecallFrame=data?.microwaveRecallFrame??(data?data.frame+1:0);
  session.tableEchoFrame=data?.tableEchoFrame??(data?data.frame+1:0);
  session.reviewRevision=data?.reviewRevision??(data?0:1);
  // Rebuild a previous end-of-preview button on its original frame. If the
  // player has not used it yet, join the crossing on the next live tick.
  session.crossingFrame=data?.crossingFrame??(data?data.frame+1:0);
  // Upgrade at the start of each conversation, never between recorded taps.
  session.fridayFrame=data?.fridayFrame??(data?data.frame+1:0);
  // A visit already in progress keeps its choice indices and the old phone clock.
  session.guestFrame=data?.guestFrame??(data?data.frame+1:0);
  session.sharedEveningFrame=data?.sharedEveningFrame??(data?data.frame+1:0);
  session.albumFrame=data?.albumFrame??(data?data.frame+1:0);
  session.archiveFrame=data?.archiveFrame??(data?data.frame+1:0);
  session.archiveThrough=data?.archiveThrough??data?.frame??-1;
  session.visitHomeFrame=data?.visitHomeFrame??(data?data.frame+1:0);
  session.drinkFrame=data?.drinkFrame??(data?data.frame+1:0);
  session.photoFrame=data?.photoFrame??(data?data.frame+1:0);
  session.homeFrame=data?.homeFrame??(data?data.frame+1:0);
  // Replay recorded moves at their original speed, then use the new pacing.
  session.pacingFrame=data?.pacingFrame??(data?data.frame+1:0);
  session.stagingFrame=data?.stagingFrame??(data?data.frame+1:0);
  // Only replay choices already made in the shorter breakfast / first visit
  // on the old timing. New choices after loading use the longer scenes.
  session.oldBeats=data?.oldBeats??data?.actions.length??0;
  session.keyActions=data?.keyActions??data?.actions.length??0;
  $('title').hidden=true;canvas.tabIndex=0;
  roomTone.stop(true);
  try{
    resetWorld();
    resetTranscript(debugScenes.get(debugScene));
    if(session.streetChat)chapter('雨街','2092.06.20　周五　22:45');
    else chapter('回家','22:45');
    if(!debugScene&&session.cardsFrom===0)startAct(1,()=>home.beginRain());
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
        session.replayed=index+1;
        session.oldChoice=index<session.oldBeats;
        session.oldDoorInput=index<session.keyActions;
        try{replay(action)}finally{session.oldChoice=session.oldDoorInput=false}
      }
      seek(data.frame);session.actions=data.actions;
      // Finish a save that stopped in the removed scene at the foyer instead.
      // Journal the cut so new inputs replay from the same state next time.
      if(retireCAttachment())session.actions=[...session.actions,[session.frame,'retireAttachment']];
      if(session.memoryRevision&&!game.reunionStarted)session.reunionRevision=1;
      // A rejected offer in an older journal may already include a second
      // decision. Only upgrade before the player has entered that branch.
      if(session.reunionRevision&&!game.reviewStarted)session.reviewRevision=1;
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
    renderSpeech();
    releaseKeys();
    roomTone.seek(data?.music||0);roomTone.stop(false);
    autoSave();
    if(!debugScene&&!recap&&!temporary)forgetUnread();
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
  // Only translate the slot label. Replay still needs the original journal.
  const place=String(data.place).replace(/^人格重建 · 0471$/,historyText.file)
    .replace(/^人类连续性研究所$/,roomText.empty.morning)
    .replace(/^人格重建/,memoryText.title).replace(/^重建实例$/,historyText.previewFile)
    .replace(/^患者自述$/,reunionText.statement).replace(/^诊断记录$/,endingC.notes)
    .replace(/^指出差异$/,reunionText.differences).replace(/^相同病例$/,endingC.title);
  return place+'　'+fmt(stamp.getMonth()+1)+'/'+fmt(stamp.getDate())+' '+fmt(stamp.getHours())+':'+fmt(stamp.getMinutes());
}
function titleScreen(error=''){
  session.recap=null;
  session.heroName='';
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
  $('start').onclick=saved?requestRestart:askPlayerName;
  $('loadTitle').hidden=![1,2,3].some(i=>readSlot(i));
  $('showChapters').hidden=!readSlot('finished');
  $('notice').textContent=error||(saved?.invalid?'自动存档无法读取。':temporary?saveMessage():'');
  $(resume?'continue':'start').focus({preventScroll:true});home.render(1);
}
function completeGame(){
  if(session.restoring)return;
  if(session.debugScene||session.recap){titleScreen();return}
  saveChapters();
  writeSlot('auto',null);forgetUnread();
  titleScreen();
}
function confirmAction(text,info,label,fn){
  const dialog=$('confirm');
  $('confirmText').textContent=text;$('confirmInfo').textContent=info;
  $('proceed').textContent=label;
  $('proceed').onclick=()=>{dialog.close();fn()};
  dialog.showModal();
}
function askPlayerName(){
  const dialog=$('newPlayer'),input=$('heroName'),hint=$('nameHint');
  const help='可以是你的名字，也可以是你给他起的名字。';
  const split=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  function validate(){
    const name=input.value.trim().normalize('NFC');
    const long=Array.from(split?split.segment(name):name).length>8;
    const blank=!name.replace(/[\s\p{Cf}]/gu,'');
    $('confirmName').disabled=blank||long;
    input.setAttribute('aria-invalid',String(long||blank&&!!input.value));
    hint.textContent=long?'名字最多写 8 个字。':blank&&input.value?'名字不能只写空格。':help;
    return blank||long?'':name;
  }
  input.value='';input.oninput=validate;validate();
  $('backFromName').onclick=()=>dialog.close();
  $('playerForm').onsubmit=e=>{
    e.preventDefault();
    const name=validate();
    if(!name)return;
    input.value='';dialog.close();
    // Back / Escape must leave the previous run intact until confirmation.
    forgetUnread();
    beginSession(null,null,null,name);
  };
  dialog.showModal();
}
function requestRestart(){
  if(session.restoring)throw Error('Unexpected restart');
  if(session.recap){beginSession(session.recap.entry,null,session.recap);return}
  if(session.debugScene){beginSession(null,session.debugScene);return}
  confirmAction('清除本次记录，重新开始？','确认名字后将替换本局自动存档和个人记录，手动存档保留。','重新开始',askPlayerName);
}
function showSlots(saving){
  if(session.debugScene||session.recap)return;
  const list=$('slots');list.replaceChildren();
  $('slotTitle').textContent=saving?'保存游戏':'读取存档';
  $('slotHelp').textContent=temporary?saveMessage():'记录只保存在当前浏览器，包含本局填写的个人记录。';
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
  $('showChapters').onclick=openChapters;
  $('closeChapters').onclick=()=>$('chapters').close();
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
