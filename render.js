'use strict';
/* =====================================================================
   6. RENDERIZAÇÃO ESTILO POKÉMON (ANIMAÇÕES DE GOLPES & MULTI-ALVO)
   ===================================================================== */
const cv=$('arena'),cx=cv.getContext('2d');
const bg=document.createElement('canvas');bg.width=W;bg.height=H;
let selectedArena='gym';

function mkRng(seed){
  let s=seed>>>0;
  return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
}

const ARENAS={
  gym:{
    name:'Ginásio de Batalha',
    bgFill:'#0d1626',
    draw(g){
      const gr=g.createLinearGradient(0,0,0,H);
      gr.addColorStop(0,'#131e33');gr.addColorStop(.5,'#192844');gr.addColorStop(1,'#10192b');
      g.fillStyle=gr;g.fillRect(0,0,W,H);

      // Faixas sutis do piso do estádio
      for(let x=0;x<W;x+=80){
        if((x/80)%2){g.fillStyle='rgba(255,255,255,.025)';g.fillRect(x,0,80,H)}
      }
      // Grade técnica discreta
      g.strokeStyle='rgba(148,163,184,.07)';g.lineWidth=1;
      for(let x=0;x<=W;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
      for(let y=0;y<=H;y+=60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}

      // Borda oficial da quadra e áreas de treinador
      g.strokeStyle='rgba(248,250,252,.32)';g.lineWidth=3;
      g.strokeRect(36,34,W-72,H-68);
      g.beginPath();g.moveTo(W/2,34);g.lineTo(W/2,H-34);g.stroke();
      g.strokeStyle='rgba(56,189,248,.35)';g.lineWidth=2.5;
      g.strokeRect(36,185,54,170);
      g.strokeStyle='rgba(248,113,113,.35)';
      g.strokeRect(W-90,185,54,170);

      // Emblema Pokébola central
      g.save();
      g.translate(480,270);
      g.fillStyle='rgba(239,68,68,.20)';
      g.beginPath();g.arc(0,0,108,Math.PI,0);g.closePath();g.fill();
      g.fillStyle='rgba(248,250,252,.13)';
      g.beginPath();g.arc(0,0,108,0,Math.PI);g.closePath();g.fill();
      g.strokeStyle='rgba(248,250,252,.36)';g.lineWidth=4;
      g.beginPath();g.arc(0,0,108,0,Math.PI*2);g.stroke();
      g.lineWidth=6;
      g.beginPath();g.moveTo(-108,0);g.lineTo(-26,0);g.moveTo(26,0);g.lineTo(108,0);g.stroke();
      g.fillStyle='#192844';g.beginPath();g.arc(0,0,26,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(255,203,5,.55)';g.lineWidth=4;g.stroke();
      g.fillStyle='rgba(255,203,5,.28)';g.beginPath();g.arc(0,0,12,0,Math.PI*2);g.fill();
      g.restore();

      // Holofotes do ginásio
      [[140,70,'rgba(56,189,248,.16)'],[820,70,'rgba(248,113,113,.16)'],[480,240,'rgba(255,250,220,.14)']].forEach(([sx,sy,c])=>{
        const sp=g.createRadialGradient(sx,sy,10,sx,sy,320);
        sp.addColorStop(0,c);sp.addColorStop(1,'rgba(0,0,0,0)');
        g.fillStyle=sp;g.fillRect(0,0,W,H);
      });
      const vig=g.createRadialGradient(480,270,220,480,270,590);
      vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(2,6,23,.68)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }
  },
  forest:{
    name:'Floresta Viridian',
    bgFill:'#0d1e12',
    draw(g){
      const rnd=mkRng(1024);
      const gr=g.createRadialGradient(480,270,40,480,270,560);
      gr.addColorStop(0,'#224c2a');gr.addColorStop(.65,'#16351d');gr.addColorStop(1,'#0b1d10');
      g.fillStyle=gr;g.fillRect(0,0,W,H);

      // Clareira de terra batida no centro
      const dirt=g.createRadialGradient(480,275,30,480,275,260);
      dirt.addColorStop(0,'rgba(110,82,52,.45)');dirt.addColorStop(.7,'rgba(82,64,42,.22)');dirt.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=dirt;g.beginPath();g.ellipse(480,275,310,165,0,0,Math.PI*2);g.fill();

      // Círculo de pedras musgosas
      for(let i=0;i<16;i++){
        const a=i*(Math.PI*2/16);
        const rx=480+Math.cos(a)*132,ry=270+Math.sin(a)*82;
        g.fillStyle='rgba(148,163,184,.22)';
        g.beginPath();g.ellipse(rx,ry,14,9,a,0,Math.PI*2);g.fill();
      }

      // Tufos de grama e flores silvestres
      for(let i=0;i<75;i++){
        const x=40+rnd()*(W-80),y=40+rnd()*(H-80);
        g.strokeStyle=rnd()>.5?'rgba(74,222,128,.24)':'rgba(34,197,94,.20)';
        g.lineWidth=1.8;
        g.beginPath();
        g.moveTo(x,y);g.lineTo(x-4,y-8);
        g.moveTo(x,y);g.lineTo(x+3,y-9);
        g.stroke();
        if(rnd()>.72){
          g.fillStyle=rnd()>.5?'rgba(250,204,21,.65)':'rgba(244,114,182,.6)';
          g.beginPath();g.arc(x+2,y-9,2.4,0,Math.PI*2);g.fill();
        }
      }

      // Copas de árvores e arbustos nas bordas
      const trees=[
        [24,30,52],[95,12,42],[870,18,46],[940,42,54],
        [18,260,44],[942,270,46],[28,510,56],[115,528,42],
        [860,525,44],[938,505,56],[480,8,38],[480,534,38]
      ];
      trees.forEach(([tx,ty,tr])=>{
        g.fillStyle='rgba(5,18,9,.55)';
        g.beginPath();g.arc(tx+5,ty+7,tr,0,Math.PI*2);g.fill();
        g.fillStyle='#143a1e';
        g.beginPath();g.arc(tx,ty,tr,0,Math.PI*2);g.fill();
        g.fillStyle='#1e522a';
        g.beginPath();g.arc(tx-tr*.18,ty-tr*.18,tr*.72,0,Math.PI*2);g.fill();
        g.fillStyle='rgba(134,239,172,.14)';
        g.beginPath();g.arc(tx-tr*.28,ty-tr*.28,tr*.38,0,Math.PI*2);g.fill();
      });

      // Raios de sol filtrados pela copa
      const sun=g.createRadialGradient(480,220,20,480,260,520);
      sun.addColorStop(0,'rgba(254,240,138,.18)');sun.addColorStop(.55,'rgba(0,0,0,0)');sun.addColorStop(1,'rgba(2,10,5,.65)');
      g.fillStyle=sun;g.fillRect(0,0,W,H);
    }
  },
  desert:{
    name:'Deserto Escaldante',
    bgFill:'#3a220e',
    draw(g){
      const rnd=mkRng(2048);
      const gr=g.createLinearGradient(0,0,W,H);
      gr.addColorStop(0,'#8c5725');gr.addColorStop(.5,'#ad6f32');gr.addColorStop(1,'#704119');
      g.fillStyle=gr;g.fillRect(0,0,W,H);

      // Ondulações das dunas de areia
      for(let y=30;y<H;y+=44){
        g.strokeStyle=y%88===30?'rgba(254,215,170,.12)':'rgba(67,20,7,.12)';
        g.lineWidth=12;
        g.beginPath();
        for(let x=0;x<=W;x+=40){
          const wy=y+Math.sin(x*.012+y*.03)*14;
          if(x===0)g.moveTo(x,wy);else g.lineTo(x,wy);
        }
        g.stroke();
      }

      // Ruína circular de arenito no centro
      g.save();
      g.translate(480,270);
      g.fillStyle='rgba(120,74,34,.42)';
      g.beginPath();g.arc(0,0,124,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(253,230,138,.28)';g.lineWidth=3;
      g.beginPath();g.arc(0,0,124,0,Math.PI*2);g.stroke();
      g.beginPath();g.arc(0,0,84,0,Math.PI*2);g.stroke();
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        g.beginPath();g.moveTo(Math.cos(a)*84,Math.sin(a)*84);g.lineTo(Math.cos(a)*124,Math.sin(a)*124);g.stroke();
      }
      g.restore();

      // Pedras e cactos nas bordas
      for(let i=0;i<22;i++){
        const x=rnd()>.5?(24+rnd()*90):(W-114+rnd()*90);
        const y=36+rnd()*(H-72);
        g.fillStyle='rgba(69,39,16,.55)';
        g.beginPath();g.ellipse(x,y,10+rnd()*10,6+rnd()*6,rnd()*3,0,Math.PI*2);g.fill();
      }
      [[58,72],[902,88],[66,468],[894,458]].forEach(([cx0,cy0])=>{
        g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(cx0+4,cy0+14,15,6,0,0,Math.PI*2);g.fill();
        g.fillStyle='#15803d';g.beginPath();g.roundRect(cx0-7,cy0-20,14,34,7);g.fill();
        g.beginPath();g.roundRect(cx0-18,cy0-10,12,7,3);g.roundRect(cx0-18,cy0-18,7,14,3);g.fill();
        g.beginPath();g.roundRect(cx0+6,cy0-6,12,7,3);g.roundRect(cx0+11,cy0-15,7,14,3);g.fill();
      });

      const sun=g.createRadialGradient(480,220,30,480,270,580);
      sun.addColorStop(0,'rgba(254,243,199,.22)');sun.addColorStop(.55,'rgba(0,0,0,0)');sun.addColorStop(1,'rgba(41,18,4,.62)');
      g.fillStyle=sun;g.fillRect(0,0,W,H);
    }
  },
  volcano:{
    name:'Cratera Vulcânica',
    bgFill:'#140909',
    draw(g){
      const rnd=mkRng(4096);
      const gr=g.createRadialGradient(480,270,40,480,270,560);
      gr.addColorStop(0,'#291717');gr.addColorStop(.7,'#1b1010');gr.addColorStop(1,'#0d0505');
      g.fillStyle=gr;g.fillRect(0,0,W,H);

      // Fissuras de lava nas bordas
      for(let i=0;i<14;i++){
        let x=i<7?(rnd()<.5?0:W):rnd()*W;
        let y=i<7?rnd()*H:(rnd()<.5?0:H);
        const tx=480+(rnd()-.5)*420,ty=270+(rnd()-.5)*220;
        g.strokeStyle='rgba(234,88,12,.38)';g.lineWidth=7;g.lineCap='round';
        g.beginPath();g.moveTo(x,y);g.lineTo((x+tx)/2+(rnd()-.5)*45,(y+ty)/2+(rnd()-.5)*45);g.lineTo(tx,ty);g.stroke();
        g.strokeStyle='rgba(250,204,21,.65)';g.lineWidth=2.2;g.stroke();
      }

      // Arena central de obsidiana
      g.save();
      g.translate(480,270);
      g.fillStyle='rgba(28,18,18,.82)';
      g.beginPath();g.arc(0,0,125,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(249,115,22,.55)';g.lineWidth=4;g.stroke();
      g.strokeStyle='rgba(250,204,21,.28)';g.lineWidth=2;
      g.beginPath();g.arc(0,0,92,0,Math.PI*2);g.stroke();
      g.restore();

      // Rochas basálticas
      for(let i=0;i<24;i++){
        const x=30+rnd()*(W-60),y=30+rnd()*(H-60);
        if(Math.hypot(x-480,y-270)<150)continue;
        g.fillStyle='rgba(68,64,60,.36)';
        g.beginPath();g.ellipse(x,y,10+rnd()*8,6+rnd()*5,rnd()*3,0,Math.PI*2);g.fill();
      }

      const heat=g.createRadialGradient(480,270,120,480,270,580);
      heat.addColorStop(0,'rgba(249,115,22,.10)');heat.addColorStop(.6,'rgba(0,0,0,0)');heat.addColorStop(1,'rgba(220,38,38,.36)');
      g.fillStyle=heat;g.fillRect(0,0,W,H);
    }
  },
  ice:{
    name:'Pico Glacial',
    bgFill:'#091c2b',
    draw(g){
      const rnd=mkRng(8192);
      const gr=g.createRadialGradient(480,250,30,480,270,580);
      gr.addColorStop(0,'#1e5273');gr.addColorStop(.6,'#123650');gr.addColorStop(1,'#091d2d');
      g.fillStyle=gr;g.fillRect(0,0,W,H);

      // Facetas cristalinas de gelo
      for(let i=0;i<28;i++){
        const x=rnd()*W,y=rnd()*H,sz=45+rnd()*75;
        g.fillStyle=rnd()>.5?'rgba(186,230,253,.07)':'rgba(56,189,248,.06)';
        g.beginPath();
        g.moveTo(x,y-sz*.5);g.lineTo(x+sz*.6,y);g.lineTo(x,y+sz*.5);g.lineTo(x-sz*.6,y);
        g.closePath();g.fill();
      }

      // Rachaduras no gelo
      g.strokeStyle='rgba(224,242,254,.24)';g.lineWidth=1.5;
      for(let i=0;i<16;i++){
        let x=rnd()*W,y=rnd()*H;
        g.beginPath();g.moveTo(x,y);
        for(let s=0;s<4;s++){x+=(rnd()-.5)*90;y+=(rnd()-.5)*70;g.lineTo(x,y)}
        g.stroke();
      }

      // Anel glacial central
      g.save();
      g.translate(480,270);
      g.strokeStyle='rgba(186,230,253,.45)';g.lineWidth=3.5;
      g.beginPath();g.arc(0,0,112,0,Math.PI*2);g.stroke();
      g.strokeStyle='rgba(56,189,248,.28)';g.lineWidth=2;
      g.beginPath();g.arc(0,0,76,0,Math.PI*2);g.stroke();
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        g.beginPath();g.moveTo(Math.cos(a)*40,Math.sin(a)*40);g.lineTo(Math.cos(a)*112,Math.sin(a)*112);g.stroke();
      }
      g.restore();

      // Bancos de neve nos cantos
      [[0,0,95],[W,0,95],[0,H,95],[W,H,95]].forEach(([sx,sy,sr])=>{
        const sn=g.createRadialGradient(sx,sy,10,sx,sy,sr*1.4);
        sn.addColorStop(0,'rgba(240,249,255,.32)');sn.addColorStop(1,'rgba(240,249,255,0)');
        g.fillStyle=sn;g.beginPath();g.arc(sx,sy,sr*1.4,0,Math.PI*2);g.fill();
      });

      const vig=g.createRadialGradient(480,270,220,480,270,590);
      vig.addColorStop(0,'rgba(224,242,254,.10)');vig.addColorStop(1,'rgba(2,12,22,.62)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }
  }
};
const ARENA_IDS=Object.keys(ARENAS);
function resolveArenaId(forced){
  if(forced&&ARENAS[forced])return forced;
  if(selectedArena==='random')return ARENA_IDS[Math.floor(Math.random()*ARENA_IDS.length)];
  return ARENAS[selectedArena]?selectedArena:'gym';
}
function buildArenaBg(id){
  const a=ARENAS[id]||ARENAS.gym;
  G.arenaId=id;
  const g=bg.getContext('2d');
  g.clearRect(0,0,W,H);
  a.draw(g);
}
buildArenaBg('gym');

const GL={};
const glow=c=>GL[c]||(GL[c]=(()=>{
  const k=document.createElement('canvas');k.width=k.height=64;
  const g=k.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,c);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return k;
})());

const SPR={};
const sprite=d=>SPR[d.id]||(SPR[d.id]=Object.assign(new Image(),{src:d.sprite}));

function fighter(pl,a,t){
  if(!pl||pl.eliminated)return;
  const inst=activePoke(pl);
  if(!inst||inst.hp<=0)return;
  const n=pl.ent,ring=pl.color;
  const x=lerp(n.px,n.x,a),y=lerp(n.py,n.y,a),L=inst.data.isLegendary,sc=L?104:88,img=sprite(inst.data);
  let ox=n.rx,oy=n.ry;
  if(n.atkT>0){const k=Math.sin(Math.PI*(1-n.atkT/.18))*16;ox+=n.ax*k;oy+=n.ay*k}
  const sx=x+ox,sy=y+oy,bob=inst.status==='FRZ'?0:Math.sin(t*5+n.x*.02)*2;

  if(img.complete&&img.naturalWidth){
    for(const g of n.tr){if(g.t<=0)continue;cx.globalAlpha=Math.min(.5,g.t*2);cx.drawImage(img,g.x-sc/2,g.y-sc/2-4,sc,sc)}
    cx.globalAlpha=1;
  }
  const lx=(x-480)*.08,k=1-Math.min(.3,Math.abs(y-250)/800);
  cx.fillStyle='rgba(0,0,0,.45)';cx.beginPath();cx.ellipse(x+lx,y+24,28*k,11*k,0,0,7);cx.fill();
  if(L){cx.strokeStyle=`rgba(251,191,36,${.5+.2*Math.sin(t*5)})`;cx.lineWidth=4;cx.beginPath();cx.ellipse(x,y+24,38,15,0,0,7);cx.stroke()}
  cx.strokeStyle=ring;cx.lineWidth=2.5;cx.beginPath();cx.ellipse(x,y+24,30,12,0,0,7);cx.stroke();

  if(inst.buffTimer>0){
    cx.save();
    cx.strokeStyle=`rgba(251,191,36,${.45+.25*Math.sin(t*10)})`;
    cx.lineWidth=2.5;
    for(let b=0;b<2;b++){
      const by=y+20-((t*45+b*24)%48);
      cx.beginPath();cx.ellipse(x,by,26-b*4,8,0,0,7);cx.stroke();
    }
    cx.restore();
  }

  cx.save();
  if(inst.invulnTimer>0)cx.globalAlpha=.55;
  cx.translate(sx,sy+bob);
  if(n.flash>0)cx.scale(1.12,.90);else if(n.atkT>0)cx.scale(.93,1.07);
  if(img.complete&&img.naturalWidth){cx.imageSmoothingEnabled=false;cx.drawImage(img,-sc/2,-sc/2-4,sc,sc)}
  cx.restore();

  if(n.flash>0){
    cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,n.flash*6);
    cx.drawImage(glow('#ffffff'),sx-sc/2,sy-sc/2,sc,sc);cx.restore();
  }

  if(inst.status){
    cx.save();
    if(inst.status==='BRN'){
      cx.fillStyle='rgba(249,115,22,.78)';
      for(let f=0;f<3;f++){
        const fx=sx+Math.sin(t*8+f*2.1)*18,fy=sy-10-((t*35+f*14)%32);
        cx.beginPath();cx.arc(fx,fy,4-(fy-(sy-42))*.05,0,7);cx.fill();
      }
    }else if(inst.status==='PAR'){
      cx.strokeStyle='#facc15';cx.lineWidth=2.2;
      const px=sx+Math.cos(t*14)*20,py=sy+Math.sin(t*11)*14;
      cx.beginPath();cx.moveTo(px-6,py-6);cx.lineTo(px+2,py);cx.lineTo(px-2,py+2);cx.lineTo(px+6,py+8);cx.stroke();
    }else if(inst.status==='PSN'){
      cx.fillStyle='rgba(168,85,247,.82)';
      for(let f=0;f<3;f++){
        const px=sx+Math.cos(t*4+f*2)*16,py=sy-12-((t*24+f*12)%28);
        cx.beginPath();cx.arc(px,py,3.5,0,7);cx.fill();
      }
    }else if(inst.status==='FRZ'){
      cx.fillStyle='rgba(56,189,248,.34)';
      cx.strokeStyle='#bae6fd';cx.lineWidth=2.5;
      cx.beginPath();
      cx.moveTo(sx-26,sy+20);cx.lineTo(sx-30,sy-16);cx.lineTo(sx-10,sy-36);
      cx.lineTo(sx+14,sy-34);cx.lineTo(sx+30,sy-12);cx.lineTo(sx+24,sy+20);
      cx.closePath();cx.fill();cx.stroke();
      cx.strokeStyle='rgba(255,255,255,.65)';cx.lineWidth=1.5;
      cx.beginPath();cx.moveTo(sx-14,sy-24);cx.lineTo(sx-4,sy-8);cx.moveTo(sx+6,sy-22);cx.lineTo(sx+14,sy-4);cx.stroke();
    }
    cx.restore();
  }
  if(inst.confusedTimer>0){
    cx.save();
    for(let c=0;c<3;c++){
      const ca=t*5+c*2.094;
      const ox2=sx+Math.cos(ca)*22,oy2=sy-36+Math.sin(ca)*7;
      cx.fillStyle=c%2?'#f472b6':'#fde047';
      cx.beginPath();cx.arc(ox2,oy2,3.5,0,7);cx.fill();
    }
    cx.restore();
  }

  // Tag discreta P1/P2/P3/P4 + Barra de HP/Stamina
  const bw=84,bh=9,pct=Math.max(0,inst.hp/inst.maxHp),stPct=Math.max(0,inst.stamina/inst.maxStamina);
  cx.fillStyle='rgba(0,0,0,.82)';cx.fillRect(x-bw/2-1,y-52,bw+2,bh+5);
  cx.fillStyle=pct>.5?'#22c55e':pct>.25?'#eab308':'#ef4444';cx.fillRect(x-bw/2,y-51,bw*pct,bh);
  cx.fillStyle='#38bdf8';cx.fillRect(x-bw/2,y-51+bh+1,bw*stPct,3);

  cx.font='900 11px "Segoe UI",sans-serif';
  cx.textAlign='center';
  cx.fillStyle='rgba(0,0,0,.8)';cx.fillText(pl.name,x+1,y-56);
  cx.fillStyle=ring;cx.fillText(pl.name,x,y-57);
}

function aimAndRangeIndicator(a,t){
  const me=myPlayer(),p=myPoke();
  if(!me||!p||me.eliminated||p.hp<=0)return;
  const pe=me.ent,x=lerp(pe.px,pe.x,a),y=lerp(pe.py,pe.y,a);

  if(G.hoveredMove>=0&&p.moves[G.hoveredMove]&&p.moves[G.hoveredMove].range>0){
    const mv=p.moves[G.hoveredMove];
    cx.save();
    cx.strokeStyle=tCol(mv.type);
    cx.fillStyle=tCol(mv.type);
    cx.globalAlpha=0.12;
    cx.beginPath();cx.arc(x,y,mv.range,0,7);cx.fill();
    cx.globalAlpha=0.55;
    cx.lineWidth=2;cx.setLineDash([6,6]);
    cx.beginPath();cx.arc(x,y,mv.range,0,7);cx.stroke();
    cx.restore();
  }

  // Mira direcional do jogador local
  cx.save();
  cx.fillStyle=me.color;
  const hx=x+pe.fx*48,hy=y+pe.fy*48;
  cx.beginPath();
  cx.moveTo(hx+pe.fx*8,hy+pe.fy*8);
  cx.lineTo(hx-pe.fy*6,hy+pe.fx*6);
  cx.lineTo(hx+pe.fy*6,hy-pe.fx*6);
  cx.fill();
  cx.restore();

  // Marcador de alvo selecionado (especialmente útil no PvPvP de 3-4 jogadores)
  const tgt=resolveTarget(me);
  if(tgt&&!tgt.eliminated&&activePoke(tgt)?.hp>0){
    const tx=lerp(tgt.ent.px,tgt.ent.x,a),ty=lerp(tgt.ent.py,tgt.ent.y,a);
    const pulse=34+Math.sin(t*8)*3;
    cx.save();
    cx.strokeStyle='rgba(248,113,113,.75)';
    cx.lineWidth=2;
    cx.setLineDash([5,4]);
    cx.beginPath();cx.ellipse(tx,ty+24,pulse,pulse*.42,0,0,7);cx.stroke();
    cx.restore();
  }
}

function drawLightningBolt(x1,y1,x2,y2,branches=2,alpha=1,col='#facc15'){
  const segs=10;
  const pts=[{x:x1,y:y1}];
  const dx=x2-x1,dy=y2-y1;
  const dist=Math.hypot(dx,dy)||1;
  const perpX=-dy/dist,perpY=dx/dist;

  for(let i=1;i<segs;i++){
    const t=i/segs;
    const jitter=(Math.random()-.5)*40*Math.sin(t*Math.PI);
    pts.push({x:x1+dx*t+perpX*jitter,y:y1+dy*t+perpY*jitter});
  }
  pts.push({x:x2,y:y2});

  cx.save();
  cx.globalCompositeOperation='lighter';
  cx.lineCap='round';
  cx.lineJoin='round';

  cx.strokeStyle=col;
  cx.lineWidth=11;
  cx.globalAlpha=alpha*.45;
  cx.beginPath();
  pts.forEach((p,i)=>i?cx.lineTo(p.x,p.y):cx.moveTo(p.x,p.y));
  cx.stroke();

  cx.strokeStyle='#ffffff';
  cx.lineWidth=3.5;
  cx.globalAlpha=alpha;
  cx.stroke();

  if(branches>0){
    for(let b=0;b<branches;b++){
      const idx=2+Math.floor(Math.random()*(pts.length-4));
      const p=pts[idx];
      const bx=p.x+(Math.random()-.5)*75;
      const by=p.y+25+Math.random()*55;
      cx.lineWidth=2;
      cx.strokeStyle='#fef08a';
      cx.beginPath();
      cx.moveTo(p.x,p.y);
      cx.lineTo((p.x+bx)/2+(Math.random()-.5)*16,(p.y+by)/2);
      cx.lineTo(bx,by);
      cx.stroke();
    }
  }
  cx.restore();
}

function drawPokemonProjectile(q,t){
  const tp=q.m.type,mv=q.m.name||'',c=tCol(tp),ang=q.ang||Math.atan2(q.vy,q.vx);
  const s=q.radius*(q.beam?6:5.2);

  if(q.beam){
    const sx=q.sx??q.x,sy=q.sy??q.y;
    const pulse=1+Math.sin(t*45)*.16;
    const bw=q.radius*1.65*pulse;
    const dist=Math.hypot(q.x-sx,q.y-sy);
    const ux=(q.x-sx)/(dist||1),uy=(q.y-sy)/(dist||1);
    const px=-uy,py=ux;

    const isIce=mv==='Ice Beam'||mv==='Sheer Cold'||mv==='Aurora Beam';
    const isHyper=mv==='Hyper Beam'||mv==='Judgment'||mv==='Doom Desire';
    const isSolar=mv==='Solar Beam';
    const isPsy=mv==='Psychic'||mv==='Psystrike'||mv==='Luster Purge'||mv==='Psycho Boost';
    const isDragon=mv==='Outrage'||mv==='Roar of Time'||mv==='Spacial Rend';
    const beamCol=isHyper?'#f59e0b':isSolar?'#4ade80':isIce?'#38bdf8':isPsy?'#ec4899':c;

    cx.save();
    cx.globalCompositeOperation='lighter';

    cx.drawImage(glow(beamCol),sx-38,sy-38,76,76);
    cx.fillStyle='#ffffff';cx.globalAlpha=.92;
    cx.beginPath();cx.arc(sx,sy,bw*.58,0,7);cx.fill();

    // Feixe principal
    cx.strokeStyle=beamCol;cx.lineWidth=bw*1.85;cx.lineCap='round';cx.globalAlpha=.34;
    cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(q.x,q.y);cx.stroke();
    cx.lineWidth=bw;cx.globalAlpha=.86;
    cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(q.x,q.y);cx.stroke();
    cx.strokeStyle=isSolar?'#fef08a':'#ffffff';cx.lineWidth=bw*.44;cx.globalAlpha=.96;
    cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(q.x,q.y);cx.stroke();

    if(isIce){
      // Ice Beam: zigue-zague cristalino duplo estilo Nintendo
      for(let sign of [-1,1]){
        cx.strokeStyle=sign>0?'#e0f2fe':'#7dd3fc';
        cx.lineWidth=2.6;cx.globalAlpha=.9;
        cx.beginPath();
        for(let d=0;d<=dist;d+=14){
          const zig=((Math.floor(d/14)%2)?1:-1)*sign*(bw*.68);
          const wx=sx+ux*d+px*zig,wy=sy+uy*d+py*zig;
          if(d===0)cx.moveTo(wx,wy);else cx.lineTo(wx,wy);
        }
        cx.stroke();
      }
    }else{
      // Onda espiral ao longo do feixe
      cx.strokeStyle=isHyper?'#fef08a':'#ffffff';cx.lineWidth=2.6;cx.globalAlpha=.78;
      cx.beginPath();
      for(let d=0;d<=dist;d+=10){
        const freq=isPsy?.14:.09;
        const amp=isPsy?bw*.95:bw*.72;
        const wave=Math.sin(d*freq-t*28)*amp;
        const wx=sx+ux*d+px*wave,wy=sy+uy*d+py*wave;
        if(d===0)cx.moveTo(wx,wy);else cx.lineTo(wx,wy);
      }
      cx.stroke();
    }

    // Anéis de energia viajando pelo feixe
    for(let d=32;d<dist-10;d+=48){
      const rx=sx+ux*d,ry=sy+uy*d;
      cx.save();
      cx.translate(rx,ry);cx.rotate(ang);
      cx.strokeStyle=isHyper?'#fde047':isDragon?'#c4b5fd':'#ffffff';
      cx.lineWidth=isHyper?3:2.4;cx.globalAlpha=.78;
      cx.beginPath();cx.ellipse(0,0,5.5,bw*.92,0,0,7);cx.stroke();
      cx.restore();
    }

    cx.drawImage(glow(beamCol),q.x-s*.72,q.y-s*.72,s*1.44,s*1.44);
    cx.fillStyle='#fff';cx.beginPath();cx.arc(q.x,q.y,bw*.62,0,7);cx.fill();
    cx.restore();
    return;
  }

  cx.save();
  cx.globalCompositeOperation='lighter';
  cx.globalAlpha=.85;
  cx.drawImage(glow(c),q.x-s/2,q.y-s/2,s,s);
  cx.globalCompositeOperation='source-over';

  cx.strokeStyle=c;cx.lineWidth=q.radius*1.25;cx.lineCap='round';cx.globalAlpha=.42;
  cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x-q.vx*.06,q.y-q.vy*.06);cx.stroke();
  cx.globalAlpha=1;

  cx.translate(q.x,q.y);
  cx.rotate(ang);

  if(mv==='Aura Sphere'){
    const p=1+Math.sin(t*30)*.14;
    cx.fillStyle='#0284c7';cx.beginPath();cx.arc(0,0,q.radius*1.15*p,0,7);cx.fill();
    cx.fillStyle='#38bdf8';cx.beginPath();cx.arc(0,0,q.radius*.85,0,7);cx.fill();
    cx.strokeStyle='#e0f2fe';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(0,0,q.radius*.5,q.radius*1.3,t*8,0,7);cx.stroke();
    cx.fillStyle='#ffffff';cx.beginPath();cx.arc(0,0,q.radius*.48,0,7);cx.fill();
  }else if(mv==='Shadow Ball'){
    const p=1+Math.sin(t*32)*.16;
    cx.fillStyle='#0f0720';cx.beginPath();cx.arc(0,0,q.radius*1.2*p,0,7);cx.fill();
    cx.strokeStyle='#a855f7';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,q.radius*1.02,0,7);cx.stroke();
    cx.strokeStyle='#e9d5ff';cx.lineWidth=1.8;
    for(let i=0;i<3;i++){
      const ba=t*18+i*2.1;
      cx.beginPath();cx.arc(0,0,q.radius*.85,ba,ba+1.1);cx.stroke();
    }
    cx.fillStyle='#3b0764';cx.beginPath();cx.arc(0,0,q.radius*.5,0,7);cx.fill();
  }else if(mv==='Moonblast'){
    const p=1+Math.sin(t*24)*.12;
    cx.fillStyle='#f472b6';cx.beginPath();cx.arc(0,0,q.radius*1.12*p,0,7);cx.fill();
    cx.fillStyle='#fbcfe8';cx.beginPath();cx.arc(0,0,q.radius*.78,0,7);cx.fill();
    cx.fillStyle='#ffffff';cx.beginPath();cx.arc(-3,-3,q.radius*.38,0,7);cx.fill();
    // Brilho estelar
    cx.strokeStyle='#fef08a';cx.lineWidth=2;
    for(let i=0;i<2;i++){
      const a2=t*10+i*1.57,rr=q.radius*1.35;
      cx.beginPath();cx.moveTo(Math.cos(a2)*rr,Math.sin(a2)*rr);cx.lineTo(Math.cos(a2)*(rr+5),Math.sin(a2)*(rr+5));cx.stroke();
    }
  }else if(tp==='fire'){
    const fl=1+Math.sin(t*35)*.18;
    const isSacred=mv==='Sacred Fire';
    cx.fillStyle=isSacred?'#dc2626':'#ea580c';
    cx.beginPath();cx.ellipse(-4,0,q.radius*1.55*fl,q.radius*1.08,0,0,7);cx.fill();
    cx.fillStyle='#facc15';cx.beginPath();cx.arc(2,0,q.radius*.8,0,7);cx.fill();
    cx.fillStyle='#fff';cx.beginPath();cx.arc(4,0,q.radius*.4,0,7);cx.fill();
  }else if(tp==='water'){
    cx.fillStyle='#0284c7';cx.beginPath();cx.ellipse(0,0,q.radius*1.38,q.radius*.96,0,0,7);cx.fill();
    cx.fillStyle='#38bdf8';cx.beginPath();cx.arc(2,0,q.radius*.78,0,7);cx.fill();
    cx.strokeStyle='#e0f2fe';cx.lineWidth=2.2;cx.beginPath();cx.ellipse(-2,0,q.radius*.4,q.radius*.95,0,0,7);cx.stroke();
    cx.fillStyle='#fff';cx.beginPath();cx.arc(4,-2,q.radius*.28,0,7);cx.fill();
  }else if(tp==='electric'){
    cx.fillStyle='#facc15';cx.beginPath();cx.arc(0,0,q.radius*.92,0,7);cx.fill();
    cx.strokeStyle='#fef08a';cx.lineWidth=2.5;
    for(let b=0;b<4;b++){
      const ba=t*25+b*1.57;
      cx.beginPath();
      cx.moveTo(Math.cos(ba)*6,Math.sin(ba)*6);
      cx.lineTo(Math.cos(ba+.3)*(q.radius+8),Math.sin(ba+.3)*(q.radius+8));
      cx.stroke();
    }
    cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,q.radius*.44,0,7);cx.fill();
  }else if(tp==='grass'){
    cx.rotate(t*20);
    cx.fillStyle='#16a34a';
    cx.beginPath();cx.moveTo(q.radius*1.5,0);cx.quadraticCurveTo(0,-q.radius*1.1,-q.radius*1.35,0);
    cx.quadraticCurveTo(0,q.radius*1.1,q.radius*1.5,0);cx.fill();
    cx.strokeStyle='#bbf7d0';cx.lineWidth=2;cx.beginPath();cx.moveTo(-q.radius,0);cx.lineTo(q.radius*1.15,0);cx.stroke();
  }else if(tp==='ice'){
    cx.fillStyle='#38bdf8';
    cx.beginPath();cx.moveTo(q.radius*1.6,0);cx.lineTo(0,-q.radius*.82);cx.lineTo(-q.radius*1.25,0);cx.lineTo(0,q.radius*.82);cx.closePath();cx.fill();
    cx.fillStyle='#e0f2fe';
    cx.beginPath();cx.moveTo(q.radius*1.05,0);cx.lineTo(0,-q.radius*.4);cx.lineTo(-q.radius*.7,0);cx.lineTo(0,q.radius*.4);cx.closePath();cx.fill();
  }else if(tp==='ghost'||tp==='poison'){
    const p=1+Math.sin(t*28)*.18;
    cx.fillStyle=tp==='ghost'?'#312e81':'#6b21a8';cx.beginPath();cx.arc(0,0,q.radius*1.15*p,0,7);cx.fill();
    cx.fillStyle=c;cx.beginPath();cx.arc(0,0,q.radius*.78,0,7);cx.fill();
    cx.fillStyle=tp==='ghost'?'#c7d2fe':'#f3e8ff';cx.beginPath();cx.arc(-2,-2,q.radius*.34,0,7);cx.fill();
    if(tp==='poison'){
      cx.fillStyle='#d8b4fe';
      cx.beginPath();cx.arc(-q.radius*.9,4,3,0,7);cx.arc(-q.radius*.7,-5,2.5,0,7);cx.fill();
    }
  }else if(tp==='rock'){
    cx.rotate(t*12);
    cx.fillStyle='#78716c';
    cx.beginPath();
    for(let i=0;i<6;i++){
      const a2=i*Math.PI/3,rr=q.radius*(i%2?1.2:.85);
      if(i===0)cx.moveTo(Math.cos(a2)*rr,Math.sin(a2)*rr);
      else cx.lineTo(Math.cos(a2)*rr,Math.sin(a2)*rr);
    }
    cx.closePath();cx.fill();
    cx.strokeStyle='#d6d3d1';cx.lineWidth=1.8;cx.stroke();
  }else if(tp==='psychic'||tp==='fairy'){
    cx.fillStyle=c;cx.beginPath();cx.arc(0,0,q.radius*.9,0,7);cx.fill();
    cx.strokeStyle='#fbcfe8';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(0,0,q.radius*.55,q.radius*1.35,0,0,7);cx.stroke();
    cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,q.radius*.45,0,7);cx.fill();
  }else{
    cx.fillStyle=c;cx.beginPath();cx.arc(0,0,q.radius,0,7);cx.fill();
    cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(0,0,q.radius*.68,0,7);cx.stroke();
    cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,q.radius*.4,0,7);cx.fill();
  }
  cx.restore();
}

