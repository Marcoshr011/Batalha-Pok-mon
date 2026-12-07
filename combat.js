'use strict';
/* =====================================================================
   5. MOTOR DE COMBATE MULTI-JOGADOR (2 A 4 JOGADORES / PvP & PvPvP)
   ===================================================================== */
const STEP=1/60,W=960,H=540;

function segDist2(ax,ay,bx,by,px,py){
  const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0,cx=ax+dx*t-px,cy=ay+dy*t-py;
  return cx*cx+cy*cy;
}

function generateMoveset(poke){
  const [t1,t2=t1]=poke.types,phys=poke.baseStats.atk>=poke.baseStats.spa,cat=phys?'phy':'spe';
  const m1={...POOL[t1][0],type:t1,cat};
  const m2=SIGNATURE[poke.id]?{...SIGNATURE[poke.id]}:{...POOL[t2][1],type:t2,cat};
  const all=Object.keys(CHART);let worst='normal',wm=1;
  for(const a of all){const m=rawMult(a,poke.types);if(m>wm){wm=m;worst=a}}
  const cover=all.find(t=>t!==t1&&t!==t2&&(CHART[t]?.[worst]||1)>=2)||'normal';
  const cBase=POOL[cover][1];
  const m3={name:cBase.name,type:cover,cat,pwr:76,cd:2.1,st:23,kind:cBase.kind,range:cBase.range,status:cBase.status,chance:cBase.chance||0};
  const m4={...POOL[t1][2],type:t1};
  return [m1,m2,m3,m4];
}

// Balanceamento calibrado: curva de HP e defesas mais equilibrada para lutas táticas e dinâmicas
function buildCombatInstance(d,ownerSlot,kit=null){
  const k=kit||KIT_CACHE.get(d.id);
  const s=d.baseStats,L=d.isLegendary;
  const lb=L?1.14:1;
  const maxHp=Math.round((270+s.hp*2.05)*(L?1.14:1));
  const ms=L?120:100;
  const hm=k?.heightMeters||getCachedHeightMeters(d.id)||(L?2.5:1.2);
  const inst={data:d,ownerSlot,ability:k?.ability||null,heightMeters:hm,hp:maxHp,maxHp,stamina:ms,maxStamina:ms,stDelay:0,
    atk:Math.round((48+s.atk*.82)*lb),def:Math.round((48+s.def*.82)*lb),
    spa:Math.round((48+s.spa*.82)*lb),spd:Math.round((48+s.spd*.82)*lb),
    speed:Math.min(305,Math.max(160,150+s.spe*1.12*(L?1.05:1))),
    moves:k?.moves?.length?buildOfficialMoveset(d,k.moves):generateMoveset(d),cooldowns:[0,0,0,0],
    status:null,statusTimer:0,confusedTimer:0,stunTimer:0,confAng:0,buffTimer:0,invulnTimer:0,dashTimer:0};
  if(!getCachedHeightMeters(d.id))fetchOfficialHeightMeters(d.id).then(h=>{inst.heightMeters=h});
  return inst;
}

const mkEnt=(x,y,fx)=>({x,y,px:x,py:y,r:28,fx,fy:0,dx:0,dy:0,lx:fx,ly:0,atkT:0,atkCat:'phy',ax:0,ay:0,rx:0,ry:0,flash:0,
  ti:0,tr:Array.from({length:10},()=>({x:0,y:0,t:0})),aiT:0,strafe:1,dashCd:0,swapCd:0,pf:null});

const G={
  players:[],     // [{slot, name, color, isCpu, team, activeIdx, ent, targetSlot, eliminated}]
  slotMap:{},     // slot -> index in G.players
  mySlot:0,
  proj:[],over:true,
  hitStop:0,shake:0,envTint:0,envColor:'#000',acc:0,last:0,rt:0,raf:0,
  ctl:null,timers:new Set(),keys:new Set(),joy:{x:0,y:0},
  pairKey:'',benchKey:'',lastSentJoy:'',hoveredMove:-1,_lastPlayersRef:null,mouseX:480,mouseY:270
};

const PN=450,PART=Array.from({length:PN},()=>({a:0,x:0,y:0,vx:0,vy:0,l:0,ml:1,c:'',sz:5,sh:0,g:0}));
const VN=72,VFX=Array.from({length:VN},()=>({a:0,k:'',x:0,y:0,x2:0,y2:0,ang:0,r:0,l:0,ml:1,c:'',c2:'#fff',tp:'normal',mv:''}));
const TN=28,TXT=Array.from({length:TN},()=>({a:0,x:0,y:0,l:0,t:'',c:'',s:16}));

function addVfx(k,x,y,c,dur=.32,opts={},fromNet=false){
  if(k==='cry'){if(fromNet&&opts?.id)playCry(opts.id,opts.md||'enter');return}
  const v=VFX.find(q=>!q.a)||VFX[0];
  Object.assign(v,{a:1,k,x,y,x2:opts.x2??x,y2:opts.y2??y,ang:opts.ang||0,r:opts.r||40,l:dur,ml:dur,c,c2:opts.c2||'#ffffff',tp:opts.tp||'normal',mv:opts.mv||''});
  if(!fromNet)netFx({v:[k,x,y,c,dur,opts]});
}

function netFx(payload){
  if(NET.active&&NET.role==='host')broadcastNet({t:'fx',...payload});
}
function netCry(pokeId,mode='enter'){
  playCry(pokeId,mode);
  netFx({v:['cry',0,0,'#000',.01,{id:pokeId,md:mode}]});
}
function burst(x,y,c,n=12,sp=140,fromNet=false,opts={}){
  let k=0;
  for(let i=0;i<PN&&k<n;i++){
    const p=PART[i];if(p.a)continue;
    const an=opts.ang!==undefined?(opts.ang+(Math.random()-.5)*(opts.spread||1.2)):(Math.PI*2*k/n+Math.random()*.45);
    const v=(opts.minSp||55)+Math.random()*sp;
    const life=(opts.life||.45)+Math.random()*.25;
    p.a=1;p.x=x;p.y=y;p.vx=Math.cos(an)*v;p.vy=Math.sin(an)*v;
    p.l=life;p.ml=life;p.c=c;p.sz=opts.sz||(3.5+Math.random()*3.5);p.sh=opts.sh||0;p.g=opts.g||0;k++;
  }
  if(!fromNet)netFx({b:[x,y,c,n,sp,opts]});
}
function txt(x,y,t,c='#fff',s=16,fromNet=false){
  const o=TXT.find(q=>!q.a)||TXT[0];o.a=1;o.x=x;o.y=y;o.l=1;o.t=t;o.c=c;o.s=s;
  if(!fromNet)netFx({x:[x,y,t,c,s]});
}
function netTone(freq,type='square',dur=.12,vol=.08,slide=null){
  tone(freq,type,dur,vol,slide);
  netFx({tn:[freq,type,dur,vol,slide]});
}

