'use strict';
/* =====================================================================
   4. REDE PvP & PvPvP ONLINE (PEERJS POR CÓDIGO — 2 A 4 JOGADORES)
   ===================================================================== */
const PEER_CFG={
  config:{
    iceServers:[
      {urls:'stun:stun.l.google.com:19302'},
      {urls:'stun:stun1.l.google.com:19302'},
      {urls:'stun:stun2.l.google.com:19302'},
      {urls:'stun:stun3.l.google.com:19302'},
      {urls:'stun:stun4.l.google.com:19302'}
    ],
    iceCandidatePoolSize:4
  }
};

const SLOT_COLORS=['#38bdf8','#f87171','#4ade80','#facc15'];
const SLOT_SPAWNS=[
  {x:180,y:170,fx:1},
  {x:780,y:170,fx:-1},
  {x:180,y:380,fx:1},
  {x:780,y:380,fx:-1}
];

const NET={
  active:false,
  role:null,       // 'host' | 'guest'
  peer:null,
  roomCode:'',
  mySlot:0,
  conns:new Map(), // host: peerId -> {conn, slot}
  guestConn:null,  // guest: DataConnection to host
  roster:[],       // [{slot, name, ready, teamIds, isHost, peerId}]
  inputs:{},       // host: slot -> {x, y}
  lastSync:0
};

function genRoomCode(){
  const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s='';for(let i=0;i<5;i++)s+=chars[Math.floor(Math.random()*chars.length)];
  return s;
}

function setPvpStatus(msg,color='#93c5fd'){
  const el=$('pvp-status');el.textContent=msg;el.style.color=color;
}

function broadcastNet(payload){
  if(NET.role==='host'){
    for(const entry of NET.conns.values()){
      if(entry.conn&&entry.conn.open)entry.conn.send(payload);
    }
  }else if(NET.guestConn&&NET.guestConn.open){
    NET.guestConn.send(payload);
  }
}

function renderRoster(){
  const el=$('pvp-roster');
  if(!NET.role){el.style.display='none';return}
  el.style.display='flex';
  el.innerHTML=NET.roster.map(r=>{
    const col=SLOT_COLORS[r.slot]||'#fff';
    const me=r.slot===NET.mySlot?' (Você)':'';
    const st=r.ready?'✅ Pronto':'⏳ Escolhendo...';
    return `<div class="roster-pill${r.ready?' ready':''}" style="border-left:4px solid ${col}">
      <span style="color:${col};font-weight:900">P${r.slot+1}${me}</span>
      <span>${st}</span>
    </div>`;
  }).join('')+(NET.roster.length<4?`<div class="roster-pill" style="opacity:.55">+ Vaga livre (${4-NET.roster.length} restante${4-NET.roster.length>1?'s':''})</div>`:'');
}

function updateLobbyUI(){
  const inRoom=!!NET.role;
  $('pvp-controls').style.display=inRoom?'none':'flex';
  $('pvp-lobby').style.display=inRoom?'flex':'none';
  if(inRoom){
    $('room-code-display').textContent='SALA: '+NET.roomCode;
    const me=NET.roster.find(r=>r.slot===NET.mySlot);
    const rBtn=$('pvp-ready-btn');
    rBtn.disabled=selectedTeam.length!==3||(NET.role==='guest'&&!NET.guestConn);
    rBtn.textContent=me&&me.ready?'⏳ Aguardando...':'✅ Pronto!';
    const fBtn=$('pvp-force-start-btn');
    const readyCount=NET.roster.filter(r=>r.ready&&r.teamIds&&r.teamIds.length===3).length;
    if(NET.role==='host'&&readyCount>=2){
      fBtn.style.display='inline-block';
      fBtn.textContent=`🚀 Iniciar (${readyCount}P)`;
    }else{
      fBtn.style.display='none';
    }
  }
  renderRoster();
}

