'use strict';

const debugScenes=new Map([
  ['street','02 · 雨街'],
  ['landing','02 · 七号楼楼梯'],
  ['threshold','02 · 402 门前'],
  ['foyer','02 · 玄关'],
  ['room','02 · 客厅'],
  ['ward','03 · 清晨观察室'],
  ['meeting','03 · 第一次会面'],
  ['report','03 · 第一次选择'],
  ['reason','04 · 还改了什么'],
  ['editor','05 · 人格编辑器'],
  ['memory-0','M1 · 厨房'],
  ['memory-1','M2 · 末班车'],
  ['memory-2','M3 · 卧室'],
  ['memory-3','M4 · 周六玄关'],
  ['memory-4','M5 · 阳台'],
  ['reunion','06 · 第二次会面'],
  ['compare','07 · 指出差异'],
  ['statement','08 · 患者自述'],
  ['history','09 · 她的病历'],
  ['inside','10 · 门内'],
  ['ending-a','A · '+endingA.title],
  ['ending-b','B · '+endingB.title],
  ['ending-c','C · '+endingC.title],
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
  switch(scene){
    case 'street':return;
    case 'landing':
    case 'threshold':home=walkHome(scene);return;
    case 'foyer':home=foyer(gap,false);return;
    case 'room':enterRoom(gap,false);return;
  }
  home=null;
  Object.assign(game,{knockGap:gap,readSign:false,name:roomText.friday,dinner:'沙县小吃',bed:'围巾',
    firstAnswer:'fine',question:0,optimized:[],reviewed:[0,1,2,3,4],statement:''});
  roomTone.place('clinic');
  if(scene==='history'||scene==='inside'||scene==='ending-c')openHistory(scene);
  else clinic=morningVisit(scene);
}
