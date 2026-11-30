(() => {
  let context, master, step=0, timer, mode='menu', danger=false;
  let enabled=true;
  try { enabled=localStorage.getItem('orbita.sound')!=='off'; } catch {}
  const sampleRoot=new URL('assets/audio/kenney/',document.currentScript.src);
  function sample(file,volume){
    const clip=new Audio(new URL(file,sampleRoot).href);
    clip.preload='auto';
    clip.volume=volume;
    return clip;
  }
  const samples={
    jump:sample('phaseJump1.mp3',.27),
    hit:sample('impactWood_medium_001.ogg',.34),
    beam:sample('phaserUp3.mp3',.19),
    collect:sample('../myinstants/punch_u4LmMsr.mp3',.56),
    lose:sample('../myinstants/lasghter.mp3',.43),
    win:sample('../myinstants/galvao-acabou-vitoria-wesley.mp3',.55)
  };
  function playSample(name,fallback){
    if(!enabled||document.hidden)return;
    const clip=samples[name];
    if(clip.error){fallback();return;}
    if(clip.readyState>0)clip.currentTime=0;
    clip.play().catch(error=>{if(error.name!=='AbortError')fallback();});
  }
  function activate() {
    if(!enabled)return;
    if(!context) {
      const AudioEngine=window.AudioContext||window.webkitAudioContext;
      if(!AudioEngine)return;
      context=new AudioEngine();
      master=context.createGain();master.gain.value=.13;master.connect(context.destination);
    }
    if(context.state==='suspended')context.resume().catch(()=>{});
    if(!timer) timer=setInterval(music,170);
  }
  function note(freq,len,wave='triangle',volume=.4,delay=0,end=freq) {
    if(!enabled||!context||context.state!=='running')return;
    const start=context.currentTime+delay;
    const osc=context.createOscillator(), gain=context.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(freq,start);
    osc.frequency.exponentialRampToValueAtTime(end,start+len);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,start+len);
    osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+len+.01);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  // A short cuíca-like glissando for the toy hammer. Pitch wobble is in cents.
  function squeak(){
    if(!enabled||!context||context.state!=='running')return;
    const now=context.currentTime;
    const voice=context.createOscillator(),rub=context.createOscillator();
    const depth=context.createGain(),level=context.createGain();
    voice.type='triangle';
    voice.frequency.setValueAtTime(610,now);
    voice.frequency.exponentialRampToValueAtTime(330,now+.085);
    voice.frequency.exponentialRampToValueAtTime(490,now+.16);
    rub.frequency.value=26;depth.gain.value=80;rub.connect(depth);depth.connect(voice.detune);
    level.gain.setValueAtTime(.0001,now);level.gain.exponentialRampToValueAtTime(.42,now+.012);
    level.gain.exponentialRampToValueAtTime(.0001,now+.18);
    voice.connect(level);level.connect(master);
    voice.start(now);rub.start(now);voice.stop(now+.19);rub.stop(now+.19);
    voice.onended=()=>{voice.disconnect();rub.disconnect();level.disconnect();depth.disconnect();};
  }
  const phrases=[[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,392],[164.81,196,246.94,293.66]];
  function music() {
    if(document.hidden||!enabled||!['run','menu'].includes(mode))return;
    const chord=phrases[Math.floor(step/16)%4],beat=step%8;
    if(beat%2===0 || (danger&&mode==='run'))note(chord[[0,2,1,3,2,1,3,1][beat]],.20,'triangle',mode==='menu'?.13:.24);
    if(beat===0||beat===4)note(chord[0]/2,.30,'sine',.31);
    if(mode==='run'){
      // Short surdo strokes and two pitched agogô bells mark a syncopated two-bar pattern.
      const pulse=step%16;
      if(beat===0||beat===4)note(beat===4?103:80,.15,'sine',beat===4?.45:.26,0,44);
      if([2,5,9,12,15].includes(pulse)){
        const bell=pulse===5||pulse===12?822:617;
        note(bell,.12,'triangle',.21);note(bell*2.68,.055,'sine',.095);
      }
    }
    step++;
  }
  window.gameSound=function(name) {
    switch(name) {
      case 'jump':playSample('jump',()=>note(240,.16,'square',.19,0,625));break;
      case 'land':note(100,.055,'triangle',.22,0,48);break;
      case 'collect':playSample('collect',squeak);break;
      case 'resolved':note(660,.10,'triangle',.39);note(988,.17,'triangle',.43,.09);break;
      case 'pending':note(330,.12,'triangle',.35);note(247,.17,'triangle',.32,.10);break;
      case 'hit':playSample('hit',()=>note(172,.19,'sawtooth',.33,0,52));break;
      case 'beam':playSample('beam',()=>note(150,.42,'triangle',.35,0,780));break;
      case 'lose':playSample('lose',()=>note(160,.81,'triangle',.53,.22,45));break;
      case 'win':playSample('win',()=>[523,659,784,1047,1319].forEach((f,i)=>note(f,.32,'triangle',.65,i*.12)));break;
      case 'start':[330,440,660].forEach((f,i)=>note(f,.14,'square',.21,i*.06));break;
    }
  };
  const stopClips=()=>Object.values(samples).forEach(clip=>clip.pause());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopClips();});
  window.ArcadeAudio={activate,get enabled(){return enabled;},setMode(value,isDanger){
      if(value!==mode && ['menu','run','pause'].includes(value))stopClips();
      mode=value;danger=isDanger;
    },
    toggle(){enabled=!enabled;try{localStorage.setItem('orbita.sound',enabled?'on':'off');}catch{}
      if(enabled)activate();
      else stopClips();
      if(master)master.gain.setTargetAtTime(enabled?.13:0,context.currentTime,.025);return enabled;}
  };
})();
