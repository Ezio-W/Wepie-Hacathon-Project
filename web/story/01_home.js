'use strict';

// 只在薇π叫他时加上称呼；旧存档没有名字，仍读原句。
function callPlayer(words){
  return session.heroName?session.heroName+'，'+words:words;
}

// 雨街、楼梯、402 门前与玄关
// 「对白」里直接回车是在同一框换行；另起一行写角色名就是下一框。
// 我：主角的内心独白。你：主角说出口的话。薇π：薇π的台词。
// 角色名后的秒数可以不写，默认按字数停留。
const homeText = {
  // 雨街
  rain: 对白`
    我：好大的雨……
    七号楼，402……她还给我留着灯呢。
  `,
  // 手机：每项 reply 是发出去的原话，messages 里一行一条消息。
  phone: {
    contact: '薇π',
    open: '看消息',
    typing: '正在输入…',
    get question(){return callPlayer('你今天好说话吗?;p')},
    choices: [
      {id:'easy',reply:'挺好说话的。',messages:[
        '好。',
        '我截屏了。(^_^)'
      ]},
      {id:'depends',reply:'发生甚么事了。',messages:[
        '那你先别上来。',
        '我再想想怎么说。>_<'
      ]},
      {id:'money',reply:'不借钱。',messages:[
        '……',
        '不是钱的事。',
        '但是可能比借钱贵一点。(^^;)'
      ]}
    ],
    where: '你到哪儿了？',
    here: '楼下。',
    last: [
      '那你慢点。',
      '到了敲两下啊，我洗头呢。'
    ],
    close: '收起手机',
    controls: '点左下角的手机或按 E 看消息。用方向键选回复，按 E 或回车发送。',
  },
  wondering: 对白`
    我：她又干什么了。
  `,

  // 02.1～02.2 同一扇窗。只是一条定时通知，不代替玩家解释。
  returnTrip: {
    street: '街口',
    date: '2098.11.07　周五　22:45',
    landing: '七号楼 · 四楼',
    threshold: '402 门外',
    contact: '智能家居',
    time: '22:30',
    notice: '客厅灯已按时开启。',
    close: '收起',
    shop: '旧店面',
    window: '四楼的窗',
    controls: '点手机或按 E 查看消息。点楼门上楼。可以看看旧店面和亮灯的窗。',
    doorControls: '点把手开门，点门板敲门。键盘左右键切换，E 或回车确认。'
  },

  // 上楼
  door: '402',
  building: '七号楼',
  doorstep: '402 门前',
  stairs: '沿楼梯上四楼。',
  enter: '进楼',
  restaurant: '沙县小吃',
  climb: '上楼',
  openDoor: '开门',
  knock: '敲门',
  sign: 对白`
    我：沙县还没收摊。
    我：每次都说，只吃一口拌面。
    我：只吃亿口吗，有意思。
  `,

  // 两下敲门
  oneMore: '还差一下。',
  remember: '对了，好像说要敲两下来着。',
  coming: '来了来了！',
  first: '你敲了一下。',
  second: '又一下。',
  response: '门里面，回了一下。',
  surprised: '……还真回啊。',
  openHint: '点门板或按 E 开门',
  knockHint: '敲两下门　·　点门板或按 E',
  again: '再敲一下。',

  // 门外的你（旧病历回放也会用到）
  doorQuestion: '今天咋这么久？',

  // 递毛巾
  shampoo: 对白`薇π 3.3：我洗头呢！快，毛巾，柜子上。`,
  foyer: '玄关 · 402',
  controls: '点毛巾递给她，或用左右方向键挑选，按 E 确认。',
  offer: '点一条毛巾，递给她。',
  blueTalk: 对白`
    薇π 2.35：这条擦狗的。
    你 2.4：咱家哪儿来的狗？
    薇π 3.35：楼下那只。下午又来蹭饭了。
  `,
  // 会面报告引用拿错毛巾时的第一句。
  get dog(){return this.blueTalk[0][1]},
  whiteTalk: 对白`
    薇π 3.1：早知道就让你自己开了。
    你 2.2：我又没催。
  `,
  howLong: '你刚才在门口站了多久？',
  notLong: '没多久。',
  long: '够你再冲一遍的。',
  louder: 对白`
    薇π 4.6：那你下回敲响点。
    洗头呢，怕听不见。
  `,
  relieved: 对白`薇π 3.6：那就好。我还以为你敲半天了。`,
  wet: 对白`
    薇π 3.8：先别脱鞋，我把地弄湿了。
    帮我擦一下？
  `,
  mop: '点门边的拖把擦地。',

  // 擦地
  today: 对白`薇π 3：哎，你今天过得怎么样？`,
  faint: '客厅里，传来很轻的一声猫叫。',
  heard: 对白`
    你：什么声音？
    薇π 1.45：……
    薇π：楼上的吧。
  `,
  white: '白毛巾',
  blue: '蓝毛巾',
  wipe: '擦地',
  sweep: '拖地',
  handOver: '　·　按 E 递给她',
};
