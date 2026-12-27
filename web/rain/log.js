'use strict';

// Separate from the save journal: no snapshots, typed text or replayed inputs.
// Load before the game so a broken script or asset can still be reported.
const runLog=(()=>{
  const el=id=>document.getElementById(id);
  const dialog=el('runtimeLog'),output=el('logText'),status=el('logStatus');
  const key='fridayRain.runtime.v1',limit=300;
  let lines=[],timer,volatile=false;
  try{
    const old=JSON.parse(sessionStorage.getItem(key));
    if(Array.isArray(old))lines=old.filter(s=>typeof s==='string').slice(-limit);
  }catch{volatile=true}
  function flush(){
    clearTimeout(timer);timer=null;
    try{
      if(lines.length)sessionStorage.setItem(key,JSON.stringify(lines));
      else sessionStorage.removeItem(key);
      volatile=false;
    }catch{volatile=true}
  }
  function context(){
    if(typeof game==='undefined'||!game)return '加载';
    if(session.title)return '标题';
    const stage=el('night').dataset;
    const view=el('records').open?el('records').dataset.view:stage.playback||stage.meeting;
    return ['f'+session.frame,locationName(),view].filter(Boolean).join(' ');
  }
  function note(type,detail=''){
    let where='加载';
    try{
      if(type!=='错误'&&typeof session!=='undefined'&&session.restoring)return;
      where=context();
      if(typeof session!=='undefined'&&session.heroName)detail=detail.replaceAll(session.heroName,'〈主角名〉');
      if(typeof game!=='undefined'&&game?.name)detail=detail.replaceAll(game.name,'〈猫名〉');
    }catch{} // A startup error may precede the game's global bindings.
    const time=new Date().toISOString().slice(11,23);
    lines.push((time+' ['+where+'] '+type+' '+detail.slice(0,1200)).trimEnd());
    if(lines.length>limit)lines.shift();
    if(type==='错误')flush();
    else if(!timer)timer=setTimeout(flush,500);
  }
  function error(label,err){
    let text='';
    try{
      text=String(err?.stack||err?.message||err||'').split('\n').slice(0,7).join('\n');
      text=text.replace(/(?:file|https?):\/\/[^\s)]*\//g,'');
      for(const s of [el('heroName').value,el('nickname').value,el('statement').value,el('verbatim').textContent]){
        if(s)text=text.replaceAll(s,'〈已隐藏〉');
      }
    }catch{}
    note('错误',label+' '+text);
    if(typeof game==='undefined'||!game)el('logShortcut').classList.add('failed');
  }
  window.addEventListener('error',e=>{
    if(e.target===window){
      const source=(e.filename||'').split('/').pop().split('?')[0];
      error(source+':'+e.lineno+':'+e.colno,e.error||e.message);
    }else{
      const path=e.target.src||e.target.href;
      if(path)error('资源加载失败',path.split('/').pop().split('?')[0]);
    }
  },true);
  window.addEventListener('unhandledrejection',e=>error('异步异常',e.reason));
  window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});

  function action(kind,a,b){
    // Allow only game-defined fields. Never log the choice draft or name.
    if(kind==='aim'||kind==='prop'||kind==='trace')return;
    let detail=kind;
    if(kind==='choice'){
      const button=groupButtons(a)[b];
      detail+=' '+a+'['+b+'] '+(button?.textContent||'').trim().slice(0,60);
    }else if(kind==='tap'||kind==='mopTap')detail+=' '+Math.round(a)+','+Math.round(b);
    else if(['key','up','mopKey','wait','split','range','select','enter'].includes(kind))
      detail+=' '+[a,b].filter(v=>v!=null).join(' ');
    note('操作',detail);
  }
  function refresh(){
    const count=lines.filter(s=>s.includes('] 错误 ')).length;
    el('logInfo').textContent='最近 '+lines.length+' 条 · '+count+' 条错误 · '+(volatile?'仅当前页面':'仅当前标签页，刷新保留');
    output.value=['星期五，雨 · 运行日志 · '+new Date().toISOString().slice(0,10)+' UTC',navigator.userAgent,
      innerWidth+'×'+innerHeight+' @'+devicePixelRatio+' · '+(navigator.maxTouchPoints?'触屏':'非触屏'),
      '',...lines].join('\n');
    output.scrollTop=output.scrollHeight;
    status.textContent='仅在本地记录，不会自动上传。';
  }
  function show(){
    if(dialog.open)return;
    dialog.showModal();
    try{
      if(typeof game!=='undefined'&&game&&!session.title){
        note('状态','seed='+session.initial+' 操作数='+session.actions.length+
          ' 等待选择='+talk()+' 可推进='+(reading()?recordClock?.cue!=null:!!canSkipLine())+
          ' 提问='+(game.question??'-')+' 优化='+(game.optimized?.join(',')??'-'));
        releaseKeys();pointer=null;roomTone.stop(true);
      }
    }catch(err){error('读取现场失败',err)}
    flush();refresh();
  }
  el('logShortcut').onclick=el('showLog').onclick=show;
  el('closeLog').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    if(!dialog.open&&typeof game!=='undefined'&&game&&!session.title)
      roomTone.stop(document.hidden||pause.open);
  };
  document.addEventListener('keydown',e=>{
    if(e.key!=='F2'||e.repeat)return;
    e.preventDefault();e.stopPropagation();
    if(dialog.open)dialog.close();else show();
  },true);
  el('copyLog').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(output.value);
      status.textContent='已复制，可以粘贴到对话里。';
    }catch{
      output.focus();output.select();status.textContent='已全选，请手动复制或下载日志。';
    }
  };
  el('downloadLog').onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([output.value],{type:'text/plain;charset=utf-8'}));
    link.download='friday-rain-'+Date.now()+'.txt';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  };
  el('clearLog').onclick=()=>{
    lines=[];flush();refresh();status.textContent='日志已清空，游戏存档未改动。';
  };
  note('启动',new Date().toISOString().slice(0,10)+' UTC '+innerWidth+'×'+innerHeight);
  return {note,action,error};
})();