const getPlayer=slot=>G.players[G.slotMap[slot]];
const activePoke=pl=>pl&&!pl.eliminated?pl.team[pl.activeIdx]:null;
const myPlayer=()=>getPlayer(G.mySlot);
const myPoke=()=>activePoke(myPlayer());

function resolveTarget(pl){
  if(!pl)return null;
  let tgt=getPlayer(pl.targetSlot);
  if(tgt&&!tgt.eliminated&&tgt.slot!==pl.slot&&activePoke(tgt)?.hp>0)return tgt;
  // Escolhe o oponente vivo mais próximo
  let best=null,bd=1e9;
  for(const o of G.players){
    if(o.slot===pl.slot||o.eliminated)continue;
    const op=activePoke(o);
    if(!op||op.hp<=0)continue;
    const d=Math.hypot(o.ent.x-pl.ent.x,o.ent.y-pl.ent.y);
    if(d<bd){bd=d;best=o}
  }
  if(best)pl.targetSlot=best.slot;
  return best;
}

function cycleTargetForPlayer(slot){
  if(NET.active&&NET.role==='guest'&&slot===G.mySlot){
    NET.guestConn?.send({t:'inp',target:1});
    return;
  }
  const pl=getPlayer(slot);if(!pl)return;
  const alive=G.players.filter(o=>o.slot!==slot&&!o.eliminated&&activePoke(o)?.hp>0);
  if(!alive.length)return;
  const idx=alive.findIndex(o=>o.slot===pl.targetSlot);
  pl.targetSlot=alive[(idx+1)%alive.length].slot;
  if(slot===G.mySlot)tone(640,'triangle',.06,.05);
}

const bestMult=(i,types)=>Math.max(...i.moves.map(m=>m.kind==='heal'||m.kind==='buff'?1:combatMult(m.type,types)));

function dash(i,n,dx,dy,isLocal){
  if(!i||i.hp<=0||i.dashTimer>0||i.status==='FRZ'||i.stunTimer>0||G.over)return false;
  if(i.stamina<20){if(isLocal)txt(n.x,n.y-35,'Sem Stamina!','#94a3b8',13);return false}
  const m=Math.hypot(dx,dy)||1;
  i.stamina-=20;i.stDelay=.5;i.dashTimer=.22;i.invulnTimer=.28;n.dx=dx/m;n.dy=dy/m;
  netTone(620,'sine',.12,.07,280);burst(n.x,n.y,'#38bdf8',10);
  return true;
}

const inputVec=(()=>{
  const v={x:0,y:0,m:0};
  return()=>{
    let x=G.joy.x,y=G.joy.y,k=G.keys;
    if(k.has('KeyW')||k.has('ArrowUp'))y--;if(k.has('KeyS')||k.has('ArrowDown'))y++;
    if(k.has('KeyA')||k.has('ArrowLeft'))x--;if(k.has('KeyD')||k.has('ArrowRight'))x++;
    const m=Math.hypot(x,y);
    if(m>0){const d=Math.max(1,m);x/=d;y/=d}
    v.x=x;v.y=y;v.m=m;return v;
  };
})();

function dashForPlayer(slot){
  if(NET.active&&NET.role==='guest'&&slot===G.mySlot){NET.guestConn?.send({t:'inp',dash:1});return}
  const pl=getPlayer(slot);if(!pl||pl.eliminated)return;
  const inst=activePoke(pl),n=pl.ent;
  const vec=slot===G.mySlot?inputVec():(NET.inputs[slot]||{x:0,y:0});
  const m=Math.hypot(vec.x,vec.y);
  dash(inst,n,m>.05?vec.x:n.lx,m>.05?vec.y:n.ly,slot===G.mySlot);
}

function useMoveForPlayer(slot,moveSlot){
  const pl=getPlayer(slot);
  if(NET.active&&NET.role==='guest'&&slot===G.mySlot){
    NET.guestConn?.send({t:'inp',move:moveSlot,aim:pl?.aimAngle});
    return true;
  }
  if(!pl||pl.eliminated)return false;
  const tgt=resolveTarget(pl);
  if(!tgt&&pl.isCpu)return false;
  const forcedAng=(!pl.isCpu&&pl.aimAngle!==undefined)?pl.aimAngle:undefined;
  return useMove(activePoke(pl),pl.ent,tgt?activePoke(tgt):null,tgt?tgt.ent:null,moveSlot,forcedAng);
}

