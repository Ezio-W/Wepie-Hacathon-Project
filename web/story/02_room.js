'use strict';

// 客厅、林夏和猫、晚安
const roomText = {
  // 02.3 六年后的家
  empty: {
    entry: '402 · 玄关',
    room: '402 · 客厅',
    home: name => `${name}，我回来了。`,
    memories: {
      eat: '那晚她说，就住一晚。\n……都六年了。',
      window: '她说那边的阳台，能摆下两把躺椅。',
      sofa: '……又给她让了个座。',
      paper: '当时折坏了三张纸。她偏挑了这只。',
    },
    feed: '倒猫粮',
    lift: '往上提起袋口，或点一下猫粮袋。',
    bed: '猫窝',
    chair: '坐到窗边',
    alone: '可以去窗边或沙发坐一会儿。',
    phone: '看手机',
    rabbit: '把纸兔子放回封套',
    sleeve: '看看封套',
    reminder: '手机亮了。点「看消息」或按 E。',
    beforeOff: '先看看刚才的消息。',
    appointment: {
      contact: 'Sigmund研究所',
      subject: '预约提醒',
      message: '您好，0471。\n您预约的会面安排如下：',
      when: '明日 09:00',
      where: '观察室 04',
      question: '对方已确认到访。\n您能按时到访吗？',
      confirm: '确认到访',
      close: '先收起',
      confirmed: '预约已确认',
      pass: '入场凭证',
      date: '2098.11.08',
      file: '档案号',
      meeting: '会面人',
      read: '已读',
    },
    morning: 'Sigmund研究所',
    morningTime: '次日上午　08:18',
    bench: '研究所 · 花坛',
    entering: '上午的研究所门口。',
    alarm: '滴。滴。滴。',
    hungry: '点猫、碗或猫粮袋，给它倒点吃的。',
    controls: '点地面走动，点屋里的东西互动。方向键或 WASD 走动，按 E 或回车互动。'
  },
  // 进门
  place: '客厅',
  controls: '点人或物品互动，点地面走动。也可以用方向键或 WASD 走动，按 E 互动。',
  room: '客厅。',
  mobile: '点地面走动，点人或物互动。左右滑动看房间。',
  explore: '点击地面走动，点击她或屋里的东西试试。',
  closeDoor: '门，快关门。\n别让它溜了。',
  followed: '我先声明啊。\n是它自己跟着我上楼的。',
  meow: '喵。',
  witness: '嗯，证人也是这么说的。',
  rustle: '纸箱里，又叫了一声。',
  thinWalls: '我们楼隔音真差。',
  checkBox: '点纸箱，或按 E 看看。',
  sixKm: 对白`
    你：从哪儿开始跟的？
    林夏：楼下。
    你：哪个楼下？
    林夏：……公司楼下。
    你：你公司离这儿六公里。
    林夏：所以我说它特别有毅力。
  `,
  // 回收街口的短信，只接玩家选过的那一条。
  callback: {
    easy: 对白`你：我就知道。`,
    depends: 对白`
      你：想好怎么说了吗？
      林夏：你刚才听的就是第三稿。
    `,
    money: 对白`林夏：暂时就这么多。`,
  },
  receipt: '猫粮小票',

  // 冰箱
  promised: '说好这次你关的。',
  coolCity: '你是不是想给整个城市降温？',
  milkShelf: '牛奶在上层。下面那个架子坏了。',

  // 01.4 ③～⑤。唱片实际使用原有本地音轨，封套另点。
  vinyl: {
    first: 对白`
      林夏：又是这首。
      你：不好听吗？
      林夏：好听啊。你每次工作不顺利，回来都放这张。
    `,
    ask: '今天也不太顺利？',
    hard: '有一点。',
    listen: '没有啊，就是想听。',
    hardReply: 对白`
      林夏：要讲给我听吗？
      你：我先坐一会儿。
      林夏：好。
    `,
    okay: '嗯。',
    replay: '那再听一遍。',
    cover: '唱片封套',
    shortEar: '一只耳朵长，一只短。',
    recognize: '那才好认。',
  },
  view: {
    invite: '过来，给你看个东西。',
    talk: 对白`
      林夏：看对面那栋楼。蓝招牌上面那间。
      你：怎么了？
      林夏：今天去看了。阳台特别大，能放两把躺椅。
      你：房租呢？
    `,
    rent: '……所以我只看了阳台。',
    stay: '再看看窗外',
    hint: '点窗户，和她一起看。',
    debug: '点唱片机、冰箱或窗户。左右滑动看房间。'
  },

  // 逗猫棒
  dizzy: '绕个圈。它刚才把自己绕晕了。',
  toyHint: '在地毯上移动或轻点，逗它玩。按空格也可以。',
  putAway: '收起逗猫棒',
  chasing: '它怎么就追你那一下？',
  goodAtIt: '看来还是你有办法。',
  namePrompt: '给这小家伙起个名字吧？',
  get nameIt(){return '\n'+this.namePrompt},
  tryName: name => `${name}？`,
  whisperName: name => `……${name}。`,
  iName: '我来取',
  youName: '你来取',
  friday: '星期五',
  think: '再想想',
  early: '嗯。还早。',
  caught: '哎！抓到了！',
  twoNights: '我忽然觉得……\n它好像住两晚也没关系。',

  // 和猫有关的称呼
  stopPlaying: (name) => `好啦，${name}，今天放过这根线吧。`,
  asleep: (name) => `嘘……${name}睡着了。`,
  turnAround: (name) => `${name}。\n${name}，回头。`,
  buried: (name, bed) => `${name}把脸埋进了${bed}里。`,
  comeHere: (name) => `${name}，这边。`,
  call: (name) => `${name}？`,
  quiet: (name) => `小点声。${name}好不容易才睡着。`,
  alreadyNamed: (name) => `不是说好了叫${name}吗？`,
  rememberUs: (name) => `你说，明天${name}还记得我们吗？`,
  goodnight: (name) => `晚安，${name}。`,
  checkCat: (name) => `去看看${name}`,

  // 猫窝
  scarf: '你的新围巾？\n明天全是毛，我可不管啊。',
  blanket: '这条好。买回来我还没盖过呢。',
  nest: {
    scarf: '用围巾给猫铺窝',
    quilt: '用红毯子给猫铺窝',
    scarfPrompt: '这条围巾够软，要拿来给猫铺窝吗？',
    leaveScarf: '先不拿',
    settledHint: '可以继续在客厅待会儿，或去沙发上陪林夏坐坐。',
    sofa: '沙发',
    hint: '点纸箱或沙发，给小猫铺个窝。',
    scarfLine: '那条新的？行。明天全是毛，我可不管啊。',
    quiltLine: '这条好。买回来我就盖过一回。',
    keep: 对白`
      你：笑什么？
      林夏：我在楼下想了一路，怎么才能让你答应把它留下。
      林夏：想了好几个理由。
      你：然后呢？
      林夏：我一个都没用上。
    `,
    playerName: '你连名字都给它起好了。',
    linScarf: '我说就住一晚，结果你把新围巾都给它了。',
    linQuilt: '你倒好，给它铺了三层。'
  },

  // 给猫取名字
  nickname: '行。小东西，先借你个小名。',
  pet: '悄悄摸一下',
  peek: '你不是说，就看一眼吗？',
  sitLin: '挨着林夏坐下',
  sleep: '让它睡吧',
  scratch: '挠挠下巴',
  sniff: '伸手给它闻闻',
  ignore: '刚有名字就不理我了？',
  trust: '我蹲了半个钟头。\n你一伸手它就过来了？',
  wave: '挥挥逗猫棒',
  nameCat: '给它取名',
  callCat: '叫它一声',
  namedMeow: '喵呜。',
  shyMeow: '……喵？',

  // 敲门的规矩
  whyKnock: '我都有钥匙了，为什么还要敲门？',
  recognize: '因为这样我就知道是你回来了呀。',
  others: '别人也能敲两下啊。',
  rhythm: '不一样。\n你的话，中间总要停那么一下。',

  // 和林夏聊天
  sit: '挨着她坐下',
  wander: '我再转转',
  dimLight: '顺手把灯调暗一点嘛。',
  oneNight: '它肚子底下还湿着呢。\n今晚先让它在这儿睡吧，就一晚。',
  lastTime: '上次那只你也这么说。',
  restraint: '上次是两晚。\n我这回已经很克制了。',
  wet: '那你怎么也淋湿了？',
  umbrella: '伞给它了呀。\n……结果它怕伞，跑得比我还快。',
  nameIdea: '想好叫什么了吗？',
  suggest: '今天星期五。要不……星期五？',
  acceptName: '就叫星期五',
  idea: '我有个主意',
  getQuilt: '我去拿毯子',
  redQuilt: '沙发扶手旁边，红的那条。',
  discussName: '商量一下名字',
  watching: '你刚刚在看什么？',
  knowsWay: '你看，它自己知道往哪儿钻。',
  help: '好啦，先帮我想想办法。',

  // 窗外的房子
  windowAgain: '还在看那扇窗啊？\n蓝招牌楼上那间，我今天去看了。',
  window: '你看见蓝招牌楼上那一扇窗没？\n我今天去看房了。',
  visit: '又去看房了？',
  balcony: '没签呢。我就量了量阳台。\n刚好能放下两把躺椅。',
  station: '离车站是不是太近了？',
  sky: '是啊。但那边看得见天。\n不用伸着脖子从两栋楼中间找。',
  catWhere: '那猫住哪儿？',
  slip: '阳台呀！我都量……\n不是，说好了只住一晚的。',

  // 冰箱与纸箱
  thanks: '谢谢。终于。',
  milk: '牛奶放上层，下面那个架子坏了。',
  noHelp: '先说好，我不帮你关了。',
  again: '你又来了。',
  openFridge: '牛奶给你买的。\n猫粮在茶几上，别拿反了。',
  washed: '洗过的毯子，还带着太阳晒过的味道。',
  sitDown: '坐一会儿',
  stayTogether: '和林夏坐一会儿',
  talkBreakfast: '聊聊明早',
  sayGoodnight: '道晚安',
  stayOrSleep: '还坐一会儿，还是先睡？',
  coldBox: '纸箱底下有点凉。',
  findQuilt: '去找毯子',
  borrow: '沙发上那条，借它睡一晚。',
  ready: '窝我铺好了。名字归你想。',
  address: '这算是有家了。门牌上写什么？',
  chooseName: '我来取名字',
  stayUp: '嗯。小声点，别吵醒它。',

  // 明早还记得吗
  clever: '猫哪有那么笨。',
  direction: '也是。它比你还记路。',
  feed: '给它吃的就记得。',
  wakeEarly: '那你明天可得早起，别让它只记得我。',
  againTomorrow: '不记得就再认识一次。',
  sayHello: '好啊。那明天，换你先跟它打招呼。',
  stay: '再陪它一会儿',
  breakfast: '哎，明天早上吃什么？',
  shaxian: '楼下那家沙县。',
  buns: '包子。',
  sleepIn: '不吃了，我想睡个懒觉。',
  noodles: '我要馄饨。拌面……\n给我尝一口就行。',
  dumplings: '我要一碗馄饨。\n记得帮我说声，不放香菜。',
  // 这个星期五说过的话，会出现在六年后的报告里。
  share: '拌面……给我尝一口就行。',
  brokenBun: '收口没捏好的那个归我。',
  callMe: '好啊。不过你要是先醒了，记得叫我，我再睡五分钟。',
  fiveMore: '你叫我一声，我再睡五分钟。',
  breakfastTalk: {
    沙县小吃: 对白`
      你 2.6：你上次也是这么说的。
      林夏 2.1：这次我保证。
      你 2.4：上次你也保证了。
      林夏 3.5：……那你点大份的嘛。
    `,
    包子: 对白`
      你 2.8：你怎么每次都挑破的？
      林夏 1.8：我乐意。
      林夏 3.5：你那个不许跟我换啊。
    `,
    赖床: 对白`
      你 3：那干吗不晚五分钟叫你？
      林夏 3.5：那我怎么知道我多睡了五分钟？
    `
  },
  bedtime: {
    sleepy: '我先去睡了。你过来的时候记得关灯。',
    door: 对白`
      林夏 1.8：哦，对了。
      你 1.4：嗯？
      林夏 2.8：明天别定闹钟啊。
    `,
    switch: '关灯',
    hint: '要睡了，就按卧室门旁的开关。',
    narrow: '往右走，卧室门旁有个开关。',
  },
  train: '好。明天叫你起来看第一班车。',
  wake: '好。\n那明天我叫你。',
  sleepMore: '那就再靠一会儿。不叫你了。',
  later: '那我晚一点叫你。',

  // 唱片和家具
  cat: '小猫',
  lin: '林夏',
  box: '纸箱',
  closeFridge: '关上冰箱',
  fridge: '冰箱',
  stopRecord: '停下唱片',
  record: '唱片机',
  purr: '嘘。现在听得见它打呼了。',
  moon: '是《去月球》里那首。\n你给我折的纸兔子，我还留着呢。',
  rabbit: '你还说折坏了。\n我就喜欢它一只耳朵长，一只短。',
  firstTrack: '这张先别翻面。\n第一首我还没听够。',
  lamp: '落地灯',
  bright: '亮了。',
  outside: '嗯，这样看得清外面。',
  table: '茶几',
  bag: '你摇一下袋子试试。\n……哎，好像不用了。',
  cup: '你那杯我没放糖。蓝的。',
  photos: '拍立得',
  hole: '别揭啊。\n墙上那个洞，全靠这几张照片挡着。',
  coat: '衣架',
  pocket: '我借你外套穿了一下。\n右边口袋里有半包糖，归你了。',
  door: '玄关',
  lock: '你才刚回来。\n……哦，锁门啊。',
  talkWindow: '聊聊窗外',
  rain: '看看雨',
  plant: '绿萝',
  shelf: '小猫一直想啃它。\n明天换个高点的架子吧。',
  kettle: '水壶',
  hot: '水刚烧好。小心烫。',

  // 沙发
  sleepy: '你一坐这儿，我就犯困。',
  lean: '别动。借我靠一会儿。',
  yes: '嗯。',
  walk: '我去转转',

  // 林夏主动说的话
  fridgeAgain: '……冰箱。',
  turn: '这次你关。',
  fridgeReminder: '冰箱。',
  myTurn: '还是我来？',
  borrowToy: '借我一下。',
  passQuilt: '搭把手？沙发上那条毯子递我一下。',
  getIt: '我拿吧。你帮我看着点它。',
  unnamed: '小东西，过来……\n总不能一直叫你小东西吧？',
  nameHint: '点小猫，给它取个名字。',
  savedSeat: '睡着了。过来，给你留了个位置。',

  // 取名与时间转场
  askName: '你想叫它什么？',
  chooseNameButton: '就叫这个',
  laterButton: '先想想',
  nightDate: '2092 年 6 月 20 日　夜',
  sixYears: '六年后',
  morningDate: '2098 年 11 月 8 日　上午 09:00',
};
