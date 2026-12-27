'use strict';

// The phone shares the street clock. Only deliberate taps go in the save
// journal; incoming messages replay on their original frames.
function streetPhone(onClose,standRight,notice=null,conversation=null){
  const copy=homeText.phone,alert=$('phoneAlert'),panel=$('phonePanel');
  const thread=$('phoneThread'),typing=$('phoneTyping'),actions=$('phoneActions');
  alert.disabled=false;
  const ready=()=>!actions.hidden&&actions.childElementCount>0;
  const autoOpening=()=>!notice&&!conversation&&
    (!session.restoring||session.frame>=session.autoOpeningMessagesFrame);
  let phase='quiet',queue=[],due=0,finish=null,manualMessages=false,messageFrame=0;
  const screen={message,options,send,photo,page,dismiss,status};
  for(const el of [alert,panel]){
    el.querySelector('strong').textContent=conversation?.contact??notice?.contact??copy.contact;
    const ctx=el.querySelector('canvas').getContext('2d');
    ctx.clearRect(0,0,26,26);
    if(conversation?.avatar)conversation.avatar(ctx);
    else if(notice){
      ctx.fillStyle='#303e65';ctx.fillRect(0,0,26,26);
      ctx.fillStyle='#e5edff';ctx.fillRect(6,12,14,10);
      for(let i=0;i<10;i++)ctx.fillRect(12-i,3+i,2+2*i,2);
      ctx.fillStyle='#685174';ctx.fillRect(9,13,8,7);
      ctx.fillStyle='#ffca6c';ctx.fillRect(10,14,6,5);
    }else ctx.drawImage(art.friday,11*64+19,6*64+12,26,26,0,0,26,26);
  }
  panel.querySelector('time').textContent=conversation?.time??notice?.time??'22:45';
  alert.querySelector('span').textContent=copy.open;
  typing.textContent=copy.typing;
  thread.replaceChildren();actions.replaceChildren();typing.hidden=true;

  function notify(){
    if(phase!=='quiet')return;
    phase='alert';alert.hidden=false;roomTone.play('buzz');
  }
  function message(text,mine=false){
    const bubble=document.createElement('p');
    bubble.className=mine?'outgoing':'incoming';
    bubble.textContent=text;
    thread.append(bubble);
    thread.scrollTop=thread.scrollHeight;
    rememberLine(mine?'你':panel.querySelector('strong').textContent,text);
  }
  function page(name,avatar){
    thread.replaceChildren();typing.hidden=true;
    panel.querySelector('strong').textContent=name;
    const icon=panel.querySelector('canvas').getContext('2d');
    icon.clearRect(0,0,26,26);
    if(avatar)avatar(icon);
    else icon.drawImage(art.friday,11*64+19,6*64+12,26,26,0,0,26,26);
  }
  function photo(label,w,h,paint,kind='incoming'){
    const pic=document.createElement('canvas');
    pic.width=w;pic.height=h;pic.className='phonePhoto '+kind;
    pic.setAttribute('role','img');pic.setAttribute('aria-label',label);
    const ctx=pic.getContext('2d');ctx.imageSmoothingEnabled=false;
    paint(ctx);thread.append(pic);thread.scrollTop=thread.scrollHeight;
    return pic;
  }
  function status(text){
    const receipt=document.createElement('small');
    receipt.className='phoneReceipt';receipt.textContent=text;
    thread.append(receipt);thread.scrollTop=thread.scrollHeight;
  }
  function options(next,items){
    phase=next;typing.hidden=true;
    actions.replaceChildren();
    for(const [id,text] of items){
      const b=document.createElement('button');
      b.textContent=text;
      if(conversation)b.setAttribute('aria-label',text);
      b.onclick=()=>{if(b.isConnected)act(id)};
      actions.append(b);
    }
    thread.scrollTop=thread.scrollHeight;
  }
  function open(silent=false){
    if(phase==='quiet'){if(silent)phase='alert';else notify()}
    if(phase!=='alert')return;
    hide();keys.clear();pointer=mouse=null;
    panel.classList.toggle('left',standRight());
    alert.hidden=true;panel.hidden=false;
    if(!session.restoring)canvas.focus({preventScroll:true});
    if(notice){
      message(notice.notice);options('close',[['close',notice.close]]);
      return;
    }
    if(conversation){conversation.open(screen);return}
    message(copy.question);
    options('reply',copy.choices.map(item=>[item.id,item.reply]));
  }
  function receive(){
    if(queue.length)message(queue.shift());
    if(!queue.length){finish();return}
    messageFrame=session.frame;
    due=now+(queue.length===1?1.55:1.05);
    thread.scrollTop=thread.scrollHeight;
  }
  function send(reply,incoming,delay,done){
    actions.replaceChildren();phase='waiting';
    if(reply)message(reply,true);
    queue=incoming;due=now+delay;finish=done;
    // Photo receipts and the pause after replying to a friend have no next line.
    manualMessages=queue.length>0&&manualDialogue()&&!autoOpening();messageFrame=session.frame;
    if(manualMessages){
      const next=document.createElement('button');
      next.textContent='下一条消息';next.onclick=()=>act('next');
      actions.append(next);
    }
    if(!session.restoring)canvas.focus({preventScroll:true});
  }
  function act(id){
    if(phase==='done')return;
    if(phase==='waiting'&&id==='next'&&autoOpening())return;
    if(phase==='waiting'&&id==='next'&&manualMessages&&!session.restoring&&
       (session.frame-messageFrame)*stepSeconds<clickAdvanceDelay)return;
    logAction('phone',id);
    if(id==='open'){open();return}
    if(phase==='waiting'){
      if(id==='next')receive();
      return;
    }
    if(conversation&&phase!=='close'){
      conversation.answer(phase,id,screen);return;
    }
    if(phase==='reply'){
      const choice=copy.choices.find(c=>c.id===id);
      if(!choice)return;
      game.phoneReply=id;
      send(choice.reply,[...choice.messages,copy.where],.85,()=>options('where',[['here',copy.here]]));
    }else if(phase==='where'&&id==='here'){
      send(copy.here,[...copy.last],.45,()=>options('close',[['close',copy.close]]));
    }else if(phase==='close'&&id==='close'){
      dismiss();
    }
  }
  function dismiss(){
    phase='done';panel.hidden=true;actions.replaceChildren();typing.hidden=true;
    if(!session.restoring)canvas.focus({preventScroll:true});
    onClose();
  }
  function tick(){
    if(phase!=='waiting')return;
    if(autoOpening()&&manualMessages){
      manualMessages=false;actions.replaceChildren();
    }
    if(now>=due){
      if(!manualMessages)receive();
      else if(!session.restoring&&fastForwarding())act('next');
    }
    if(phase==='waiting'){
      // Brief silence before she starts typing the next message.
      typing.hidden=manualMessages||!queue.length||due-now>.85;
    }
  }
  function key(code){
    if(phase==='alert'){
      if(!directions.includes(code)){act('open');return true}
      return false;
    }
    if(panel.hidden)return false;
    if(phase==='waiting'&&autoOpening())return true;
    if(!directions.includes(code)){
      if(ready())(actions.querySelector(':focus')||actions.firstElementChild).click();
      else act('next');
    }else if(ready()){
      const buttons=[...actions.children],i=buttons.indexOf(document.activeElement);
      const step=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(code)?-1:1;
      const from=conversation?Math.max(0,i):i;
      buttons[from<0?0:(from+step+buttons.length)%buttons.length].focus();
    }
    return true;
  }
  alert.onclick=()=>act('open');
  panel.onclick=e=>{
    if(!e.target.closest('button')&&phase==='waiting'&&!autoOpening())act('next');
  };
  return {open,notify,tick,key,act,
    get quiet(){return phase==='quiet'},
    get pending(){return phase!=='done'},
    get active(){return !panel.hidden},
    get blocked(){return phase==='alert'||(!panel.hidden&&
      (phase==='waiting'?autoOpening():ready()))}
  };
}