function useMove(att,aE,def,dE,slot,forcedAng){
  const m=att?.moves[slot];
  const isLocal=att&&att.ownerSlot===G.mySlot;
  if(!m||G.over||att.hp<=0||att.cooldowns[slot]>0)return false;
  if(att.status==='FRZ'){if(isLocal)txt(aE.x,aE.y-36,'CONGELADO!','#38bdf8',14);return false}
  if(att.stunTimer>0){if(isLocal)txt(aE.x,aE.y-36,'ATORDOADO!','#facc15',14);return false}
  if(att.stamina<m.st){if(isLocal)txt(aE.x,aE.y-36,'Stamina Baixa!','#94a3b8',13);return false}
  if(att.confusedTimer>0&&Math.random()<.33){
    att.stamina-=Math.round(m.st*.6);att.cooldowns[slot]=Math.min(m.cd,1.2);
    const selfDmg=Math.max(6,Math.round(att.atk*.32));
    att.hp=Math.max(0,att.hp-selfDmg);
    aE.flash=.14;
    netTone(210,'sawtooth',.16,.08,110);
    addVfx('impact',aE.x,aE.y,'#f472b6',.28,{r:34,tp:'psychic'});
    txt(aE.x,aE.y-38,`Confuso! -${selfDmg}`,'#f472b6',15);
    if(att.hp<=0)faint(att);
    return true;
  }
  att.stamina-=m.st;att.stDelay=.45;att.cooldowns[slot]=m.cd;
  const freeAim=forcedAng!==undefined;
  const dx=dE?(dE.x-aE.x):Math.cos(forcedAng||0),dy=dE?(dE.y-aE.y):Math.sin(forcedAng||0);
  const d=Math.hypot(dx,dy)||1;
  const ang=freeAim?forcedAng:Math.atan2(dy,dx);
  const ux=Math.cos(ang),uy=Math.sin(ang),col=tCol(m.type);
  aE.atkT=.36;aE.atkCat=m.cat;aE.ax=ux;aE.ay=uy;
  netCry(att.data.id,'attack');

  if(m.name==='Thunderbolt'||m.name==='Zap Cannon'){
    G.envTint=.42;G.envColor='#020617';
    netFx({env:[.42,'#020617']});
    const tx=freeAim?clamp(aE.x+ux*Math.min(m.range||320,isLocal?Math.hypot(G.mouseX-aE.x,G.mouseY-aE.y):240),45,915):dE.x;
    const ty=freeAim?clamp(aE.y+uy*Math.min(m.range||320,isLocal?Math.hypot(G.mouseX-aE.x,G.mouseY-aE.y):240),45,495):dE.y;
    const skyX=tx+(Math.random()-.5)*50;
    addVfx('thunderStrike',tx,ty,col,.45,{x2:skyX,y2:0,tp:m.type});
    netTone(880,'sawtooth',.26,.09,140);
    burst(tx,ty,'#facc15',24,220,false,{sh:1,sz:5});
    // Atinge qualquer oponente próximo ao ponto de queda do raio (ótimo no PvPvP)
    for(const o of G.players){
      if(o.slot===att.ownerSlot||o.eliminated)continue;
      const op=activePoke(o);
      if(op&&op.hp>0&&Math.hypot(o.ent.x-tx,o.ent.y-ty)<=76){
        hit(att,aE,op,o.ent,m);
      }
    }
    return true;
  }

  if(m.kind==='heal'){
    const h=Math.round(att.maxHp*.26);att.hp=Math.min(att.maxHp,att.hp+h);
    netTone(580,'sine',.22,.08,880);txt(aE.x,aE.y-34,`+${h} HP`,'#4ade80',17);
    addVfx('heal',aE.x,aE.y,'#4ade80',.55,{c2:'#f472b6',r:46,tp:m.type});
    burst(aE.x,aE.y,'#4ade80',16,90,false,{ang:-Math.PI/2,spread:1.4,g:-120,sh:2,sz:5});
    return true;
  }
  if(m.kind==='buff'){
    att.buffTimer=6.5;netTone(440,'triangle',.22,.08,760);txt(aE.x,aE.y-34,'ATK/VEL ↑','#fbbf24',16);
    addVfx('buff',aE.x,aE.y,'#fbbf24',.55,{c2:col,r:48,tp:m.type});
    burst(aE.x,aE.y,'#fbbf24',16,110,false,{ang:-Math.PI/2,spread:1.2,g:-140,sh:1,sz:5});
    return true;
  }
  if(m.kind==='dash'){
    const sx0=aE.x,sy0=aE.y;
    const stepDist=freeAim?Math.min(m.range,210):clamp(d-50,0,m.range);
    aE.x=clamp(aE.x+ux*stepDist,45,915);aE.y=clamp(aE.y+uy*stepDist,45,495);aE.px=aE.x;aE.py=aE.y;
    for(let k=0;k<5;k++){const t=aE.tr[aE.ti++%10];t.x=lerp(sx0,aE.x,k/5);t.y=lerp(sy0,aE.y,k/5);t.t=.26-k*.02}
    addVfx('dashLine',sx0,sy0,col,.28,{x2:aE.x,y2:aE.y,ang,tp:m.type,mv:m.name});
    netTone(300,'sawtooth',.14,.08,140);
    burst(sx0,sy0,col,10,120,false,{ang:ang+Math.PI,spread:.9,sh:m.type==='fire'||m.type==='ice'?1:0});
    let hitAny=false;
    for(const o of G.players){
      if(o.slot===att.ownerSlot||o.eliminated)continue;
      const op=activePoke(o);
      if(op&&op.hp>0&&Math.hypot(o.ent.x-aE.x,o.ent.y-aE.y)<=76){
        hitAny=true;
        addVfx('slash',o.ent.x,o.ent.y,col,.34,{ang,r:48,tp:m.type,mv:m.name});
        hit(att,aE,op,o.ent,m);
      }
    }
    if(!hitAny){
      addVfx('slash',aE.x+ux*32,aE.y+uy*32,col,.26,{ang,r:36,tp:m.type,mv:m.name});
      if(isLocal)txt(aE.x,aE.y-34,'Fora de alcance!','#94a3b8',13);
    }
    return true;
  }
  if(m.kind==='aoe'){
    netTone(190,'square',.22,.09,90);
    if(m.type==='ground'||m.type==='rock'){
      G.envTint=.25;G.envColor='#1c1917';netFx({env:[.25,'#1c1917']});
      addVfx('quake',aE.x,aE.y,col,.52,{r:m.range,tp:m.type,mv:m.name});
      burst(aE.x,aE.y,m.name==='Precipice Blades'?'#ea580c':'#78716c',26,210,false,{ang:-Math.PI/2,spread:1.5,g:480,sh:1,sz:6.5});
    }else{
      const aCol=m.name==='Will-O-Wisp'?'#a855f7':col;
      addVfx('aoeWave',aE.x,aE.y,aCol,.42,{r:m.range,tp:m.type,mv:m.name});
      burst(aE.x,aE.y,aCol,24,190,false,{sh:m.type==='ice'||m.type==='grass'?1:2,sz:6});
    }
    G.proj.push({x:aE.x,y:aE.y,vx:0,vy:0,radius:m.range,distLeft:m.range,life:.30,aoe:1,ownerSlot:att.ownerSlot,att,aE,m,hitSlots:new Set()});
    return true;
  }
  const beam=m.kind==='beam',spd=beam?760:500;
  let bx=ux,by=uy,bAng=ang;
  if(!freeAim&&dE){
    const tvx=(dE.x-dE.px)/STEP,tvy=(dE.y-dE.py)/STEP,tt=Math.min(.6,d/spd),lk=isLocal?.6:.4;
    const lx=clamp(tvx*tt*lk,-110,110),ly=clamp(tvy*tt*lk,-110,110);
    const ax=dE.x+lx-aE.x,ay=dE.y+ly-aE.y,ad=Math.hypot(ax,ay)||1;
    bx=ax/ad;by=ay/ad;bAng=Math.atan2(by,bx);
  }
  if(beam){G.envTint=.32;G.envColor='#020617';netFx({env:[.32,'#020617']})}
  addVfx('muzzle',aE.x+bx*30,aE.y+by*30,col,beam?.35:.20,{ang:bAng,r:beam?36:22,tp:m.type,mv:m.name});
  burst(aE.x+bx*26,aE.y+by*26,col,beam?14:7,110,false,{ang:bAng,spread:.8,sz:4});
  netTone(beam?740:480,'square',.14,.07,210);
  G.proj.push({
    x:aE.x+bx*26,y:aE.y+by*26,
    sx:aE.x+bx*26,sy:aE.y+by*26,
    vx:bx*spd,vy:by*spd,
    ang:bAng,
    radius:beam?18:13,
    distLeft:m.range,
    life:2.2,aoe:0,beam,ownerSlot:att.ownerSlot,att,aE,m,hitSlots:new Set()
  });
  return true;
}

