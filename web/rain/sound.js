// Local room acoustics: continuous rain behind glass, close foley, optional record.
const roomTone=(()=>{
  let ctx,bus,rain,rumble,water,fan,noise,muted=false,stopped=false,track=false;
  // Local For River (Johnny's Version) mix: -17 dB, including on mobile.
  const record=new Audio();
  record.preload='none';
  record.loop=true;
  record.src='assets/for-river.flac';
  let location='room';
  function place(name){
    location=name;
    if(!ctx)return;
    const levels={street:.17,landing:.063,threshold:.028,quiet:.021,room:.058,clinic:0};
    const dawn=name==='clinic', blend=dawn?.88:.14;
    rain.gain.setTargetAtTime(levels[name],ctx.currentTime,blend);
    rumble.gain.setTargetAtTime(dawn?0:.095,ctx.currentTime,blend);
    fan.gain.setTargetAtTime(dawn?.115:0,ctx.currentTime,blend);
    water.gain.setTargetAtTime(name==='threshold'?.061:0,ctx.currentTime,.08);
  }
  function volume(){
    if(ctx)bus.gain.setTargetAtTime(muted||stopped?0:.72,ctx.currentTime,.05);
  }
  function wash(freq,level,span=0,offset=0){
    if(!ctx)return;
    const t=ctx.currentTime+offset,b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    b.buffer=noise;b.loop=true;f.type='lowpass';f.frequency.value=freq;
    b.connect(f).connect(g).connect(bus);
    g.gain.value=level;
    if(span){
      g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(level,t+span*.22);
      g.gain.exponentialRampToValueAtTime(.00001,t+span);
    }
    b.start(t,Math.random()*2);if(span)b.stop(t+span);
    return g;
  }
  function wake(){
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);volume();
      noise=ctx.createBuffer(2,ctx.sampleRate*4,ctx.sampleRate);
      for(const samples of [noise.getChannelData(0),noise.getChannelData(1)])for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      rain=wash(3100,.058);rumble=wash(430,.095);water=wash(5600,0);
      const vent=ctx.createBiquadFilter();
      vent.type='bandpass';vent.frequency.value=137;vent.Q.value=5;
      vent.connect(bus);fan=wash(620,0);fan.disconnect();fan.connect(vent);
      place(location);
    }
    if(ctx.state==='suspended')ctx.resume().catch(error=>runLog.error('恢复声音失败',error));
  }
  function tone(freq,to,dur,amp,wait=0,type='sine'){
    if(!ctx)return;
    const t=ctx.currentTime+wait,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+dur*.68);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(bus);o.start(t);o.stop(t+dur);
  }
  function play(id){
    if(!ctx||session.restoring)return;
    switch(id){
      case 'cat':tone(578,747,.2,.052,0,'triangle');tone(747,377,.43,.042,.07,'triangle');break;
      case 'walk':
        if(location==='clinic'){wash(950,.1,.13);wash(670,.06,.17,.075);break}
        wash(location==='street'?2400:700,.15,.16);tone(98,50,.13,.044);
        if(location==='landing')tone(112,70,.17,.026,.084);
        break;
      case 'keys':
        wash(3300,.16,.1);tone(2080,1620,.16,.028);tone(1560,1220,.17,.024,.093);
        break;
      case 'knock':
        wash(1700,.42,.05);tone(230,138,.145,.25);tone(412,330,.086,.065);
        break;
      case 'answer':
        wash(580,.35,.088);tone(164,97,.21,.19);tone(256,166,.17,.067,.02);
        break;
      case 'tap':
        wash(1900,.19,.045);tone(320,203,.11,.115);tone(586,402,.074,.04);break;
      case 'reply':
        wash(930,.18,.064);tone(225,172,.15,.14);tone(395,312,.115,.042);break;
      case 'door':wash(950,.26,.5);tone(120,55,.29,.17);break;
      case 'cup':tone(1342,1340,.42,.052);tone(2020,2012,.27,.024,.07);break;
      case 'train':wash(560,.3,5);wash(1800,.05,3,.6);break;
      case 'fabric':wash(3800,.05,.66);break;
      case 'rain':wash(5200,.11,4);break;
      case 'click':tone(540,125,.07,.083);wash(5300,.06,.09);break;
      case 'page':wash(2700,.11,.23);wash(4200,.07,.26,.11);break;
      case 'slide':wash(610,.18,1.2);wash(850,.14,.2,.91);break;
    }
  }
  function syncRecord(){
    if(!track||stopped){
      record.pause();
      if(!track&&record.currentTime)record.currentTime=0;
      return;
    }
    record.play().catch(err=>{
      if(err.name==='AbortError'||!track||stopped)return;
      runLog.error('唱片播放失败',err);
      track=false;game.record=false;
      announce('唱片没能播放，请检查本地音乐文件。',4);
    });
  }
  function tick(){
    if(!ctx||muted||stopped)return;
    if(location!=='clinic'&&Math.random()<.033)wash(3600,.06,.068);
  }
  return {wake,play,tick,place,
    music(v){track=v;if(!session.restoring)syncRecord()},
    position(){return record.currentTime},
    seek(time){if(Number.isFinite(time)&&time>=0)record.currentTime=time},
    mute(v){muted=v;record.muted=v;volume()},
    stop(v){stopped=v;syncRecord();volume()}
  };
})();
