'use strict';
/* =====================================================================
   7. UI / HUD DINÂMICO (2 A 4 JOGADORES) & BOTÕES DE ATAQUE
   ===================================================================== */
const EC={},el=id=>EC[id]||(EC[id]=$(id));
const setT=(id,v)=>{const n=el(id);if(n&&n._t!==v){n._t=v;n.textContent=v}};
const setH=(id,v)=>{const n=el(id);if(n&&n._h!==v){n._h=v;n.innerHTML=v}};
const setC=(id,v)=>{const n=el(id);if(n&&n._c!==v){n._c=v;n.className=v}};
const setW=(id,w,col)=>{
  const n=el(id);if(!n)return;
  w=Math.round(w*2)/2;
  if(n._w!==w){n._w=w;n.style.width=w+'%'}
  if(col&&n._k!==col){n._k=col;n.style.background=col}
};

function rangeLabel(m){
  if(m.kind==='heal'||m.kind==='buff')return 'Suporte';
  if(m.kind==='dash')return 'Corpo-a-corpo';
  if(m.kind==='aoe')return 'Área curta';
  if(m.kind==='beam')return 'Longo alcance';
  return 'Médio alcance';
}

function buildHudBoxes(){
  const hudEl=$('battle-hud');
  hudEl.className='battle-hud'+(G.players.length>2?' multi':'');
  Object.keys(EC).forEach(k=>{if(k.startsWith('hud-'))delete EC[k]});
  hudEl.innerHTML=G.players.map(pl=>{
    const s=pl.slot;
    return `<div class="hud-box" id="hud-box-${s}" data-tgt="${s}" style="--pcol:${pl.color}">
      <div class="hud-main">
        <div class="hud-portrait-wrap">
          <img class="hud-portrait" id="hud-img-${s}" src="" alt="">
          <span class="p-tag" style="background:${pl.color}">${pl.name}</span>
        </div>
        <div class="hud-bars">
          <div class="hud-header">
            <span class="hud-pname" id="hud-name-${s}">---</span>
            <span class="hp-val" id="hud-hp-text-${s}">100/100</span>
          </div>
          <div class="bar-bg"><div class="bar-fill" id="hud-hp-bar-${s}" style="width:100%;background:var(--green)"></div></div>
          <div class="bar-bg stamina"><div class="bar-fill" id="hud-st-bar-${s}" style="width:100%;background:var(--blue)"></div></div>
        </div>
      </div>
      <div class="team-dots" id="hud-bench-${s}"></div>
    </div>`;
  }).join('');
  $('target-btn').style.display=G.players.length>2?'inline-block':'none';
}

const TYPE_ICON={normal:'⭐',fire:'🔥',water:'💧',electric:'⚡',grass:'🌿',ice:'❄️',fighting:'🥊',poison:'☠️',ground:'⛰️',flying:'🪶',psychic:'🔮',bug:'🐞',rock:'🪨',ghost:'👻',dragon:'🐉',dark:'🌑',steel:'⚙️',fairy:'✨'};

function buildMoves(p,e){
  G.hoveredMove=-1;
  for(let i=0;i<4;i++){delete EC['mv-'+i];delete EC['cd-'+i]}
  $('moves-panel').innerHTML=p.moves.map((m,i)=>{
    const x=m.kind==='heal'||m.kind==='buff'||!e?1:combatMult(m.type,e.data.types);
    const b=x===0?'<span class="eff-tag eff-immune">0x IMUNE</span>':x>1?`<span class="eff-tag eff-super">${x>=2?'4x':'2x'} EFETIVO</span>`:x<1?'<span class="eff-tag eff-weak">½ FRACO</span>':'';
    const c=tCol(m.type),tn=tName(m.type);
    return `<button class="move-btn" id="mv-${i}" data-mv="${i}" onmouseenter="G.hoveredMove=${i}" onmouseleave="G.hoveredMove=-1" style="--move-col:${c}">
      <i class="cd-bar" id="cd-${i}"></i>
      <span class="move-bg-icon">${TYPE_ICON[m.type]||'⚡'} <b>${tn}</b></span>
      <div class="move-top">
        <span class="move-name">${m.name}</span>
        <span class="move-key">[${i+1}]</span>
      </div>
      <div class="move-bottom">
        <span><span class="type-badge" style="background:${c}">${tn}</span> • ${rangeLabel(m)}</span>
        <span class="move-st">⚡${m.st} ${b}</span>
      </div>
    </button>`;
  }).join('');
}

