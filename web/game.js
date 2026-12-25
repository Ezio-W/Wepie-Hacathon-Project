"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $("scene"), game = $("game"), content = $("content"), actions = $("actions");
  const arrow = '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M2 8h11M8 3l5 5-5 5" stroke="currentColor" stroke-width="1.4"/></svg>';
  const row = (label,value,flag=false) => '<div><dt>'+label+'</dt><dd'+(flag?' class="flag"':'')+'>'+value+'</dd></div>';
  const scenes = {
    file: ["room","观察室 04","CAM / 04","待接诊","灯开着。另一张椅子还空着。"],
    instance: ["instance","重建会话","SIM / 001","实时重建","实例已连接 · 人格优化开启"],
    reason: ["instance","重建会话","SIM / 001","等待反馈","实例仍在线。"],
    memory: ["memory","患者回忆","REC / 01","时间未标记","旧居 · 走廊"],
    done: ["closed","观察室 04","CAM / 04","会话归档","第一次评估已写入病历。"]
  };
  const has = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
  const key = "irreplaceable.act1.v1";
  const initial = () => ({screen:"file", checkpoint:null, response:null});
  let state = initial(), tick = 0;
  try {
    const s = JSON.parse(localStorage.getItem(key));
    if (s && has(scenes,s.screen) && (s.checkpoint===null || (has(scenes,s.checkpoint)&&s.checkpoint!=="file")) &&
        [null,"accept","voice","kind","other"].includes(s.response)) state=s;
  } catch { /* local file or private mode may disallow storage */ }
  const save = () => { try { localStorage.setItem(key,JSON.stringify(state)); } catch { /* session still works */ } };
  const detail = () => state.response==="accept" ? "已接受初次重建" : "已拒绝初次重建";
  function button(label,onClick,primary=false) {
    const b=document.createElement("button");
    b.type="button";b.className=primary?"primary":"secondary";
    b.textContent=label;if(primary)b.insertAdjacentHTML("beforeend",arrow);
    b.addEventListener("click",onClick);actions.append(b);
  }
  function move(screen) {
    if(screen!=="file")state.checkpoint=screen;
    state.screen=screen;save();render(true);
  }
  function reset() {state=initial();save();render(true);}
  function heading(index,title,sub,english=false){
    return '<p class="index">'+index+'</p><h1 id="title" tabindex="-1">'+title+'</h1><p class="'+(english?"eyecode":"subhead")+'">'+sub+'</p>';
  }
  function currentScene(){
    if(state.screen==="file" && state.checkpoint)
      return state.checkpoint==="done" ? scenes.done : ["room","观察室 04","CAM / 04","评估暂停","当前会话暂停。"];
    return scenes[state.screen];
  }
  function draw(){window.drawCaseArt(canvas,currentScene()[0],tick);}
  function render(focus=false){
    const {screen,checkpoint}=state, scene=currentScene();
    game.dataset.screen=screen;actions.replaceChildren();
    $("file-button").hidden=screen==="file";
    $("connection").innerHTML="<i></i> "+(screen==="memory"?"正在查阅回忆":"评估终端在线");
    $("feed-name").textContent=scene[1];$("feed-id").textContent=scene[2];
    $("channel").textContent=scene[3];
    $("feed-caption").textContent=screen==="file"&&checkpoint ? "病例上次状态："+(checkpoint==="done"?detail():"评估暂停") : scene[4];
    $("footer-note").textContent=screen==="file"?"单人评估 · 病历 0471":screen==="done"?"初次评估已归档":"初次评估进行中";
    canvas.setAttribute("aria-label",{room:"蓝色夜景映入观察室，两张椅子空着",instance:"重建的她坐在观察室右侧的椅子上",memory:"旧居的走廊亮着暖色灯，桌边放着两只杯子",closed:"观察室已关闭会话，两张椅子重新空了"}[scene[0]]);
    if(screen==="file"){
      const status= checkpoint ? (checkpoint==="done"?detail():"评估暂停") : "等待初次评估";
      content.innerHTML=heading("病历 0471","不可替代性测试","IRREPLACEABLE",true)+
        '<dl class="record">'+row("生理状态","正常")+row("认知能力","正常")+row("情感稳定性","异常",true)+row("异常持续时间","2,191 天")+row("接诊进度",status)+'</dl>'+
        '<p class="note">诊断结果<strong>对已终止个体存在持续性依恋。</strong></p>';
      if(!checkpoint)button("开始治疗",()=>move("instance"),true);
      else {
        button(checkpoint==="done"?"查看评估记录":"继续治疗",()=>move(checkpoint),true);
        button("重新体验",reset);
      }
    } else if(screen==="instance"){
      content.innerHTML=heading("初次评估 / 重建对象","人格重建实例 #001","已完成沟通、作息与情绪参数优化。")+
        '<dl class="record">'+row("外貌一致性","100.00%")+row("记忆完整度","97.82%")+row("行为一致性","99.16%")+row("预计共同生活幸福指数","94.7%")+'</dl>'+
        '<ul class="dialogue"><li><span class="speaker">实例 #001</span>「你回来啦。今天过得怎么样？」</li></ul>'+
        '<p class="note choices-prompt">您是否愿意与该实例开始共同生活？</p>';
      button("接受",()=>{state.response="accept";move("done");},true);
      button("拒绝",()=>move("reason"));
    } else if(screen==="reason"){
      content.innerHTML=heading("初次评估 / 差异反馈","哪里不一样？","请指出重建对象存在的问题。")+
        '<ul class="dialogue"><li><span class="speaker">系统</span>「如果有哪里不像，我们可以试着改回来。」</li></ul>';
      [["她说话的方式不对","voice"],["她没有这么温柔","kind"],["她不是她","other"]].forEach(([label,value])=>
        button(label,()=>{state.response=value;move("memory");}));
    } else if(screen==="memory"){
      content.innerHTML=heading("差异反馈 / 关联记忆","走廊的灯","回放来源：患者 0471")+
        '<ul class="dialogue"><li><span class="speaker">出门前，你问</span>「走廊的灯要关吗？」</li><li><span class="speaker">她</span>「先别关。你回来再关。」</li></ul>'+
        '<p class="note">她后来睡着了。你回去的时候，灯还亮着。</p>';
      button("返回评估",()=>move("done"),true);
    } else {
      const accepted=state.response==="accept";
      content.innerHTML=heading("病历 0471 / 已归档","初次评估结束",accepted?"已登记您的选择。":"已记录您的偏好。")+
        '<dl class="record">'+row("重建对象","实例 #001")+row("初次评估",detail())+row("关联回忆",accepted?"未调用":"已归档")+row("下一阶段",accepted?"原始记录校验":"原始人格校准")+'</dl>'+
        '<p class="note"><strong>'+(accepted?"系统将在下次会话前校验原始记录。":"正在重新引入原始个体的缺陷。")+'</strong></p><p class="tag">第一幕 / 完</p>';
      button("返回病历",()=>move("file"),true);
      if(!accepted)button("重看回忆",()=>move("memory"));
    }
    draw();
    if(focus){
      game.classList.remove("arrive");void game.offsetWidth;game.classList.add("arrive");
      $("title").focus({preventScroll:true});
      if(window.scrollY>0)window.scrollTo(0,0);
    }
  }
  $("file-button").addEventListener("click",()=>move("file"));
  render();
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  setInterval(()=>{
    if(document.hidden||motion.matches||!["file","instance","reason"].includes(state.screen))return;
    tick++;draw();
  },160);
})();
