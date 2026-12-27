'use strict';

// The five films stop at their last frame. All responses take place live,
// at the same table, outside the archive and its separate playback clock.
function tableTalk({change,play,beside}){
  const text=tableText,clock=$('clock');
  const all=recollections.map((_,i)=>i);
  const sayAsYou=key=>['你',text[key],Math.max(2.3,1.45+text[key].length*.145)];
  function sit(){
    beside();
    change('tableTalk');clock.textContent=game.reunionStarted?text.after:text.clock;
  }
  function reflect(index,browse,discuss){
    sit();
    function next(){
      hide();
      if(index===4){blendShot(.42);sit()}
      if(game.reviewed.length<3)return browse();
      showAnswers([[text.more,browse],[text.fold,discuss]]);
    }
    function done(){
      if(index===4){
        blendShot(.42);change('backs');
        later(1.8,()=>{roomTone.play('page');later(.7,next)});
      }else{
        roomTone.play('page');next();
      }
    }
    function answer(key){
      game.busReply=key;
      play([sayAsYou(key),...text[key+'Reply']],done);
    }
    later(index===4?1.6:.48,()=>play(text.replies[index],()=>{
      if(index!==1)return done();
      showAnswers([[text.tired,()=>answer('tired')],[text.better,()=>answer('better')]]);
    }));
  }
  function discuss(browse,pick,accept){
    sit();
    // She has reasons of her own for these three. Don't make her mention
    // an exchange they haven't had, or take a comment as an instruction.
    const likes=all.filter(i=>game.reviewed.includes(i)&&text.favorites[i]);
    function ask(){
      const options=[[text.remember,()=>reply('remember')]];
      if(likes.length>=2)options.push([text.helps,()=>reply('helps')]);
      options.push([text.more,browse]);
      choose(lin,text.ask,options);
    }
    function reply(key){
      game.tableFeeling=key;
      game.morningFeeling=null;
      if(key==='remember'){
        play([sayAsYou(key),...text.pause],()=>confirm([]));return;
      }
      const reasons=likes.map(i=>['林夏',text.favorites[i],1.65+text.favorites[i].length*.14]);
      play([sayAsYou(key),...reasons],()=>choose(lin,text.think,[
        [text.miss,()=>respond('miss')],[text.happy,()=>respond('happy')]
      ]));
    }
    function respond(key){
      game.morningFeeling=key;
      const part=key==='miss';
      play([sayAsYou(key),...(part?text.some:text.trial)],()=>confirm(part?likes:all));
    }
    function confirm(kept){
      change('linSigns');
      later(.78,()=>{
        game.optimized=[...kept];
        game.assistance=kept.length===5?'trial':kept.length?'partial':'paused';
        roomTone.play('click');
        const stopped=all.filter(i=>!kept.includes(i)).map(i=>text.topics[i]);
        const message=!kept.length?text.status:stopped.length?text.paused(stopped):text.confirmed;
        announce(message,2.6);canvas.setAttribute('aria-label',message);
      });
      later(3.48,()=>{
        sit();
        if(kept.length===5){
          const talkAgain=()=>play([sayAsYou('again'),['林夏',text.rethink,2.7]],ask);
          choose(lin,text.together,[
            [text.agree,()=>confirmEnding('A',()=>play([sayAsYou('agree')],accept),talkAgain)],
            [text.again,talkAgain]
          ]);
        }else if(game.reunionStarted){
          // She already went out once. A later discussion changes neither
          // the photographs nor the events of the morning.
          pick();
        }else play(text.wait,leave);
      });
    }
    function leave(){
      change('coatBack');roomTone.play('fabric');
      posture(lin,0);face(lin,you);
      later(.55,()=>{
        say(lin,text.leave,2.5);
        afterLine(2.7,()=>{
          change('steppingOut');
          walk(lin,357,274,()=>walk(lin,271,396,()=>{
            roomTone.play('slide');later(.65,pick);
          },83),66);
        });
      });
    }
    if(game.reunionStarted)play([['林夏',text.revisit,2.7]],ask);
    else ask();
  }
  return {reflect,discuss};
}

// A quiet reverse angle for the sheet memory. No cut to another date.
function tableBacks(age){
  c.drawImage(art.meeting,0,0,640,170,0,0,640,170);
  rect('#a2b5be',0,170,640,40);rect('#647a8e',0,209,640,6);
  rect('#8a9eae',0,215,640,145);
  for(let i=0;i<32;i++)rect('#6b859a',166+i*10,181,4,22);
  for(let i=0;i<6;i++)rect('#657f94',0,217+i*33,640,1);
  const fold=easeInOut((age-1.44)/.82);
  rect('#27394c',234,209,174,32);rect('#b38b70',234,205,174,18);
  rect('#e1b689',234,202,174,13);
  const h=round(33-fold*20);
  rect('#293545',289,202-h,62,h+5);rect('#7da1ab',292,205-h,56,h-2);
  for(let n=0;n<4;n++)rect('#d1d6bc',297,207-h+round(n*(h-5)/4),40,1);
  rect('#526078',289,207,62,3);
  for(const [x,row] of [[279,0],[361,4]]){
    c.drawImage(art.friday,512,row*64,64,64,x-64,117,128,128);
    rect('#354f60',x-27,201,54,40);rect('#7699a2',x-25,203,50,34);
    rect('#91b0b5',x-24,204,48,7);rect('#aac7cb',x-24,204,48,2);
    rect('#597585',x-26,238,5,23);rect('#597585',x+21,238,5,23);
  }
  c.drawImage(art.chair,84,96,36,40,354,199,30,38);
}
function sharedScreen(age,signing){
  const x=307,y=211;
  rect('#364957',x-7,y+14,57,9);rect('#d5a373',x-7,y+13,57,5);
  for(const side of [-2,43])rect('#465a6d',x+side,y+23,4,18);
  rect('#314755',x,y,43,21);rect('#84a5a8',x+2,y+1,39,16);
  for(let i=0;i<4;i++)rect('#d7e1d5',x+6,y+3+i*3,18+i*2,1);
  rect(signing&&age>.78?'#8bd7ac':'#ffd793',x+32,y+12,6,3);
}
