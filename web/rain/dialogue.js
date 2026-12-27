'use strict';

// 剧本块沿用 [说话人, 台词, 秒数, 会面停顿, 可选动作]，也能和旧章节的数组混排。
function 对白(parts,...values){
  const source=parts.reduce((text,part,i)=>text+values[i-1]+part);
  const lines=[];
  for(const row of source.trim().split('\n')){
    const text=row.trim();
    if(!text)continue;
    const match=text.match(/^(我|你|林夏|许)(?:\s+(\d+(?:\.\d+)?)(?:\+(\d+(?:\.\d+)?))?)?\s*[：:]\s*(.*)$/);
    if(match){
      const [,role,seconds,pause,words]=match;
      const line=[role,words,Number(seconds)];
      if(pause)line.push(Number(pause));
      const cue=words.match(/^【(卷袖|比一点|指鬓角|低头|理袖口|公交|比猫|笑|看钟|翻页|划线|挂断)】/);
      if(cue){line[1]=words.slice(cue[0].length);line[4]=cue[1]}
      lines.push(line);
    }
    else if(lines.length)lines.at(-1)[1]+='\n'+text;
    else throw Error('对白开头需要「我：」「你：」「林夏：」或「许：」：'+text);
  }
  for(const line of lines){
    if(!line[2])line[2]=Math.max(2.1,1.5+Array.from(line[1].replace(/\s/g,'')).length*.15);
  }
  return lines;
}

// Reveal whole graphemes on the story clock. The full sentence is laid out
// and announced once; transparent letters reserve their final line breaks.
const typewriter=(()=>{
  const splitter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  const tracks=new WeakMap();
  const shown=new WeakMap();
  function shownLine(el){
    const line=shown.get(el);
    return line&&el.firstChild===line.anchor?line:null;
  }
  function current(el){
    const track=tracks.get(el);
    return !el.hidden&&track?.letters[0].parentNode===el?track:null;
  }
  function finish(el){
    const track=current(el);
    if(!track)return;
    for(const letter of track.letters)letter.style.opacity='';
    tracks.delete(el);
  }
  function draw(el){
    const track=current(el);
    if(!track)return;
    const elapsed=(session.frame-track.start)*stepSeconds;
    if(decreased.matches||fastForwarding()||elapsed>=track.times.at(-1))return finish(el);
    while(elapsed>=track.times[track.index])track.letters[track.index++].style.opacity='';
  }
  function start(el,text,seconds,prefix=''){
    tracks.delete(el);
    shown.delete(el);
    if(!text||decreased.matches||fastForwarding()){
      el.textContent=prefix+text;
      register();return;
    }
    const chars=splitter?Array.from(splitter.segment(text),part=>part.segment):Array.from(text);
    let at=0;
    const times=chars.map(ch=>{
      const t=at;
      at+=/[。！？…\n]/.test(ch) ? .19 : /[，、；：]/.test(ch) ? .115 : .055;
      return t;
    });
    const scale=Math.min(1,seconds*.55/at);
    const letters=chars.map(ch=>{
      const span=document.createElement('span');
      span.textContent=ch;span.style.opacity=0;
      return span;
    });
    el.replaceChildren(prefix,...letters);
    tracks.set(el,{start:session.frame,index:0,times:times.map(t=>t*scale),letters});
    register();
    draw(el);
    function register(){
      if(!text.trim()||el===voice)return;
      shown.set(el,{frame:session.frame,anchor:el.firstChild});
      const who=el.id==='detail'?$('tapeSpeaker').dataset.who:'';
      rememberLine(who||'',text,el);
    }
  }
  return {start,draw,current,finish,shownLine};
})();
