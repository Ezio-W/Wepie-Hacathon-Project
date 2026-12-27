'use strict';

// 03.4–03.5. Interrupt the same open file rather than rebuilding its buttons.
// Their order and the last selected page must survive a replay mid-call.
function assistanceCall({change,play,buildReport,accept,discuss}){
  const text=assistanceText,report=$('report'),clock=$('clock');
  let scroll=0;
  const labels={
    recommended:text.trial,title:text.title,context:text.recovered,
    inspect:text.using,after:text.current,mutual:text.rights
  };
  function layout(page){
    const active=page==='summary';
    if(page)report.dataset.page=page;
    else delete report.dataset.page;
    for(const [key,value] of Object.entries(labels)){
      report.querySelector('[data-copy="meeting.'+key+'"]').textContent=page?value:meetingText[key];
    }
    $('services').hidden=!active;
    $('comparison').hidden=$('changes').hidden=active;
  }
  function start(){
    change('call',false,true);clock.textContent=meetingText.privateCall;
    play(text.intro,()=>{
      change('report');layout('summary');
      const list=$('services');list.replaceChildren();
      for(const item of text.services){
        const name=document.createElement('dt'),value=document.createElement('dd');
        name.textContent=item;value.textContent=text.on;
        list.append(name,value);
      }
      report.scrollTop=0;roomTone.play('page');
      play(text.permission,()=>showAnswers([[text.inspect,()=>records(false)]]));
    });
  }
  function records(returning){
    change('report');layout('records');clock.textContent=returning?text.resumeTime:meetingText.privateCall;
    if(returning){
      report.scrollTop=scroll;
      showAnswers([[text.resume,decide]]);
    }else{
      buildReport();
      roomTone.play('page');
      showAnswers([[text.read,ring]]);
    }
  }
  function ring(){
    scroll=report.scrollTop;change('ring',false,true);
    later(.83,()=>roomTone.play('click'));
    later(1.42,()=>play(text.incoming,()=>showAnswers([[text.takeCall,answer]])));
  }
  function answer(){
    change('phone');clock.textContent=text.callTime;roomTone.play('click');
    later(.45,()=>play(text.phone,()=>choose(lin,text.askWake,[
      [text.annoying,()=>reply('annoying')],
      [text.fond,()=>reply('fond')]
    ])));
  }
  function reply(key){
    game.wakeAnswer=key;
    play([['你',text[key],2.8],...text[key+'Reply'],...text.hangUp],()=>{
      roomTone.play('click');records(true);
    });
  }
  function decide(){
    change('call',false,true);clock.textContent=text.resumeTime;
    play(text.decide,prompt);
  }
  function prompt(){
    change('decision',false,true);roomTone.play('page');
    function talkItOver(){
      change('call',false,true);
      play(text.both,discuss);
    }
    choose(text.device,text.question,[
      [meetingText.accept,()=>confirmEnding('A',accept,talkItOver)],
      [text.discuss,talkItOver]
    ]);
  }
  return {start,decide,prompt,dispose:()=>layout(null)};
}

// The page, the underline and the call indicator carry the action.
function drawCallDesk(scene,elapsed,gesture,age){
  const ring=scene==='ring',reach=ring?elapsed:gesture==='挂断'?age:-1;
  const turned=gesture==='翻页'?easeInOut(age/.65):1;
  const mark=gesture==='划线'?easeInOut(age/.68):gesture==='挂断'?1:0;
  rect('#ae9783',385,219,33,16);rect('#fff6de',385,218,32,15);
  for(let i=0;i<3;i++)rect('#b1b5a9',388,221+3*i,19+i*2,1);
  if(turned<1){
    const w=round(30*(1-turned));
    rect('#c5c9bd',385,217,w,15);rect('#f8f7e9',385,216,w,15);
  }
  if(mark)rect('#b96b49',389,229,round(9*mark),1);
  rect('#344557',383,232,12,7);
  const lit=(ring&&elapsed>=.83)||(scene==='phone'&&reach<.55);
  if(lit)pool(389,235,13,9,'#fab25788');
  rect(lit?'#ffda8f':'#719fa7',385,233,8,4);
}
