'use strict';

// 六年后的清晨 · 观察室
const clinicText = {
  // 醒来
  welcome: '欢迎回来。我是值班医生，许。',
  memory: '刚才您重温的，是六年前的记忆。\n林夏把猫带回家的那个雨夜。',

  // 观察室
  desk: '桌上的档案',
  emptyChair: '空椅子',
  sit: '坐下',
  talk: '和许说话',
  meeting: '会面室',
  window: '窗外',
  right: '会面室在右边。',
  folder: '桌上有一份档案。',
  swipe: '左右滑动查看。',
  ward: '观察室 04',
  controls: '点地面走动，点物品查看。也可以用方向键或 WASD 走动，按 E 互动。',
  morning: '清晨的观察室。',

  // 与许医生说话
  feel: '这次感觉怎么样？',
  longer: '还想再待一会儿。',
  lastTime: '我知道。上次您也是这么说的。',
  dawn: '有点恍惚。外面天亮了？',
  time: '是的，现在是 5 点 26 分。',
  nothing: '...没什么感受',
  here: '好。我在这儿。',

  // 读完档案
  stay: '刚醒的时候，我没敢翻身。\n怕把她吵醒了。',
  buns: '刚才醒的时候，我还在想，\n下楼买两个包子，得趁热带回来。',
  noodles: '我刚才还在算，一碗拌面够不够。\n她说就尝一口，哪次只吃一口了。',
  dumplings: '刚才醒的时候，我还在念叨，\n一碗扁肉，别放香菜。',
  sixYears: '……都六年了，许医生。\n我还是以为她在家等我。',
  anniversary: '林夏去世以后，每年这一天，\n您都会来这里重温那个星期五。',
  firstVisit: '以前看到这儿，我就该回去了。\n今天这场「首次会面」，是跟谁？',
  consent: '还记得您签的那份人格重建同意书吗？',
  video: '我以为……就是能多看几段她的录像。',
  loss: '林夏去世时，我们没能救回她的意识。',
  rebuilt: '我们用她生前的记录，重建了一个人。\n她有林夏的样子、记忆和性格。',
  nextDoor: '她现在就在隔壁。',
  recognize: '她还认得我吗？',
  knows: '她知道自己是重建的吗？',

  // 两种追问
  fourthFloor: (name) => `认得。她说你们住四楼。\n我问家里还有谁，她说：「还有${name}。」`,
  aware: '她也知道自己是重建出来的。\n我们见面时就谈过这件事。',
  explained: '知道。我跟她解释过，\n林夏去世了，她是我们重建出来的。',
  thoseMemories: '她问我，那她记得的那些事呢？\n你们住过的家，那只猫……',
  real: '那些都是真的。',

  // 约好的早饭
  tomorrow: '要是我今天约她明早一起吃饭……\n明天她还记得吗？',
  newMemory: '记得。那段回忆每次都到关灯为止。\n隔壁的她，会记得今天和您说过的话。',
  treatment: '那你们说的治疗，是要我以后\n每天都来这儿见她？',
  decision: '不用。见完面，我会分别问你们，\n愿不愿意一起生活。',
  together: '两个人都愿意，今天就能一起回家。',
  willing: '那她……愿意见我吗？',
  asked: '刚才我去问她。她倒先问了我一句。',
  arrived: '「他到了没有？」',

  // 其他互动与推门
  coldChair: '这把椅子，刚才有这么凉吗？',
  bite: '……一口。\n她哪次只吃过一口。',
  wontForget: '一碗扁肉，不放香菜。\n我记着呢。',
  filling: '两个包子。\n她总挑那个收口没捏好的。',
  sleepIn: '……六年了。\n怎么连那晚说要睡个懒觉，都还记得。',
  firstTrain: '第一班车。\n说好了你叫我起来看的。',
  stopped: '雨停了。',
  readyLater: '不急。准备好了再进去。',
  readFirst: '先看一眼桌上的回访记录吧。',
  ready: '准备好了吗？',
  push: '推开门',
  wait: '等一下。',
  okay: '好。',

  // 会面室
  meetHint: '会面室。点林夏或按 E，在她对面坐下。',
  greeting: '你回来啦。',
  sitHint: '点林夏，在她对面坐下。',

  // 兼容旧存档的简短说明
  oldVisits: '这六年来，您每年都会回来看看这段记忆。',
  oldChange: '不过，今年有点不一样。',
  oldRebuild: '我们用林夏生前留下的记录，\n重建了她的人格。',
  oldMeet: '……我能见到她了？',
  oldDoor: '嗯。她就在隔壁。',
  oldQuestion: '刚才还问我，您到了没有。',

  // 记忆回访记录
  institute: '人类连续性研究所',
  fileTitle: '记忆回访记录',
  visitDate: '回访日期',
  today: '2098.11.07',
  doctor: '值班医生',
  onDuty: '许 · AI 医生',
  replay: '回放记忆',
  rain: '2092.06.18\n星期五，雨',
  partner: '伴侣',
  lin: '林夏（已故）',
  died: '去世日期',
  deathDate: '2092.11.07',
  treatmentLabel: '今日治疗',
  rebuild: '人格重建',
  next: '下一项',
  firstMeeting: '首次会面',
  patient: '患者 0471',
  close: '合上档案',
};