function hit(att,aE,def,dE,m){
  if(!def||def.hp<=0)return;
  if(def.invulnTimer>0){txt(dE.x,dE.y-30,'ESQUIVOU!','#38bdf8',14);return}
  const dAb=(def.ability||'').toLowerCase(),aAb=(att.ability||'').toLowerCase();
  const abImmune=(dAb==='levitate'&&m.type==='ground')
    ||(dAb==='flash fire'&&m.type==='fire')
    ||((dAb==='water absorb'||dAb==='dry skin')&&m.type==='water')
    ||((dAb==='volt absorb'||dAb==='motor drive'||dAb==='lightning rod')&&m.type==='electric')
    ||(dAb==='sap sipper'&&m.type==='grass');
  if(abImmune){netTone(160,'sine',.14,.06);txt(dE.x,dE.y-32,def.ability.toUpperCase()+'!','#38bdf8',14);return}
  const mult=combatMult(m.type,def.data.types);
  if(mult===0){netTone(160,'sine',.14,.06);txt(dE.x,dE.y-32,'IMUNE!','#cbd5e1',15);return}
  const phy=m.cat==='phy';
  let a=phy?att.atk:att.spa;const df=phy?def.def:def.spd;
  if(att.buffTimer>0)a*=1.25;
  if(att.status==='BRN'&&phy)a*=.72;
  let abMod=1;
  if(dAb==='thick fat'&&(m.type==='fire'||m.type==='ice'))abMod*=.7;
  if(aAb==='technician'&&m.pwr<=60)abMod*=1.2;
  if(aAb==='iron fist'&&m.kind==='dash')abMod*=1.15;
  if(att.hp<att.maxHp*.35&&((aAb==='overgrow'&&m.type==='grass')||(aAb==='blaze'&&m.type==='fire')||(aAb==='torrent'&&m.type==='water')||(aAb==='swarm'&&m.type==='bug')))abMod*=1.25;
  const stab=att.data.types.includes(m.type)?1.22:1,crit=Math.random()<.07?1.3:1,vr=.95+Math.random()*.1;
  // Escala de dano calibrada para combates mais estratégicos e justos (inclusive no 4P)
  const ffaScale=G.players.length>2?.86:1;
  const pwr=Number(m.pwr)||50;
  const dmg=Math.max(4,Math.round(pwr*.39*(a/Math.max(42,df))*stab*mult*crit*vr*ffaScale*abMod));
  def.hp=Math.max(0,def.hp-dmg);
  const hCol=tCol(m.type);
  addVfx('impact',dE.x,dE.y,hCol,mult>1?.38:.28,{r:mult>1?58:40,tp:m.type,mv:m.name});
  burst(dE.x,dE.y,hCol,mult>1?20:11,mult>1?190:130,false,{sh:mult>1?2:1,sz:mult>1?6:4.5});

  let sh=2+dmg*.11;if(mult>1)sh*=1.5;if(m.sig)sh*=2.0;if(crit>1)sh*=1.2;
  G.shake=Math.min(20,G.shake+sh);netFx({sh});
  if(m.pwr>=85||mult>1)G.hitStop=Math.max(G.hitStop,.025);
  if(m.sig)burst(dE.x,dE.y,'#ffffff',16,210);
  const kd=Math.hypot(dE.x-aE.x,dE.y-aE.y)||1,kb=Math.min(24,5+dmg/5);
  dE.rx+=(dE.x-aE.x)/kd*kb;dE.ry+=(dE.y-aE.y)/kd*kb;dE.flash=.12;

  if(mult>1){netTone(680,'square',.16,.09,320);txt(dE.x,dE.y-36,`-${dmg} SUPER!`,'#4ade80',18)}
  else if(mult<1){netTone(220,'triangle',.12,.06);txt(dE.x,dE.y-32,`-${dmg} (Fraco)`,'#fca5a5',14)}
  else{netTone(340,'square',.12,.07,180);txt(dE.x,dE.y-32,`-${dmg}`,crit>1?'#fbbf24':'#fff',crit>1?18:15)}

  if(def.status==='FRZ'&&m.type==='fire'){
    def.status=null;def.statusTimer=0;
    txt(dE.x,dE.y-52,'DESCONGELOU!','#fb923c',14);
  }

  if(m.status&&m.chance>0&&Math.random()<m.chance){
    const dTypes=def.data.types;
    if(m.status==='CNF'){
      if(def.confusedTimer<=0){
        def.confusedTimer=5.0;def.confAng=(Math.random()-.5)*2.4;
        netTone(520,'triangle',.18,.07,380);
        txt(dE.x,dE.y-54,'CONFUSO!','#f472b6',15);
      }
    }else if(!def.status){
      const immune=(m.status==='BRN'&&dTypes.includes('fire'))
        ||(m.status==='PSN'&&(dTypes.includes('poison')||dTypes.includes('steel')))
        ||(m.status==='FRZ'&&dTypes.includes('ice'))
        ||(m.status==='PAR'&&dTypes.includes('electric'));
      if(!immune){
        def.status=m.status;
        def.statusTimer=m.status==='FRZ'?2.3:6.0;
        if(m.status==='PAR')def.stunTimer=.50;
        const stInfo={
          BRN:['QUEIMADO!','#f97316'],
          PSN:['ENVENENADO!','#a855f7'],
          FRZ:['CONGELADO!','#38bdf8'],
          PAR:['PARALISADO!','#facc15']
        }[m.status];
        netTone(m.status==='FRZ'?780:460,'sine',.18,.07,m.status==='FRZ'?920:260);
        txt(dE.x,dE.y-54,stInfo[0],stInfo[1],15);
      }
    }
  }
  if(def.hp<=0)faint(def);
}