const BALL_URL=leg=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${leg?'master-ball':'poke-ball'}.png`;
const pill=(i,idx,act,sw)=>`<div class="dot-pill${idx===act?' active':''}${i.hp<=0?' fainted':''}"${sw?` data-sw="${idx}"`:''}><img class="dot-ball" src="${BALL_URL(i.data.isLegendary)}" alt=""><span>${i.data.name}</span></div>`;

function hud(){
  const me=myPlayer(),p=myPoke();
  if(!me)return;
  const tgt=resolveTarget(me),e=activePoke(tgt);

  if(p){
    const key=p.data.id+'-'+(e?e.data.id:0);
    if(key!==G.pairKey){G.pairKey=key;buildMoves(p,e)}
  }else if(G.pairKey!=='eliminated'){
    G.pairKey='eliminated';
    G.hoveredMove=-1;
    $('moves-panel').innerHTML='<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:14px;font-weight:700">💀 Você foi eliminado — assistindo à batalha</div>';
  }

  for(const pl of G.players){
    const s=pl.slot,inst=activePoke(pl)||pl.team[pl.activeIdx]||pl.team[0];
    if(!inst)continue;
    const L=inst.data.isLegendary,pct=pl.eliminated?0:clamp((inst.hp/(inst.maxHp||1))*100,0,100);
    const isTgt=tgt&&tgt.slot===s&&s!==G.mySlot&&!pl.eliminated;
    setC(`hud-box-${s}`,'hud-box'+(L?' legendary-hud':'')+(isTgt?' targeted-hud':'')+(pl.eliminated?' eliminated-hud':''));
    const imgEl=el(`hud-img-${s}`);
    if(imgEl&&imgEl._id!==inst.data.id){
      imgEl._id=inst.data.id;
      imgEl.onerror=()=>{if(imgEl.src!==inst.data.artwork)imgEl.src=inst.data.artwork;else imgEl.onerror=null};
      imgEl.src=inst.data.homeSprite||inst.data.artwork;
    }
    const tags=(!pl.eliminated&&inst.status?`<span class="st-tag">[${inst.status}]</span>`:'')+(!pl.eliminated&&inst.confusedTimer>0?'<span class="st-tag" style="color:#fde047">[CNF]</span>':'');
    setH(`hud-name-${s}`,(L?'★ ':'')+inst.data.name+tags);
    setT(`hud-hp-text-${s}`,pl.eliminated?'ELIMINADO':`HP ${Math.ceil(inst.hp)}/${inst.maxHp}`);
    setW(`hud-hp-bar-${s}`,pct,pct>50?'var(--green)':pct>25?'var(--yellow)':'var(--red)');
    setW(`hud-st-bar-${s}`,pl.eliminated?0:inst.stamina/inst.maxStamina*100);
  }

  const bk=G.players.map(pl=>pl.slot+':'+pl.team.map(x=>x.data.id+(x.hp>0?'a':'f')).join()+pl.activeIdx).join('|');
  if(bk!==G.benchKey){
    G.benchKey=bk;
    for(const pl of G.players){
      const bEl=el(`hud-bench-${pl.slot}`);
      if(bEl)bEl.innerHTML=pl.team.map((x,i)=>pill(x,i,pl.activeIdx,pl.slot===G.mySlot?1:0)).join('');
    }
  }
  if(p){
    for(let i=0;i<4;i++){
      const m=p.moves[i],c=p.cooldowns[i];
      setW('cd-'+i,c>0?c/m.cd*100:0);
      setC('mv-'+i,'move-btn'+(c>0||p.stamina<m.st?' on-cd':''));
    }
  }
}

/* =====================================================================
   8. ENTRADA (TECLADO + MULTI-TOUCH + CLIQUE PARA TROCAR ALVO)
   ===================================================================== */
const KEYMV={Digit1:0,KeyZ:0,Digit2:1,KeyX:1,Digit3:2,KeyC:2,Digit4:3,KeyV:3};
const ACT={
  dash:()=>dashForPlayer(G.mySlot),
  swap:()=>cyclePlayerSlot(G.mySlot),
  target:()=>cycleTargetForPlayer(G.mySlot)
};

function bindInput(sig){
  const o={signal:sig};
  addEventListener('keydown',e=>{
    if(G.over)return;
    const c=e.code;
    if(c.startsWith('Arrow')||c==='Space'||c==='Tab')e.preventDefault();
    G.keys.add(c);
    if(e.repeat)return;
    if(c in KEYMV)useMoveForPlayer(G.mySlot,KEYMV[c]);
    else if(c==='Space')dashForPlayer(G.mySlot);
    else if(c==='KeyQ')cyclePlayerSlot(G.mySlot);
    else if(c==='Tab')cycleTargetForPlayer(G.mySlot);
  },o);
  addEventListener('keyup',e=>G.keys.delete(e.code),o);
  addEventListener('blur',()=>G.keys.clear(),o);
  document.addEventListener('visibilitychange',()=>{G.keys.clear();G.last=performance.now()},o);

  document.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-act],[data-mv],[data-sw],[data-tgt]');
    if(!b||G.over)return;
    e.preventDefault();
    const d=b.dataset;
    if(d.mv!==undefined)useMoveForPlayer(G.mySlot,+d.mv);
    else if(d.sw!==undefined)swapTo(G.mySlot,+d.sw);
    else if(d.tgt!==undefined&&+d.tgt!==G.mySlot){
      const me=myPlayer(),tPl=getPlayer(+d.tgt);
      if(me&&tPl&&!tPl.eliminated){
        me.targetSlot=+d.tgt;
        if(NET.active&&NET.role==='guest')NET.guestConn?.send({t:'inp',targetSlot:+d.tgt});
      }
    }else if(d.act)ACT[d.act]();
  },o);

  const jz=$('joy-zone'),jk=$('joy-knob');let jid=null;
  const upd=e=>{
    const r=jz.getBoundingClientRect(),mx=r.width*.33;
    let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    const d=Math.hypot(dx,dy);if(d>mx){dx*=mx/d;dy*=mx/d}
    jk.style.transform=`translate(${dx}px,${dy}px)`;G.joy.x=dx/mx;G.joy.y=dy/mx;
  };
  const rel=e=>{if(e.pointerId!==jid)return;jid=null;G.joy.x=G.joy.y=0;jk.style.transform=''};
  jz.addEventListener('pointerdown',e=>{if(jid!==null)return;e.preventDefault();jid=e.pointerId;jz.setPointerCapture(jid);upd(e)},o);
  jz.addEventListener('pointermove',e=>{if(e.pointerId===jid)upd(e)},o);
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>jz.addEventListener(n,rel,o));
}

/* =====================================================================
   9. CICLO DE VIDA DA PARTIDA (1v1, 4P FFA CPU & PvPvP ONLINE)
   ===================================================================== */
function frame(now){
  G.raf=requestAnimationFrame(frame);
  const dt=Math.min(.1,(now-G.last)/1000);G.last=now;G.rt=now/1000;
  if(G.hitStop>0)G.hitStop-=dt;
  else{
    G.acc+=dt;let n=0;
    while(G.acc>=STEP&&n<5&&!G.over){step(STEP);G.acc-=STEP;n++}
    if(n>=5)G.acc=0;
  }
  G.shake=Math.max(0,G.shake-60*dt);
  G.envTint=Math.max(0,G.envTint-1.4*dt);
  render(Math.min(1,G.acc/STEP));hud();
}

function stop(){
  cancelAnimationFrame(G.raf);G.raf=0;
  if(G.ctl){G.ctl.abort();G.ctl=null}
  G.timers.forEach(clearTimeout);G.timers.clear();
  G.keys.clear();G.joy.x=G.joy.y=0;$('joy-knob').style.transform='';
}

function endGame(winnerSlot,winnerName,fromNet=false){
  if(G.over)return;
  G.over=true;stop();
  if(NET.active&&NET.role==='host'&&!fromNet){
    broadcastNet({t:'end',winnerSlot,winnerName});
  }
  const iWon=winnerSlot===G.mySlot;
  const wPl=getPlayer(winnerSlot);
  const wPoke=activePoke(wPl)||wPl?.team?.find(x=>x.hp>0)||wPl?.team?.[0];
  let artEl=$('end-art');
  if(!artEl){
    artEl=document.createElement('img');
    artEl.id='end-art';
    $('end-title').parentNode.insertBefore(artEl,$('end-title'));
  }
  if(wPoke){artEl.src=wPoke.data.artwork;artEl.alt=wPoke.data.name;artEl.style.display='block'}
  else artEl.style.display='none';
  $('end-title').textContent=iWon?'🏆 VITÓRIA!':`💀 ${winnerName} VENCEU!`;
  $('end-desc').textContent=iWon
    ?'Você foi o último treinador de pé na arena!'
    :`${winnerName} derrotou todos os adversários na arena.`;
  $('modal-again').style.display=(!NET.active||NET.role==='host'||NET.guestConn)?'inline-block':'none';
  $('end-modal').style.display='flex';
}

function showBattleScreen(isBattle){
  $('end-modal').style.display='none';
  $('lobby-screen').style.display=isBattle?'none':'flex';
  $('battle-screen').style.display=isBattle?'flex':'none';
  BGM.setMode(isBattle?'battle':'lobby');
}

function resetArenaPlayers(playersList,mySlot){
  stop();showBattleScreen(true);
  G.players=playersList;
  G.slotMap={};
  G.players.forEach((pl,idx)=>{G.slotMap[pl.slot]=idx});
  G.mySlot=mySlot;
  G.proj.length=0;G.hitStop=G.shake=G.envTint=G.acc=0;
  G.pairKey=G.benchKey='';G.over=false;G.lastSentJoy='';G.hoveredMove=-1;G.mouseX=480;G.mouseY=270;
  PART.forEach(p=>p.a=0);VFX.forEach(v=>v.a=0);TXT.forEach(t=>t.a=0);
  buildHudBoxes();
  G.ctl=new AbortController();bindInput(G.ctl.signal);
  G.last=performance.now();G.raf=requestAnimationFrame(frame);
}

function pickRandomEnemyTeam(excludeIds,allowLeg){
  const leg=POKEDEX.filter(p=>p.isLegendary&&!excludeIds.has(p.id));
  const norm=POKEDEX.filter(p=>!p.isLegendary&&!excludeIds.has(p.id));
  const picks=[];
  if(allowLeg&&leg.length)picks.push(leg[Math.floor(Math.random()*leg.length)]);
  while(picks.length<3){
    const c=norm[Math.floor(Math.random()*norm.length)];
    if(!picks.includes(c))picks.push(c);
  }
  return picks;
}

async function startBattle(ffaCount=2){
  if(selectedTeam.length!==3)return;
  NET.active=false;updateLobbyUI();
  G.lastMode=ffaCount;
  buildArenaBg(resolveArenaId());
  const hasLeg=selectedTeam.some(p=>p.isLegendary);
  const taken=new Set(selectedTeam.map(p=>p.id));
  const enemyTeams=[];
  for(let s=1;s<ffaCount;s++){
    const ePicks=pickRandomEnemyTeam(taken,hasLeg);
    ePicks.forEach(p=>taken.add(p.id));
    enemyTeams.push(ePicks);
  }
  const allIds=[...selectedTeam,...enemyTeams.flat()].map(p=>p.id);
  await Promise.race([Promise.all(allIds.map(fetchOfficialPokemonKit)),new Promise(r=>setTimeout(r,850))]);

  const players=[{
    slot:0,name:'P1',color:SLOT_COLORS[0],isCpu:false,
    team:selectedTeam.map(p=>buildCombatInstance(p,0,KIT_CACHE.get(p.id))),
    activeIdx:0,ent:mkEnt(SLOT_SPAWNS[0].x,ffaCount===2?270:SLOT_SPAWNS[0].y,1),
    targetSlot:1,eliminated:false
  }];

  enemyTeams.forEach((ePicks,idx)=>{
    const s=idx+1,sp=SLOT_SPAWNS[s];
    players.push({
      slot:s,name:`CPU ${s}`,color:SLOT_COLORS[s],isCpu:true,
      team:ePicks.map(p=>buildCombatInstance(p,s,KIT_CACHE.get(p.id))),
      activeIdx:0,ent:mkEnt(sp.x,ffaCount===2?270:sp.y,sp.fx),
      targetSlot:0,eliminated:false
    });
  });
  resetArenaPlayers(players,0);
}

function launchOnlineMatchFromRoster(participants,arenaId,kits=null){
  NET.active=true;
  NET.inputs={};
  if(kits){
    for(const [id,kit] of Object.entries(kits)){
      if(kit)KIT_CACHE.set(+id,kit);
    }
  }
  buildArenaBg(resolveArenaId(arenaId));
  const is2P=participants.length===2;
  const players=participants.map((part,idx)=>{
    const sp=SLOT_SPAWNS[idx]||SLOT_SPAWNS[0];
    const teamData=part.teamIds.map(id=>DEX_BY_ID.get(id)||POKEDEX[0]);
    const defaultTgt=participants[(idx+1)%participants.length].slot;
    return{
      slot:part.slot,
      name:part.name,
      color:SLOT_COLORS[part.slot]||'#fff',
      isCpu:false,
      team:teamData.map(d=>buildCombatInstance(d,part.slot,kits?.[d.id]||KIT_CACHE.get(d.id))),
      activeIdx:0,
      ent:mkEnt(sp.x,is2P?270:sp.y,sp.fx),
      targetSlot:defaultTgt,
      eliminated:false
    };
  });
  resetArenaPlayers(players,NET.mySlot);
}

function requestRematch(){
  if(!NET.active){startBattle(G.lastMode||2);return}
  if(NET.role==='host'){
    NET.roster.forEach(r=>{
      if(r.slot===0){r.ready=true;r.teamIds=selectedTeam.map(p=>p.id)}
      else if(r.teamIds&&r.teamIds.length===3)r.ready=true;
    });
    tryStartOnlineMatch(true);
  }else if(NET.guestConn){
    NET.guestConn.send({t:'rematch'});
    $('end-desc').textContent='Solicitando revanche ao líder da sala...';
  }
}

function toBuilder(){
  const wasInProgress=!G.over&&NET.active;
  G.over=true;stop();
  NET.active=false;
  if(wasInProgress)leaveRoom(false);
  else updateLobbyUI();
  showBattleScreen(false);
}

/* =====================================================================
   10. MONTAGEM DE TIME (POKÉDEX 493)
   ===================================================================== */
let selectedTeam=[];

function renderSlots(){
  $('team-slots').innerHTML=[0,1,2].map(i=>{
    const p=selectedTeam[i];
    return p?`<div class="slot filled${p.isLegendary?' legendary-slot':''}"><img src="${p.artwork}" alt="${p.name}"><div class="slot-info"><div style="font-weight:800">${p.isLegendary?'★ ':''}${p.name}</div><div style="color:var(--muted);font-size:.68rem">${p.types.map(tName).join('/')}</div></div><button class="slot-remove" data-i="${i}">×</button></div>`
      :`<div class="slot"><img class="slot-empty-ball" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt=""><div style="color:var(--muted);font-size:.76rem;flex:1;text-align:center">Slot ${i+1}</div></div>`;
  }).join('');
  const ok=selectedTeam.length===3;
  $('start-btn').disabled=!ok;
  $('start-ffa-cpu-btn').disabled=!ok;
  if(NET.role&&!ok){
    const me=NET.roster.find(r=>r.slot===NET.mySlot);
    if(me&&me.ready){
      if(NET.role==='host'){me.ready=false;syncRosterToGuests()}
      else NET.guestConn?.send({t:'unready'});
    }
  }
  updateLobbyUI();
}
function markSelected(){
  $('dex-grid').querySelectorAll('.poke-card').forEach(c=>c.classList.toggle('selected',selectedTeam.some(s=>s.id===+c.dataset.id)));
}
function renderDex(){
  const q=$('search-input').value.toLowerCase().trim(),gen=$('gen-filter').value,ty=$('type-filter').value;
  $('dex-grid').innerHTML=POKEDEX.filter(p=>
    !(gen!=='all'&&gen!=='leg'&&p.gen!==+gen)&&!(gen==='leg'&&!p.isLegendary)&&!(ty!=='all'&&!p.types.includes(ty))&&
    (!q||p.name.toLowerCase().includes(q)||String(p.id).padStart(3,'0').includes(q))
  ).map(p=>{
    const c1=tCol(p.types[0]),c2=tCol(p.types[1]||p.types[0]);
    const st=p.baseStats,hpW=clamp(Math.round(st.hp/160*100),12,100),atkW=clamp(Math.round(Math.max(st.atk,st.spa)/155*100),12,100),speW=clamp(Math.round(st.spe/140*100),12,100);
    return `<div class="poke-card${p.isLegendary?' legendary':''}" data-id="${p.id}" style="--c1:${c1};--c2:${c2};background:linear-gradient(145deg,${c1}44 0%,#0f172a 65%,${c2}33 100%)"><svg class="card-wm" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="44" stroke="#fff" stroke-width="6"/><path d="M6 50h30m28 0h30" stroke="#fff" stroke-width="6"/><circle cx="50" cy="50" r="14" stroke="#fff" stroke-width="6"/></svg><span class="dex-num">#${String(p.id).padStart(3,'0')}</span>${p.isLegendary?'<span class="leg-badge">★ LENDÁRIO</span>':''}<img src="${p.artwork}" loading="lazy" alt="${p.name}"><div class="poke-name">${p.name}</div><div class="types">${p.types.map(t=>`<span class="type-badge" style="background:${tCol(t)}">${tName(t)}</span>`).join('')}</div><div class="card-stats"><div class="cstat"><span>HP</span><div class="cstat-bg"><div class="cstat-fill" style="width:${hpW}%;background:#22c55e"></div></div></div><div class="cstat"><span>ATK</span><div class="cstat-bg"><div class="cstat-fill" style="width:${atkW}%;background:#f97316"></div></div></div><div class="cstat"><span>VEL</span><div class="cstat-bg"><div class="cstat-fill" style="width:${speW}%;background:#38bdf8"></div></div></div></div></div>`;
  }).join('');
  markSelected();
}
function toggleSelect(id){
  const i=selectedTeam.findIndex(p=>p.id===id);
  if(i>=0)selectedTeam.splice(i,1);
  else{if(selectedTeam.length>=3)return;const p=DEX_BY_ID.get(id);if(p){selectedTeam.push(p);playCry(id,'enter');fetchOfficialPokemonKit(id)}}
  tone(520,'triangle',.07,.06);renderSlots();markSelected();
}
function randomTeam(withLeg){
  const legs=POKEDEX.filter(p=>p.isLegendary),norm=POKEDEX.filter(p=>!p.isLegendary);
  if(!norm.length)return;
  selectedTeam=withLeg?[legs[Math.floor(Math.random()*legs.length)]]:[];
  while(selectedTeam.length<3){const c=norm[Math.floor(Math.random()*norm.length)];if(!selectedTeam.includes(c))selectedTeam.push(c)}
  selectedTeam.forEach(p=>fetchOfficialPokemonKit(p.id));
  if(NET.role){
    const me=NET.roster.find(r=>r.slot===NET.mySlot);
    if(me&&me.ready){
      if(NET.role==='host'){me.ready=false;syncRosterToGuests()}
      else NET.guestConn?.send({t:'unready'});
    }
  }
  renderSlots();markSelected();
}

