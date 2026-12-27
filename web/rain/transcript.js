'use strict';

let transcriptEntries=[],transcriptNumber=0,transcriptLabel='';
function resetTranscript(label=''){
  transcriptEntries=[];transcriptNumber=0;transcriptLabel=label;
}
function transcriptAct(number){
  if(transcriptNumber===number)return;
  transcriptNumber=number;
  transcriptEntries=[];
}
function rememberLine(who,text,element=null){
  const retiredStage=game.visit?.archive?.stage;
  if(session.title||!text.trim()||(session.restoring&&retiredStage&&retiredStage!=='closed'))return;
  transcriptEntries.push({who,text,element,anchor:element?.firstChild});
}
function openTranscript(){
  if(session.title||menuOpen())return;
  const dialog=$('transcript'),list=$('transcriptLines');
  $('transcriptTitle').textContent=actText[transcriptNumber-1]?.[0]||(transcriptLabel||'当前场景');
  list.replaceChildren();
  for(const {who,text,element,anchor} of transcriptEntries){
    if(element&&element.firstChild===anchor&&typewriter.current(element))continue;
    const row=document.createElement('p');
    if(who){
      const label=document.createElement('strong');
      label.textContent=who+'　';row.append(label);
    }
    row.append(text);list.append(row);
  }
  if(!list.firstChild)list.textContent='这一幕还没有可以回看的对白。';
  releaseKeys();pointer=null;
  dialog.showModal();list.scrollTop=list.scrollHeight;
  roomTone.stop(true);
}
document.getElementById('showTranscript').onclick=openTranscript;
document.getElementById('closeTranscript').onclick=()=>document.getElementById('transcript').close();
document.getElementById('transcript').onclose=()=>{
  if(!menuOpen())roomTone.stop(document.hidden);
};
document.addEventListener('keydown',e=>{
  if(e.code!=='F3'||e.repeat||session.title)return;
  e.preventDefault();
  if($('transcript').open)$('transcript').close();
  else openTranscript();
});