function swapTo(slot,idx){
  if(NET.active&&NET.role==='guest'&&slot===G.mySlot){NET.guestConn?.send({t:'inp',swap:idx});return true}
  const pl=getPlayer(slot);
  if(G.over||!pl||pl.eliminated||!pl.team[idx]||pl.team[idx].hp<=0||idx===pl.activeIdx)return false;
  pl.activeIdx=idx;
  netCry(pl.team[idx].data.id,'enter');
  netTone(460,'sine',.14,.07,660);burst(pl.ent.x,pl.ent.y,pl.color,14);
  txt(pl.ent.x,pl.ent.y-34,`Vai, ${pl.team[idx].data.name}!`,pl.color,15);
  return true;
}

function cyclePlayerSlot(slot){
  if(NET.active&&NET.role==='guest'&&slot===G.mySlot){NET.guestConn?.send({t:'inp',cycle:1});return}
  const pl=getPlayer(slot);if(!pl)return;
  for(let i=1;i<=3;i++)if(swapTo(slot,(pl.activeIdx+i)%3))return;
}

function checkBattleWinner(){
  const alivePlayers=G.players.filter(pl=>!pl.eliminated&&pl.team.some(p=>p.hp>0));
  if(alivePlayers.length<=1){
    const winner=alivePlayers[0]||G.players[0];
    endGame(winner.slot,winner.name);
    return true;
  }
  return false;
}

function faint(f){
  const pl=getPlayer(f.ownerSlot);
  if(!pl)return;
  netCry(f.data.id,'faint');
  netTone(180,'sawtooth',.35,.1,70);G.shake=Math.min(20,G.shake+7);
  const nextIdx=pl.team.findIndex(p=>p.hp>0);
  if(nextIdx<0){
    pl.eliminated=true;
    burst(pl.ent.x,pl.ent.y,pl.color,24,180);
    txt(pl.ent.x,pl.ent.y-36,`${pl.name} ELIMINADO!`,'#ef4444',17);
    checkBattleWinner();
    return;
  }
  pl.activeIdx=nextIdx;
  pl.team[nextIdx].invulnTimer=0.65;
  pl.ent.atkT=0;pl.ent.flash=0;
  netCry(pl.team[nextIdx].data.id,'enter');
  burst(pl.ent.x,pl.ent.y,pl.color,16);
  txt(pl.ent.x,pl.ent.y-34,`Vai, ${pl.team[nextIdx].data.name}!`,pl.color,16);
}

function tick(i,n,dt){
  n.px=n.x;n.py=n.y;
  if(i.stDelay>0)i.stDelay=Math.max(0,i.stDelay-dt);
  else i.stamina=Math.min(i.maxStamina,i.stamina+(i.data.isLegendary?22:19)*dt);
  for(let k=0;k<4;k++)if(i.cooldowns[k]>0)i.cooldowns[k]=Math.max(0,i.cooldowns[k]-dt);
  i.buffTimer=Math.max(0,i.buffTimer-dt);i.invulnTimer=Math.max(0,i.invulnTimer-dt);i.dashTimer=Math.max(0,i.dashTimer-dt);
  n.atkT=Math.max(0,n.atkT-dt);n.flash=Math.max(0,n.flash-dt);n.dashCd=Math.max(0,n.dashCd-dt);n.swapCd=Math.max(0,n.swapCd-dt);
  n.rx*=.84;n.ry*=.84;
  for(let k=0;k<10;k++)if(n.tr[k].t>0)n.tr[k].t=Math.max(0,n.tr[k].t-dt);
  if(i.dashTimer>0){const t=n.tr[n.ti++%10];t.x=n.x;t.y=n.y;t.t=.22}
  i.stunTimer=Math.max(0,i.stunTimer-dt);
  if(i.confusedTimer>0){
    i.confusedTimer=Math.max(0,i.confusedTimer-dt);
    if(Math.random()<1.8*dt)i.confAng=(Math.random()-.5)*2.6;
  }
  if(i.status){
    i.statusTimer-=dt;
    if(i.status==='BRN')i.hp=Math.max(1,i.hp-i.maxHp*.022*dt);
    else if(i.status==='PSN')i.hp=Math.max(1,i.hp-i.maxHp*.026*dt);
    else if(i.status==='PAR'&&i.stunTimer<=0&&Math.random()<.40*dt){
      i.stunTimer=.42;
      txt(n.x,n.y-42,'ATORDOADO!','#facc15',13);
    }
    if(i.statusTimer<=0){
      const was=i.status;
      i.status=null;i.stunTimer=0;
      if(was==='FRZ')txt(n.x,n.y-42,'Descongelou!','#bae6fd',13);
    }
  }
}

