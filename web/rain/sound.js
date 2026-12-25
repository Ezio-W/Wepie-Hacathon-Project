// Local room acoustics: continuous rain behind glass, close foley, optional record.
const roomTone=(()=>{
  let ctx,bus,rain,noise,muted=false,stopped=false,track=false,note=0,due=0;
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
      rain=wash(3100,.058);wash(430,.095);
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function tone(freq,to,dur,amp,wait=0,type='sine'){
    if(!ctx)return;
    const t=ctx.currentTime+wait,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+dur*.68);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(bus);o.start(t);o.stop(t+dur);
  }
  function play(id){
    if(!ctx)return;
    switch(id){
      case 'cat':tone(578,747,.2,.052,0,'triangle');tone(747,377,.43,.042,.07,'triangle');break;
      case 'walk':wash(700,.15,.16);tone(98,50,.13,.044);break;
      case 'door':wash(950,.26,.5);tone(120,55,.29,.17);break;
      case 'cup':tone(1342,1340,.42,.052);tone(2020,2012,.27,.024,.07);break;
      case 'train':wash(560,.3,5);wash(1800,.05,3,.6);break;
      case 'fabric':wash(3800,.05,.66);break;
      case 'rain':wash(5200,.11,4);break;
      case 'click':tone(540,125,.07,.083);wash(5300,.06,.09);break;
    }
  }
  // Original broken chords played by the little turntable.
  const bars=[[50,57,64,66,69,64,57,64],[47,54,61,62,66,61,54,62],
              [43,50,59,62,69,66,64,62],[45,52,59,61,64,59,57,52]];
  function tick(){
    if(!ctx||muted||stopped)return;
    if(track&&ctx.currentTime>=due){
      const i=note%8,nn=bars[Math.floor(note/8)%4][i],f=440*2**((nn-69)/12);
      tone(f,f*.999,1.9,i===0?.101:.061);tone(f*2.003,f*2,.71,.012);
      due=ctx.currentTime+(i===7?.8:.35);note++;
    }
    if(Math.random()<.033)wash(3600,.06,.068);
  }
  return {wake,play,tick,music(v){track=v;due=0;note=0},mute(v){muted=v;volume()},stop(v){stopped=v;volume()}};
})();
