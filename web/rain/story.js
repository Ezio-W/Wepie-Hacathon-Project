'use strict';

// Populate the printed pages before the scene scripts cache their labels.
// Classic scripts also work when index.html is opened directly from disk.
(()=>{
  const pages={
    room:roomText,clinic:clinicText,meeting:meetingText,memory:memoryText,
    reunion:reunionText,history:historyText,A:endingA
  };
  function copy(path){
    const [page,key]=path.split('.');
    const value=pages[page]?.[key];
    if(typeof value!=='string')throw Error('Missing story text: '+path);
    return value;
  }
  function print(text){
    const part=document.createDocumentFragment();
    text.split('\n').forEach((line,i)=>{
      if(i)part.append(document.createElement('br'));
      part.append(line);
    });
    return part;
  }
  for(const node of document.querySelectorAll('[data-copy]')){
    node.prepend(print(copy(node.dataset.copy)));
  }
  for(const node of document.querySelectorAll('[data-tail]')){
    node.append(print(copy(node.dataset.tail)));
  }
  for(const node of document.querySelectorAll('[data-placeholder]')){
    node.placeholder=copy(node.dataset.placeholder);
  }

  const epilogue=document.getElementById('firstDayText');
  endingA.description.forEach((text,i)=>{
    const paragraph=document.createElement('p');
    // Keep the first sentence together on narrow screens, as on the original card.
    const end=i===0?text.indexOf('。')+1:0;
    if(end){
      const lead=document.createElement('span');
      lead.append(print(text.slice(0,end)));
      paragraph.append(lead);
    }
    paragraph.append(print(text.slice(end)));
    epilogue.append(paragraph);
  });
})();