function aiPlayer(dt,cpuPl){
  const tgtPl=resolveTarget(cpuPl);
  if(!tgtPl)return;
  const e=activePoke(cpuPl),p=activePoke(tgtPl);
  if(!e||!p)return;
  const ee=cpuPl.ent,pe=tgtPl.ent,tx=pe.x-ee.x,ty=pe.y-ee.y,d=Math.hypot(tx,ty)||1,nx=tx/d,ny=ty/d;
  ee.aiT-=dt;

  if(!ee.pf){
    const ARCH=[
      {n:'rush',     rng:[105,235],iv:.82,dodge:.12,swap:.5,heal:.32,str:.25,bait:0,   buff:.5,cd:9},
      {n:'sniper',   rng:[300,440],iv:.92,dodge:.14,swap:.8,heal:.50,str:.40,bait:.05,buff:.3,cd:10},
      {n:'tank',     rng:[170,300],iv:.86,dodge:.06,swap:.4,heal:.55,str:.30,bait:0,   buff:1, cd:12},
      {n:'trickster',rng:[190,360],iv:.74,dodge:.16,swap:1, heal:.45,str:.60,bait:.35,buff:.4,cd:7},
      {n:'balanced', rng:[170,330],iv:.78,dodge:.10,swap:.7,heal:.50,str:.35,bait:.10,buff:.5,cd:10}
    ];
    const a=ARCH[Math.floor(Math.random()*ARCH.length)];
    ee.pf={...a,rng:[a.rng[0]*(.9+Math.random()*.2),a.rng[1]*(.9+Math.random()*.2)],
      jit:.8+Math.random()*.5,last:-1,flip:0,stay:0,cur:-1,seen:0,react:false,k:'',tm:1,om:1,mel:0};
  }
  const pf=ee.pf,hpr=e.hp/e.maxHp,phr=p.hp/p.maxHp;
  pf.stay+=dt;pf.flip=Math.max(0,pf.flip-dt);

  const key=e.data.id+'-'+p.data.id;
  if(pf.k!==key){
    pf.k=key;
    pf.tm=bestMult(p,e.data.types);
    pf.om=bestMult(e,p.data.types);
    pf.mel=e.moves.filter(m=>(m.kind==='dash'||m.kind==='aoe')&&m.pwr>=40).length;
    if(pf.cur!==cpuPl.activeIdx){pf.cur=cpuPl.activeIdx;pf.stay=0}
    if(pf.seen!==p.data.id){pf.seen=p.data.id;pf.react=true}
    ee.aiT=Math.min(ee.aiT,.2);
  }
  const tm=pf.tm,om=pf.om,disadv=tm>=1.55&&om<=1,adv=om>=1.55;

  let lo=pf.rng[0],hi=pf.rng[1];
  if(pf.mel>=2&&!disadv){lo*=.55;hi*=.7}
  if(disadv){lo*=1.3;hi*=1.3}
  else if(adv){lo*=.85;hi*=.9}
  if(e.stamina<24)hi=lo=Math.max(hi,300);
  if(e.status==='FRZ'||e.stunTimer>0)return;
  let spd=e.speed*.88;if(e.status==='PAR')spd*=.55;
  let mx,my;
  if(e.dashTimer>0){mx=ee.dx*2.6;my=ee.dy*2.6}
  else{
    let rad=d>hi?1:d<lo?-1:0;
    if(pf.flip>0)rad=-rad||-1;
    mx=nx*rad-ny*.65*ee.strafe;my=ny*rad+nx*.65*ee.strafe;
    mx+=ee.x<120?.9:ee.x>840?-.9:0;
    my+=ee.y<110?.9:ee.y>430?-.9:0;
    if(e.confusedTimer>0){const cs=Math.cos(e.confAng),sn=Math.sin(e.confAng);const rx=mx*cs-my*sn,ry=mx*sn+my*cs;mx=rx;my=ry}
    const m=Math.hypot(mx,my)||1;mx/=m;my/=m;
  }
  ee.x=clamp(ee.x+mx*spd*dt,40,920);ee.y=clamp(ee.y+my*spd*dt,40,500);

  if(ee.dashCd<=0&&e.dashTimer<=0){
    if(e.stamina>=40){
      for(const q of G.proj){
        if(q.ownerSlot===cpuPl.slot||q.aoe||q.hitSlots.has(cpuPl.slot))continue;
        const sp=Math.hypot(q.vx,q.vy)||1,ux=q.vx/sp,uy=q.vy/sp,rx=ee.x-q.x,ry=ee.y-q.y;
        const along=rx*ux+ry*uy;if(along<0||along>260)continue;
        const c=rx*uy-ry*ux;if(Math.abs(c)>=q.radius+ee.r+14||along/sp>.45)continue;
        if(Math.random()<pf.dodge){
          let s=Math.abs(c)<6?(Math.sign((480-ee.x)*uy-(270-ee.y)*ux)||1):Math.sign(c);
          const lx=ee.x+uy*s*110,ly=ee.y-ux*s*110;
          if(lx<50||lx>910||ly<50||ly>490)s=-s;
          if(dash(e,ee,uy*s,-ux*s,false)){ee.dashCd=1.4;break}
        }
      }
    }
    if(e.dashTimer<=0&&pf.n==='rush'&&d>330&&e.stamina>80&&!disadv&&dash(e,ee,nx,ny,false))ee.dashCd=2.8;
  }

  if(ee.aiT>0)return;
  ee.aiT=(.5+Math.random()*.5)*pf.iv*(phr<.25?.7:1);
  if(Math.random()<pf.str*(d<hi?1:.5))ee.strafe*=-1;
  if(Math.random()<pf.bait)pf.flip=.45;
  const react=pf.react;pf.react=false;

  // No PvPvP (4P), a CPU ocasionalmente troca de alvo para o oponente mais próximo ou com pouca vida
  if(G.players.length>2&&Math.random()<.22){
    let bestTgt=tgtPl,bestScore=-1e9;
    for(const o of G.players){
      if(o.slot===cpuPl.slot||o.eliminated)continue;
      const op=activePoke(o);if(!op||op.hp<=0)continue;
      const od=Math.hypot(o.ent.x-ee.x,o.ent.y-ee.y);
      const sc=-od+(1-op.hp/op.maxHp)*220;
      if(sc>bestScore){bestScore=sc;bestTgt=o}
    }
    cpuPl.targetSlot=bestTgt.slot;
  }

  if(ee.swapCd<=0&&pf.stay>1.2&&!(phr<.2&&om>=1&&hpr>.2)){
    const val=c=>{
      const o=bestMult(c,p.data.types),t=bestMult(p,c.data.types);
      return o-t*.9+(c.hp/c.maxHp)*.7+(o>=1.55?.4:0)-(t>=1.55?.5:0);
    };
    const cur=val(e),gate=.3+.3*pf.swap,bad=disadv||tm>=2.0||(hpr<.22&&tm>1);
    let best=-1,bs=-9;
    cpuPl.team.forEach((c,k)=>{
      if(k===cpuPl.activeIdx||c.hp<c.maxHp*.3)return;
      const v=val(c);if(v>bs){bs=v;best=k}
    });
    const urgent=bad&&(hpr<gate||tm>=2.0||hpr<.22)&&bs>cur+.6;
    const smart=react&&hpr>.45&&Math.random()<pf.swap*.6&&bs>cur+1.2;
    if(best>=0&&(urgent||smart)&&swapTo(cpuPl.slot,best)){ee.swapCd=pf.cd*(.8+Math.random()*.4);pf.stay=0;return}
  }
  if(e.dashTimer>0)return;

  let slot=-1,bsc=22;
  e.moves.forEach((m,k)=>{
    if(e.cooldowns[k]>0||e.stamina<m.st)return;
    if(m.range>0&&d>m.range+45)return;
    let sc;
    if(m.kind==='heal'){
      if(hpr>pf.heal)return;
      sc=60+(pf.heal-hpr)*320+(d<150?-40:20);
    }else if(m.kind==='buff'){
      if(e.buffTimer>0||hpr<.25)return;
      sc=pf.buff*55+(phr>.5?25:0)-(d<140?20:0);
    }else{
      const eff=combatMult(m.type,p.data.types);
      if(eff===0)return;
      const phy=m.cat==='phy',stab=e.data.types.includes(m.type)?1.22:1;
      const est=m.pwr*.39*((phy?e.atk:e.spa)/Math.max(42,phy?p.def:p.spd))*stab*eff*(e.buffTimer>0?1.25:1);
      sc=(m.pwr||50)*eff*stab;
      if(m.kind==='dash')sc*=d<235?1.15:d<330?.7:.35;
      else if(m.kind==='aoe')sc*=d<150?1.3:d<200?.9:.2;
      else sc*=d>170?1.1:.9;
      if(est>=p.hp)sc+=120;
      if(m.status&&!p.status)sc+=18;
      if(e.status==='BRN'&&phy)sc*=.8;
      if(e.stamina-m.st<22&&est<p.hp)sc*=.8;
      sc-=m.st*.35;
    }
    if(k===pf.last)sc*=.88;
    sc+=Math.random()*18*pf.jit;
    if(sc>bsc){bsc=sc;slot=k}
  });
  if(slot<0){ee.aiT=.18;return}
  pf.last=slot;
  useMove(e,ee,p,pe,slot);
}

