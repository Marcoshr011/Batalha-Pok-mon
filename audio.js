'use strict';
/* =====================================================================
   3. ÁUDIO & TRILHA SONORA CHIPTUNE POKÉMON (WEB AUDIO API)
   ===================================================================== */
let audioCtx=null,muted=false;
function ensureAudio(){
  audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  return audioCtx;
}
function tone(freq,type='square',dur=.12,vol=.08,slide=null){
  if(muted)return;
  try{
    const ctx=ensureAudio(),t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(t+dur);
  }catch(e){}
}

const CRY_POOL={};
function playCry(pokeId,mode='enter'){
  if(muted||!pokeId)return;
  try{
    let audio=CRY_POOL[pokeId];
    if(!audio){
      audio=new Audio(`https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${pokeId}.ogg`);
      audio.preload='auto';
      CRY_POOL[pokeId]=audio;
    }
    const snd=audio.paused?audio:audio.cloneNode();
    if(mode==='attack'){
      snd.volume=0.45;
      snd.playbackRate=1.18+Math.random()*0.08;
    }else if(mode==='faint'){
      snd.volume=0.45;
      snd.playbackRate=0.72;
    }else{
      snd.volume=0.45;
      snd.playbackRate=1.0;
    }
    snd.currentTime=0;
    snd.play().catch(()=>{});
  }catch(e){}
}

const BGM=(()=>{
  const N={
    C2:65.41,Db2:69.30,D2:73.42,Eb2:77.78,E2:82.41,F2:87.31,Gb2:92.50,G2:98.00,Ab2:103.83,A2:110.00,Bb2:116.54,B2:123.47,
    C3:130.81,Db3:138.59,D3:146.83,Eb3:155.56,E3:164.81,F3:174.61,Gb3:185.00,G3:196.00,Ab3:207.65,A3:220.00,Bb3:233.08,B3:246.94,
    C4:261.63,Db4:277.18,D4:293.66,Eb4:311.13,E4:329.63,F4:349.23,Gb4:369.99,G4:392.00,Ab4:415.30,A4:440.00,Bb4:466.16,B4:493.88,
    C5:523.25,Db5:554.37,D5:587.33,Eb5:622.25,E5:659.25,F5:698.46,Gb5:739.99,G5:783.99,Ab5:830.61,A5:880.00,Bb5:932.33,B5:987.77,
    C6:1046.50,R:0,H:'-'
  };

  const TRACKS={
    lobby:{
      step:.145,
      lead:[
        'A4','D5','A4','G4','Gb4','E4','D4','H',
        'A4','D5','A4','G4','Gb4','G4','E4','H',
        'G4','C5','G4','Gb4','E4','D4','C4','H',
        'A4','G4','Gb4','E4','D4','H','H','R',
        'Gb4','H','A4','H','G4','H','E4','H',
        'Gb4','H','A4','H','G4','H','B4','H',
        'A4','H','D5','H','Db5','H','B4','H',
        'A4','H','H','H','R','R','R','R'
      ],
      bass:[
        'D3','A3','D3','A3','D3','A3','D3','A3',
        'A2','E3','A2','E3','A2','E3','A2','E3',
        'A2','E3','A2','E3','A2','E3','A2','E3',
        'D3','A3','D3','A3','D3','A3','D3','R',
        'D3','A3','D3','A3','E3','B3','E3','B3',
        'D3','A3','D3','A3','G3','D4','G3','D4',
        'D3','A3','D3','A3','A2','E3','A2','E3',
        'D3','A3','D3','A3','D3','R','R','R'
      ]
    },
    battle:{
      step:.092,
      lead:[
        'C5','B4','Bb4','A4','Ab4','G4','Gb4','F4',
        'E5','Eb5','D5','Db5','C5','B4','Bb4','A4',
        'G4','H','C5','H','G4','H','C5','H',
        'D5','H','Eb5','H','D5','C5','B4','G4',
        'Ab4','H','Db5','H','Ab4','H','Db5','H',
        'Eb5','H','E5','H','Eb5','Db5','C5','Ab4',
        'G4','H','G4','Ab4','G4','H','F4','G4',
        'Ab4','H','H','H','G4','H','F4','Eb4',
        'F4','H','F4','G4','F4','H','Eb4','F4',
        'G4','H','H','H','F4','H','Eb4','D4',
        'Eb4','H','Eb4','F4','G4','H','Ab4','Bb4',
        'C5','H','H','H','Bb4','H','Ab4','G4',
        'Ab4','H','G4','F4','G4','H','F4','Eb4',
        'D4','H','G4','H','B4','H','D5','H'
      ],
      bass:[
        'C3','G2','C3','G2','C3','G2','C3','G2',
        'C3','G2','C3','G2','C3','G2','C3','G2',
        'C3','C3','G2','G2','C3','C3','G2','G2',
        'C3','C3','G2','G2','C3','G2','B2','G2',
        'Db3','Db3','Ab2','Ab2','Db3','Db3','Ab2','Ab2',
        'Db3','Db3','Ab2','Ab2','Db3','Ab2','C3','Ab2',
        'C3','G2','C3','G2','C3','G2','C3','G2',
        'Ab2','Eb3','Ab2','Eb3','Ab2','Eb3','Ab2','Eb3',
        'Bb2','F2','Bb2','F2','Bb2','F2','Bb2','F2',
        'Eb3','Bb2','Eb3','Bb2','Eb3','Bb2','Eb3','Bb2',
        'C3','G2','C3','G2','C3','G2','C3','G2',
        'Ab2','Eb3','Ab2','Eb3','Ab2','Eb3','Ab2','Eb3',
        'F2','C3','F2','C3','Eb2','Bb2','Eb2','Bb2',
        'G2','D3','G2','D3','G2','D3','G2','D3'
      ]
    }
  };

  let mode='lobby',idx=0,timer=null;

  function playNote(freq,type,dur,vol){
    if(!freq||muted)return;
    try{
      const ctx=ensureAudio(),t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
      o.type=type;o.frequency.setValueAtTime(freq,t);
      g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(vol,t+.008);
      g.gain.setValueAtTime(vol*.85,t+dur*.75);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+dur);
    }catch(e){}
  }

  function spanSteps(arr,start){
    let len=1;
    while(start+len<arr.length&&arr[start+len]==='H')len++;
    return len;
  }

  function tick(){
    if(muted)return;
    const tr=TRACKS[mode];if(!tr)return;
    const i=idx%tr.lead.length;
    const lSym=tr.lead[i];
    if(lSym&&lSym!=='H'&&lSym!=='R'){
      const len=spanSteps(tr.lead,i);
      playNote(N[lSym],'square',tr.step*len*.92,.028);
    }
    const bSym=tr.bass[i];
    if(bSym&&bSym!=='H'&&bSym!=='R'){
      const len=spanSteps(tr.bass,i);
      playNote(N[bSym],'triangle',tr.step*len*.95,.042);
    }
    idx++;
  }

  function setMode(m){
    if(mode===m&&timer)return;
    mode=m;idx=0;
    if(timer){clearInterval(timer);timer=null}
    if(!muted)timer=setInterval(tick,TRACKS[mode].step*1000);
  }

  function syncMute(){
    if(muted){
      if(timer){clearInterval(timer);timer=null}
    }else if(!timer){
      ensureAudio();
      timer=setInterval(tick,TRACKS[mode].step*1000);
    }
  }

  return{setMode,syncMute};
})();