function leaveRoom(silent=false){
  if(NET.joinTimer){clearTimeout(NET.joinTimer);NET.joinTimer=null}
  if(NET.guestConn){try{NET.guestConn.close()}catch(e){}NET.guestConn=null}
  for(const entry of NET.conns.values()){try{entry.conn.close()}catch(e){}}
  NET.conns.clear();
  if(NET.peer){try{NET.peer.destroy()}catch(e){}NET.peer=null}
  NET.active=false;NET.role=null;NET.roomCode='';NET.mySlot=0;NET.roster=[];NET.inputs={};
  updateLobbyUI();
  if(!silent)setPvpStatus('Crie uma sala para até 4 jogadores (você + 3 amigos) ou entre com o código.');
}

function syncRosterToGuests(){
  if(NET.role!=='host')return;
  broadcastNet({t:'roster',roster:NET.roster});
  updateLobbyUI();
}

function createRoom(){
  if(typeof Peer==='undefined'){setPvpStatus('Erro: biblioteca PeerJS não carregou.','#f87171');return}
  leaveRoom(true);
  const code=genRoomCode();
  NET.role='host';NET.roomCode=code;NET.mySlot=0;
  NET.roster=[{slot:0,ready:false,teamIds:null,isHost:true,peerId:'host'}];
  setPvpStatus('Criando sala '+code+' (até 4 jogadores)...','#fbbf24');
  updateLobbyUI();

  const peer=new Peer('pkm-clean-'+code,PEER_CFG);
  NET.peer=peer;
  peer.on('open',()=>{
    setPvpStatus('Sala '+code+' criada! Passe o código para até 3 amigos.','#4ade80');
  });
  peer.on('connection',conn=>{
    const sendAndClose=msg=>{
      const fn=()=>{try{conn.send(msg)}catch(e){}setTimeout(()=>{try{conn.close()}catch(e){}},200)};
      if(conn.open)fn();else conn.on('open',fn);
    };
    if(!G.over){sendAndClose({t:'in_progress'});return}

    // Remove conexões antigas do mesmo peer ou zumbis (failed/closed) antes de checar lotação
    if(NET.conns.has(conn.peer)){
      const old=NET.conns.get(conn.peer);
      try{old.conn.close()}catch(e){}
      NET.conns.delete(conn.peer);
      NET.roster=NET.roster.filter(r=>r.peerId!==conn.peer);
    }
    for(const [pid,entry] of NET.conns.entries()){
      const st=entry.conn?.peerConnection?.iceConnectionState;
      if(st==='failed'||st==='closed'){
        try{entry.conn.close()}catch(e){}
        NET.conns.delete(pid);
        delete NET.inputs[entry.slot];
        NET.roster=NET.roster.filter(r=>r.peerId!==pid);
      }
    }

    if(NET.roster.length>=4){sendAndClose({t:'full'});return}
    const usedSlots=new Set(NET.roster.map(r=>r.slot));
    let slot=1;while(usedSlots.has(slot))slot++;
    NET.conns.set(conn.peer,{conn,slot});
    NET.inputs[slot]={x:0,y:0};
    NET.roster.push({slot,ready:false,teamIds:null,isHost:false,peerId:conn.peer});
    NET.roster.sort((a,b)=>a.slot-b.slot);
    setupHostConn(conn,slot);
  });
  peer.on('error',err=>{
    setPvpStatus('Erro de rede ('+err.type+'). Tente novamente.','#f87171');
    leaveRoom(true);
  });
}