function step(dt){
  if(!G.players.length)return;
  if(G._lastPlayersRef!==G.players){
    G._lastPlayersRef=G.players;
    G.players.forEach((pl,i)=>{
      const p=activePoke(pl);
      if(p)setTimeout(()=>{if(!G.over)playCry(p.data.id,'enter')},i*180);
    });
  }

  // Guest apenas envia input para o Host autoritativo
  if(NET.active&&NET.role==='guest'){
    const me=myPlayer();
    if(me&&!me.eliminated){
      me.aimAngle=Math.atan2(G.mouseY-me.ent.y,G.mouseX-me.ent.x);
      me.ent.fx=Math.cos(me.aimAngle);me.ent.fy=Math.sin(me.aimAngle);
    }
    const v=inputVec();
    const aimQ=me&&me.aimAngle!==undefined?me.aimAngle.toFixed(2):'0';
    const jPayload=`${v.x.toFixed(2)},${v.y.toFixed(2)},${aimQ}`;
    if(jPayload!==G.lastSentJoy){
      G.lastSentJoy=jPayload;
      NET.guestConn?.send({t:'inp',jx:v.x,jy:v.y,aim:me?.aimAngle});
    }
    for(const pl of G.players){
      const n=pl.ent;
      n.atkT=Math.max(0,n.atkT-dt);n.flash=Math.max(0,n.flash-dt);
      n.rx*=.84;n.ry*=.84;
      for(let k=0;k<10;k++)if(n.tr[k].t>0)n.tr[k].t=Math.max(0,n.tr[k].t-dt);
    }
    for(let k=0;k<VN;k++){const v=VFX[k];if(!v.a)continue;v.l-=dt;if(v.l<=0)v.a=0}
    for(let k=0;k<PN;k++){const q=PART[k];if(!q.a)continue;q.l-=dt;q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.l<=0)q.a=0}
    for(let k=0;k<TN;k++){const q=TXT[k];if(!q.a)continue;q.l-=dt;q.y-=34*dt;if(q.l<=0)q.a=0}
    return;
  }

  // Host / Local simulation para todos os jogadores (2 a 4)
  for(const pl of G.players){
    if(pl.eliminated)continue;
    const inst=activePoke(pl);
    if(!inst||inst.hp<=0)continue;
    const hm=clamp(inst.heightMeters||(inst.data.isLegendary?2.5:1.2),0.3,14.5);
    pl.ent.r=Math.round(clamp(18+Math.pow(hm,0.45)*3.8,18,30));
    tick(inst,pl.ent,dt);
    if(!pl.isCpu){
      if(pl.slot===G.mySlot)pl.aimAngle=Math.atan2(G.mouseY-pl.ent.y,G.mouseX-pl.ent.x);
      if(pl.aimAngle!==undefined){
        pl.ent.fx=Math.cos(pl.aimAngle);pl.ent.fy=Math.sin(pl.aimAngle);
      }
    }else{
      const tgt=resolveTarget(pl);
      if(tgt){
        const dx=tgt.ent.x-pl.ent.x,dy=tgt.ent.y-pl.ent.y,d=Math.hypot(dx,dy)||1;
        pl.ent.fx=dx/d;pl.ent.fy=dy/d;
      }
    }

    if(pl.isCpu){
      aiPlayer(dt,pl);
    }else{
      const vec=pl.slot===G.mySlot?inputVec():(NET.inputs[pl.slot]||{x:0,y:0});
      const vm=Math.hypot(vec.x,vec.y);
      let spd=inst.speed;
      if(inst.buffTimer>0)spd*=1.2;if(inst.status==='PAR')spd*=.55;
      if(inst.status==='FRZ'||inst.stunTimer>0)spd=0;
      const n=pl.ent;
      if(inst.dashTimer>0&&spd>0){
        n.x+=n.dx*spd*2.6*dt;n.y+=n.dy*spd*2.6*dt;
      }else if(vm>0&&spd>0){
        const div=Math.max(1,vm);
        let vx=vec.x/div,vy=vec.y/div;
        if(inst.confusedTimer>0){
          const cs=Math.cos(inst.confAng),sn=Math.sin(inst.confAng);
          const rx=vx*cs-vy*sn,ry=vx*sn+vy*cs;vx=rx;vy=ry;
        }
        n.x+=vx*spd*dt;n.y+=vy*spd*dt;
        const m=Math.hypot(vx,vy);if(m>.1){n.lx=vx/m;n.ly=vy/m}
      }
      n.x=clamp(n.x,40,920);n.y=clamp(n.y,40,500);
    }
  }

  // Separação suave entre lutadores para não sobrepor sprites no 4P
  for(let i=0;i<G.players.length;i++){
    const a=G.players[i];if(a.eliminated)continue;
    for(let j=i+1;j<G.players.length;j++){
      const b=G.players[j];if(b.eliminated)continue;
      const dx=b.ent.x-a.ent.x,dy=b.ent.y-a.ent.y,dist=Math.hypot(dx,dy)||1;
      if(dist<44){
        const push=(44-dist)*.5,ux=dx/dist,uy=dy/dist;
        a.ent.x=clamp(a.ent.x-ux*push,40,920);a.ent.y=clamp(a.ent.y-uy*push,40,500);
        b.ent.x=clamp(b.ent.x+ux*push,40,920);b.ent.y=clamp(b.ent.y+uy*push,40,500);
      }
    }
  }

  // Projéteis e AoE atingem qualquer oponente válido (PvP e PvPvP)
  for(let k=G.proj.length-1;k>=0;k--){
    const q=G.proj[k],ox=q.x,oy=q.y;
    q.life-=dt;
    if(!q.aoe){
      const stepX=q.vx*dt,stepY=q.vy*dt;
      q.x+=stepX;q.y+=stepY;
      q.distLeft-=Math.hypot(stepX,stepY);
    }
    let stopProj=false;
    for(const o of G.players){
      if(o.slot===q.ownerSlot||o.eliminated||q.hitSlots.has(o.slot))continue;
      const ti=activePoke(o),te=o.ent;
      if(!ti||ti.hp<=0)continue;
      const reach=q.aoe?q.radius+te.r*.5:q.radius+te.r;
      if(segDist2(ox,oy,q.x,q.y,te.x,te.y)<=reach*reach){
        if(ti.invulnTimer>0&&!q.aoe){
          q.hitSlots.add(o.slot);
          txt(te.x,te.y-30,'ESQUIVOU!','#38bdf8',14);
        }else{
          q.hitSlots.add(o.slot);
          hit(q.att,q.aE,ti,te,q.m);
          if(!q.aoe){stopProj=true;break}
        }
      }
    }
    if(G.over)return;
    if(stopProj)q.life=0;
    if(!q.aoe&&q.life>0&&q.distLeft<=0){burst(q.x,q.y,tCol(q.m.type),6,70);q.life=0}
    if(q.life<=0||q.x<0||q.x>W||q.y<0||q.y>H){G.proj[k]=G.proj[G.proj.length-1];G.proj.pop()}
  }

  for(let k=0;k<VN;k++){const v=VFX[k];if(!v.a)continue;v.l-=dt;if(v.l<=0)v.a=0}
  for(let k=0;k<PN;k++){const q=PART[k];if(!q.a)continue;q.l-=dt;q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.l<=0)q.a=0}
  for(let k=0;k<TN;k++){const q=TXT[k];if(!q.a)continue;q.l-=dt;q.y-=34*dt;if(q.l<=0)q.a=0}

  // Sincroniza estado completo para todos os Guests conectados
  if(NET.active&&NET.role==='host'){
    NET.lastSync+=dt;
    if(NET.lastSync>=0.032){
      NET.lastSync=0;
      const packInst=x=>({id:x.data.id,hp:x.hp,mhp:x.maxHp,st:x.stamina,mst:x.maxStamina,cd:x.cooldowns,s:x.status,cf:x.confusedTimer>0?1:0,sn:x.stunTimer>0?1:0,iv:x.invulnTimer>0?1:0,ds:x.dashTimer>0?1:0,bf:x.buffTimer>0?1:0});
      const packPlayer=pl=>({
        slot:pl.slot,
        ai:pl.activeIdx,
        el:pl.eliminated?1:0,
        tg:pl.targetSlot,
        tm:pl.team.map(packInst),
        en:{x:pl.ent.x,y:pl.ent.y,fx:pl.ent.fx,fy:pl.ent.fy,fl:pl.ent.flash,at:pl.ent.atkT,ac:pl.ent.atkCat,ax:pl.ent.ax,ay:pl.ent.ay,rx:pl.ent.rx,ry:pl.ent.ry}
      });
      broadcastNet({
        t:'state',
        pls:G.players.map(packPlayer),
        pr:G.proj.map(q=>({x:q.x,y:q.y,sx:q.sx??q.x,sy:q.sy??q.y,vx:q.vx,vy:q.vy,r:q.radius,l:q.life,a:q.aoe,b:q.beam?1:0,tp:q.m.type,mv:q.m.name||''}))
      });
    }
  }
}

