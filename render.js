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

const HY=115,VPX=480,VPY=-120;
const projX=(xb,y)=>VPX+(xb-VPX)*((y-VPY)/(H-VPY));
const getDepthScale=y=>lerp(.78,1.18,clamp((y-40)/460,0,1));

function drawLightBeams(g,col1,col2){
  g.save();
  g.globalCompositeOperation='lighter';
  const beams=[[120,0,260,310,H],[420,0,540,580,H],[760,0,890,680,H]];
  beams.forEach(([x1,y1,x2,bx,by],idx)=>{
    const gr=g.createLinearGradient((x1+x2)/2,y1,bx,by);
    gr.addColorStop(0,idx%2?col2:col1);
    gr.addColorStop(.75,'rgba(255,255,255,.02)');
    gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;
    g.beginPath();
    g.moveTo(x1,y1);g.lineTo(x2,y1);g.lineTo(bx+95,by);g.lineTo(bx-95,by);
    g.closePath();g.fill();
  });
  g.restore();
}

function drawPerspectiveFloorGrid(g,lineCol,bandA,bandB,cols=10,rows=7){
  // Faixas horizontais com espaçamento em perspectiva + brilho atmosférico de horizonte
  for(let r=0;r<rows;r++){
    const y0=lerp(HY,H,Math.pow(r/rows,1.55));
    const y1=lerp(HY,H,Math.pow((r+1)/rows,1.55));
    g.fillStyle=r%2?bandA:bandB;
    g.fillRect(0,y0,W,y1-y0);
    g.strokeStyle=lineCol;g.lineWidth=1;
    g.beginPath();g.moveTo(0,y0);g.lineTo(W,y0);g.stroke();
  }
  // Linhas convergindo para o ponto de fuga (480, -120)
  g.strokeStyle=lineCol;g.lineWidth=1.2;
  for(let c=-2;c<=cols+2;c++){
    const xb=(c/cols)*W;
    g.beginPath();g.moveTo(projX(xb,HY),HY);g.lineTo(xb,H);g.stroke();
  }
  // Névoa suave de profundidade no horizonte (y = HY..HY+90)
  const hz=g.createLinearGradient(0,HY,0,HY+95);
  hz.addColorStop(0,'rgba(255,255,255,.10)');
  hz.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=hz;g.fillRect(0,HY,W,95);
}