function setupHostConn(conn,slot){
  let welcomed=false;
  const onOpen=()=>{
    if(welcomed)return;
    welcomed=true;
    conn.send({t:'welcome',slot,roster:NET.roster});
    syncRosterToGuests();
    setPvpStatus(`P${slot+1} entrou na sala! (${NET.roster.length}/4 jogadores conectados)`,'#4ade80');
  };
  if(conn.open)onOpen();
  else conn.on('open',onOpen);

  conn.on('data',msg=>{
    if(!msg||typeof msg!=='object')return;
    if(msg.t==='hello'){
      conn.send({t:'welcome',slot,roster:NET.roster});
      syncRosterToGuests();
      return;
    }
    const entry=NET.roster.find(r=>r.slot===slot);
    if(msg.t==='ready'&&entry){
      entry.ready=true;
      entry.teamIds=msg.team;
      syncRosterToGuests();
      tryStartOnlineMatch();
    }else if(msg.t==='unready'&&entry){
      entry.ready=false;
      syncRosterToGuests();
    }else if(msg.t==='rematch'&&entry){
      entry.ready=true;
      syncRosterToGuests();
      tryStartOnlineMatch();
    }else if(msg.t==='inp'&&!G.over){
      const pl=getPlayer(slot);
      if(!pl||pl.eliminated)return;
      if(msg.aim!==undefined&&Number.isFinite(msg.aim)){
        pl.aimAngle=msg.aim;
        pl.ent.fx=Math.cos(msg.aim);pl.ent.fy=Math.sin(msg.aim);
      }
      if(msg.jx!==undefined){NET.inputs[slot]={x:clamp(msg.jx,-1,1),y:clamp(msg.jy,-1,1)}}
      if(msg.move!==undefined)useMoveForPlayer(slot,msg.move);
      if(msg.dash)dashForPlayer(slot);
      if(msg.swap!==undefined)swapTo(slot,msg.swap);
      if(msg.cycle)cyclePlayerSlot(slot);
      if(msg.target)cycleTargetForPlayer(slot);
      if(msg.targetSlot!==undefined){
        const tgtPl=getPlayer(msg.targetSlot);
        if(tgtPl&&!tgtPl.eliminated&&msg.targetSlot!==slot)pl.targetSlot=msg.targetSlot;
      }
    }
  });
  conn.on('close',()=>{
    NET.conns.delete(conn.peer);
    delete NET.inputs[slot];
    NET.roster=NET.roster.filter(r=>r.slot!==slot);
    const pl=getPlayer(slot);
    if(!G.over&&pl){
      pl.team.forEach(p=>p.hp=0);
      pl.eliminated=true;
      checkBattleWinner();
    }
    syncRosterToGuests();
    setPvpStatus(`P${slot+1} saiu da sala. (${NET.roster.length}/4 jogadores)`,'#fca5a5');
  });
}

function joinRoom(){
  if(typeof Peer==='undefined'){setPvpStatus('Erro: biblioteca PeerJS não carregou.','#f87171');return}
  const code=$('join-code-input').value.trim().toUpperCase();
  if(code.length<5){setPvpStatus('Digite o código de 5 letras da sala.','#fbbf24');return}
  leaveRoom(true);
  NET.role='guest';NET.roomCode=code;
  setPvpStatus('Conectando à sala '+code+'...','#fbbf24');
  updateLobbyUI();

  NET.joinTimer=setTimeout(()=>{
    if(NET.role==='guest'&&!NET.guestConn?.open){
      setPvpStatus('Tempo esgotado ao conectar na sala '+code+'. Tente entrar novamente.','#f87171');
      leaveRoom(true);
    }
  },12000);

  const peer=new Peer(PEER_CFG);
  NET.peer=peer;
  peer.on('open',()=>{
    const conn=peer.connect('pkm-clean-'+code,{reliable:true});
    NET.guestConn=conn;
    setupGuestConn(conn);
  });
  peer.on('error',err=>{
    setPvpStatus('Sala não encontrada ('+err.type+').','#f87171');
    leaveRoom(true);
  });
}

