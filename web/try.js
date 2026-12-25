"use strict";
const $ = (id) => document.getElementById(id);
const screenGame = $("game"),
  scene = $("scene"),
  spots = $("spots"),
  menu = $("menu");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let picture = { name: "cover" },
  audio,
  muted = false,
  clock = 0,
  session;
let jobs = [];
function later(ms, fn) {
  jobs.push({ at: clock + ms, fn });
}
function render() {
  film(picture, reduced.matches ? 1 : clock / 1000);
}
let last = performance.now(),
  paint = 0;
function frame(now) {
  if (!menu.open && !document.hidden) {
    clock += Math.min(100, now - last);
    while (jobs.some((job) => job.at <= clock)) {
      const i = jobs.findIndex((job) => job.at <= clock);
      jobs.splice(i, 1)[0].fn();
    }
    if (
      !reduced.matches &&
      clock >= paint &&
      !screenGame.classList.contains("report")
    ) {
      render();
      paint = clock + 90;
    }
  }
  last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
function unlock() {
  if (muted || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
document.addEventListener("pointerdown", unlock);
document.addEventListener("keydown", unlock);
// A short wooden impact made from damped resonances and filtered noise.
function knock(near = true) {
  picture.flash = true;
  render();
  later(170, () => {
    picture.flash = false;
    render();
  });
  if (muted || !audio) return;
  const count = Math.round(audio.sampleRate * 0.22);
  const b = audio.createBuffer(1, count, audio.sampleRate);
  const data = b.getChannelData(0);
  let n = 0;
  for (let i = 0; i < count; i++) {
    const t = i / audio.sampleRate;
    const w = Math.PI * 2 * t * (near ? 161 : 124);
    n = n * 0.62 + (Math.random() - 0.5) * 0.38;
    data[i] =
      (0.35 * Math.sin(w) +
        0.2 * Math.sin(w * 1.73) +
        0.12 * Math.sin(w * 3.7)) *
        Math.exp(-t * 29) +
      n * Math.exp(-t * 97);
  }
  const src = audio.createBufferSource();
  src.buffer = b;
  src.connect(audio.destination);
  src.start();
}
$("audio").onclick = () => {
  muted = !muted;
  $("audio").setAttribute("aria-pressed", String(!muted));
  if (!muted) unlock();
};
$("pause").onclick = () => menu.showModal();
$("resume").onclick = () => menu.close();
$("reset").onclick = () => {
  menu.close();
  cover();
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    !document.querySelector("dialog[open]") &&
    !$("pause").hidden
  ) {
    e.preventDefault();
    menu.showModal();
  }
});
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text !== null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function btn(label, fn) {
  const b = node("button", label);
  b.onclick = () => {
    if (b.isConnected) fn(b);
  };
  return b;
}
function start(name, place, style = "") {
  jobs = [];
  picture = { name };
  screenGame.className = style;
  $("place").textContent = place;
  $("caption").textContent = "";
  $("pause").hidden = name === "cover";
  $("art").ariaLabel =
    {
      cover: "雨夜的观察室，两把空椅子",
      meet: "她坐在桌子对面",
      morning: "晨光照进观察室",
      outside: "旧居门外，钥匙插在右侧锁孔里",
      inside: "从家里看向同一扇门",
      bed: "卧室里，被窝旁的手机",
      linen: "阳台上，她捧着床单",
    }[name] || "观察室 04";
  spots.replaceChildren();
  scene.replaceChildren();
  scene.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  render();
}
function actions(container, choices) {
  const bar = node("div", null, "actions");
  for (const [label, fn] of choices) bar.append(btn(label, fn));
  container.append(bar);
  return bar;
}
function line(who, text, choices = [], stamp = "") {
  const dock = node("div", null, "dock");
  const meta = node("div", null, "meta");
  meta.append(node("span", who), node("span", stamp));
  const q = node("p", text, "quote");
  q.setAttribute("aria-live", "polite");
  dock.append(meta, q);
  actions(dock, choices);
  scene.replaceChildren(dock);
  return dock;
}
function record(title, entries, choices = [], place = "人类连续性研究所") {
  start("room", place, "report");
  const sheet = node("article", null, "file");
  sheet.append(node("h2", title));
  for (const item of entries) {
    if (typeof item === "string") sheet.append(node("p", item));
    else if (Array.isArray(item)) {
      const row = node("div", null, item.length === 3 ? "row triple" : "row");
      item.forEach((v, i) => row.append(node(i ? "strong" : "span", v)));
      sheet.append(row);
    } else sheet.append(item);
  }
  actions(sheet, choices);
  scene.append(sheet);
  return sheet;
}
function subtitle(text) {
  $("caption").textContent = text;
}
function target(label, x, y, w, h, action, delay = 2600) {
  const b = btn("", action);
  b.setAttribute("aria-label", label);
  b.className = "spot";
  Object.assign(b.style, {
    left: x / 3.6 + "%",
    top: y / 2.02 + "%",
    width: w / 3.6 + "%",
    height: h / 2.02 + "%",
  });
  b.append(node("i", ""), node("b", label));
  spots.append(b);
  later(delay, () => b.classList.add("show"));
  return b;
}
function animate(ms, step, done) {
  const t0 = clock;
  function move() {
    const v = reduced.matches ? 1 : Math.min(1, (clock - t0) / ms);
    step(v);
    render();
    if (v < 1) later(20, move);
    else done();
  }
  move();
}
function sequence(lines, done) {
  let i = 0;
  function next() {
    if (i === lines.length) return done();
    const [person, text, action = "继续"] = lines[i++];
    line(person, text, [[action, next]]);
  }
  next();
}
function cover() {
  session = {
    reply: "",
    beats: 0,
    choice: "",
    words: "",
    done: [],
    score: 94.7,
  };
  start("cover", "人类连续性研究所", "cover");
  const button = btn("开始治疗", intake);
  button.className = "start";
  button.insertAdjacentHTML(
    "beforeend",
    '<svg width="24" height="15" viewBox="0 0 24 15"><path d="M1 7.5h21M15 1l7 6.5-7 6.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  );
  scene.append(
    node("h1", "不可替代性测试"),
    node("p", "IRREPLACEABLE", "en"),
    button,
    node("div", "观察室 04　 /　 05:26　　建议佩戴耳机", "foot"),
  );
}
function intake() {
  record(
    "夜间门诊　0471",
    [
      ["就诊日期", "2098.11.07"],
      ["关联个体", "0192　伴侣"],
      ["死亡日期", "2092.11.07"],
      ["持续依恋", "2,191 天"],
      "许医生：她去世以后，您每年这一天都来。今天是第一次点「开始治疗」。",
      "我们用她生前的记忆和人格记录重建了一个人。她认得您。想见她吗？",
    ],
    [
      ["接通会面", connect],
      [
        "她知道吗？",
        () => {
          start("room", "值班医生 · 许");
          line("许", "知道。我跟她解释过了。她只问了我一件事。", [
            [
              "什么？",
              () => line("许", "您到了没有。", [["接通会面", connect]]),
            ],
          ]);
        },
      ],
    ],
  );
}
function connect() {
  start("meet", "观察室 04　/　重建实例 #001");
  line(
    "她",
    "你回来啦。\n今天过得怎么样？",
    ["还行。", "其实不太好。"].map((answer) => [
      answer,
      () => {
        session.reply = answer;
        line("你", answer, [], "尚未发送");
        later(800, outside);
      },
    ]),
  );
}
function outside() {
  start("outside", "你的记忆　/　2092.06.18", "warm");
  line("旧居 · 门外", "钥匙已经插进去了。", [], "22:27");
  let first = null;
  const key = target(
    "拧钥匙",
    207,
    94,
    16,
    31,
    () => {
      subtitle("差点忘了。");
      door.classList.add("show");
    },
    4200,
  );
  const door = target(
    "敲门",
    178,
    66,
    44,
    74,
    () => {
      if (session.beats) return;
      knock();
      door.classList.remove("show");
      if (first === null) {
        first = clock;
        subtitle("笃。");
        later(1400, () => {
          if (!session.beats) door.classList.add("show");
        });
        return;
      }
      session.beats = Math.max(120, Math.min(2000, clock - first));
      subtitle("笃、笃。");
      door.disabled = true;
      key.disabled = true;
      line("门外", "水声停了。");
      later(1550, () => {
        knock(false);
        subtitle("门里面，回了一下。");
        spots.replaceChildren();
        target(
          "拧钥匙",
          207,
          94,
          23,
          34,
          () => {
            spots.replaceChildren();
            subtitle("");
            animate(
              500,
              (v) => (picture.open = v),
              () => {
                sequence(
                  [
                    ["你", "今天怎么这么久？", "往门里看"],
                    ["她", "我洗头呢！快，毛巾，柜子上。", "递给她白毛巾"],
                    [
                      "她",
                      "我一头的泡沫跑出来，就怕没听见你敲门。\n……你今天过得怎么样？",
                      "回到会面",
                    ],
                  ],
                  returnToVisit,
                );
              },
            );
          },
          800,
        );
      });
    },
    2700,
  );
}
function returnToVisit() {
  start("meet", "观察室 04　/　重建实例 #001");
  line("你", session.reply, [
    [
      "发送",
      () => {
        const response =
          session.reply === "还行。"
            ? "那就好。你愿意说的时候我再听。"
            : "那咱们先坐会儿。你不用急着说。";
        sequence(
          [
            ["她", response, "你怎么起这么早？"],
            ["她", "五点就醒了。想着要见你，连闹钟都没用上。", "查看重建记录"],
          ],
          initial,
        );
      },
    ],
  ]);
}
function initial() {
  record(
    "人格重建　#001",
    [
      ["外貌一致性", "100.00%"],
      ["记忆完整度", "97.82%"],
      ["行为一致性", "99.16%"],
      ["预计共同生活幸福指数", "94.7%"],
      "已修复不规律的作息、情绪波动及非必要的协作需求。",
      "许医生：您刚才好像有话想说。哪里不像？",
    ],
    [
      ["她五点还没睡呢。", () => edit("bed")],
      ["什么叫非必要？", () => edit("linen")],
    ],
  );
}
function slider(dock, label, min, max, current, onChange) {
  const range = node("div", null, "range"),
    head = node("div", null, "labels"),
    output = node("span", current, "num");
  const input = node("input", null);
  input.type = "range";
  input.min = min;
  input.max = max;
  input.value = current;
  input.setAttribute("aria-label", label);
  input.addEventListener("input", () => {
    output.textContent = input.value;
    onChange(+input.value);
  });
  head.append(node("span", label), output);
  range.append(head, input);
  dock.querySelector(".actions").before(range);
  return input;
}
const memories = {
  bed: {
    name: "自律性",
    lo: 23,
    hi: 94,
    loss: 15.1,
    place: "卧室　/　05:03",
    stages: [
      "她关掉闹钟，准备起床。",
      "她坐在床边，没穿拖鞋。",
      "她钻回被窝。",
      "被子里，漏出一点手机光。",
      "她把另一只耳机递给了你。",
    ],
  },
  linen: {
    name: "独立性",
    lo: 48,
    hi: 92,
    loss: 18.4,
    place: "阳台　/　傍晚",
    stages: [
      "床单搭在椅背上。一个人就能叠好。",
      "她停了一下。",
      "她把床单从椅背上取下来。",
      "她转过身，看见你在家。",
      "她把两个角递过来，等你接住。",
    ],
  },
};
function edit(id) {
  const m = memories[id];
  start(id, "人格重建　/　" + m.place, "warm edit");
  const dock = line(
    "优化预演",
    m.stages[0],
    [],
    "幸福指数 " + session.score.toFixed(1) + "%",
  );
  const description = dock.querySelector(".quote");
  const guide = node("div", "向左拖动，回到她原来的习惯。", "note");
  dock.append(guide);
  const input = slider(dock, m.name, m.lo, m.hi, m.hi, (value) => {
    const v = (picture.v = (m.hi - value) / (m.hi - m.lo));
    render();
    dock.querySelector(".meta span:first-child").textContent =
      v === 1 ? "你的记忆" : "重建预演";
    dock.querySelector(".meta span:last-child").textContent =
      "幸福指数 " + (session.score - v * m.loss).toFixed(1) + "%";
    description.textContent = m.stages[v === 1 ? 4 : Math.floor(v * 4)];
    guide.textContent =
      v < 1
        ? "向左拖动，回到她原来的习惯。"
        : id === "bed"
          ? "接过她递来的耳机。"
          : "接住床单，往她那边拉。";
    spots.replaceChildren();
    if (v === 1) {
      if (id === "bed") target("接过耳机", 202, 102, 31, 29, bedtime, 0);
      else foldTarget();
    }
  });
  input.addEventListener("change", () => {
    if (+input.value - m.lo < 3) {
      input.value = m.lo;
      input.dispatchEvent(new Event("input"));
    }
  });
}
function bedtime() {
  spots.replaceChildren();
  screenGame.classList.remove("edit");
  sequence(
    [
      ["她", "明天开始我一定早睡。", "你昨天也是这么说的。"],
      ["她", "昨天的我又不是今天的我。", "往回倒一点"],
      ["她", "你不是说一集也不看吗？", "那个穿黄衣服的，后来找到他爸没有？"],
      ["她", "……那你得再往回倒三集。", "靠近一点"],
    ],
    () => keep("bed"),
  );
}
function foldTarget() {
  let origin = null,
    moved = false;
  const pad = target(
    "一起叠床单",
    180,
    132,
    71,
    31,
    () => {
      if (!moved) finish();
    },
    0,
  );
  function finish() {
    if (!pad.isConnected) return;
    spots.replaceChildren();
    screenGame.classList.remove("edit");
    const start = picture.fold || 0;
    animate(
      580,
      (v) => (picture.fold = start + (1 - start) * v),
      () => {
        sequence(
          [
            ["你", "你以前一个人怎么叠的？", "把两个角递给她"],
            ["她", "两只手抓住这边，另一头搭椅背上。", "那不是挺方便的？"],
            ["她", "嗯。\n你在家，我干吗找椅子？", "接过她手里的角"],
          ],
          () => keep("linen"),
        );
      },
    );
  }
  pad.onpointerdown = (e) => {
    origin = e.clientY;
    moved = false;
    pad.setPointerCapture(e.pointerId);
    pad.querySelector("b").hidden = true;
  };
  pad.onpointermove = (e) => {
    if (origin === null) return;
    const dy = origin - e.clientY;
    if (Math.abs(dy) > 4) moved = true;
    picture.fold = Math.max(
      0,
      Math.min(1, dy / ($("frame").clientHeight * 0.14)),
    );
    render();
  };
  pad.onpointerup = () => {
    origin = null;
    pad.querySelector("b").hidden = false;
    if (moved && picture.fold > 0.45) finish();
    else if (moved) {
      picture.fold = 0;
      render();
    }
  };
  pad.onpointercancel = () => {
    origin = null;
    pad.querySelector("b").hidden = false;
    picture.fold = 0;
    render();
  };
  pad.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      finish();
    }
  };
}
function keep(id) {
  const label = id === "bed" ? "不规律睡眠行为" : "非必要的协作需求";
  const score = session.score - memories[id].loss;
  line(
    "系统",
    "检测到" + label + "。是否保留？",
    [
      ["再看优化版", () => edit(id)],
      [
        "保留",
        () => {
          session.done.push(id);
          session.score = score;
          if (session.done.length === 1) edit(id === "bed" ? "linen" : "bed");
          else complete();
        },
      ],
    ],
    "幸福指数 " + score.toFixed(1) + "%",
  );
}
function complete() {
  record(
    "重建完成",
    [
      ["原始记忆完整度", "100%"],
      ["人格结构一致性", "100%"],
      ["神经活动模拟精度", "100%"],
      ["预计共同生活幸福指数", "94.7% → 61.2%"],
      "所有可观测差异均已消除。",
      "许医生：您正在显著降低未来的生活质量。还想问她什么？",
    ],
    [
      ["穿黄衣服的那个人……", () => secondVisit("bed")],
      ["要是我不在家……", () => secondVisit("linen")],
    ],
  );
}
function secondVisit(test) {
  session.test = test;
  start("meet", "观察室 04　/　原始记录");
  sequence(
    [
      ["她", "几点了？", "五点半。"],
      [
        "她",
        "你怎么还没睡啊。\n……你是不是又在想什么乱七八糟的事情？",
        test === "bed" ? "穿黄衣服的那个人……" : "要是我不在家，你就找……",
      ],
      [
        "她",
        test === "bed"
          ? "找到他爸了。你问了我三遍了。"
          : "椅子。怎么，你还跟它争啊？",
        "把手放在桌上",
      ],
    ],
    desk,
  );
}
function desk() {
  line("她", "你今天怎么了？净挑些陈年旧账。");
  let hits = 0;
  target(
    "敲桌面",
    180,
    139,
    86,
    32,
    () => {
      knock();
      hits++;
      subtitle(hits === 1 ? "笃。" : "笃、笃。");
      if (hits === 2) {
        spots.replaceChildren();
        later(560, () => {
          knock(false);
          picture.smile = true;
          render();
          subtitle("她轻轻回了一下。");
          line("她", "进来呀。", [["回到会面", firstChoice]]);
        });
      }
    },
    2100,
  );
}
function firstChoice() {
  subtitle("");
  line(
    "许　/　私密通话",
    "现在，您是否能够接受她？",
    ["接受", "拒绝", "我不知道"].map((c) => [
      c,
      () => {
        session.choice = c;
        if (c === "接受") archive();
        else compare();
      },
    ]),
  );
}
function compare() {
  start("meet", "差异复核　/　原始记录", "edit");
  const dock = line(
    "许",
    "您能指给我看，哪里不一样吗？",
    [],
    "拖动分界线，比对两边",
  );
  const split = node("div", null, "split");
  spots.append(split);
  const input = slider(dock, "生前记录　/　当前重建", 0, 100, 50, (v) => {
    split.style.left = "calc(50% + " + (v - 50) * 0.76 + "vw)";
    if (Math.abs(50 - v) < 9) return;
    dock.querySelector(".quote").textContent =
      "外貌、记忆、性格、行为：未检测到差异。";
    dock.querySelector(".actions").replaceChildren(btn("结束复核", statement));
  });
  input.addEventListener(
    "input",
    () =>
      (input.previousElementSibling.lastChild.textContent = input.value + "%"),
  );
}
function statement() {
  const box = node("textarea", null);
  box.rows = 3;
  box.maxLength = 1000;
  box.setAttribute("aria-label", "患者自述");
  const no = session.choice === "拒绝";
  record(
    "患者自述",
    [
      no
        ? "其余 16,777,216 个重建方案，预计共同生活幸福指数都比她高。"
        : "没有找到任何差异。",
      no
        ? "许医生：如果您一个都不想见，可以告诉我原因吗？"
        : "许医生：您还有什么想跟我说的吗？",
      box,
      node("p", "写不出来，也可以留白。", "note"),
    ],
    [
      [
        no ? "提交，拒绝其余方案" : "提交",
        () => {
          session.words = box.value;
          if (!no) return archive();
          record(
            "复核结果",
            [
              "您已拒绝了 16,777,216 个比她更适合您的人。",
              node(
                "p",
                "患者需要的并非该个体所具备的特征。\n\n患者需要的是：\n该个体本身。",
                "quote",
              ),
              ["诊断", "特定个体依赖综合征"],
            ],
            [["合上病历", archive]],
          );
        },
      ],
    ],
  );
}
function archive() {
  record(
    "检测到关联医疗档案",
    [
      ["患者编号", "0192"],
      ["治疗日期", "2092.09.03"],
      ["共享授权", "仅限 0471"],
      "许医生：等一下。这份是她的。\n她当时勾了同意给您看。",
    ],
    [["查阅", past]],
  );
}
function past() {
  start("room", "历史回放　/　2092.09.03");
  sequence(
    [
      ["许 · 录音", "请问，您是零一九二本人吗？", "听她回答"],
      ["她 · 录音", "是。刚才急救那边打过电话来没有？", "继续"],
      ["许 · 录音", "还没有。有消息我会马上接进来。", "接通当年的会面"],
      ["对面的人", "我回来了。", "查看重建对象"],
    ],
    pastFile,
  );
}
function pastFile() {
  const remark =
    session.test === "bed"
      ? "嘴上说不看，连人家穿什么颜色都记得。"
      : "那张床单最后是我俩团起来塞进柜子的。";
  record(
    "人格重建　0471",
    [
      ["患者", "0192"],
      ["重建对象", "0471　你"],
      ["已拒绝重建实例", "1,024 次"],
      ["主动恢复人格缺陷", "89 项"],
      node("p", "她的修改备注", "note"),
      "087　他说还行的时候，看他脱没脱外套。\n088　" + remark,
    ],
    [["089　开门前的无效等待", oldDoor]],
    "历史回放　/　0192 的病历",
  );
}
function pair(done) {
  knock(false);
  subtitle("门外，笃。");
  later(session.beats, () => {
    knock(false);
    subtitle("门外，笃、笃。");
    later(210, done);
  });
}
function oldDoor() {
  start("inside", "历史回放　/　优化预演", "warm edit");
  line("系统", "已消除开门前的无效等待。");
  later(800, () =>
    pair(() => {
      animate(
        340,
        (v) => (picture.open = v),
        () => {
          subtitle("");
          sequence(
            [
              [
                "她 · 录音",
                "等一下。倒回去。他敲完不会马上开。",
                "从插钥匙开始回放",
              ],
              ["许 · 录音", "通常要等几秒？", "听她回答"],
            ],
            () => {
              const dock = line(
                "她 · 录音",
                "那得看我在干嘛。",
                [],
                "向左还原",
              );
              slider(dock, "开门前的无效等待", 0, 100, 100, (value) => {
                picture.open = value / 100;
                render();
                if (value <= 2) {
                  picture.open = 0;
                  render();
                  inside();
                }
              });
            },
          );
        },
      );
    }),
  );
}
function inside() {
  start("inside", "0192 的记忆　/　2092.06.18", "warm");
  line(
    "她 · 录音",
    "我那天在洗头。好像听见他敲门了，又不敢肯定。",
    [
      [
        "走到门边",
        () => {
          line("旧居 · 门里", "钥匙停在锁里。", [], "22:27");
          later(450, () =>
            pair(() => {
              target(
                "敲一下",
                180,
                70,
                68,
                114,
                () => {
                  spots.replaceChildren();
                  knock();
                  subtitle("笃。");
                  later(250, () =>
                    animate(
                      450,
                      (v) => (picture.open = v),
                      () => {
                        subtitle("");
                        sequence(
                          [
                            ["门外的你", "今天怎么这么久？", "听她说"],
                            [
                              "她 · 录音",
                              "就这句。\n他那天也是这么问的。",
                              "查看她的选择",
                            ],
                          ],
                          herAnswer,
                        );
                      },
                    ),
                  );
                },
                4300,
              );
            }),
          );
        },
      ],
    ],
    "22:27",
  );
}
function herAnswer() {
  record(
    "她的选择",
    [
      ["开门前的无效等待", "已恢复　89 / 89"],
      "许医生：现在，您是否能够接受他？",
      ["患者 0192", "拒绝"],
      node(
        "p",
        "我知道你们可以做出一个更好的人。\n\n可是能不能想想办法，让原来那个笨蛋回来？",
        "quote",
      ),
    ],
    [["查看后续记录", receipts]],
    "历史回放　/　患者自述",
  );
}
function receipts() {
  record(
    "两份急救回执",
    [
      ["2092.09.03", "0471　事故急救"],
      "初判：原始意识不可恢复。",
      ["2092.09.04", "更正"],
      "重新检出连续意识活动。\n原始意识救治成功，撤销终止预判。",
      ["2092.11.07", "0192　抢救终止"],
      "原始意识未能恢复。确认死亡。\n家属签收：0471",
    ],
    [["回到今天", decide]],
    "历史档案　/　急救中心",
  );
}
function decide() {
  start("morning", "观察室 04　/　2098.11.07");
  sequence([["她", "怎么啦？\n你刚才突然不说话了。", "抬头看她"]], () => {
    line(
      "许　/　私密通话",
      "您愿意和她一起生活吗？",
      [
        ["接受", together],
        ["拒绝", diagnosis],
      ],
      "上次回答：" + session.choice,
    );
    if (session.words) {
      const btnShow = btn("看我的自述", () => {
        const d = node("dialog", null, "file answer");
        d.append(
          node("h2", "患者自述"),
          node("p", session.words),
          btn("合上", () => d.close()),
        );
        document.body.append(d);
        d.onclose = () => d.remove();
        d.showModal();
      });
      scene.querySelector(".actions").append(btnShow);
    }
  });
}
function together() {
  start("morning", "观察室 04　/　清晨");
  picture.smile = true;
  render();
  sequence(
    [
      ["许", "两边都同意了。我退出会面。", "关掉阅片灯"],
      [
        "她",
        session.reply === "还行。"
          ? "刚才那个「还行」，我先存个疑。"
          : "今天不太好，那我们先不聊今天。",
        "嗯。",
      ],
      ["她", "从我记得的最后那天，到今天，有多久？", "六年。"],
      ["她", "那你怎么跟我讲得完啊。", "我可以从……"],
      ["她", "你等一下。我挑一天。", "等她想好"],
    ],
    () => {
      line("她", "昨天吧。你昨天晚上吃的什么？", [
        [
          "楼下那家馄饨。",
          () =>
            sequence(
              [
                [
                  "她",
                  "那老板娘还记得你吗？",
                  "记得。我一进去，她就把香菜拿远了。",
                ],
                ["她", "不吃香菜的是我呀。", "嗯。"],
                ["她", "下回你跟她说，她记反了。", "那前天呢？"],
              ],
              anotherDay,
            ),
        ],
        [
          "没吃，睡过了。",
          () =>
            sequence(
              [
                ["她", "楼下那家馄饨，这个点开门了吧？", "搬到马路对面去了。"],
                ["她", "哦。那咱们得过个马路。", "那前天呢？"],
              ],
              anotherDay,
            ),
        ],
      ]);
    },
  );
}
function anotherDay() {
  sequence(
    [
      ["她", "什么？", "前天晚上吃的什么，你还问吗？"],
      ["她", "问啊。", "坐回去"],
    ],
    () => {
      line("她", "前天晚上吃的什么？");
      later(2000, () => finish(scene.querySelector(".dock")));
    },
  );
}
function diagnosis() {
  const paper = record(
    "特定个体依赖综合征",
    [
      ["患者", "0471", "0192"],
      ["认知能力", "正常", "正常"],
      ["情感状态", "异常", "异常"],
      ["依赖对象", "0192", "0471"],
      ["治疗结果", "失败", "失败"],
    ],
    [],
    "人类连续性研究所　/　归档",
  );
  later(2750, () => {
    const result = node("p", "已发现相同病例。", "quote");
    result.setAttribute("role", "status");
    paper.append(result);
    later(2600, () => finish(paper));
  });
}
function finish(el) {
  $("pause").hidden = true;
  const again = btn("返回首页", cover);
  again.className = "return";
  el.append(again);
}
cover();