const ARENAS={
  gym:{
    name:'Ginásio de Batalha',
    bgFill:'#0b1324',
    draw(g){
      const rnd=mkRng(777);
      // 1. Paredão de Fundo (y = 0..115): Arquibancadas + Placar Luminoso
      const wall=g.createLinearGradient(0,0,0,HY);
      wall.addColorStop(0,'#090f1d');wall.addColorStop(1,'#16223b');
      g.fillStyle=wall;g.fillRect(0,0,W,HY);

      for(let row=0;row<4;row++){
        const ry=18+row*22;
        g.fillStyle=row%2?'#172542':'#1e2f52';
        g.fillRect(0,ry,W,20);
        for(let sx=16;sx<W;sx+=18){
          if(sx>345&&sx<615&&row<3)continue;
          if(rnd()>.22){
            g.fillStyle=['#38bdf8','#f87171','#facc15','#a78bfa','#4ade80'][Math.floor(rnd()*5)];
            g.globalAlpha=.55;
            g.beginPath();g.arc(sx+(row%2)*6,ry+11,4.2,0,Math.PI*2);g.fill();
          }
        }
        g.globalAlpha=1;
      }
      // Mureta e faixa LED
      g.fillStyle='#0f172a';g.fillRect(0,HY-12,W,12);
      g.fillStyle='rgba(56,189,248,.45)';g.fillRect(0,HY-12,W,2.5);

      // Placar luminoso central
      g.fillStyle='#070c18';g.strokeStyle='#38bdf8';g.lineWidth=2.5;
      g.beginPath();g.roundRect(358,10,244,68,8);g.fill();g.stroke();
      g.fillStyle='rgba(56,189,248,.14)';g.fillRect(366,18,228,52);
      g.fillStyle='#ffcb05';g.font='900 16px "Segoe UI",sans-serif';g.textAlign='center';
      g.fillText('POKÉMON STADIUM',480,41);
      g.fillStyle='#38bdf8';g.font='800 11px "Segoe UI",sans-serif';
      g.fillText('ARENA OFICIAL • 3v3',480,60);

      // 2. Piso em Perspectiva (y = 115..H)
      const fl=g.createLinearGradient(0,HY,0,H);
      fl.addColorStop(0,'#132038');fl.addColorStop(.5,'#192b4a');fl.addColorStop(1,'#101b30');
      g.fillStyle=fl;g.fillRect(0,HY,W,H-HY);
      drawPerspectiveFloorGrid(g,'rgba(148,163,184,.11)','rgba(255,255,255,.025)','rgba(0,0,0,.04)',10,7);

      // Linhas da quadra em trapézio
      g.strokeStyle='rgba(248,250,252,.42)';g.lineWidth=3;
      g.beginPath();
      g.moveTo(projX(56,128),128);g.lineTo(projX(W-56,128),128);
      g.lineTo(W-34,H-24);g.lineTo(34,H-24);g.closePath();g.stroke();
      g.beginPath();g.moveTo(480,128);g.lineTo(480,H-24);g.stroke();

      // Emblema Pokébola em perspectiva (achatado em Y)
      g.save();
      g.translate(480,325);g.scale(1,.52);
      g.fillStyle='rgba(239,68,68,.24)';g.beginPath();g.arc(0,0,122,Math.PI,0);g.closePath();g.fill();
      g.fillStyle='rgba(248,250,252,.15)';g.beginPath();g.arc(0,0,122,0,Math.PI);g.closePath();g.fill();
      g.strokeStyle='rgba(248,250,252,.42)';g.lineWidth=5;g.beginPath();g.arc(0,0,122,0,Math.PI*2);g.stroke();
      g.lineWidth=7;g.beginPath();g.moveTo(-122,0);g.lineTo(-30,0);g.moveTo(30,0);g.lineTo(122,0);g.stroke();
      g.fillStyle='#192b4a';g.beginPath();g.arc(0,0,30,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(255,203,5,.7)';g.lineWidth=5;g.stroke();
      g.restore();

      // 3. Pilares 2.5D nas bordas com sombra projetada
      [[32,185],[W-32,185],[24,410],[W-24,410]].forEach(([px,py])=>{
        const s=getDepthScale(py),w=24*s,h=86*s,dir=px<480?1:-1;
        g.fillStyle='rgba(2,6,23,.52)';
        g.beginPath();g.ellipse(px+dir*22*s,py+6*s,34*s,10*s,dir*.22,0,Math.PI*2);g.fill();
        g.fillStyle='#1e293b';g.fillRect(px-w/2,py-h,w,h);
        g.fillStyle='#334155';g.fillRect(px-w/2,py-h,w*.45,h);
        g.fillStyle=px<480?'#38bdf8':'#f87171';
        g.fillRect(px-w*.35,py-h+8*s,w*.7,10*s);
      });

      // 4. Iluminação volumétrica
      drawLightBeams(g,'rgba(56,189,248,.10)','rgba(255,250,220,.10)');
      const vig=g.createRadialGradient(480,300,210,480,290,590);
      vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(2,6,23,.65)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }
  },
  forest:{
    name:'Floresta Viridian',
    bgFill:'#09180d',
    draw(g){
      const rnd=mkRng(1024);
      // 1. Paredão de Fundo (y = 0..115): Troncos gigantes e copas densas
      const sky=g.createLinearGradient(0,0,0,HY);
      sky.addColorStop(0,'#0c2212');sky.addColorStop(1,'#1c4526');
      g.fillStyle=sky;g.fillRect(0,0,W,HY);

      for(let x=25;x<W;x+=68){
        const tw=22+rnd()*18;
        g.fillStyle='#2a1d14';g.fillRect(x-tw/2,16,tw,HY-16);
        g.fillStyle='#3b291c';g.fillRect(x-tw/2,16,tw*.4,HY-16);
      }
      for(let x=0;x<=W;x+=48){
        const cr=34+rnd()*16;
        g.fillStyle='#0e2b15';g.beginPath();g.arc(x,18,cr,0,Math.PI*2);g.fill();
        g.fillStyle='#194a24';g.beginPath();g.arc(x-6,12,cr*.75,0,Math.PI*2);g.fill();
      }
      g.fillStyle='#102e17';g.fillRect(0,HY-8,W,8);

      // 2. Piso em Perspectiva (y = 115..H)
      const fl=g.createLinearGradient(0,HY,0,H);
      fl.addColorStop(0,'#17381f');fl.addColorStop(.55,'#1f4b29');fl.addColorStop(1,'#112b17');
      g.fillStyle=fl;g.fillRect(0,HY,W,H-HY);
      drawPerspectiveFloorGrid(g,'rgba(134,239,172,.06)','rgba(255,255,255,.02)','rgba(0,0,0,.04)',10,7);

      // Clareira de terra batida em perspectiva
      const dirt=g.createRadialGradient(480,325,25,480,325,290);
      dirt.addColorStop(0,'rgba(116,86,54,.52)');dirt.addColorStop(.72,'rgba(82,62,38,.24)');dirt.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=dirt;g.beginPath();g.ellipse(480,325,330,155,0,0,Math.PI*2);g.fill();

      // Círculo de pedras musgosas em perspectiva
      for(let i=0;i<16;i++){
        const a=i*(Math.PI*2/16);
        const rx=480+Math.cos(a)*145,ry=325+Math.sin(a)*76;
        const s=getDepthScale(ry);
        g.fillStyle='rgba(148,163,184,.26)';
        g.beginPath();g.ellipse(rx,ry,14*s,8*s,a,0,Math.PI*2);g.fill();
      }

      // Grama e flores silvestres escaladas por profundidade
      for(let i=0;i<70;i++){
        const x=55+rnd()*(W-110),y=HY+14+rnd()*(H-HY-28),s=getDepthScale(y);
        g.strokeStyle=rnd()>.5?'rgba(74,222,128,.28)':'rgba(34,197,94,.22)';
        g.lineWidth=1.6*s;
        g.beginPath();g.moveTo(x,y);g.lineTo(x-4*s,y-8*s);g.moveTo(x,y);g.lineTo(x+3*s,y-9*s);g.stroke();
        if(rnd()>.72){
          g.fillStyle=rnd()>.5?'rgba(250,204,21,.7)':'rgba(244,114,182,.68)';
          g.beginPath();g.arc(x+2*s,y-9*s,2.3*s,0,Math.PI*2);g.fill();
        }
      }

      // 3. Árvores 2.5D nas bordas com tronco vertical e sombra projetada
      [[34,175],[W-34,175],[26,320],[W-26,320],[32,455],[W-32,455]].forEach(([tx,ty])=>{
        const s=getDepthScale(ty),dir=tx<480?1:-1;
        g.fillStyle='rgba(4,14,7,.52)';
        g.beginPath();g.ellipse(tx+dir*28*s,ty+6*s,42*s,13*s,dir*.18,0,Math.PI*2);g.fill();
        g.fillStyle='#3b271a';g.fillRect(tx-9*s,ty-54*s,18*s,54*s);
        g.fillStyle='#143d1f';g.beginPath();g.arc(tx,ty-62*s,34*s,0,Math.PI*2);g.fill();
        g.fillStyle='#215e30';g.beginPath();g.arc(tx-6*s,ty-68*s,24*s,0,Math.PI*2);g.fill();
        g.fillStyle='rgba(134,239,172,.18)';g.beginPath();g.arc(tx-10*s,ty-74*s,13*s,0,Math.PI*2);g.fill();
      });

      // 4. Raios de sol volumétricos pela copa
      drawLightBeams(g,'rgba(254,240,138,.12)','rgba(187,247,208,.09)');
      const vig=g.createRadialGradient(480,300,210,480,290,590);
      vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(2,10,5,.65)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }
  },
  desert:{
    name:'Deserto Escaldante',
    bgFill:'#2e1908',
    draw(g){
      const rnd=mkRng(2048);
      // 1. Paredão de Fundo (y = 0..115): Céu dourado, pirâmides e falésias de arenito
      const sky=g.createLinearGradient(0,0,0,HY);
      sky.addColorStop(0,'#7c3aed22');sky.addColorStop(0,'#5b2c10');sky.addColorStop(.55,'#b46524');sky.addColorStop(1,'#d99142');
      g.fillStyle=sky;g.fillRect(0,0,W,HY);

      // Pirâmides no horizonte
      [[210,96,95],[490,94,120],[760,98,88]].forEach(([px,py,pw])=>{
        g.fillStyle='#8c5020';
        g.beginPath();g.moveTo(px-pw,py);g.lineTo(px,py-pw*.62);g.lineTo(px+pw,py);g.closePath();g.fill();
        g.fillStyle='#b87234';
        g.beginPath();g.moveTo(px-pw,py);g.lineTo(px,py-pw*.62);g.lineTo(px-6,py);g.closePath();g.fill();
      });
      // Falésias de arenito na linha do horizonte
      g.fillStyle='#783f15';
      g.beginPath();g.moveTo(0,HY);
      for(let x=0;x<=W;x+=60)g.lineTo(x,HY-18-Math.sin(x*.02)*10);
      g.lineTo(W,HY);g.closePath();g.fill();

      // 2. Piso em Perspectiva (y = 115..H)
      const fl=g.createLinearGradient(0,HY,0,H);
      fl.addColorStop(0,'#9e6129');fl.addColorStop(.55,'#ba7939');fl.addColorStop(1,'#7d481b');
      g.fillStyle=fl;g.fillRect(0,HY,W,H-HY);
      drawPerspectiveFloorGrid(g,'rgba(254,215,170,.12)','rgba(255,237,213,.03)','rgba(67,20,7,.05)',10,7);

      // Ruína circular de arenito em perspectiva
      g.save();
      g.translate(480,325);g.scale(1,.52);
      g.fillStyle='rgba(120,74,34,.45)';g.beginPath();g.arc(0,0,136,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(254,240,138,.36)';g.lineWidth=4;g.stroke();
      g.beginPath();g.arc(0,0,92,0,Math.PI*2);g.stroke();
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        g.beginPath();g.moveTo(Math.cos(a)*92,Math.sin(a)*92);g.lineTo(Math.cos(a)*136,Math.sin(a)*136);g.stroke();
      }
      g.restore();

      // 3. Cactos altos e pilares de arenito 2.5D nas bordas com sombra projetada
      [[38,180],[W-38,180],[30,330],[W-30,330],[36,460],[W-36,460]].forEach(([cx0,cy0],idx)=>{
        const s=getDepthScale(cy0),dir=cx0<480?1:-1;
        g.fillStyle='rgba(45,18,4,.48)';
        g.beginPath();g.ellipse(cx0+dir*24*s,cy0+6*s,34*s,10*s,dir*.2,0,Math.PI*2);g.fill();
        if(idx%2===0){
          g.fillStyle='#15803d';
          g.beginPath();g.roundRect(cx0-8*s,cy0-54*s,16*s,54*s,7*s);g.fill();
          g.beginPath();g.roundRect(cx0-22*s,cy0-38*s,15*s,8*s,4*s);g.roundRect(cx0-22*s,cy0-50*s,8*s,18*s,4*s);g.fill();
          g.beginPath();g.roundRect(cx0+7*s,cy0-30*s,15*s,8*s,4*s);g.roundRect(cx0+14*s,cy0-44*s,8*s,20*s,4*s);g.fill();
        }else{
          g.fillStyle='#92400e';g.fillRect(cx0-12*s,cy0-48*s,24*s,48*s);
          g.fillStyle='#b45309';g.fillRect(cx0-12*s,cy0-48*s,10*s,48*s);
        }
      });

      // 4. Iluminação volumétrica solar
      drawLightBeams(g,'rgba(254,243,199,.14)','rgba(253,186,116,.10)');
      const vig=g.createRadialGradient(480,300,210,480,290,590);
      vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(41,18,4,.64)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }
  },
  volcano:{
    name:'Cratera Vulcânica',
    bgFill:'#120606',
    draw(g){
      const rnd=mkRng(4096);
      // 1. Paredão de Fundo (y = 0..115): Rochas vulcânicas e cascatas de lava
      const wall=g.createLinearGradient(0,0,0,HY);
      wall.addColorStop(0,'#0c0505');wall.addColorStop(1,'#291212');
      g.fillStyle=wall;g.fillRect(0,0,W,HY);

      // Silhuetas de paredões rochosos
      g.fillStyle='#1c0d0d';
      g.beginPath();g.moveTo(0,HY);
      for(let x=0;x<=W;x+=48)g.lineTo(x,28+rnd()*36);
      g.lineTo(W,HY);g.closePath();g.fill();

      // Cascatas de lava escorrendo pelo paredão
      [185,480,775].forEach(lx=>{
        const lg=g.createLinearGradient(lx,24,lx,HY);
        lg.addColorStop(0,'#dc2626');lg.addColorStop(.5,'#f97316');lg.addColorStop(1,'#facc15');
        g.fillStyle=lg;g.fillRect(lx-12,24,24,HY-24);
        g.fillStyle='rgba(254,240,138,.75)';g.fillRect(lx-4,24,8,HY-24);
        const pool=g.createRadialGradient(lx,HY,4,lx,HY,46);
        pool.addColorStop(0,'rgba(250,204,21,.55)');pool.addColorStop(1,'rgba(234,88,12,0)');
        g.fillStyle=pool;g.fillRect(lx-50,HY-25,100,50);
      });

      // 2. Piso em Perspectiva (y = 115..H)
      const fl=g.createLinearGradient(0,HY,0,H);
      fl.addColorStop(0,'#261414');fl.addColorStop(.55,'#1d1010');fl.addColorStop(1,'#0e0606');
      g.fillStyle=fl;g.fillRect(0,HY,W,H-HY);
      drawPerspectiveFloorGrid(g,'rgba(249,115,22,.12)','rgba(255,255,255,.015)','rgba(0,0,0,.05)',10,7);

      // Fissuras de lava convergentes no chão
      for(let i=0;i<6;i++){
        const xb=i<3?(70+i*110):(W-70-(i-3)*110);
        g.strokeStyle='rgba(234,88,12,.42)';g.lineWidth=5;
        g.beginPath();g.moveTo(projX(xb,HY+8),HY+8);g.lineTo(xb,H);g.stroke();
        g.strokeStyle='rgba(250,204,21,.65)';g.lineWidth=1.8;g.stroke();
      }

      // Arena central de obsidiana em perspectiva
      g.save();
      g.translate(480,325);g.scale(1,.52);
      g.fillStyle='rgba(24,14,14,.86)';g.beginPath();g.arc(0,0,135,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(249,115,22,.65)';g.lineWidth=5;g.stroke();
      g.strokeStyle='rgba(250,204,21,.35)';g.lineWidth=2.5;
      g.beginPath();g.arc(0,0,98,0,Math.PI*2);g.stroke();
      g.restore();

      // 3. Rochas vulcânicas 2.5D nas bordas com sombra projetada
      [[36,185],[W-36,185],[28,330],[W-28,330],[36,460],[W-36,460]].forEach(([rx,ry])=>{
        const s=getDepthScale(ry),dir=rx<480?1:-1;
        g.fillStyle='rgba(0,0,0,.58)';
        g.beginPath();g.ellipse(rx+dir*22*s,ry+6*s,34*s,10*s,dir*.2,0,Math.PI*2);g.fill();
        g.fillStyle='#292524';
        g.beginPath();g.moveTo(rx-20*s,ry);g.lineTo(rx-8*s,ry-48*s);g.lineTo(rx+10*s,ry-42*s);g.lineTo(rx+20*s,ry);g.closePath();g.fill();
        g.fillStyle='#44403c';
        g.beginPath();g.moveTo(rx-20*s,ry);g.lineTo(rx-8*s,ry-48*s);g.lineTo(rx,ry);g.closePath();g.fill();
      });

      // 4. Iluminação volumétrica vulcânica
      drawLightBeams(g,'rgba(249,115,22,.12)','rgba(250,204,21,.08)');
      const vig=g.createRadialGradient(480,300,200,480,290,590);
      vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(127,29,29,.42)');
      g.fillStyle=vig;g.fillRect(0,0,W,H);
    }
  },
  ice:{
    name:'Pico Glacial',
    bgFill:'#071724',
    draw(g){
      const rnd=mkRng(8192);
      // 1. Paredão de Fundo (y = 0..115): Céu polar + Paredões de geleira cristalina
      const sky=g.createLinearGradient(0,0,0,HY);
      sky.addColorStop(0,'#061826');sky.addColorStop(1,'#144260');
      g.fillStyle=sky;g.fillRect(0,0,W,HY);

      // Aurora boreal sutil no fundo
      const aur=g.createLinearGradient(100,10,860,60);
      aur.addColorStop(0,'rgba(56,189,248,0)');aur.addColorStop(.5,'rgba(45,212,191,.18)');aur.addColorStop(1,'rgba(56,189,248,0)');
      g.fillStyle=aur;g.fillRect(0,12,W,46);

      // Paredões de geleira cristalina
      for(let x=0;x<W;x+=54){
        const ph=42+rnd()*48;
        g.fillStyle='#164e63';
        g.beginPath();g.moveTo(x-12,HY);g.lineTo(x+22,HY-ph);g.lineTo(x+58,HY);g.closePath();g.fill();
        g.fillStyle='rgba(186,230,253,.32)';
        g.beginPath();g.moveTo(x-12,HY);g.lineTo(x+22,HY-ph);g.lineTo(x+22,HY);g.closePath();g.fill();
      }

      // 2. Piso em Perspectiva (y = 115..H)
      const fl=g.createLinearGradient(0,HY,0,H);
      fl.addColorStop(0,'#164866');fl.addColorStop(.55,'#1d5c82');fl.addColorStop(1,'#0d3147');
      g.fillStyle=fl;g.fillRect(0,HY,W,H-HY);
      drawPerspectiveFloorGrid(g,'rgba(224,242,254,.14)','rgba(224,242,254,.03)','rgba(0,0,0,.04)',10,7);

      // Anel glacial central em perspectiva
      g.save();
      g.translate(480,325);g.scale(1,.52);
      g.strokeStyle='rgba(186,230,253,.52)';g.lineWidth=4.5;
      g.beginPath();g.arc(0,0,124,0,Math.PI*2);g.stroke();
      g.strokeStyle='rgba(56,189,248,.34)';g.lineWidth=2.5;
      g.beginPath();g.arc(0,0,84,0,Math.PI*2);g.stroke();
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        g.beginPath();g.moveTo(Math.cos(a)*44,Math.sin(a)*44);g.lineTo(Math.cos(a)*124,Math.sin(a)*124);g.stroke();
      }
      g.restore();

      // 3. Cristais de gelo 2.5D nas bordas com sombra projetada
      [[36,180],[W-36,180],[28,325],[W-28,325],[36,458],[W-36,458]].forEach(([ix,iy])=>{
        const s=getDepthScale(iy),dir=ix<480?1:-1;
        g.fillStyle='rgba(2,12,22,.46)';
        g.beginPath();g.ellipse(ix+dir*22*s,iy+6*s,32*s,10*s,dir*.2,0,Math.PI*2);g.fill();
        g.fillStyle='#38bdf8';
        g.beginPath();g.moveTo(ix-15*s,iy);g.lineTo(ix,iy-56*s);g.lineTo(ix+15*s,iy);g.closePath();g.fill();
        g.fillStyle='rgba(224,242,254,.65)';
        g.beginPath();g.moveTo(ix-15*s,iy);g.lineTo(ix,iy-56*s);g.lineTo(ix,iy);g.closePath();g.fill();
      });

      // 4. Iluminação volumétrica polar
      drawLightBeams(g,'rgba(186,230,253,.13)','rgba(56,189,248,.10)');
      const vig=g.createRadialGradient(480,300,210,480,290,590);
      vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(2,12,22,.62)');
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
const TINT_CV=document.createElement('canvas');TINT_CV.width=TINT_CV.height=128;
const TINT_CX=TINT_CV.getContext('2d');
function getTintedSilhouette(img,col){
  TINT_CX.clearRect(0,0,128,128);
  TINT_CX.globalCompositeOperation='source-over';
  TINT_CX.imageSmoothingEnabled=false;
  TINT_CX.drawImage(img,0,0,128,128);
  TINT_CX.globalCompositeOperation='source-atop';
  TINT_CX.fillStyle=col;
  TINT_CX.fillRect(0,0,128,128);
  return TINT_CV;
}

function fighter(pl,a,t){
  if(!pl||pl.eliminated)return;
  const inst=activePoke(pl);
  if(!inst||inst.hp<=0)return;
  const n=pl.ent,ring=pl.color;
  const x=lerp(n.px,n.x,a),y=lerp(n.py,n.y,a),ds=getDepthScale(y),L=inst.data.isLegendary,sc=(L?104:88)*ds,img=sprite(inst.data);
  const elemCol=tCol(inst.data.types[0]);
  let ox=n.rx,oy=n.ry;
  if(n.atkT>0){const k=Math.sin(Math.PI*(1-n.atkT/.36))*38*ds;ox+=n.ax*k;oy+=n.ay*k}
  const sx=x+ox,sy=y+oy,bob=inst.status==='FRZ'?0:Math.sin(t*5+n.x*.02)*2*ds;
  const footY=y+24*ds;

  if(img.complete&&img.naturalWidth){
    const sil=(n.atkT>0||inst.dashTimer>0)?getTintedSilhouette(img,elemCol):null;
    for(const g of n.tr){
      if(g.t<=0)continue;
      const gSc=(L?104:88)*getDepthScale(g.y);
      cx.save();
      cx.globalAlpha=Math.min(.55,g.t*2.2);
      cx.translate(g.x,g.y);
      if(n.fx>0)cx.scale(-1,1);
      cx.imageSmoothingEnabled=false;
      cx.drawImage(sil||img,-gSc/2,-gSc/2-4*getDepthScale(g.y),gSc,gSc);
      cx.restore();
    }
    if(n.atkT>0||inst.dashTimer>0){
      const dirX=n.atkT>0?n.ax:n.dx,dirY=n.atkT>0?n.ay:n.dy;
      for(let k=1;k<=2;k++){
        cx.save();
        cx.globalCompositeOperation='lighter';
        cx.globalAlpha=.32/k;
        cx.translate(sx-dirX*14*k*ds,sy+bob-dirY*14*k*ds);
        if(n.fx>0)cx.scale(-1,1);
        cx.imageSmoothingEnabled=false;
        cx.drawImage(sil,-sc/2,-sc/2-4*ds,sc,sc);
        cx.restore();
      }
      cx.save();
      cx.globalCompositeOperation='lighter';
      cx.globalAlpha=.35;
      cx.drawImage(glow(elemCol),sx-sc*.7,sy-sc*.7,sc*1.4,sc*1.4);
      cx.restore();
    }
  }

  // Sombra radial suave no chão (perspectiva 2.5D)
  const lx=(x-480)*.08,sr=34*ds;
  cx.save();
  cx.translate(x+lx,footY);
  cx.scale(1,.4);
  const shGrad=cx.createRadialGradient(0,0,0,0,0,sr);
  shGrad.addColorStop(0,'rgba(0,0,0,.58)');
  shGrad.addColorStop(.55,'rgba(0,0,0,.28)');
  shGrad.addColorStop(1,'rgba(0,0,0,0)');
  cx.fillStyle=shGrad;
  cx.beginPath();cx.arc(0,0,sr,0,7);cx.fill();
  cx.restore();

  // Aura elemental sutil no chão na cor do tipo primário
  cx.save();
  cx.globalCompositeOperation='lighter';
  cx.globalAlpha=.28;
  cx.drawImage(glow(elemCol),x-38*ds,footY-16*ds,76*ds,32*ds);
  cx.restore();

  if(L){cx.strokeStyle=`rgba(251,191,36,${.5+.2*Math.sin(t*5)})`;cx.lineWidth=4*ds;cx.beginPath();cx.ellipse(x,footY,38*ds,15*ds,0,0,7);cx.stroke()}
  cx.strokeStyle=ring;cx.lineWidth=2.5*ds;cx.beginPath();cx.ellipse(x,footY,30*ds,12*ds,0,0,7);cx.stroke();

  if(inst.buffTimer>0){
    cx.save();
    cx.strokeStyle=`rgba(251,191,36,${.45+.25*Math.sin(t*10)})`;
    cx.lineWidth=2.5*ds;
    for(let b=0;b<2;b++){
      const by=(y+20*ds)-((t*45+b*24)%48)*ds;
      cx.beginPath();cx.ellipse(x,by,(26-b*4)*ds,8*ds,0,0,7);cx.stroke();
    }
    cx.restore();
  }

  const tilt=clamp((n.x-n.px)*.032,-.22,.22);
  cx.save();
  if(inst.invulnTimer>0)cx.globalAlpha=.55;
  cx.translate(sx,sy+bob);
  if(n.atkT>0){
    if(n.atkCat==='phy'){
      cx.rotate((n.ax>=0?1:-1)*.436);
      if(n.fx>0)cx.scale(-1,1);
      cx.scale(1.45,.72);
      cx.filter=`brightness(1.8) drop-shadow(0 0 14px ${elemCol})`;
    }else{
      cx.translate(0,-26*ds);
      cx.rotate(tilt);
      if(n.fx>0)cx.scale(-1,1);
      cx.scale(.85,1.38);
      cx.filter=`brightness(2.0) drop-shadow(0 0 18px ${elemCol})`;
    }
  }else{
    cx.rotate(tilt);
    if(n.fx>0)cx.scale(-1,1);
    if(n.flash>0)cx.scale(1.12,.90);
  }
  if(img.complete&&img.naturalWidth){cx.imageSmoothingEnabled=false;cx.drawImage(img,-sc/2,-sc/2-4*ds,sc,sc)}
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
        const fx=sx+Math.sin(t*8+f*2.1)*18*ds,fy=sy-10*ds-((t*35+f*14)%32)*ds;
        cx.beginPath();cx.arc(fx,fy,Math.max(1.5,(4-(fy-(sy-42*ds))*.05)*ds),0,7);cx.fill();
      }
    }else if(inst.status==='PAR'){
      cx.strokeStyle='#facc15';cx.lineWidth=2.2*ds;
      const px=sx+Math.cos(t*14)*20*ds,py=sy+Math.sin(t*11)*14*ds;
      cx.beginPath();cx.moveTo(px-6*ds,py-6*ds);cx.lineTo(px+2*ds,py);cx.lineTo(px-2*ds,py+2*ds);cx.lineTo(px+6*ds,py+8*ds);cx.stroke();
    }else if(inst.status==='PSN'){
      cx.fillStyle='rgba(168,85,247,.82)';
      for(let f=0;f<3;f++){
        const px=sx+Math.cos(t*4+f*2)*16*ds,py=sy-12*ds-((t*24+f*12)%28)*ds;
        cx.beginPath();cx.arc(px,py,3.5*ds,0,7);cx.fill();
      }
    }else if(inst.status==='FRZ'){
      cx.fillStyle='rgba(56,189,248,.34)';
      cx.strokeStyle='#bae6fd';cx.lineWidth=2.5*ds;
      cx.beginPath();
      cx.moveTo(sx-26*ds,sy+20*ds);cx.lineTo(sx-30*ds,sy-16*ds);cx.lineTo(sx-10*ds,sy-36*ds);
      cx.lineTo(sx+14*ds,sy-34*ds);cx.lineTo(sx+30*ds,sy-12*ds);cx.lineTo(sx+24*ds,sy+20*ds);
      cx.closePath();cx.fill();cx.stroke();
      cx.strokeStyle='rgba(255,255,255,.65)';cx.lineWidth=1.5*ds;
      cx.beginPath();cx.moveTo(sx-14*ds,sy-24*ds);cx.lineTo(sx-4*ds,sy-8*ds);cx.moveTo(sx+6*ds,sy-22*ds);cx.lineTo(sx+14*ds,sy-4*ds);cx.stroke();
    }
    cx.restore();
  }
  if(inst.confusedTimer>0){
    cx.save();
    for(let c=0;c<3;c++){
      const ca=t*5+c*2.094;
      const ox2=sx+Math.cos(ca)*22*ds,oy2=sy-36*ds+Math.sin(ca)*7*ds;
      cx.fillStyle=c%2?'#f472b6':'#fde047';
      cx.beginPath();cx.arc(ox2,oy2,3.5*ds,0,7);cx.fill();
    }
    cx.restore();
  }

  // Tag discreta P1/P2/P3/P4 + Barra de HP/Stamina
  const bw=84*ds,bh=9*ds,barY=y-52*ds,pct=Math.max(0,inst.hp/inst.maxHp),stPct=Math.max(0,inst.stamina/inst.maxStamina);
  cx.fillStyle='rgba(0,0,0,.82)';cx.fillRect(x-bw/2-1,barY,bw+2,bh+5*ds);
  cx.fillStyle=pct>.5?'#22c55e':pct>.25?'#eab308':'#ef4444';cx.fillRect(x-bw/2,barY+1,bw*pct,bh);
  cx.fillStyle='#38bdf8';cx.fillRect(x-bw/2,barY+1+bh+1,bw*stPct,3*ds);

  cx.font=`900 ${Math.round(11*ds)}px "Segoe UI",sans-serif`;
  cx.textAlign='center';
  cx.fillStyle='rgba(0,0,0,.8)';cx.fillText(pl.name,x+1,barY-4*ds);
  cx.fillStyle=ring;cx.fillText(pl.name,x,barY-5*ds);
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
    const bw=q.radius*1.7*pulse;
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

    // Reflexo luminoso projetado no chão 2.5D logo abaixo do raio
    cx.strokeStyle=beamCol;cx.lineWidth=bw*2.6;cx.lineCap='round';cx.globalAlpha=.16;
    cx.beginPath();cx.moveTo(sx,sy+26);cx.lineTo(q.x,q.y+26);cx.stroke();

    cx.drawImage(glow(beamCol),sx-42,sy-42,84,84);
    cx.fillStyle='#ffffff';cx.globalAlpha=.94;
    cx.beginPath();cx.arc(sx,sy,bw*.62,0,7);cx.fill();

    // Canhão de energia espesso: camada externa saturada + núcleo branco puro
    cx.strokeStyle=beamCol;cx.lineWidth=bw*2.1;cx.globalAlpha=.36;
    cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(q.x,q.y);cx.stroke();
    cx.lineWidth=bw*1.12;cx.globalAlpha=.88;
    cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(q.x,q.y);cx.stroke();
    cx.strokeStyle=isSolar?'#fef9c3':'#ffffff';cx.lineWidth=bw*.48;cx.globalAlpha=.98;
    cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(q.x,q.y);cx.stroke();

    if(isIce){
      // Ice Beam: zigue-zague cristalino duplo + hélice de gelo
      for(const sign of [-1,1]){
        cx.strokeStyle=sign>0?'#e0f2fe':'#7dd3fc';
        cx.lineWidth=2.6;cx.globalAlpha=.9;
        cx.beginPath();
        for(let d=0;d<=dist;d+=14){
          const zig=((Math.floor(d/14)%2)?1:-1)*sign*(bw*.72);
          const wx=sx+ux*d+px*zig,wy=sy+uy*d+py*zig;
          if(d===0)cx.moveTo(wx,wy);else cx.lineTo(wx,wy);
        }
        cx.stroke();
      }
    }else{
      // Dupla hélice / espiral de energia enrolando ao redor do feixe
      for(const sign of [-1,1]){
        cx.strokeStyle=sign>0?'#ffffff':(isHyper?'#fde047':beamCol);
        cx.lineWidth=2.4;cx.globalAlpha=.82;
        cx.beginPath();
        for(let d=0;d<=dist;d+=9){
          const freq=isPsy?.13:.095;
          const amp=(isPsy?bw*.98:bw*.78)*sign;
          const wave=Math.sin(d*freq-t*30)*amp;
          const wx=sx+ux*d+px*wave,wy=sy+uy*d+py*wave;
          if(d===0)cx.moveTo(wx,wy);else cx.lineTo(wx,wy);
        }
        cx.stroke();
      }
    }

    // Anéis de onda de choque espaçados ao longo do trajeto
    for(let d=28;d<dist-8;d+=44){
      const rx=sx+ux*d,ry=sy+uy*d;
      cx.save();
      cx.translate(rx,ry);cx.rotate(ang);
      cx.strokeStyle=isHyper?'#fde047':isDragon?'#c4b5fd':'#ffffff';
      cx.lineWidth=isHyper?3.2:2.5;cx.globalAlpha=.82;
      cx.beginPath();cx.ellipse(0,0,6,bw*1.02,0,0,7);cx.stroke();
      cx.restore();
    }

    cx.drawImage(glow(beamCol),q.x-s*.76,q.y-s*.76,s*1.52,s*1.52);
    cx.fillStyle='#fff';cx.beginPath();cx.arc(q.x,q.y,bw*.66,0,7);cx.fill();
    cx.restore();
    return;
  }

  cx.save();
  cx.globalCompositeOperation='lighter';
  cx.globalAlpha=.85;
  cx.drawImage(glow(c),q.x-s/2,q.y-s/2,s,s);
  cx.globalCompositeOperation='source-over';

  cx.strokeStyle=c;cx.lineWidth=q.radius*1.2;cx.lineCap='round';cx.globalAlpha=.38;
  cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x-q.vx*.065,q.y-q.vy*.065);cx.stroke();
  cx.globalAlpha=1;

  cx.translate(q.x,q.y);
  cx.rotate(ang);

  if(tp==='fire'){
    // Língua de fogo alongada em degradê (branco -> amarelo -> laranja -> vermelho) + fumaça/fagulhas
    const fl=1+Math.sin(t*36)*.16;
    cx.fillStyle='rgba(71,85,105,.38)';
    cx.beginPath();cx.arc(-q.radius*2.2,-3,q.radius*.75,0,7);cx.arc(-q.radius*1.7,4,q.radius*.55,0,7);cx.fill();
    cx.fillStyle='#dc2626';
    cx.beginPath();cx.ellipse(-q.radius*.75,0,q.radius*1.85*fl,q.radius*1.12,0,0,7);cx.fill();
    cx.fillStyle='#f97316';
    cx.beginPath();cx.ellipse(-q.radius*.25,0,q.radius*1.45*fl,q.radius*.92,0,0,7);cx.fill();
    cx.fillStyle='#facc15';
    cx.beginPath();cx.ellipse(q.radius*.18,0,q.radius*1.02,q.radius*.68,0,0,7);cx.fill();
    cx.fillStyle='#ffffff';
    cx.beginPath();cx.arc(q.radius*.42,0,q.radius*.38,0,7);cx.fill();
    cx.fillStyle='#fde047';
    cx.beginPath();cx.arc(-q.radius*1.5,-7,2.2,0,7);cx.arc(-q.radius*1.2,8,2,0,7);cx.fill();
  }else if(tp==='water'){
    // Jato hidrodinâmico fluido com ondas senoidais e espuma branca nas bordas
    const r=q.radius;
    cx.fillStyle='#0284c7';
    cx.beginPath();cx.ellipse(-r*.2,0,r*1.65,r*1.02,0,0,7);cx.fill();
    cx.fillStyle='#38bdf8';
    cx.beginPath();cx.ellipse(r*.15,0,r*1.25,r*.75,0,0,7);cx.fill();
    cx.strokeStyle='#e0f2fe';cx.lineWidth=2.4;
    cx.beginPath();
    for(let x=-r*1.4;x<=r*1.2;x+=4){
      const wy=Math.sin(x*.35-t*26)*r*.42;
      if(x===-r*1.4)cx.moveTo(x,wy);else cx.lineTo(x,wy);
    }
    cx.stroke();
    cx.fillStyle='#ffffff';
    cx.beginPath();cx.arc(r*.55,-r*.35,r*.28,0,7);cx.arc(-r*.4,r*.62,r*.24,0,7);cx.arc(-r*.9,-r*.5,r*.2,0,7);cx.fill();
  }else if(tp==='grass'||tp==='bug'||tp==='steel'||tp==='flying'||tp==='dragon'){
    // Lâminas de energia em formato de lua crescente (crescent slash)
    if(tp==='grass'||tp==='bug')cx.rotate(t*18);
    const r=q.radius*1.35;
    cx.save();
    cx.globalCompositeOperation='lighter';
    cx.fillStyle=c;
    cx.beginPath();
    cx.arc(0,0,r,-1.25,1.25);
    cx.quadraticCurveTo(r*.25,0,Math.cos(-1.25)*r,Math.sin(-1.25)*r);
    cx.closePath();cx.fill();
    cx.fillStyle='#ffffff';
    cx.beginPath();
    cx.arc(2,0,r*.78,-1.05,1.05);
    cx.quadraticCurveTo(r*.45,0,Math.cos(-1.05)*r*.78+2,Math.sin(-1.05)*r*.78);
    cx.closePath();cx.fill();
    cx.restore();
  }else if(tp==='ghost'||tp==='psychic'||tp==='fairy'||tp==='dark'||tp==='fighting'){
    // Esferas de Energia (Shadow Ball, Aura Sphere, Moonblast, etc.) com aura turbulenta e anéis orbitais
    const p=1+Math.sin(t*30)*.14,r=q.radius;
    const darkCore=mv==='Shadow Ball'||tp==='dark'||tp==='ghost';
    cx.fillStyle=darkCore?'#0f0720':c;
    cx.beginPath();cx.arc(0,0,r*1.18*p,0,7);cx.fill();
    cx.strokeStyle=c;cx.lineWidth=3.2;cx.beginPath();cx.arc(0,0,r*1.04,0,7);cx.stroke();
    // Aura turbulenta ondulada
    cx.strokeStyle=darkCore?'#c084fc':'#ffffff';cx.lineWidth=2;
    for(let i=0;i<3;i++){
      const ba=t*18+i*2.09;
      cx.beginPath();cx.arc(0,0,r*(1.28+Math.sin(t*22+i)*.12),ba,ba+1.15);cx.stroke();
    }
    // Anel orbital giratório
    cx.strokeStyle=mv==='Aura Sphere'?'#e0f2fe':mv==='Moonblast'?'#fef08a':'#f5d0fe';
    cx.lineWidth=2.2;
    cx.beginPath();cx.ellipse(0,0,r*.52,r*1.42,t*9,0,7);cx.stroke();
    cx.fillStyle=darkCore?'#3b0764':'#ffffff';
    cx.beginPath();cx.arc(0,0,r*.48,0,7);cx.fill();
  }else if(tp==='electric'){
    cx.fillStyle='#facc15';cx.beginPath();cx.arc(0,0,q.radius*.94,0,7);cx.fill();
    cx.strokeStyle='#fef08a';cx.lineWidth=2.5;
    for(let b=0;b<5;b++){
      const ba=t*26+b*1.25;
      cx.beginPath();
      cx.moveTo(Math.cos(ba)*5,Math.sin(ba)*5);
      cx.lineTo(Math.cos(ba+.35)*(q.radius+9),Math.sin(ba+.35)*(q.radius+9));
      cx.stroke();
    }
    cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,q.radius*.46,0,7);cx.fill();
  }else if(tp==='ice'){
    cx.fillStyle='#38bdf8';
    cx.beginPath();cx.moveTo(q.radius*1.65,0);cx.lineTo(0,-q.radius*.84);cx.lineTo(-q.radius*1.25,0);cx.lineTo(0,q.radius*.84);cx.closePath();cx.fill();
    cx.fillStyle='#e0f2fe';
    cx.beginPath();cx.moveTo(q.radius*1.1,0);cx.lineTo(0,-q.radius*.42);cx.lineTo(-q.radius*.7,0);cx.lineTo(0,q.radius*.42);cx.closePath();cx.fill();
  }else if(tp==='poison'){
    const p=1+Math.sin(t*28)*.18;
    cx.fillStyle='#6b21a8';cx.beginPath();cx.arc(0,0,q.radius*1.15*p,0,7);cx.fill();
    cx.fillStyle=c;cx.beginPath();cx.arc(0,0,q.radius*.78,0,7);cx.fill();
    cx.fillStyle='#f3e8ff';cx.beginPath();cx.arc(-2,-2,q.radius*.34,0,7);cx.fill();
    cx.fillStyle='#d8b4fe';
    cx.beginPath();cx.arc(-q.radius*.95,4,3.2,0,7);cx.arc(-q.radius*.7,-5,2.5,0,7);cx.fill();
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
  }else{
    cx.fillStyle=c;cx.beginPath();cx.arc(0,0,q.radius,0,7);cx.fill();
    cx.strokeStyle='#fff';cx.lineWidth=2.2;cx.beginPath();cx.arc(0,0,q.radius*.68,0,7);cx.stroke();
    cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,q.radius*.42,0,7);cx.fill();
  }
  cx.restore();
}