function toggleMute(){
  muted=!muted;
  $('mute-btn').textContent=muted?'🔇 Som: OFF':'🔊 Som: ON';
  $('mute-battle-btn').textContent=muted?'🔇':'🔊';
  BGM.syncMute();
}

(function init(){
  Object.keys(TYPES).forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=`Tipo: ${tName(t)}`;$('type-filter').appendChild(o)});
  $('search-input').addEventListener('input',renderDex);
  $('gen-filter').addEventListener('change',renderDex);
  $('type-filter').addEventListener('change',renderDex);
  $('dex-grid').addEventListener('click',e=>{const c=e.target.closest('.poke-card');if(c)toggleSelect(+c.dataset.id)});
  $('arena-picker').addEventListener('click',e=>{
    const b=e.target.closest('.arena-pill');if(!b)return;
    selectedArena=b.dataset.arena;
    $('arena-picker').querySelectorAll('.arena-pill').forEach(p=>p.classList.toggle('active',p===b));
    tone(580,'triangle',.06,.05);
  });
  $('team-slots').addEventListener('click',e=>{const b=e.target.closest('.slot-remove');if(b){selectedTeam.splice(+b.dataset.i,1);renderSlots();markSelected()}});
  $('rnd-btn').addEventListener('click',()=>randomTeam(false));
  $('rndleg-btn').addEventListener('click',()=>randomTeam(true));
  $('start-btn').addEventListener('click',()=>startBattle(2));
  $('start-ffa-cpu-btn').addEventListener('click',()=>startBattle(4));
  $('modal-again').addEventListener('click',requestRematch);
  $('modal-builder').addEventListener('click',toBuilder);
  $('back-btn').addEventListener('click',toBuilder);
  $('mute-btn').addEventListener('click',toggleMute);
  $('mute-battle-btn').addEventListener('click',toggleMute);

  $('create-room-btn').addEventListener('click',createRoom);
  $('join-room-btn').addEventListener('click',joinRoom);
  $('pvp-ready-btn').addEventListener('click',toggleReady);
  $('pvp-force-start-btn').addEventListener('click',()=>tryStartOnlineMatch(true));
  $('leave-room-btn').addEventListener('click',()=>leaveRoom(false));
  $('copy-code-btn').addEventListener('click',()=>{
    if(!NET.roomCode)return;
    navigator.clipboard?.writeText(NET.roomCode);
    const b=$('copy-code-btn');b.textContent='✔ Copiado!';setTimeout(()=>b.textContent='📋 Copiar',1500);
  });

  const unlockBgm=()=>{if(!muted){ensureAudio();BGM.setMode($('battle-screen').style.display==='flex'?'battle':'lobby')}};
  ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,unlockBgm,{once:true}));
  renderSlots();renderDex();
})();