function drawVfx(v){
  const prog=1-(v.l/v.ml);
  const alpha=Math.max(0,1-prog);
  const mv=v.mv||'';
  cx.save();

  if(v.k==='thunderStrike'){
    const rad=48*(.4+prog*.7);
    cx.globalCompositeOperation='lighter';
    cx.strokeStyle='#facc15';
    cx.lineWidth=4.5*(1-prog);
    cx.globalAlpha=alpha;
    cx.beginPath();
    cx.ellipse(v.x,v.y+18,rad,rad*.42,0,0,7);
    cx.stroke();

    cx.drawImage(glow('#facc15'),v.x-55,v.y-40,110,110);

    drawLightningBolt(v.x2,0,v.x,v.y+12,3,alpha,v.c);
    if(prog<.65){
      drawLightningBolt(v.x2+28,0,v.x+10,v.y+12,1,alpha*.75,'#fef08a');
    }
  }else if(v.k==='quake'){
    const rad=v.r*(.2+prog*.85);
    const isMagma=mv==='Precipice Blades';
    cx.strokeStyle=isMagma?'#ea580c':'#451a03';
    cx.lineWidth=4.5*(1-prog*.5);
    cx.globalAlpha=alpha*.92;
    for(let i=0;i<8;i++){
      const a2=i*(Math.PI/4)+.2;
      cx.beginPath();
      cx.moveTo(v.x+Math.cos(a2)*18,v.y+16+Math.sin(a2)*9);
      cx.lineTo(v.x+Math.cos(a2+.12)*(rad*.55),v.y+16+Math.sin(a2+.12)*(rad*.28));
      cx.lineTo(v.x+Math.cos(a2-.08)*rad,v.y+16+Math.sin(a2-.08)*(rad*.5));
      cx.stroke();
      if(isMagma){
        // Lâminas de magma erguendo do solo
        const bx=v.x+Math.cos(a2)*(rad*.65),by=v.y+14+Math.sin(a2)*(rad*.34);
        cx.fillStyle='#f97316';
        cx.beginPath();cx.moveTo(bx-6,by);cx.lineTo(bx,by-26*(1-prog*.4));cx.lineTo(bx+6,by);cx.closePath();cx.fill();
      }
    }
    cx.strokeStyle=isMagma?'#facc15':v.c;
    cx.lineWidth=6*(1-prog);
    cx.beginPath();
    cx.ellipse(v.x,v.y+16,rad,rad*.48,0,0,7);
    cx.stroke();
  }else if(v.k==='slash'){
    cx.translate(v.x,v.y);
    cx.rotate(v.ang);
    cx.globalCompositeOperation='lighter';
    if(mv==='X-Scissor'){
      // Corte em X clássico
      const len=v.r*1.05;
      for(let sgn of [-1,1]){
        cx.save();cx.rotate(sgn*.68);
        cx.strokeStyle=v.c;cx.lineWidth=9*(1-prog*.5);cx.lineCap='round';cx.globalAlpha=alpha*.7;
        cx.beginPath();cx.moveTo(-len,0);cx.lineTo(len,0);cx.stroke();
        cx.strokeStyle='#ffffff';cx.lineWidth=3.5*(1-prog*.5);cx.globalAlpha=alpha;
        cx.beginPath();cx.moveTo(-len*.85,0);cx.lineTo(len*.85,0);cx.stroke();
        cx.restore();
      }
    }else if(mv==='Close Combat'||mv==='Mach Punch'||mv==='Bullet Punch'){
      // Múltiplos impactos de socos rápidos
      for(let p=0;p<4;p++){
        const px=(Math.sin(p*2.4+prog*8)*18),py=(Math.cos(p*1.9)*18);
        const rr=v.r*.42*(1-prog*.4);
        cx.strokeStyle=p%2?'#ffffff':v.c;cx.lineWidth=3;cx.globalAlpha=alpha;
        cx.beginPath();cx.arc(px,py,rr,0,7);cx.stroke();
      }
    }else{
      const sweep=-1.1+prog*2.2;
      for(let c=-1;c<=1;c++){
        const off=c*11;
        cx.strokeStyle=c===0?'#ffffff':v.c;
        cx.lineWidth=(c===0?5.5:4)*(1-prog*.5);
        cx.lineCap='round';
        cx.globalAlpha=alpha*.95;
        cx.beginPath();
        cx.arc(-10,off,v.r*.88,sweep-.55,sweep+.35);
        cx.stroke();
      }
    }
  }else if(v.k==='dashLine'){
    cx.globalCompositeOperation='lighter';
    cx.strokeStyle=v.c;
    cx.lineWidth=18*(1-prog);
    cx.lineCap='round';
    cx.globalAlpha=alpha*.45;
    cx.beginPath();cx.moveTo(v.x,v.y);cx.lineTo(v.x2,v.y2);cx.stroke();
    cx.strokeStyle='#ffffff';
    cx.lineWidth=5*(1-prog);
    cx.globalAlpha=alpha*.75;
    cx.beginPath();cx.moveTo(v.x,v.y);cx.lineTo(v.x2,v.y2);cx.stroke();
    if(mv==='Quick Attack'||mv==='Mach Punch'||mv==='Bullet Punch'){
      // Linhas de velocidade paralelas
      const perpX=-Math.sin(v.ang)*14,perpY=Math.cos(v.ang)*14;
      cx.lineWidth=2;cx.globalAlpha=alpha*.65;
      for(let sgn of [-1,1]){
        cx.beginPath();cx.moveTo(v.x+perpX*sgn,v.y+perpY*sgn);cx.lineTo(v.x2+perpX*sgn,v.y2+perpY*sgn);cx.stroke();
      }
    }
  }else if(v.k==='aoeWave'){
    const rad=v.r*(.25+prog*.85);
    cx.globalCompositeOperation='lighter';
    if(mv==='Will-O-Wisp'){
      // Chamas fantasmagóricas orbitando em espiral
      for(let i=0;i<6;i++){
        const a2=prog*5+i*(Math.PI/3);
        const fx=v.x+Math.cos(a2)*rad*.78,fy=v.y+Math.sin(a2)*rad*.78;
        cx.fillStyle='#c084fc';cx.globalAlpha=alpha*.85;
        cx.beginPath();cx.arc(fx,fy,9*(1-prog*.3),0,7);cx.fill();
        cx.fillStyle='#e0f2fe';cx.beginPath();cx.arc(fx,fy,4.5*(1-prog*.3),0,7);cx.fill();
      }
    }else if(mv==='Dark Pulse'){
      // Anéis concêntricos sombrios estilo Gen 4
      for(let r=0;r<3;r++){
        const rr=rad*(1-r*.22);
        cx.strokeStyle=r===1?'#a855f7':'#4c1d95';
        cx.lineWidth=(7-r*2)*(1-prog*.4);
        cx.globalAlpha=alpha*.85;
        cx.beginPath();cx.arc(v.x,v.y,rr,0,7);cx.stroke();
      }
    }else if(mv==='Thunder Wave'){
      cx.strokeStyle='#facc15';cx.lineWidth=4*(1-prog*.5);cx.globalAlpha=alpha*.9;
      cx.beginPath();cx.arc(v.x,v.y,rad,0,7);cx.stroke();
      for(let i=0;i<6;i++){
        const a2=i*(Math.PI/3)+prog*2;
        cx.beginPath();cx.moveTo(v.x+Math.cos(a2)*rad*.7,v.y+Math.sin(a2)*rad*.7);
        cx.lineTo(v.x+Math.cos(a2+.25)*rad,v.y+Math.sin(a2+.25)*rad);cx.stroke();
      }
    }else{
      cx.strokeStyle=v.c;
      cx.lineWidth=8*(1-prog*.6);
      cx.globalAlpha=alpha*.85;
      cx.beginPath();cx.arc(v.x,v.y,rad,0,7);cx.stroke();

      cx.strokeStyle='#ffffff';
      cx.lineWidth=3*(1-prog*.6);
      cx.globalAlpha=alpha*.6;
      cx.beginPath();cx.arc(v.x,v.y,rad*.72,0,7);cx.stroke();

      cx.fillStyle=v.c;
      cx.globalAlpha=alpha*.16;
      cx.beginPath();cx.arc(v.x,v.y,rad,0,7);cx.fill();
    }
  }else if(v.k==='impact'){
    const rad=v.r*(.3+prog*.85);
    cx.translate(v.x,v.y);
    cx.globalCompositeOperation='lighter';
    cx.strokeStyle=v.c;cx.lineWidth=4.5*(1-prog);cx.globalAlpha=alpha*.92;
    cx.beginPath();cx.arc(0,0,rad,0,7);cx.stroke();

    const spikes=8;
    cx.strokeStyle='#ffffff';cx.lineWidth=2.5*(1-prog);
    for(let i=0;i<spikes;i++){
      const a2=i*(Math.PI*2/spikes)+prog*.45;
      cx.beginPath();
      cx.moveTo(Math.cos(a2)*rad*.3,Math.sin(a2)*rad*.3);
      cx.lineTo(Math.cos(a2)*rad*1.2,Math.sin(a2)*rad*1.2);
      cx.stroke();
    }
  }else if(v.k==='muzzle'){
    const rad=v.r*(1-prog*.4);
    cx.translate(v.x,v.y);cx.rotate(v.ang);
    cx.globalCompositeOperation='lighter';
    cx.strokeStyle=v.c;cx.lineWidth=3.5;cx.globalAlpha=alpha*.85;
    cx.beginPath();cx.ellipse(0,0,rad*.4,rad,0,0,7);cx.stroke();
    cx.fillStyle='#fff';cx.globalAlpha=alpha*.65;
    cx.beginPath();cx.arc(0,0,rad*.45,0,7);cx.fill();
  }else if(v.k==='heal'||v.k==='buff'){
    const rise=prog*44;
    cx.globalCompositeOperation='lighter';
    cx.strokeStyle=v.c;cx.lineWidth=3.5;cx.globalAlpha=alpha*.85;
    cx.beginPath();cx.ellipse(v.x,v.y+16-rise,v.r*(.65+prog*.25),14,0,0,7);cx.stroke();
    cx.strokeStyle=v.c2;cx.lineWidth=2.5;cx.globalAlpha=alpha*.7;
    cx.beginPath();cx.ellipse(v.x,v.y+24-rise*.7,v.r*(.5+prog*.2),10,0,0,7);cx.stroke();
  }
  cx.restore();
}