function drawVfx(v){
  const prog=1-(v.l/v.ml);
  const alpha=Math.max(0,1-prog);
  const mv=v.mv||'';
  cx.save();

  if(v.k==='thunderStrike'){
    const rad=52*(.4+prog*.75);
    cx.globalCompositeOperation='lighter';
    cx.strokeStyle='#facc15';
    cx.lineWidth=4.5*(1-prog);
    cx.globalAlpha=alpha;
    cx.beginPath();
    cx.ellipse(v.x,v.y+18,rad,rad*.42,0,0,7);
    cx.stroke();
    cx.drawImage(glow('#facc15'),v.x-58,v.y-42,116,116);
    drawLightningBolt(v.x2,0,v.x,v.y+12,3,alpha,v.c);
    if(prog<.65)drawLightningBolt(v.x2+28,0,v.x+10,v.y+12,1,alpha*.75,'#fef08a');
  }else if(v.k==='quake'){
    const rad=v.r*(.2+prog*.85);
    const isMagma=mv==='Precipice Blades';
    // Rachaduras luminosas no chão em perspectiva 2.5D
    cx.strokeStyle=isMagma?'#ea580c':'#78350f';
    cx.lineWidth=5*(1-prog*.5);
    cx.globalAlpha=alpha*.95;
    for(let i=0;i<8;i++){
      const a2=i*(Math.PI/4)+.2;
      cx.beginPath();
      cx.moveTo(v.x+Math.cos(a2)*18,v.y+16+Math.sin(a2)*9);
      cx.lineTo(v.x+Math.cos(a2+.12)*(rad*.55),v.y+16+Math.sin(a2+.12)*(rad*.28));
      cx.lineTo(v.x+Math.cos(a2-.08)*rad,v.y+16+Math.sin(a2-.08)*(rad*.5));
      cx.stroke();
      cx.strokeStyle=isMagma?'#fde047':v.c;cx.lineWidth=1.8*(1-prog*.5);cx.stroke();
      cx.strokeStyle=isMagma?'#ea580c':'#78350f';cx.lineWidth=5*(1-prog*.5);
      // Pedaços de rocha saltando para cima com sombra no chão
      const rDist=rad*(.38+(i%3)*.18);
      const rx=v.x+Math.cos(a2)*rDist,ryGround=v.y+16+Math.sin(a2)*(rDist*.48);
      const jump=Math.sin(prog*Math.PI)*(24+(i%2)*14);
      cx.fillStyle='rgba(0,0,0,.42)';
      cx.beginPath();cx.ellipse(rx,ryGround,7,3,0,0,7);cx.fill();
      cx.fillStyle=isMagma?'#f97316':'#78716c';
      cx.beginPath();
      cx.moveTo(rx-6,ryGround-jump);cx.lineTo(rx,ryGround-jump-(isMagma?22:11));cx.lineTo(rx+6,ryGround-jump);
      cx.closePath();cx.fill();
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
    if(mv==='X-Scissor'||mv==='Shadow Force'){
      const len=v.r*1.12;
      for(const sgn of [-1,1]){
        cx.save();cx.rotate(sgn*.68);
        cx.strokeStyle=v.c;cx.lineWidth=10*(1-prog*.5);cx.lineCap='round';cx.globalAlpha=alpha*.75;
        cx.beginPath();cx.moveTo(-len,0);cx.lineTo(len,0);cx.stroke();
        cx.strokeStyle='#ffffff';cx.lineWidth=3.8*(1-prog*.5);cx.globalAlpha=alpha;
        cx.beginPath();cx.moveTo(-len*.88,0);cx.lineTo(len*.88,0);cx.stroke();
        cx.restore();
      }
    }else if(mv==='Close Combat'||mv==='Mach Punch'||mv==='Bullet Punch'){
      for(let p=0;p<4;p++){
        const px=Math.sin(p*2.4+prog*8)*18,py=Math.cos(p*1.9)*18;
        const rr=v.r*.44*(1-prog*.4);
        cx.strokeStyle=p%2?'#ffffff':v.c;cx.lineWidth=3.2;cx.globalAlpha=alpha;
        cx.beginPath();cx.arc(px,py,rr,0,7);cx.stroke();
      }
    }else{
      const sweep=-1.15+prog*2.3;
      for(let c=-1;c<=1;c++){
        const off=c*11;
        cx.strokeStyle=c===0?'#ffffff':v.c;
        cx.lineWidth=(c===0?6:4.2)*(1-prog*.5);
        cx.lineCap='round';
        cx.globalAlpha=alpha*.96;
        cx.beginPath();
        cx.arc(-10,off,v.r*.92,sweep-.55,sweep+.35);
        cx.stroke();
      }
    }
    // Faíscas voando na direção do golpe
    cx.fillStyle='#ffffff';cx.globalAlpha=alpha*.9;
    for(let s=0;s<5;s++){
      const sa=(s-2)*.35,sd=v.r*(.4+prog*1.15);
      cx.beginPath();cx.arc(Math.cos(sa)*sd,Math.sin(sa)*sd,2.5*(1-prog*.5),0,7);cx.fill();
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
      const perpX=-Math.sin(v.ang)*14,perpY=Math.cos(v.ang)*14;
      cx.lineWidth=2;cx.globalAlpha=alpha*.65;
      for(const sgn of [-1,1]){
        cx.beginPath();cx.moveTo(v.x+perpX*sgn,v.y+perpY*sgn);cx.lineTo(v.x2+perpX*sgn,v.y2+perpY*sgn);cx.stroke();
      }
    }
  }else if(v.k==='aoeWave'){
    const rad=v.r*(.25+prog*.85);
    cx.globalCompositeOperation='lighter';
    if(mv==='Will-O-Wisp'){
      for(let i=0;i<6;i++){
        const a2=prog*5+i*(Math.PI/3);
        const fx=v.x+Math.cos(a2)*rad*.78,fy=v.y+Math.sin(a2)*rad*.78;
        cx.fillStyle='#c084fc';cx.globalAlpha=alpha*.85;
        cx.beginPath();cx.arc(fx,fy,9*(1-prog*.3),0,7);cx.fill();
        cx.fillStyle='#e0f2fe';cx.beginPath();cx.arc(fx,fy,4.5*(1-prog*.3),0,7);cx.fill();
      }
    }else if(mv==='Dark Pulse'){
      for(let r=0;r<3;r++){
        const rr=rad*(1-r*.22);
        cx.strokeStyle=r===1?'#a855f7':'#4c1d95';
        cx.lineWidth=(7-r*2)*(1-prog*.4);
        cx.globalAlpha=alpha*.85;
        cx.beginPath();cx.ellipse(v.x,v.y+14,rr,rr*.5,0,0,7);cx.stroke();
      }
    }else if(mv==='Thunder Wave'){
      cx.strokeStyle='#facc15';cx.lineWidth=4*(1-prog*.5);cx.globalAlpha=alpha*.9;
      cx.beginPath();cx.ellipse(v.x,v.y+14,rad,rad*.5,0,0,7);cx.stroke();
      for(let i=0;i<6;i++){
        const a2=i*(Math.PI/3)+prog*2;
        cx.beginPath();cx.moveTo(v.x+Math.cos(a2)*rad*.7,v.y+14+Math.sin(a2)*rad*.35);
        cx.lineTo(v.x+Math.cos(a2+.25)*rad,v.y+14+Math.sin(a2+.25)*rad*.5);cx.stroke();
      }
    }else{
      // Cúpula expansiva de energia elemental + anel duplo no chão 2.5D + partículas subindo
      cx.fillStyle=v.c;cx.globalAlpha=alpha*.18;
      cx.beginPath();cx.arc(v.x,v.y+12,rad,Math.PI,0);cx.closePath();cx.fill();
      cx.strokeStyle=v.c;cx.lineWidth=7*(1-prog*.6);cx.globalAlpha=alpha*.85;
      cx.beginPath();cx.ellipse(v.x,v.y+14,rad,rad*.48,0,0,7);cx.stroke();
      cx.strokeStyle='#ffffff';cx.lineWidth=3*(1-prog*.6);cx.globalAlpha=alpha*.7;
      cx.beginPath();cx.ellipse(v.x,v.y+14,rad*.72,rad*.34,0,0,7);cx.stroke();
      cx.fillStyle='#ffffff';cx.globalAlpha=alpha*.8;
      for(let p=0;p<6;p++){
        const pa=p*(Math.PI/3)+prog*1.5,pr=rad*.65;
        cx.beginPath();cx.arc(v.x+Math.cos(pa)*pr,v.y+12-prog*38+Math.sin(pa)*pr*.4,2.5,0,7);cx.fill();
      }
    }
  }else if(v.k==='impact'){
    const rad=v.r*(.3+prog*.85);
    cx.save();
    cx.globalCompositeOperation='lighter';
    // Onda de choque elíptica achatada em perspectiva 2.5D no chão
    cx.strokeStyle=v.c;cx.lineWidth=4*(1-prog);cx.globalAlpha=alpha*.82;
    cx.beginPath();cx.ellipse(v.x,v.y+20,rad*1.25,rad*.48,0,0,7);cx.stroke();
    cx.restore();

    cx.translate(v.x,v.y);
    cx.globalCompositeOperation='lighter';
    cx.drawImage(glow(v.c),-rad*1.1,-rad*1.1,rad*2.2,rad*2.2);

    // Estrela de impacto estilo anime: 4 pontas longas + 4 pontas menores diagonais
    const drawStar=(outerR,innerR,col,lw)=>{
      cx.fillStyle=col;cx.strokeStyle=v.c;cx.lineWidth=lw;cx.globalAlpha=alpha;
      cx.beginPath();
      for(let i=0;i<8;i++){
        const a2=i*(Math.PI/4)+prog*.22;
        const rOut=i%2===0?outerR:outerR*.52;
        const rIn=innerR;
        const aMid=a2+Math.PI/8;
        if(i===0)cx.moveTo(Math.cos(a2)*rOut,Math.sin(a2)*rOut);
        else cx.lineTo(Math.cos(a2)*rOut,Math.sin(a2)*rOut);
        cx.lineTo(Math.cos(aMid)*rIn,Math.sin(aMid)*rIn);
      }
      cx.closePath();cx.fill();if(lw>0)cx.stroke();
    };
    drawStar(rad*1.35,rad*.14,'#ffffff',2.5*(1-prog*.4));
  }else if(v.k==='muzzle'){
    // Efeito de antecipação (Charge-up) estilo anime: núcleo brilhante + linhas implodindo + anéis concêntricos
    const rad=v.r*(1.1-prog*.45);
    cx.translate(v.x,v.y);
    cx.globalCompositeOperation='lighter';
    cx.drawImage(glow(v.c),-rad*1.4,-rad*1.4,rad*2.8,rad*2.8);

    // Linhas de energia convergindo para o centro (implosão)
    const outerR=v.r*2.1*(1-prog*.82);
    cx.strokeStyle='#ffffff';cx.lineWidth=2.2;cx.globalAlpha=alpha*.9;
    for(let i=0;i<8;i++){
      const a2=i*(Math.PI/4)+v.ang;
      cx.beginPath();
      cx.moveTo(Math.cos(a2)*outerR,Math.sin(a2)*outerR);
      cx.lineTo(Math.cos(a2)*(outerR*.35),Math.sin(a2)*(outerR*.35));
      cx.stroke();
    }

    // Anéis concêntricos na cor do tipo do golpe
    cx.strokeStyle=v.c;cx.lineWidth=3*(1-prog*.3);cx.globalAlpha=alpha*.88;
    cx.beginPath();cx.arc(0,0,rad*.95,0,7);cx.stroke();
    cx.strokeStyle='#ffffff';cx.lineWidth=2;cx.globalAlpha=alpha*.75;
    cx.beginPath();cx.arc(0,0,rad*.58,0,7);cx.stroke();

    // Núcleo brilhante pulsando
    cx.fillStyle='#ffffff';cx.globalAlpha=.95*alpha;
    cx.beginPath();cx.arc(0,0,rad*.38*(1+Math.sin(prog*18)*.2),0,7);cx.fill();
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

  if(G.arenaId==='gym'){
    cx.save();cx.fillStyle='rgba(226,232,240,.22)';
    for(let i=0;i<14;i++){
      const depth=.45+(i/13)*.95;
      const py=lerp(70,H-20,i/13)+Math.sin(t*.8+i)*10;
      const px=((i*79+t*26*depth)%W);
      cx.globalAlpha=.10+.12*Math.sin(t*2.2+i);
      cx.beginPath();cx.arc(px,py,1.3*depth,0,7);cx.fill();
    }
    cx.restore();
  }else if(G.arenaId==='forest'){
    cx.save();cx.fillStyle='#bef264';
    for(let i=0;i<16;i++){
      const depth=.45+(i/15)*1.05;
      const fy=lerp(80,H-18,i/15)+Math.cos(t*.9+i*2)*20*depth;
      const fx=(i*73+t*18*depth+Math.sin(t*.7+i)*30*depth)%W;
      cx.globalAlpha=.16+.20*Math.sin(t*3+i);
      cx.beginPath();cx.arc(fx,fy,1.8*depth,0,7);cx.fill();
    }
    cx.restore();
  }else if(G.arenaId==='desert'){
    cx.save();cx.fillStyle='rgba(254,215,170,.28)';
    for(let i=0;i<18;i++){
      const depth=.45+(i/17)*1.15;
      const sy=lerp(90,H-16,i/17)+Math.sin(t*1.2+i)*10*depth;
      const sx=((i*89+t*65*depth)%W);
      cx.fillRect(sx,sy,3.6*depth,1.3*depth);
    }
    cx.restore();
  }else if(G.arenaId==='volcano'){
    cx.save();
    for(let i=0;i<20;i++){
      const depth=.45+(i/19)*1.1;
      const ey=H-((t*46*depth+i*47)%H);
      const ex=(i*61+Math.sin(t*2+i)*18*depth+W)%W;
      cx.fillStyle=i%2?'#fb923c':'#facc15';
      cx.globalAlpha=.22+.22*Math.sin(t*5+i);
      cx.beginPath();cx.arc(ex,ey,1.7*depth,0,7);cx.fill();
    }
    cx.restore();
  }else if(G.arenaId==='ice'){
    cx.save();cx.fillStyle='#e0f2fe';
    for(let i=0;i<20;i++){
      const depth=.45+(i/19)*1.1;
      const iy=(t*32*depth+i*53)%H;
      const ix=(i*59+Math.sin(t+i)*22*depth+W)%W;
      cx.globalAlpha=.20+.16*Math.sin(t*2+i);
      cx.beginPath();cx.arc(ix,iy,1.7*depth,0,7);cx.fill();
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
  const sortedPlayers=[...G.players].sort((p1,p2)=>p1.ent.y-p2.ent.y);
  for(const pl of sortedPlayers)fighter(pl,a,t);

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
