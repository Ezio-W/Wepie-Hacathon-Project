'use strict';

// 结局 D · 今天
const endingD = {
  // 共同生活申请
  form: '她也愿意。她想看看您刚才填的那张表。',
  change: '……有哪一项你想改吗？',
  pen: '笔借我一下。',
  application: '共同生活申请',
  givePen: '点纸边的铅笔，递给林夏',
  controls: '点纸边的铅笔递给林夏，也可以按 E。',
  hint: '把铅笔递给她。',
  unchanged: '五项都没动？',
  lastLine: '我改了最底下那行。',
  expires: '……有效期？',
  agree: '嗯。今天这样，我愿意。',
  tomorrow: '那明天呢？',
  askAgain: '明天你再问我呀。',
  title: '今天',
  back: '返回标题',
  returnHint: '点按返回标题',
  give: '递给她',

  // 申请表上的字
  original: '原样',
  optimized: '优化',
  valid: '有效期',
  permanent: '永久',

  // 林夏读表时的回应，依次对应五段记忆
  responses: [
    { // 耐心
      keptLine: '连我抢那一秒的毛病，你都给我留着啦？',
      changedLine: '可热个汤，非得让我听完那五声啊？'
    },
    { // 情绪稳定性
      keptLine: '坐车那回，你还记得我想让你抱一会儿。',
      changedLine: '以后在车上想哭，换我自己听歌了？'
    },
    { // 自律性
      keptLine: '你居然还肯陪我熬夜看剧。',
      changedLine: '倒是把我熬夜的毛病给改了。'
    },
    { // 坦率程度
      keptLine: '我看牙那回，嘴那么硬，你也给我留着了。',
      changedLine: '看牙这条，是想听我亲口说怕吧？'
    },
    { // 独立性
      keptLine: '叠床单那头，你还给自己留着呢。',
      changedLine: '以后叠床单，你那头就归椅子了？'
    }
  ],
};