function applyHostSnapshot(s){
  if(!s.pls)return;
  for(const rp of s.pls){
    const pl=getPlayer(rp.slot);
    if(!pl)continue;
    pl.activeIdx=rp.ai;
    pl.eliminated=!!rp.el;
    if(rp.slot!==G.mySlot)pl.targetSlot=rp.tg;
    rp.tm.forEach((r,idx)=>{
      let inst=pl.team[idx];
      if(!inst||inst.data.id!==r.id){
        const d=DEX_BY_ID.get(r.id);
        if(d)pl.team[idx]=inst=buildCombatInstance(d,rp.slot);
      }
      if(inst){
        inst.hp=r.hp;inst.maxHp=r.mhp;inst.stamina=r.st;inst.maxStamina=r.mst;
        inst.cooldowns=r.cd;inst.status=r.s;
        inst.confusedTimer=r.cf?0.1:0;inst.stunTimer=r.sn?0.1:0;
        inst.invulnTimer=r.iv?0.1:0;inst.dashTimer=r.ds?0.1:0;inst.buffTimer=r.bf?0.1:0;
      }
    });
    const ent=pl.ent,re=rp.en,inst=activePoke(pl);
    ent.px=ent.x;ent.py=ent.y;ent.x=re.x;ent.y=re.y;ent.fx=re.fx;ent.fy=re.fy;
    ent.flash=re.fl;ent.atkT=re.at;ent.atkCat=re.ac||'phy';ent.ax=re.ax;ent.ay=re.ay;ent.rx=re.rx;ent.ry=re.ry;
    if(inst&&inst.dashTimer>0){const t=ent.tr[ent.ti++%10];t.x=ent.x;t.y=ent.y;t.t=.22}
  }
  G.proj=s.pr.map(q=>({x:q.x,y:q.y,sx:q.sx,sy:q.sy,vx:q.vx,vy:q.vy,radius:q.r,life:q.l,aoe:q.a,beam:q.b,m:{type:q.tp,name:q.mv||''}}));
}