function setupGuestConn(conn){
  const sendHello=()=>{try{conn.send({t:'hello'})}catch(e){}};
  if(conn.open)sendHello();
  else conn.on('open',sendHello);
  conn.on('error',()=>{
    setPvpStatus('Falha na conexão WebRTC com o líder da sala.','#f87171');
    leaveRoom(true);
  });
  conn.on('data',msg=>{
    if(!msg||typeof msg!=='object')return;
    if(msg.t==='in_progress'){
      alert('A partida já está em andamento. Aguarde terminar.');
      leaveRoom(false);
    }else if(msg.t==='full'){
      alert('A sala já está cheia (máximo 4 jogadores).');
      leaveRoom(false);
    }else if(msg.t==='welcome'){
      if(NET.joinTimer){clearTimeout(NET.joinTimer);NET.joinTimer=null}
      NET.mySlot=msg.slot;
      NET.roster=msg.roster;
      setPvpStatus(`Conectado como P${NET.mySlot+1}! Escolha 3 Pokémon e clique em "Pronto!".`,'#4ade80');
      updateLobbyUI();
    }else if(msg.t==='roster'){
      NET.roster=msg.roster;
      updateLobbyUI();
    }else if(msg.t==='start'){
      launchOnlineMatchFromRoster(msg.participants,msg.arena,msg.kits);
    }else if(msg.t==='state'&&!G.over){
      applyHostSnapshot(msg);
    }else if(msg.t==='fx'&&!G.over){
      if(msg.b)burst(msg.b[0],msg.b[1],msg.b[2],msg.b[3],msg.b[4]||140,true,msg.b[5]||{});
      if(msg.x)txt(msg.x[0],msg.x[1],msg.x[2],msg.x[3],msg.x[4],true);
      if(msg.tn)tone(...msg.tn);
      if(msg.sh)G.shake=Math.min(22,G.shake+msg.sh);
      if(msg.env){G.envTint=msg.env[0];G.envColor=msg.env[1];}
      if(msg.v){
        const [k,vx,vy,vc,vdur,vopts]=msg.v;
        addVfx(k,vx,vy,vc,vdur,vopts||{},true);
      }
    }else if(msg.t==='end'){
      endGame(msg.winnerSlot,msg.winnerName,true);
    }
  });
  conn.on('close',()=>{
    if(!G.over){
      alert('O líder da sala encerrou a conexão.');
      toBuilder();
    }else{
      $('modal-again').style.display='none';
      $('end-desc').textContent='O líder da sala encerrou a conexão.';
    }
    leaveRoom(true);
    setPvpStatus('Conexão encerrada.','#fca5a5');
  });
}

function toggleReady(){
  if(selectedTeam.length!==3)return;
  if(NET.role==='host'){
    const me=NET.roster.find(r=>r.slot===0);
    if(!me)return;
    me.ready=!me.ready;
    me.teamIds=me.ready?selectedTeam.map(p=>p.id):null;
    syncRosterToGuests();
    if(me.ready){
      setPvpStatus('Você está pronto! Aguardando amigos...','#4ade80');
      tryStartOnlineMatch();
    }else{
      setPvpStatus('Escolha seus 3 Pokémon e clique em Pronto.','#93c5fd');
    }
  }else if(NET.role==='guest'&&NET.guestConn){
    const me=NET.roster.find(r=>r.slot===NET.mySlot);
    const nextReady=!(me&&me.ready);
    if(nextReady){
      NET.guestConn.send({t:'ready',team:selectedTeam.map(p=>p.id)});
      setPvpStatus('Pronto! Aguardando início da partida...','#4ade80');
    }else{
      NET.guestConn.send({t:'unready'});
      setPvpStatus('Escolha seus 3 Pokémon e clique em Pronto.','#93c5fd');
    }
  }
}

async function tryStartOnlineMatch(force=false){
  if(NET.role!=='host')return;
  const readyPlayers=NET.roster.filter(r=>r.ready&&r.teamIds&&r.teamIds.length===3);
  if(readyPlayers.length<2)return;
  if(!force&&readyPlayers.length<NET.roster.length)return;

  const participants=readyPlayers.map((r,idx)=>({
    slot:r.slot,
    spawnIdx:idx,
    name:`P${r.slot+1}`,
    teamIds:r.teamIds
  }));
  const allIds=[...new Set(participants.flatMap(p=>p.teamIds))];
  await Promise.race([Promise.all(allIds.map(fetchOfficialPokemonKit)),new Promise(r=>setTimeout(r,2600))]);
  const kits={};
  allIds.forEach(id=>{const k=KIT_CACHE.get(id);if(k)kits[id]=k});
  const arena=resolveArenaId();
  NET.roster.forEach(r=>r.ready=false);
  syncRosterToGuests();
  broadcastNet({t:'start',participants,arena,kits});
  launchOnlineMatchFromRoster(participants,arena,kits);
}
