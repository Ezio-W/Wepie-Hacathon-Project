'use strict';

// 01.5–01.6. Keep journals already in the old room on their automatic cut.
function bedtimeEnabled(){return session.roomRevision>=4&&game.metKitten}

function leaveForBed(){
  hide();lin.drowsy=true;
  later(.72,()=>{
    lin.drowsy=false;
    say(lin,roomText.bedtime.sleepy,4);
    afterLine(4,()=>{
      hide();lin.tucked=false;
      later(.36,()=>{
        game.roomBeat='bedroom';
        // Pass behind the kitten's bed, then step through the right edge.
        walk(lin,355,232,()=>walk(lin,573,229,()=>{
          lin.pose=2;lin.reach=now;
          game.bedroomOpened=now;roomTone.play('slide');
          later(.65,()=>walk(lin,671,218,behindDoor,80));
        },80),55);
      });
    });
  });
  function behindDoor(){
    actors=actors.filter(a=>a!==lin);
    game.bedroomClosing=now;roomTone.play('slide');
    later(.76,()=>roomLines(roomText.bedtime.door,()=>{
      hide();game.bedroomShut=now;
      later(.29,()=>roomTone.play('click'));
      later(1.1,()=>{
        roomTone.play('mattress');
        releaseRoom();soloRoom();
      });
    }));
  }
}
function soloRoom(){
  game.solo=true;roomTone.lastSide();
  actors=[you,cat];
  later(5,()=>{
    if(!game.solo||game.roomBeat||game.handle)return;
    announce(session.narrow?roomText.bedtime.narrow:roomText.bedtime.hint,5);
  });
}
function restNeedle(){
  game.record=false;game.needleAt=now;roomTone.music(false);
}
function soloObjects(area){
  return [
    area('switch',roomText.bedtime.switch,563,150,62,60,564,228,turnOff),
    area('box',roomText.pet,361,215,66,55,348,264,()=>{
      face(you,cat);posture(you,6);roomTone.play('fabric');
      game.petAt=now;
    }),
    area('couch',roomText.sitDown,215,141,185,81,273,218,()=>{
      orient(you,1,0);posture(you,7);roomTone.play('fabric');
    }),
    area('record',game.record?roomText.stopRecord:roomText.record,403,130,58,54,461,239,touchRecord),
    area('lamp',roomText.lamp,179,85,45,85,202,235,()=>{
      blendShot(.28);game.light=!game.light;roomTone.play('click');
    }),
    area('window',roomText.rain,179,0,300,143,276,230,()=>{
      orient(you,0,-1);roomTone.play('rain');
    })
  ];
}
function soloApproach(o){
  clearMovement();cam.manual=0;game.handle=o.id;
  walk(you,o.tx,o.ty,()=>{
    game.handle=null;game.visits[o.id]=(game.visits[o.id]||0)+1;
    face(you,{x:o.x+o.w/2});o.fn();
  },124);
}
function turnOff(){
  holdRoom('switch');orient(you,1,0);
  you.pose=2;you.reach=now;
  later(.4,()=>{
    say(you,roomText.goodnight(game.name),2.6);
    afterLine(2.6,()=>{
      hide();roomTone.play('click');
      game.light=false;
      if(game.record)restNeedle();
      game.lightsOutAt=now;game.masterOff=true;
      $('clock').hidden=$('tools').hidden=true;
      if(session.returnRevision&&earlyAct(2,()=>{
        game.solo=false;game.roomBeat=null;actors=[you,lin,cat];
        secondStreet('street',true);
      }))return;
      $('rainNight').hidden=$('sixYearsLater').querySelector('time').hidden=true;
      $('dark').hidden=false;
      later(5.2,()=>{
        game.solo=false;game.roomBeat=null;actors=[you,lin,cat];
        if(session.returnRevision){secondStreet();return}
        roomTone.place('clinic');clinic=morningVisit();
      });
    });
  });
}
function renderSixYears(){
  const age=now-game.lightsOutAt;
  const fade=f=>decreased.matches?Number(f>0):clamp(f,0,1);
  $('dark').style.opacity=fade(Math.min((age-.55)/1.05,(6.85-age)/1.3));
  $('sixYearsLater').hidden=age<1.8;
  $('sixYearsLater').style.opacity=fade(Math.min((age-1.8)/.6,(5.2-age)/.55));
}

// Combine the existing sitting torso with tucked knees rather than leaving
// her shoes dangling over the front of the couch.
function drawTucked(frame,row){
  const x=round(lin.x)-64,y=round(lin.y)-124;
  c.drawImage(art.friday,frame*64,row*64,64,52,x,y-4,128,104);
  c.drawImage(art.friday,18*64,row*64+49,64,15,x,y+92,128,30);
}
function drawBedroom(t){
  // Pocket door. Keep the kettle shelf to its left, above the switch.
  const slide=(at,d)=>at==null?0:decreased.matches?1:easeInOut((now-at)/d);
  const gap=round(40*slide(game.bedroomOpened,.8)-34*slide(game.bedroomClosing,.82)-6*slide(game.bedroomShut,.28));
  const edge=601+gap;
  rect('#24172b',574,145,28,71);
  rect('#694039',576,149,22,54);rect('#875044',577,150,20,2);
  rect('#231629',596,28,44,187);rect('#774236',598,31,42,181);
  rect('#aa684c',600,33,40,2);rect('#402032',600,36,40,174);
  if(gap){
    rect('#a05742',601,38,gap,171);rect('#d98a58',603,39,gap-2,160);
    rect('#ffce7b',601,205,gap,5);
    pool(607,207,70,135,'#ffab5259');
    for(let i=0;i<24;i++)rect('#ffc36424',601-i,210+i,gap,1);
  }
  if(edge<640){
    rect('#27142a',edge,38,640-edge,171);
    rect('#743b34',edge+2,39,40,168);
    rect('#aa5b40',edge+3,39,2,164);
    for(const [y,h] of [[49,82],[139,57]]){
      rect('#a45940',edge+9,y,37,h);
      rect('#462334',edge+9,y,37,h-2);
      rect('#643032',edge+11,y+2,36,h-4);
    }
    rect('#311c2d',edge+6,117,6,13);rect('#ce8653',edge+7,118,4,11);
    rect('#653135',edge+8,119,3,9);
  }
  if(game.bedroomShut!=null)rect('#ffad64',603,208,37,1);
  const active=game.solo&&!game.masterOff;
  if(active)pool(586,177,23,23,'#ffbf685c');
  rect('#2d1e2f',579,169,15,17);rect('#dbad7f',580,170,13,14);
  rect('#815043',582,172,9,10);rect('#ffdb9f',583,173,7,7);
  rect(active?'#ff8849':'#ad6445',585,174,3,2);
  if(active&&(decreased.matches||sin(t*3)>0))rect('#fff3bf',583,172,7,2);
}
