'use strict';

// Optional Playwright regression: node tools/check_keyboard.cjs
// Isolated browser contexts; no debug scenes, external saves or mouse input.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const gameURL=pathToFileURL(resolve(__dirname,'../web/index.html')).href;

async function run(page,reply){
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  // Keep the game's own fixed-step clock and Ctrl behaviour. Drive the
  // display clock ourselves so a slow machine cannot miss a short line.
  await page.addInitScript(()=>{
    window.AudioContext=undefined;
    window.requestAnimationFrame=fn=>{window.nextFrame=fn;return 1};
    window.stepUntil=(test,seconds=30)=>{
      for(let i=0;i<Math.ceil(seconds*20);i++){
        if(test?.())return;
        nextFrame(last+50);
      }
      if(test&&!test())throw Error('Timed out: '+test+' at '+game.place+' / '+voice.textContent+' / '+answers.innerText);
    };
  });
  await page.goto(gameURL);
  await page.waitForFunction(()=>!!window.nextFrame,null,{polling:50});
  const key=k=>page.keyboard.press(k),confirm=()=>key('e');
  const tick=s=>page.evaluate(t=>stepUntil(null,t),s);
  async function hold(k,seconds){
    await page.keyboard.down(k);
    try{await tick(seconds)}finally{await page.keyboard.up(k)}
  }
  const fast=s=>hold('Control',s);
  async function choose(index=0){
    await page.evaluate(()=>stepUntil(()=>!answers.hidden));
    for(let i=0;i<index;i++)await key('ArrowDown');
    await confirm();
  }
  async function approach(x,y,id){
    // Getting up from a crouch consumes the first few steps.
    for(let i=0;i<2;i++){
      const [a,b]=await page.evaluate(()=>[you.x,you.y]);
      await hold(x>a?'ArrowRight':'ArrowLeft',Math.abs(x-a)/106);
      await hold(y>b?'ArrowDown':'ArrowUp',Math.abs(y-b)/106);
      if(await page.evaluate(()=>nearest()[0].id)===id)break;
    }
    assert.equal(await page.evaluate(()=>nearest()[0].id),id);
    await confirm();
  }

  // Rain street, two deliberate knocks, towel, mop, box.
  await tick(.6);await key('Enter');
  await page.evaluate(()=>stepUntil(()=>!!actCard));
  await confirm();await tick(.6);await confirm();
  await page.evaluate(()=>stepUntil(()=>!phonePanel.hidden));
  for(let i=0;i<=reply;i++)await key('ArrowDown');
  await confirm();await tick(6);await confirm();await tick(4);await confirm();
  const expected=['easy','depends','money'][reply];
  assert.equal(await page.evaluate(()=>game.phoneReply),expected);
  await page.evaluate(()=>stepUntil(()=>game.place===homeText.building));await confirm();
  await page.evaluate(()=>stepUntil(()=>game.place===homeText.doorstep));await tick(.6);
  await confirm();await tick(.8);await confirm();
  await page.evaluate(()=>stepUntil(()=>hint.textContent===homeText.response));
  await tick(1);await confirm();
  await page.evaluate(()=>stepUntil(()=>game.place===homeText.foyer));
  await fast(4);await confirm();await choose();
  await page.evaluate(()=>stepUntil(()=>home.mopping()));await confirm();await fast(12);
  await page.evaluate(()=>stepUntil(()=>home.inBox&&home.blocked));await confirm();
  await page.evaluate(line=>stepUntil(()=>!voice.hidden&&voice.textContent.includes(line),90),
    ['就知道','第三稿','暂时'][reply]);
  await fast(5);await page.evaluate(()=>stepUntil(()=>!home&&!game.intro));await tick(.5);

  // Make the bed first and let Lin name the cat. Branch from a real save.
  await approach(393,274,'box');await choose(reply%2);await fast(6);
  await page.evaluate(()=>stepUntil(()=>!!game.bed&&!game.nest));
  assert.equal(await page.evaluate(()=>game.bed),reply%2?'毯子':'围巾');
  await approach(394,274,'box');await choose(1);await choose();await fast(9);
  await page.evaluate(()=>stepUntil(()=>game.nestComplete));
  assert.deepEqual(await page.evaluate(()=>[game.name,game.namedBy]),['星期五','lin']);
  await approach(306,236,'couch');await choose();await choose();
  await page.evaluate(()=>stepUntil(()=>!answers.hidden&&answers.dataset.prompt==='breakfast'));
  const checkpoint=await page.evaluate(()=>snapshot());

  for(const [index,meal] of ['沙县小吃','包子','赖床'].entries()){
    if(index)await page.evaluate(data=>beginSession(data),checkpoint);
    await choose(index);await fast(20);
    await page.evaluate(()=>stepUntil(()=>game.solo));await tick(3);
    await approach(590,236,'switch');
    await page.evaluate(()=>stepUntil(()=>actCard?.number===2));await confirm();await tick(4);

    // Second night: enter without knocking, feed the cat, confirm the visit.
    await confirm();await tick(.5);await confirm();await tick(1);await confirm();
    await page.evaluate(()=>stepUntil(()=>game.place===homeText.returnTrip.landing));await confirm();
    await page.evaluate(()=>stepUntil(()=>game.place===homeText.returnTrip.threshold));
    await tick(.6);await confirm();
    await page.evaluate(()=>stepUntil(()=>game.returnNight.greeted&&home.blocked));
    assert.equal(await page.evaluate(()=>game.returnNight.knocks.length),0);
    await tick(1);await confirm();
    await page.evaluate(()=>stepUntil(()=>home.canLift(240,250)));await confirm();
    await page.evaluate(()=>stepUntil(()=>game.returnNight.fed));await tick(7);
    await hold('ArrowRight',4.7);await confirm();
    await page.evaluate(()=>stepUntil(()=>!phoneAlert.hidden&&!phoneAlert.disabled));
    await confirm();await tick(.6);await confirm();await tick(.5);await confirm();await tick(.6);
    assert(await page.evaluate(()=>game.returnNight.confirmed));await confirm();

    // Both follow-ups, both answers about yesterday and both alarm choices.
    await page.evaluate(()=>stepUntil(()=>actCard?.number===3));await confirm();
    await page.evaluate(()=>stepUntil(()=>!!clinic));await fast(5);await confirm();
    await page.evaluate(()=>stepUntil(()=>$('file').open));await confirm();
    await fast(12);await choose(reply%2);
    await page.evaluate(()=>stepUntil(()=>!voice.hidden&&voice.textContent.includes('他到了没有'),55));
    await tick(5);await hold('ArrowRight',4);await confirm();await choose();
    await fast(7);await tick(3);await confirm();await fast(37);await choose(index%2);await fast(20);
    assert.equal(await page.evaluate(()=>$('night').dataset.meeting),'folder');
    await confirm();await fast(9);await choose();await tick(.5);
    const result=await page.evaluate(()=>[game.phoneReply,game.dinner,$('revisedLine').textContent]);
    assert.deepEqual(result,[expected,meal,await page.evaluate(key=>visitQuotes[key],meal)]);
    await confirm();await fast(5);await choose();await fast(9);await choose(index%2);
    await fast(15);await choose();await fast(10);
    await page.evaluate(()=>stepUntil(()=>!answers.hidden&&answers.innerText.includes('我愿意')));
    await confirm();await fast(12);await choose();await tick(2);await key('ArrowRight');
    await choose();await tick(6);
    assert.match(await page.evaluate(()=>game.place),/结局 A/);
    await confirm();assert(await page.evaluate(()=>session.title));
    assert.deepEqual(errors,[]);
    console.log('PASS',expected,meal);
  }
}

(async()=>{
  const browser=await chromium.launch();
  try{
    for(let reply=0;reply<3;reply++){
      const page=await browser.newPage({viewport:{width:960,height:540}});
      try{await run(page,reply)}finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
