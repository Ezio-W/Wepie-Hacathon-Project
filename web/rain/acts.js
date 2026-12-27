'use strict';

// Freeze the story clock throughout the card. Prepare the next shot under
// solid navy so that the last second fades into it, not the previous room.
let actCard=null;
function earlyAct(number,enter){
  // Old journals crossed these thresholds without a title. Remember the
  // frame anyway: replay from Chapters can insert the card at that boundary.
  if(session.frame<session.cardsFrom){markChapter(number);return false}
  startAct(number,enter);return true;
}
function startAct(number,enter){
  markChapter(number);
  const card=$('actCard'),[label,quote]=actText[number-1];
  hide();keys.clear();pointer=mouse=null;
  actCard={number,start:session.frame,enter};
  card.firstElementChild.textContent=label;
  card.lastElementChild.textContent=quote;
  card.hidden=false;card.onclick=skipAct;
  advanceAct();
}
function advanceAct(){
  const t=(session.frame-actCard.start)*stepSeconds;
  if(t>=7)return finishAct();
  if(t>=6&&actCard.number!==1&&actCard.start>=session.cardsFrom)prepareAct();
  const card=$('actCard');
  card.style.opacity=decreased.matches?1:Math.min(easeInOut(t/.8),easeInOut(7-t));
  const fade=decreased.matches?1:easeInOut(6-t);
  card.firstElementChild.style.opacity=fade*easeInOut((t-.8)/.7);
  card.lastElementChild.style.opacity=fade*easeInOut(t-1.5);
}
function prepareAct(){
  const enter=actCard.enter;
  if(!enter)return;
  actCard.enter=null;enter();
  shotBlend=null;
}
function skipAct(){
  if(!actCard||menuOpen())return;
  logAction('skipAct');finishAct();
}
function finishAct(){
  if(!actCard)return;
  prepareAct();
  actCard=null;$('actCard').hidden=true;
  pointer=mouse=null;
  canvas.focus({preventScroll:true});
}

// A chapter is a prefix of the real run, including a click if it caused
// that very cut. A frame alone cannot disambiguate same-frame actions.
function markChapter(number){
  transcriptAct(number);
  if(session.debugScene||session.recap||session.chapters[number])return;
  session.chapters[number]={frame:session.frame,count:session.restoring?session.replayed:session.actions.length};
  if(!session.restoring&&readSlot('finished'))saveChapters();
}
function saveChapters(){
  const chapters=readSlot('finished')?.chapters||{};
  const data=snapshot();
  for(const [number,{frame,count}] of Object.entries(session.chapters)){
    // Even the opening, with no recorded actions, has a name to remember.
    chapters[number]={...data,frame,actions:data.actions.slice(0,count),
      cardsFrom:Math.min(data.cardsFrom,frame),place:actText[number-1][0],
      nickname:'',draft:'',pan:null,music:0,scroll:0};
  }
  writeSlot('finished',{version:1,frame:0,actions:[],chapters});
}
function openChapters(){
  const dialog=$('chapters'),list=$('chapterList');
  const chapters=readSlot('finished')?.chapters||{};
  list.replaceChildren();
  actText.forEach(([label,quote],i)=>{
    const number=i+1,entry=chapters[number]||null;
    if(number!==1&&!entry)return;
    const b=document.createElement('button'),n=document.createElement('span');
    n.textContent=label;b.append(n,quote);
    b.onclick=()=>{
      dialog.close();
      beginSession(entry,null,{number,entry});
    };
    list.append(b);
  });
  dialog.showModal();
}