function render(a){
  const t=G.rt;
  cx.save();
  cx.fillStyle=ARENAS[G.arenaId]?.bgFill||'#0d1626';cx.fillRect(0,0,W,H);
  if(G.shake>.1)cx.translate((Math.random()*2-1)*G.shake,(Math.random()*2-1)*G.shake);
  cx.drawImage(bg,0,0);

  if(G.arenaId==='forest'){
    cx.save();cx.fillStyle='#bef264';
    for(let i=0;i<14;i++){
      const fx=(i*73+Math.sin(t*.7+i)*35)%W,fy=(i*97+Math.cos(t*.9+i*2)*24)%H;
      cx.globalAlpha=.18+.18*Math.sin(t*3+i);
      cx.beginPath();cx.arc(fx,fy,2.2,0,7);cx.fill();
    }
    cx.restore();
  }else if(G.arenaId==='desert'){
    cx.save();cx.fillStyle='rgba(254,215,170,.22)';
    for(let i=0;i<16;i++){
      const sx=((i*89+t*55)%W),sy=(i*67+Math.sin(t*1.2+i)*12)%H;
      cx.fillRect(sx,sy,4,1.5);
    }
    cx.restore();
  }else if(G.arenaId==='volcano'){
    cx.save();
    for(let i=0;i<18;i++){
      const ex=(i*61+Math.sin(t*2+i)*18)%W,ey=H-((t*42+i*47)%H);
      cx.fillStyle=i%2?'#fb923c':'#facc15';
      cx.globalAlpha=.25+.2*Math.sin(t*5+i);
      cx.beginPath();cx.arc(ex,ey,2,0,7);cx.fill();
    }
    cx.restore();
  }else if(G.arenaId==='ice'){
    cx.save();cx.fillStyle='#e0f2fe';
    for(let i=0;i<18;i++){
      const ix=(i*59+Math.sin(t+i)*22)%W,iy=(t*28+i*53)%H;
      cx.globalAlpha=.22+.15*Math.sin(t*2+i);
      cx.beginPath();cx.arc(ix,iy,2,0,7);cx.fill();
    }
    cx.restore();
  }

  if(G.envTint>0){
    cx.save();
    cx.fillStyle=G.envColor;
    cx.globalAlpha=Math.min(.48,G.envTint);
    cx.fillRect(0,0,W,H);
    cx.restore();
  }

  aimAndRangeIndicator(a,t);
  for(const pl of G.players)fighter(pl,a,t);

  for(const q of G.proj){
    if(q.aoe){
      const c=tCol(q.m.type);
      cx.save();cx.strokeStyle=c;cx.lineWidth=5;cx.globalAlpha=Math.max(.1,q.life*2.8);
      cx.beginPath();cx.arc(q.x,q.y,q.radius*(1.12-q.life),0,7);cx.stroke();cx.restore();
      continue;
    }
    drawPokemonProjectile(q,t);
  }

  for(let k=0;k<VN;k++){const v=VFX[k];if(v.a)drawVfx(v)}

  for(let k=0;k<PN;k++){
    const q=PART[k];if(!q.a)continue;
    const al=Math.min(1,(q.l/(q.ml||.5))*1.4);
    cx.save();
    cx.globalAlpha=al;
    cx.fillStyle=q.c;
    if(q.sh===1){
      cx.translate(q.x,q.y);cx.rotate(q.l*10);
      cx.beginPath();cx.moveTo(0,-q.sz);cx.lineTo(q.sz*.7,0);cx.lineTo(0,q.sz);cx.lineTo(-q.sz*.7,0);cx.closePath();cx.fill();
    }else if(q.sh===2){
      cx.beginPath();cx.arc(q.x,q.y,q.sz*.7,0,7);cx.fill();
      cx.fillStyle='#fff';cx.beginPath();cx.arc(q.x,q.y,q.sz*.3,0,7);cx.fill();
    }else{
      cx.fillRect(q.x-q.sz/2,q.y-q.sz/2,q.sz,q.sz);
    }
    cx.restore();
  }
  cx.globalAlpha=1;
  cx.textAlign='center';
  for(let k=0;k<TN;k++){
    const q=TXT[k];if(!q.a)continue;
    cx.font=`900 ${q.s}px "Segoe UI",sans-serif`;
    cx.fillStyle='rgba(0,0,0,.75)';cx.fillText(q.t,q.x+1.5,q.y+1.5);cx.fillStyle=q.c;cx.fillText(q.t,q.x,q.y);
  }
  cx.restore();
}
