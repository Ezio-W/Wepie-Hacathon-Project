'use strict';

// 结局 C · 星期五，雨（旧档）
const endingC = {
  records: '急救记录',
  receipt: '医疗回执',
  accident: '2092.09.03　事故急救记录　0471',
  initial: '抢救中。已通知薇π。',
  correction: '2092.09.04　后续记录',
  rescued: '已苏醒。应急预演结束。',
  linRecord: '2092.11.07　抢救终止记录　0192',
  death: '薇π于当日去世。',
  signature: '家属签收',
  compare: '并排查看两份记录',
  notes: '两份记录',
  returnHint: '点按或按回车返回标题。',
  title: '星期五，雨',
  label: '结局 C',
  description: [
    '那天晚上，你把两张照片都发给了她。',
    '后来翻到那张合照，你把它放大了一点。茶几脚边，猫正按着一只黄瓶盖。',
    '你记得拍照的时候，她在笑。你不记得自己刚才说了什么。'
  ],
};

// 第七幕 · 当晚和六年后。旧版急救记录仍供旧档回放。
const fridayC={
  label:endingC.label,title:endingC.title,description:endingC.description,
  single:[
    '那天晚上，你把那张照片发给了她。',
    '后来换手机，你又翻到了它。你还记得她说，别裁啊，胡子都要留着。',
    '连她身后那半个靠垫，你也留着。'
  ],
  ok:'嗯。',
  sorry:对白`
    你：我……
    薇π：没事。
    薇π：你不用再想个理由了。
  `,
  remember:'明天……',
  oldRoute:对白`
    你：明天看房……早点去。
    薇π：知道了。
  `,
  route:对白`
    你：明天看房，记得从我画的那边走。
    薇π：知道了。
  `,
  photos:对白`
    薇π：对了。
    你：嗯？
    薇π：照片。
    你：哪张？
    薇π：……
    薇π：两张都要。
  `,
  friend:'朋友',court:'球场订好了，周日还差一个。',play:'算我一个。',
  watch:'行。对了，我爸那块表还能修吗？',
  fixed:'修好了。走了三天，慢两秒，我再看看。',
  photo:'看近照',shared:'薇π分享的近照',post:'薇π · 动态',
  windowAlt:'面包店楼上的窗台。花盆旁，压着那张用红笔改过的路线图。',
  upstairs:对白`
    薇π：住了五年，还是不知道他们几点开始揉面。
    薇π：一次也没醒过。
  `,
  direct:'直接开门',scratch:'门底传来很轻的挠门声。',home:'回来了。'
};
