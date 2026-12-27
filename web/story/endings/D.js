'use strict';

// 结局 D · 今天
const endingD = {
  // 共同生活申请
  label: '结局 D',
  description: [
    '她没动那五项，只把「永久」划掉，写了「今天」。',
    '第二天，那张表还在桌上。你问她今天要不要改点什么。',
    '她说：「有。早饭别吃昨天那家了。」'
  ],
  ownForm: '她也愿意。她想再看看刚才自己确认的那张表。',
  aid: '生活辅助记录',
  suspended: '暂停',
  active: '使用',
  duration: '辅助方案有效期：',
  form: '她也愿意。她想看看你们刚才填的那张表。',
  turn: '把纸转向她',
  show: '翻回正面',
  turnHint: '点纸面，把表转向林夏。',
  showHint: '点纸面，翻回来看看。',
  change: '……有哪一项你想改吗？',
  pen: '笔借我一下。',
  application: '生活习惯调整表',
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
  valid: '方案有效期：',
  permanent: '永久',

  // 林夏读表时的回应，依次对应五段记忆
  responses: [
    {keptLine:'我还想听你替它叮呢。',changedLine:'下回我试试听完那五声。'},
    {keptLine:'你还记得我想让你抱一会儿。',changedLine:'下回在车上想哭，换我自己听歌了？'},
    {keptLine:'你居然还肯陪我熬夜看剧。',changedLine:'不过今晚真得早点睡了。'},
    {keptLine:'还肯再问我一遍啊。',changedLine:'看牙这条，是想听我亲口说怕吧？'},
    {keptLine:'叠床单那头，你还给自己留着呢。',changedLine:'以后叠床单，你那头就归椅子了？'}
  ],
};
