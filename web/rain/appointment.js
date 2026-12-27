'use strict';

// The same handset as the opening. Only the appointment is new; the light
// notice remains read. A journal stores the player's actions, not the markup.
function appointmentPhone(night,canOpen){
  const copy=roomText.empty.appointment,old=homeText.returnTrip;
  const alert=$('phoneAlert'),panel=$('phonePanel'),actions=$('phoneActions'),thread=$('phoneThread');
  const waiting=()=>night.reminded&&!night.confirmed;
  function emblem(el,visit){
    const ctx=el.querySelector('canvas').getContext('2d');
    ctx.fillStyle=visit?'#34616e':'#303e65';ctx.fillRect(0,0,26,26);
    ctx.fillStyle='#e5edff';
    if(visit){
      ctx.fillRect(5,10,16,6);ctx.fillRect(10,5,6,16);
      ctx.fillStyle='#34616e';ctx.fillRect(11,11,4,4);
    }else{
      ctx.fillRect(6,12,14,10);
      for(let j=0;j<10;j++)ctx.fillRect(12-j,3+j,2+2*j,2);
      ctx.fillStyle='#ffca6c';ctx.fillRect(10,14,6,8);
    }
  }
  function notify(){
    if(night.reminded)return;
    night.reminded=now;roomTone.play('buzz');
    alert.dataset.visit='new';emblem(alert,true);
    alert.querySelector('strong').textContent=copy.subject;
    alert.querySelector('span').textContent=homeText.phone.open;
    alert.hidden=false;
  }
  function button(id,label){
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{if(b.isConnected)act(id)};actions.append(b);
  }
  function open(){
    if(!canOpen())return;
    keys.clear();pointer=mouse=null;hide();you.move=null;
    alert.hidden=true;panel.hidden=false;
    panel.classList.toggle('left',you.x>350);
    $('phoneTyping').hidden=true;
    $('phoneName').textContent=night.reminded?copy.contact:old.contact;
    panel.querySelector('time').textContent=night.reminded?'22:49':old.time;
    emblem(panel,night.reminded);
    actions.replaceChildren();thread.replaceChildren();
    function line(tag,value){
      const node=document.createElement(tag);
      node.textContent=value;thread.append(node);
      if(tag!=='small'&&!night.confirmed)rememberLine($('phoneName').textContent,value);
    }
    if(!night.reminded){
      panel.dataset.visit='read';
      line('p',old.notice);line('small',copy.read);
    }else if(!night.confirmed){
      panel.dataset.visit='ask';
      line('small',copy.subject);line('div',copy.message);
      line('strong',copy.when+'　'+copy.where);line('div',copy.question);
      button('confirm',copy.confirm);
    }else{
      panel.dataset.visit='pass';
      line('small',copy.pass+'　／　'+copy.date);
      line('strong',copy.confirmed);
      line('div',copy.file+'　0471');
      line('div',copy.meeting+'　'+roomText.lin);
    }
    button('close',waiting()?copy.close:old.close);
    thread.scrollTop=0;
    if(!session.restoring)canvas.focus({preventScroll:true});
  }
  function act(id){
    logAction('phone',id);
    if(id==='open')open();
    else if(id==='confirm'&&waiting()){
      night.confirmed=true;roomTone.play('page');open();
    }else if(id==='close'){
      panel.hidden=true;actions.replaceChildren();
      if(waiting()){alert.hidden=false;alert.dataset.visit='seen'}
      else if(night.confirmed)announce(session.narrow?roomText.bedtime.narrow:roomText.bedtime.hint,5);
      if(!session.restoring)canvas.focus({preventScroll:true});
    }
  }
  function key(code){
    if(panel.hidden){act('open');return}
    const list=[...actions.children],index=Math.max(0,list.indexOf(document.activeElement));
    if(!directions.includes(code)){list[index].click();return}
    const step=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(code)?-1:1;
    list[(index+step+list.length)%list.length].focus();
  }
  alert.onclick=()=>act('open');panel.onclick=null;
  return {notify,act,open,key,get active(){return !panel.hidden},get blocked(){return (!alert.hidden&&canOpen())||!panel.hidden}};
}
