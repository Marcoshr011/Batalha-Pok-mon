'use strict';
/* =====================================================================
   6. RENDERIZAÇÃO 3D REAL (WEBGL / THREE.JS) — ARENAS, LUTADORES & VFX
   ===================================================================== */
const cv=$('arena');
let selectedArena='gym';

const to3DX=x=>(x-480)*0.04;
const to3DZ=y=>(y-270)*0.04;
const to3DS=v=>v*0.04;

function mkRng(seed){
  let s=seed>>>0;
  return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
}

const ARENAS={
  gym:{name:'Ginásio de Batalha',bg:0x091020,fog:0x0b152a,fogD:0.013,hemi:[0x93c5fd,0x0f172a,0.95],dir:[0xffffff,1.55]},
  forest:{name:'Floresta Viridiana',bg:0x071a12,fog:0x0c291b,fogD:0.017,hemi:[0x86efac,0x142615,0.9],dir:[0xfef08a,1.45]},
  desert:{name:'Deserto Dourado',bg:0x2b1b0a,fog:0x422a11,fogD:0.015,hemi:[0xfde68a,0x451a03,0.95],dir:[0xffedd5,1.7]},
  volcano:{name:'Cratera Vulcânica',bg:0x170604,fog:0x2a0b05,fogD:0.018,hemi:[0xfb923c,0x1c0805,0.85],dir:[0xfdba74,1.4]},
  ice:{name:'Templo Glacial',bg:0x081b2b,fog:0x0e2c42,fogD:0.015,hemi:[0xe0f2fe,0x0c2438,1.05],dir:[0xe0f2fe,1.6]}
};

// ================= CENA, CÂMERA & RENDERIZADOR WEBGL =================
const scene=new THREE.Scene();
scene.background=new THREE.Color(ARENAS.gym.bg);
scene.fog=new THREE.FogExp2(ARENAS.gym.fog,ARENAS.gym.fogD);

const camera=new THREE.PerspectiveCamera(42,W/H,0.1,200);
camera.position.set(0,18.5,21.5);
camera.lookAt(0,0,0);

let renderer=null;
try{
  renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  renderer.setSize(W,H,false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
}catch(e){
  console.error('WebGLRenderer init failed:',e);
  const st=$('pvp-status');if(st)st.textContent='3D ERROR: '+e.message;
}

const hemiLight=new THREE.HemisphereLight(0x93c5fd,0x0f172a,0.95);
scene.add(hemiLight);

const dirLight=new THREE.DirectionalLight(0xffffff,1.55);
dirLight.position.set(10,24,14);
dirLight.castShadow=true;
dirLight.shadow.mapSize.set(1024,1024);
dirLight.shadow.camera.near=2;
dirLight.shadow.camera.far=70;
dirLight.shadow.camera.left=-24;
dirLight.shadow.camera.right=24;
dirLight.shadow.camera.top=18;
dirLight.shadow.camera.bottom=-18;
dirLight.shadow.bias=-0.0005;
scene.add(dirLight);

const arenaGroup=new THREE.Group();
scene.add(arenaGroup);

const fightersGroup=new THREE.Group();
scene.add(fightersGroup);

const fxGroup=new THREE.Group();
scene.add(fxGroup);

const fxPool=Array.from({length:140},()=>{
  const m=new THREE.Mesh();
  m.visible=false;
  fxGroup.add(m);
  return m;
});
let fxIdx=0;
function resetFxPool(){
  for(let i=0;i<fxIdx;i++)fxPool[i].visible=false;
  fxIdx=0;
}
function allocFx(geo,mat){
  if(fxIdx>=fxPool.length)return null;
  const m=fxPool[fxIdx++];
  m.geometry=geo;
  m.material=mat;
  m.position.set(0,0,0);
  m.rotation.set(0,0,0);
  m.quaternion.identity();
  m.scale.set(1,1,1);
  m.visible=true;
  return m;
}

const ambGroup=new THREE.Group();
scene.add(ambGroup);

// ================= GEOMETRIAS & MATERIAIS COMPARTILHADOS =================
const GEO={
  plane:new THREE.PlaneGeometry(1,1),
  sphere:new THREE.SphereGeometry(1,16,12),
  cyl:new THREE.CylinderGeometry(1,1,1,14,1,false),
  cylOpen:new THREE.CylinderGeometry(1,1,1,16,1,true),
  torus:new THREE.TorusGeometry(1,0.11,10,28),
  ring:new THREE.RingGeometry(0.84,1,32),
  circle:new THREE.CircleGeometry(1,24),
  oct:new THREE.OctahedronGeometry(1,0),
  cone:new THREE.ConeGeometry(1,1,8),
  box:new THREE.BoxGeometry(1,1,1)
};

const MAT_ADD={},MAT_STD={};
function getAddMat(col,op=0.85){
  const k=col+'_'+Math.round(op*20);
  if(!MAT_ADD[k])MAT_ADD[k]=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  return MAT_ADD[k];
}
function getBasicMat(col,op=1){
  const k=col+'_'+Math.round(op*20);
  if(!MAT_STD[k])MAT_STD[k]=new THREE.MeshBasicMaterial({color:col,transparent:op<1,opacity:op,side:THREE.DoubleSide});
  return MAT_STD[k];
}

// Pool de luzes pontuais dinâmicas para ataques
const dynLights=Array.from({length:6},()=>{
  const l=new THREE.PointLight(0xffffff,0,14,1.6);
  l.visible=false;
  scene.add(l);
  return l;
});
let dynLightIdx=0;
function useDynLight(x,y,z,col,intensity=5,dist=13){
  if(dynLightIdx>=dynLights.length)return;
  const l=dynLights[dynLightIdx++];
  l.visible=true;
  l.position.set(x,y,z);
  l.color.set(col);
  l.intensity=intensity;
  l.distance=dist;
}

// ================= TEXTURAS DE PISO PROCEDURAIS =================
const FLOOR_TEX_CACHE={};
function makeFloorTexture(id){
  if(FLOOR_TEX_CACHE[id])return FLOOR_TEX_CACHE[id];
  const c=document.createElement('canvas');c.width=1024;c.height=640;
  const g=c.getContext('2d'),w=1024,h=640;
  if(id==='gym'){
    g.fillStyle='#13223d';g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(56,189,248,0.16)';g.lineWidth=2;
    for(let x=0;x<=w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
    for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
    g.strokeStyle='rgba(255,255,255,0.28)';g.lineWidth=6;
    g.strokeRect(24,24,w-48,h-48);
    g.beginPath();g.moveTo(w/2,24);g.lineTo(w/2,h-24);g.stroke();
    g.beginPath();g.arc(w/2,h/2,98,0,Math.PI*2);g.stroke();
    g.fillStyle='rgba(239,68,68,0.18)';g.beginPath();g.arc(w/2,h/2,95,Math.PI,Math.PI*2);g.fill();
    g.fillStyle='rgba(255,255,255,0.14)';g.beginPath();g.arc(w/2,h/2,95,0,Math.PI);g.fill();
    g.fillStyle='#13223d';g.beginPath();g.arc(w/2,h/2,26,0,Math.PI*2);g.fill();g.stroke();
  }else if(id==='forest'){
    g.fillStyle='#193822';g.fillRect(0,0,w,h);
    const rnd=mkRng(101);
    for(let i=0;i<240;i++){
      g.fillStyle=i%3===0?'rgba(74,222,128,0.12)':i%3===1?'rgba(20,83,45,0.35)':'rgba(134,239,172,0.08)';
      g.beginPath();g.arc(rnd()*w,rnd()*h,12+rnd()*36,0,Math.PI*2);g.fill();
    }
    g.strokeStyle='rgba(163,230,53,0.18)';g.lineWidth=4;
    g.beginPath();g.ellipse(w/2,h/2,w*0.42,h*0.40,0,0,Math.PI*2);g.stroke();
  }else if(id==='desert'){
    g.fillStyle='#a16227';g.fillRect(0,0,w,h);
    const rnd=mkRng(202);
    for(let y=0;y<h;y+=28){
      g.strokeStyle='rgba(253,230,138,0.14)';g.lineWidth=3;
      g.beginPath();
      for(let x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x*0.02+y)*6);
      g.stroke();
    }
    for(let i=0;i<140;i++){
      g.fillStyle='rgba(69,26,3,0.12)';
      g.beginPath();g.arc(rnd()*w,rnd()*h,6+rnd()*24,0,Math.PI*2);g.fill();
    }
  }else if(id==='volcano'){
    g.fillStyle='#1c1210';g.fillRect(0,0,w,h);
    const rnd=mkRng(303);
    for(let i=0;i<22;i++){
      g.strokeStyle=i%2?'rgba(249,115,22,0.6)':'rgba(250,204,21,0.45)';
      g.lineWidth=2+rnd()*3;
      let cx=rnd()*w,cy=rnd()*h;
      g.beginPath();g.moveTo(cx,cy);
      for(let s=0;s<6;s++){cx+=(rnd()-0.5)*140;cy+=(rnd()-0.5)*100;g.lineTo(cx,cy)}
      g.stroke();
    }
  }else{
    g.fillStyle='#163852';g.fillRect(0,0,w,h);
    const rnd=mkRng(404);
    for(let i=0;i<90;i++){
      g.fillStyle=i%2?'rgba(186,230,253,0.16)':'rgba(56,189,248,0.14)';
      g.beginPath();
      const px=rnd()*w,py=rnd()*h,sz=20+rnd()*55;
      g.moveTo(px,py-sz);g.lineTo(px+sz,py+sz*0.4);g.lineTo(px-sz*0.7,py+sz);g.closePath();g.fill();
    }
    g.strokeStyle='rgba(224,242,254,0.3)';g.lineWidth=3;
    g.beginPath();g.arc(w/2,h/2,120,0,Math.PI*2);g.stroke();
  }
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  FLOOR_TEX_CACHE[id]=tex;
  return tex;
}

// ================= CONSTRUÇÃO DAS 5 ARENAS 3D TEMÁTICAS =================
const ambParts=[];
function clearGroup(g){
  while(g.children.length){
    const ch=g.children[0];
    g.remove(ch);
  }
}

const ARENA_IDS=Object.keys(ARENAS);
function resolveArenaId(forced){
  if(forced&&ARENAS[forced])return forced;
  if(selectedArena==='random')return ARENA_IDS[Math.floor(Math.random()*ARENA_IDS.length)];
  return ARENAS[selectedArena]?selectedArena:'gym';
}

function buildArenaBg(id='gym'){
  const aid=ARENAS[id]?id:'gym';
  G.arenaId=aid;
  const cfg=ARENAS[aid];
  scene.background=new THREE.Color(cfg.bg);
  scene.fog=new THREE.FogExp2(cfg.fog,cfg.fogD);
  hemiLight.color.setHex(cfg.hemi[0]);
  hemiLight.groundColor.setHex(cfg.hemi[1]);
  hemiLight.intensity=cfg.hemi[2];
  dirLight.color.setHex(cfg.dir[0]);
  dirLight.intensity=cfg.dir[1];

  clearGroup(arenaGroup);
  clearGroup(ambGroup);
  ambParts.length=0;

  // Piso principal 3D + borda elevada
  const floorTex=makeFloorTexture(aid);
  const floorMat=new THREE.MeshStandardMaterial({
    map:floorTex,
    roughness:aid==='ice'?0.22:aid==='gym'?0.45:0.82,
    metalness:aid==='ice'?0.25:0.08
  });
  const floor=new THREE.Mesh(new THREE.BoxGeometry(42,0.8,26),floorMat);
  floor.position.set(0,-0.4,0);
  floor.receiveShadow=true;
  arenaGroup.add(floor);

  const curbCol=aid==='gym'?0x1e3a8a:aid==='forest'?0x2d4a22:aid==='desert'?0x92400e:aid==='volcano'?0x291512:0x38bdf8;
  const curbMat=new THREE.MeshStandardMaterial({color:curbCol,roughness:0.5,metalness:0.2});
  [
    [0,0.35,-12.8,42.8,0.9,1.0],
    [0,0.35,12.8,42.8,0.9,1.0],
    [-21.1,0.35,0,1.0,0.9,26.6],
    [21.1,0.35,0,1.0,0.9,26.6]
  ].forEach(([x,y,z,sx,sy,sz])=>{
    const m=new THREE.Mesh(GEO.box,curbMat);
    m.position.set(x,y,z);m.scale.set(sx,sy,sz);
    m.castShadow=true;m.receiveShadow=true;
    arenaGroup.add(m);
  });

  const rnd=mkRng(aid==='gym'?777:aid==='forest'?888:aid==='desert'?999:aid==='volcano'?666:555);

  if(aid==='gym'){
    // Arquibancadas ao fundo e laterais
    const standMat=new THREE.MeshStandardMaterial({color:0x172542,roughness:0.6});
    const ledMat=new THREE.MeshStandardMaterial({color:0x38bdf8,emissive:0x38bdf8,emissiveIntensity:1.6});
    for(let row=0;row<4;row++){
      const step=new THREE.Mesh(GEO.box,standMat);
      step.scale.set(46,1.1,2.2);
      step.position.set(0,0.8+row*1.1,-14.6-row*2.1);
      step.receiveShadow=true;
      arenaGroup.add(step);
    }
    const ledStrip=new THREE.Mesh(GEO.box,ledMat);
    ledStrip.scale.set(42,0.22,0.25);ledStrip.position.set(0,0.85,-12.8);
    arenaGroup.add(ledStrip);

    // 4 Pilares iluminados de ginásio
    const pilMat=new THREE.MeshStandardMaterial({color:0x1e293b,metalness:0.6,roughness:0.3});
    [[-20.5,-12],[20.5,-12],[-20.5,11.5],[20.5,11.5]].forEach(([px,pz])=>{
      const pil=new THREE.Mesh(GEO.cyl,pilMat);
      pil.scale.set(0.95,9.5,0.95);pil.position.set(px,4.75,pz);
      pil.castShadow=true;arenaGroup.add(pil);
      const cap=new THREE.Mesh(GEO.sphere,ledMat);
      cap.scale.set(1.05,0.75,1.05);cap.position.set(px,9.6,pz);
      arenaGroup.add(cap);
    });
  }else if(aid==='forest'){
    // Árvores 3D e rochas musgosas
    const trunkMat=new THREE.MeshStandardMaterial({color:0x4a2e16,roughness:0.9});
    const leafMat1=new THREE.MeshStandardMaterial({color:0x15803d,roughness:0.75});
    const leafMat2=new THREE.MeshStandardMaterial({color:0x22c55e,roughness:0.7});
    const rockMat=new THREE.MeshStandardMaterial({color:0x3f4e41,roughness:0.95});
    const spots=[];
    for(let i=0;i<14;i++)spots.push([-22+i*3.4,-14.5-rnd()*3]);
    for(let i=0;i<5;i++)spots.push([-23-rnd()*2,-9+i*4.5],[23+rnd()*2,-9+i*4.5]);
    spots.forEach(([tx,tz],idx)=>{
      const h=4.5+rnd()*3.5;
      const tr=new THREE.Mesh(GEO.cyl,trunkMat);
      tr.scale.set(0.55,h,0.55);tr.position.set(tx,h/2,tz);tr.castShadow=true;arenaGroup.add(tr);
      const cn=new THREE.Mesh(GEO.cone,idx%2?leafMat1:leafMat2);
      cn.scale.set(2.3+rnd()*0.8,3.8+rnd()*1.5,2.3+rnd()*0.8);cn.position.set(tx,h+1.2,tz);cn.castShadow=true;arenaGroup.add(cn);
      if(idx%3===0){
        const rk=new THREE.Mesh(GEO.oct,rockMat);
        rk.scale.set(1.3,0.9,1.2);rk.position.set(tx+1.2,0.45,tz+1.1);rk.castShadow=true;arenaGroup.add(rk);
      }
    });
  }else if(aid==='desert'){
    // Dunas, obeliscos e cactos 3D
    const duneMat=new THREE.MeshStandardMaterial({color:0xd97706,roughness:0.92});
    const obMat=new THREE.MeshStandardMaterial({color:0xb45309,roughness:0.7});
    const goldMat=new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0xf59e0b,emissiveIntensity:0.5,metalness:0.6});
    const cacMat=new THREE.MeshStandardMaterial({color:0x15803d,roughness:0.8});
    [[-16,-16,8,3.2],[-2,-18,11,4.2],[14,-16,9,3.5],[-25,2,6,2.8],[25,2,6,2.8]].forEach(([dx,dz,r,sy])=>{
      const dn=new THREE.Mesh(GEO.sphere,duneMat);
      dn.scale.set(r,sy,r*0.65);dn.position.set(dx,0,dz);dn.receiveShadow=true;arenaGroup.add(dn);
    });
    [[-18,-12.5],[18,-12.5],[-22,8],[22,8]].forEach(([ox,oz])=>{
      const ob=new THREE.Mesh(GEO.box,obMat);
      ob.scale.set(1.6,7.5,1.6);ob.position.set(ox,3.75,oz);ob.castShadow=true;arenaGroup.add(ob);
      const top=new THREE.Mesh(GEO.cone,goldMat);
      top.scale.set(1.2,1.6,1.2);top.position.set(ox,8.3,oz);top.rotation.y=Math.PI/4;arenaGroup.add(top);
    });
    for(let i=0;i<8;i++){
      const cx=(i<4?-22.5:22.5)+(rnd()-0.5)*2,cz=-8+(i%4)*5.5;
      const cc=new THREE.Mesh(GEO.cyl,cacMat);
      cc.scale.set(0.4,2.8,0.4);cc.position.set(cx,1.4,cz);cc.castShadow=true;arenaGroup.add(cc);
    }
  }else if(aid==='volcano'){
    // Cratera vulcânica com lava emissiva brilhante e rochas basálticas
    const lavaMat=new THREE.MeshStandardMaterial({color:0xff4500,emissive:0xff3b00,emissiveIntensity:2.1,roughness:0.3});
    const lavaSea=new THREE.Mesh(new THREE.PlaneGeometry(90,65),lavaMat);
    lavaSea.rotation.x=-Math.PI/2;lavaSea.position.set(0,-0.85,0);
    arenaGroup.add(lavaSea);

    const basMat=new THREE.MeshStandardMaterial({color:0x291815,roughness:0.95});
    for(let i=0;i<22;i++){
      const ang=(i/22)*Math.PI*2;
      const rx=Math.cos(ang)*(22+rnd()*4),rz=Math.sin(ang)*(14+rnd()*3);
      const h=2.5+rnd()*4.5;
      const rk=new THREE.Mesh(GEO.cone,basMat);
      rk.scale.set(2.2+rnd()*1.5,h,2.2+rnd()*1.5);rk.position.set(rx,h*0.4-0.3,rz);rk.castShadow=true;arenaGroup.add(rk);
    }
    const lavaGlow=new THREE.PointLight(0xff4500,3.2,45);
    lavaGlow.position.set(0,3,-14);arenaGroup.add(lavaGlow);
  }else{
    // Cristais de gelo translúcidos
    const iceMat=new THREE.MeshStandardMaterial({color:0x7dd3fc,emissive:0x0284c7,emissiveIntensity:0.35,transparent:true,opacity:0.78,roughness:0.12,metalness:0.25});
    for(let i=0;i<18;i++){
      const ang=(i/18)*Math.PI*2;
      const ix=Math.cos(ang)*(22.5+rnd()*3),iz=Math.sin(ang)*(14+rnd()*3);
      const h=3.5+rnd()*5.2;
      const cr=new THREE.Mesh(GEO.oct,iceMat);
      cr.scale.set(1.1+rnd()*0.7,h,1.1+rnd()*0.7);
      cr.position.set(ix,h*0.45,iz);
      cr.rotation.set((rnd()-0.5)*0.3,rnd()*3,(rnd()-0.5)*0.3);
      cr.castShadow=true;arenaGroup.add(cr);
    }
  }

  // Partículas ambientais 3D da arena
  const ambCol=aid==='gym'?0x38bdf8:aid==='forest'?0xa3e635:aid==='desert'?0xfde68a:aid==='volcano'?0xfb923c:0xe0f2fe;
  const ambMat=getAddMat(ambCol,0.65);
  for(let i=0;i<48;i++){
    const m=new THREE.Mesh(GEO.oct,ambMat);
    const sz=0.08+rnd()*0.1;
    m.scale.set(sz,sz,sz);
    m.position.set((rnd()-0.5)*40,0.4+rnd()*10,(rnd()-0.5)*24);
    ambGroup.add(m);
    ambParts.push({m,vx:(rnd()-0.5)*1.4,vy:aid==='volcano'?1.5+rnd()*1.5:aid==='ice'||aid==='forest'?-1.1-rnd():(rnd()-0.5)*0.6,ph:rnd()*6.28});
  }
  if(renderer)renderer.compile(scene,camera);
}

// ================= TEXTURAS DE POKÉMON & RIGS 3D =================
const TEX_CACHE={};
const texLoader=new THREE.TextureLoader();
texLoader.setCrossOrigin('anonymous');

function getPokeTexture(d){
  if(TEX_CACHE[d.id])return TEX_CACHE[d.id];
  const url=d.artwork||d.sprite;
  const tex=texLoader.load(url,t=>{
    t.colorSpace=THREE.SRGBColorSpace;
    t.needsUpdate=true;
  },undefined,()=>{
    if(d.sprite&&url!==d.sprite){
      texLoader.load(d.sprite,t2=>{t2.colorSpace=THREE.SRGBColorSpace;TEX_CACHE[d.id]=t2});
    }
  });
  tex.colorSpace=THREE.SRGBColorSpace;
  TEX_CACHE[d.id]=tex;
  return tex;
}

const USE_3D_MODELS=true;
const MODEL_CACHE={};
function applyModelScale(model,rawMetrics,heightMeters){
  const targetHeight=getArenaTargetHeight(heightMeters);
  const maxWidth=targetHeight*2.4;
  const scale=Math.min(targetHeight/(rawMetrics.size.y||1),maxWidth/(Math.max(rawMetrics.size.x,rawMetrics.size.z)||1));
  model.scale.setScalar(scale);
  model.position.set(-rawMetrics.center.x*scale,-rawMetrics.minY*scale,-rawMetrics.center.z*scale);
}

function loadPokemon3DModel(pokeId,isLeg,rig){
  if(!USE_3D_MODELS)return;
  const Loader=window.THREE_GLTFLoader||(typeof THREE!=='undefined'&&THREE.GLTFLoader);
  if(!Loader)return;
  if(!MODEL_CACHE[pokeId]){
    const url=`https://raw.githubusercontent.com/Sudhanshu-Ambastha/Pokemon-3D/main/models/glb/regular/${pokeId}.glb`;
    MODEL_CACHE[pokeId]={
      status:'loading',
      buf:null,
      promise:fetch(url).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer()}).then(buf=>{
        MODEL_CACHE[pokeId].status='ready';
        MODEL_CACHE[pokeId].buf=buf;
        return buf;
      }).catch(()=>{
        MODEL_CACHE[pokeId].status='error';
        return null;
      })
    };
  }
  const heightPromise=fetchOfficialHeightMeters(pokeId);
  const entry=MODEL_CACHE[pokeId];
  if(entry.status==='error')return;
  const mount=buf=>{
    if(!buf||rig.modelId!==pokeId)return;
    try{
      const loader=new Loader();
      loader.parse(buf,'',gltf=>{
        if(rig.modelId!==pokeId)return;
        const model=gltf.scene;
        model.position.set(0,0,0);
        model.rotation.set(0,0,0);
        model.scale.setScalar(1);
        let mixer=null;
        if(gltf.animations&&gltf.animations.length>0){
          mixer=new THREE.AnimationMixer(model);
          mixer.clipAction(gltf.animations[0]).play();
          mixer.update(0);
        }
        model.updateMatrixWorld(true);
        const box=new THREE.Box3();
        const meshes=[];
        model.traverse(o=>{
          if(o.isMesh){
            if(o.isSkinnedMesh&&o.skeleton)o.skeleton.update();
            box.expandByObject(o);
            o.castShadow=true;
            o.receiveShadow=true;
            if(o.material){
              o.material=o.material.clone();
              meshes.push(o.material);
            }
          }
        });
        if(box.isEmpty())box.setFromObject(model);
        const rawMetrics={
          size:box.getSize(new THREE.Vector3()),
          center:box.getCenter(new THREE.Vector3()),
          minY:box.min.y
        };
        const cachedHm=getCachedHeightMeters(pokeId);
        const fallbackHm=isLeg?2.2:1.5;
        applyModelScale(model,rawMetrics,cachedHm!==null?cachedHm:fallbackHm);
        clearGroup(rig.modelPivot);
        rig.modelPivot.add(model);
        rig.meshes=meshes;
        rig.modelLoadedId=pokeId;
        rig.modelPivot.visible=true;
        rig.spriteMesh.visible=false;
        rig.mixer=mixer;
        heightPromise.then(hm=>{
          if(rig.modelLoadedId===pokeId&&model.parent===rig.modelPivot){
            applyModelScale(model,rawMetrics,hm);
          }
        });
      },()=>{});
    }catch(e){}
  };
  if(entry.status==='ready'&&entry.buf)mount(entry.buf);
  else entry.promise.then(mount);
}

const fighterRigs=Array.from({length:4},()=>{
  const root=new THREE.Group();
  const shadow=new THREE.Mesh(GEO.circle,getBasicMat('#000000',0.48));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=0.02;
  root.add(shadow);

  const ring=new THREE.Mesh(GEO.ring,getBasicMat('#38bdf8',0.85));
  ring.rotation.x=-Math.PI/2;ring.position.y=0.03;
  root.add(ring);

  const legRing=new THREE.Mesh(GEO.ring,getAddMat('#fbbf24',0.75));
  legRing.rotation.x=-Math.PI/2;legRing.position.y=0.035;
  root.add(legRing);

  const tgtRing=new THREE.Mesh(GEO.ring,getBasicMat('#f87171',0.9));
  tgtRing.rotation.x=-Math.PI/2;tgtRing.position.y=0.04;
  root.add(tgtRing);

  const spriteMat=new THREE.MeshStandardMaterial({
    transparent:true,alphaTest:0.15,side:THREE.DoubleSide,roughness:0.5,metalness:0.05
  });
  const spriteMesh=new THREE.Mesh(GEO.plane,spriteMat);
  spriteMesh.castShadow=true;
  spriteMesh.rotation.x=-0.22;
  root.add(spriteMesh);

  const modelPivot=new THREE.Group();
  modelPivot.visible=false;
  root.add(modelPivot);

  const iceShell=new THREE.Mesh(GEO.oct,new THREE.MeshStandardMaterial({color:0x7dd3fc,emissive:0x0284c7,emissiveIntensity:0.5,transparent:true,opacity:0.48,roughness:0.1}));
  iceShell.visible=false;
  root.add(iceShell);

  const buffRing=new THREE.Mesh(GEO.torus,getAddMat('#fbbf24',0.75));
  buffRing.rotation.x=Math.PI/2;buffRing.visible=false;
  root.add(buffRing);

  root.visible=false;
  fightersGroup.add(root);
  return {root,shadow,ring,legRing,tgtRing,spriteMesh,spriteMat,modelPivot,modelId:0,modelLoadedId:0,mixer:null,meshes:[],yaw:0,iceShell,buffRing};
});

// ================= INDICADOR DE MIRA / ALCANCE 3D & RAYCASTER =================
const aimRing=new THREE.Mesh(GEO.ring,getAddMat('#38bdf8',0.45));
aimRing.rotation.x=-Math.PI/2;aimRing.position.y=0.05;aimRing.visible=false;
scene.add(aimRing);

const cursorRing=new THREE.Mesh(GEO.ring,getAddMat('#ffcb05',0.88));
cursorRing.rotation.x=-Math.PI/2;cursorRing.position.y=0.06;cursorRing.visible=false;
scene.add(cursorRing);

const aimLineGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-1)]);
const aimLine=new THREE.Line(aimLineGeo,new THREE.LineBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.55}));
aimLine.visible=false;
scene.add(aimLine);

const raycaster=new THREE.Raycaster();
const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
const _mouseNDC=new THREE.Vector2(),_rayHit=new THREE.Vector3();
cv.addEventListener('mousemove',e=>{
  if(G.over)return;
  const rect=cv.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  _mouseNDC.x=((e.clientX-rect.left)/rect.width)*2-1;
  _mouseNDC.y=-((e.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(_mouseNDC,camera);
  if(raycaster.ray.intersectPlane(groundPlane,_rayHit)){
    G.mouseX=clamp(_rayHit.x/0.04+480,0,W);
    G.mouseY=clamp(_rayHit.z/0.04+270,0,H);
    const me=myPlayer();
    if(me&&!me.eliminated){
      me.aimAngle=Math.atan2(G.mouseY-me.ent.y,G.mouseX-me.ent.x);
      me.ent.fx=Math.cos(me.aimAngle);me.ent.fy=Math.sin(me.aimAngle);
    }
  }
});

// ================= POOL DE PARTÍCULAS 3D COM GRAVIDADE =================
const part3D=Array.from({length:PN},()=>{
  const m=new THREE.Mesh(GEO.oct,getAddMat('#ffffff',0.9));
  m.visible=false;
  scene.add(m);
  return {m,y:0,vy:0,init:false};
});

// ================= TEXTOS FLUTUANTES 3D =================
const TXT_TEX={};
function getTextTex(txt,col,sz){
  const k=txt+'|'+col+'|'+sz;
  if(TXT_TEX[k])return TXT_TEX[k];
  const c=document.createElement('canvas');c.width=256;c.height=64;
  const g=c.getContext('2d');
  g.font=`900 ${Math.min(40,Math.round(sz*1.65))}px "Chakra Petch","Segoe UI",sans-serif`;
  g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=6;g.strokeStyle='rgba(0,0,0,0.85)';g.strokeText(txt,128,32);
  g.fillStyle=col;g.fillText(txt,128,32);
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  TXT_TEX[k]=tex;
  return tex;
}
const txtSprites=Array.from({length:TN},()=>{
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));
  sp.visible=false;
  scene.add(sp);
  return sp;
});

// ================= LOOP PRINCIPAL DE RENDERIZAÇÃO 3D =================
let lastRT=performance.now()*0.001;
const _vA=new THREE.Vector3(),_vB=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0);

function placeBeamMesh(mesh,x1,y1,z1,x2,y2,z2,radius){
  _vA.set(x1,y1,z1);_vB.set(x2,y2,z2);
  const len=_vA.distanceTo(_vB);
  if(len<0.01){mesh.visible=false;return}
  mesh.visible=true;
  mesh.position.copy(_vA).add(_vB).multiplyScalar(0.5);
  mesh.scale.set(radius,len,radius);
  _vB.sub(_vA).normalize();
  mesh.quaternion.setFromUnitVectors(_up,_vB);
}

function render(a){
  const t=performance.now()*0.001;
  const dt=Math.min(0.05,Math.max(0.001,t-lastRT));
  lastRT=t;

  // Reset luzes dinâmicas e pool de VFX temporários
  dynLightIdx=0;
  for(const l of dynLights)l.visible=false;
  resetFxPool();

  // Atualiza partículas ambientais da arena
  for(const p of ambParts){
    p.m.position.x+=p.vx*dt+Math.sin(t*1.5+p.ph)*0.4*dt;
    p.m.position.y+=p.vy*dt;
    if(p.m.position.y>11)p.m.position.y=0.3;
    if(p.m.position.y<0.2)p.m.position.y=10.5;
    if(p.m.position.x>21)p.m.position.x=-21;
    if(p.m.position.x<-21)p.m.position.x=21;
    p.m.rotation.y+=dt*2;
  }

  // Mira livre 3D & alcance do jogador local
  const me=myPlayer(),mp=myPoke();
  if(!G.over&&me&&mp&&!me.eliminated){
    const mx=to3DX(lerp(me.ent.px,me.ent.x,a)),mz=to3DZ(lerp(me.ent.py,me.ent.y,a));
    if(G.hoveredMove>=0){
      const mv=mp.moves[G.hoveredMove];
      if(mv&&mv.range>0){
        const r3=to3DS(mv.range);
        aimRing.visible=true;aimRing.position.set(mx,0.05,mz);
        aimRing.scale.set(r3,r3,1);
        aimRing.material=getAddMat(tCol(mv.type),0.38);
      }else aimRing.visible=false;
    }else aimRing.visible=false;

    const cx3=to3DX(G.mouseX),cz3=to3DZ(G.mouseY);
    const cs=0.68+Math.sin(t*7)*0.09;
    cursorRing.visible=true;
    cursorRing.position.set(cx3,0.06,cz3);
    cursorRing.scale.set(cs,cs,1);

    const pos=aimLine.geometry.attributes.position;
    pos.setXYZ(0,mx,0.12,mz);pos.setXYZ(1,cx3,0.12,cz3);pos.needsUpdate=true;
    aimLine.visible=true;
  }else{aimRing.visible=false;cursorRing.visible=false;aimLine.visible=false}

  // Lutadores 3D com altura real Y e sombra
  const myTgt=me&&!me.eliminated?resolveTarget(me):null;
  let midX=0,midZ=0,minX=99,maxX=-99,minZ=99,maxZ=-99,cnt=0;

  for(let i=0;i<fighterRigs.length;i++){
    const rig=fighterRigs[i],pl=G.players[i];
    if(!pl||pl.eliminated){rig.root.visible=false;continue}
    const inst=activePoke(pl);
    if(!inst){rig.root.visible=false;continue}

    rig.root.visible=true;
    const n=pl.ent,L=inst.data.isLegendary;
    const wx=to3DX(lerp(n.px,n.x,a)),wz=to3DZ(lerp(n.py,n.y,a));
    const spd=Math.hypot(n.x-n.px,n.y-n.py);

    midX+=wx;midZ+=wz;cnt++;
    if(wx<minX)minX=wx;if(wx>maxX)maxX=wx;
    if(wz<minZ)minZ=wz;if(wz>maxZ)maxZ=wz;

    // Salto 3D real no eixo Y
    let jumpY=spd>0.35?Math.abs(Math.sin(t*12))*0.28:Math.sin(t*3.2+pl.slot)*0.08;
    let lungeX=0,lungeZ=0,sxScale=1,syScale=1,tiltZ=clamp((n.x-n.px)*-0.04,-0.22,0.22);

    if(n.atkT>0){
      const p=clamp(n.atkT/0.36,0,1);
      const arc=Math.sin(p*Math.PI);
      if(n.atkCat==='phy'){
        jumpY=Math.max(jumpY,arc*1.15);
        lungeX=(n.ax||0)*arc*0.95;
        lungeZ=(n.ay||0)*arc*0.95;
        sxScale=1.28;syScale=0.82;
        tiltZ=(n.ax>=0?-1:1)*0.32*arc;
      }else{
        jumpY=Math.max(jumpY,arc*1.65);
        sxScale=0.88;syScale=1.28;
      }
    }
    if(inst.dashTimer>0){
      jumpY=Math.max(jumpY,1.1);
      sxScale=1.22;syScale=0.86;
    }

    rig.root.position.set(wx,0,wz);
    if(rig.modelId!==inst.data.id){
      rig.modelId=inst.data.id;
      rig.modelLoadedId=0;
      clearGroup(rig.modelPivot);
      rig.mixer=null;
      rig.meshes=[];
      rig.modelPivot.visible=false;
      rig.spriteMesh.visible=true;
      loadPokemon3DModel(inst.data.id,L,rig);
    }
    if(rig.mixer)rig.mixer.update(dt);

    const elemCol=tCol(inst.data.types[0]);
    if(rig.modelLoadedId===inst.data.id){
      rig.spriteMesh.visible=false;
      rig.modelPivot.visible=true;

      // Rotação 360° suave no eixo Y encarando mouse (humano) ou direção/alvo (bot)
      let targetYaw=n.fx>=0?Math.PI*0.5:-Math.PI*0.5;
      if(!pl.isCpu&&(n.fx||n.fy))targetYaw=Math.atan2(n.fx,n.fy);
      else if(n.atkT>0&&(n.ax||n.ay))targetYaw=Math.atan2(n.ax,n.ay);
      else if(spd>0.15)targetYaw=Math.atan2(n.x-n.px,n.y-n.py);
      else if(myTgt&&myTgt.slot!==pl.slot)targetYaw=Math.atan2(to3DX(myTgt.ent.x)-wx,to3DZ(myTgt.ent.y)-wz);
      let dYaw=targetYaw-rig.yaw;
      while(dYaw>Math.PI)dYaw-=Math.PI*2;
      while(dYaw<-Math.PI)dYaw+=Math.PI*2;
      rig.yaw+=dYaw*Math.min(1,dt*14);

      const atkArc=n.atkT>0?Math.sin(clamp(n.atkT/0.36,0,1)*Math.PI):0;
      const pitchX=n.atkT>0&&n.atkCat==='phy'?0.36*atkArc:spd>0.35?0.18:0;
      rig.modelPivot.position.set(lungeX,jumpY,lungeZ);
      rig.modelPivot.rotation.set(pitchX,rig.yaw,0);
      rig.modelPivot.scale.set(1,1,1);

      // Flash de dano (vermelho/branco) ou brilho elemental em golpes especiais
      for(let mi=0;mi<rig.meshes.length;mi++){
        const mat=rig.meshes[mi];
        if(!mat.emissive)continue;
        if(n.flash>0){
          mat.emissive.setHex(0xff3333);
          mat.emissiveIntensity=0.85;
        }else if(n.atkT>0&&n.atkCat!=='phy'){
          mat.emissive.set(elemCol);
          mat.emissiveIntensity=0.55;
        }else{
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity=0;
        }
      }
    }else{
      rig.spriteMesh.visible=true;
      rig.modelPivot.visible=false;
      const th=getArenaTargetHeight(inst.heightMeters||(L?2.2:1.5));
      const sz=th*1.35;
      const tex=getPokeTexture(inst.data);
      if(rig.spriteMat.map!==tex){rig.spriteMat.map=tex;rig.spriteMat.needsUpdate=true}
      if(n.flash>0){
        rig.spriteMat.emissive.setHex(0xffffff);
        rig.spriteMat.emissiveIntensity=0.85;
      }else if(n.atkT>0){
        rig.spriteMat.emissive.set(elemCol);
        rig.spriteMat.emissiveIntensity=0.45;
      }else{
        rig.spriteMat.emissive.setHex(0x000000);
        rig.spriteMat.emissiveIntensity=0;
      }
      rig.spriteMat.opacity=inst.invulnTimer>0?0.55:1;
      rig.spriteMesh.position.set(lungeX,sz*0.48+jumpY,lungeZ);
      rig.spriteMesh.scale.set((n.fx>0?-1:1)*sz*sxScale,sz*syScale,1);
      rig.spriteMesh.rotation.z=tiltZ;
    }

    const th=getArenaTargetHeight(inst.heightMeters||(L?2.2:1.5));
    const hRatio=clamp(th/2.2,0.75,1.85);
    const sz=th*1.35;

    // Sombra no chão encolhe levemente quando salta alto
    const shScale=Math.max(0.5,1.1*hRatio-jumpY*0.18);
    rig.shadow.scale.set(shScale,shScale*0.75,1);

    rig.ring.material=getBasicMat(pl.color,0.85);
    rig.ring.scale.set(1.18*hRatio,1.18*hRatio,1);
    rig.legRing.visible=L;
    if(L){const ls=1.6+Math.sin(t*5)*0.08;rig.legRing.scale.set(ls,ls,1)}
    rig.tgtRing.visible=Boolean(myTgt&&myTgt.slot===pl.slot);
    if(rig.tgtRing.visible){const ts=1.75+Math.sin(t*9)*0.12;rig.tgtRing.scale.set(ts,ts,1)}

    rig.iceShell.visible=inst.status==='FRZ';
    if(rig.iceShell.visible){rig.iceShell.position.set(0,sz*0.45+jumpY,0);rig.iceShell.scale.set(1.2,1.6,1.2);rig.iceShell.rotation.y=t}

    rig.buffRing.visible=inst.buffTimer>0;
    if(rig.buffRing.visible){rig.buffRing.position.set(0,0.3+((t*2.4)%2.2),0);rig.buffRing.scale.set(1.3,1.3,1)}
  }

  // Câmera dinâmica acompanhando o ponto médio e zoom sutil + tremor 3D (G.shake)
  if(cnt>0){
    midX/=cnt;midZ/=cnt;
    const spread=Math.max(maxX-minX,(maxZ-minZ)*1.5);
    const zoom=clamp(17.5+spread*0.42,16.5,25.5);
    const targetCamX=midX*0.55;
    const targetCamY=zoom*0.86;
    const targetCamZ=midZ*0.45+zoom*0.98;
    camera.position.x=lerp(camera.position.x,targetCamX,0.08);
    camera.position.y=lerp(camera.position.y,targetCamY,0.08);
    camera.position.z=lerp(camera.position.z,targetCamZ,0.08);
    if(G.shake>0){
      const s3=G.shake*0.032;
      camera.position.x+=(Math.random()-0.5)*s3;
      camera.position.y+=(Math.random()-0.5)*s3;
    }
    camera.lookAt(midX*0.55,0.4,midZ*0.45);
  }

  // ================= PROJÉTEIS & FEIXES 3D VOLUMÉTRICOS =================
  for(const q of G.proj){
    const c=tCol(q.m.type);
    const qx=to3DX(q.x),qz=to3DZ(q.y);
    if(q.aoe){
      const r3=to3DS(q.radius*(1.12-q.life));
      const ring=allocFx(GEO.torus,getAddMat(c,Math.max(0.2,q.life*2.4)));
      if(ring){ring.rotation.x=Math.PI/2;ring.position.set(qx,0.18,qz);ring.scale.set(r3,r3,0.45)}
      useDynLight(qx,1.2,qz,c,3.5,10);
      continue;
    }
    if(q.beam){
      const sx=to3DX(q.sx),sz=to3DZ(q.sy);
      const bx=qx-sx,bz=qz-sz;
      const outer=allocFx(GEO.cyl,getAddMat(c,0.75));
      if(outer)placeBeamMesh(outer,sx,1.2,sz,qx,1.2,qz,0.52);

      const core=allocFx(GEO.cyl,getAddMat('#ffffff',0.95));
      if(core)placeBeamMesh(core,sx,1.2,sz,qx,1.2,qz,0.22);

      const len=Math.hypot(bx,bz);
      const steps=Math.max(2,Math.floor(len/2.2));
      for(let s=1;s<=steps;s++){
        const u=s/(steps+1);
        const tr=allocFx(GEO.torus,getAddMat(c,0.85));
        if(tr){
          tr.position.set(lerp(sx,qx,u),1.2,lerp(sz,qz,u));
          const pulse=0.65+0.2*Math.sin(t*18+s);
          tr.scale.set(pulse,pulse,0.5);
          tr.lookAt(qx,1.2,qz);
        }
      }
      useDynLight(qx,1.4,qz,c,6.5,14);
    }else{
      const r3=Math.max(0.28,to3DS(q.radius)*0.85);
      const halo=allocFx(GEO.sphere,getAddMat(c,0.68));
      if(halo){
        halo.position.set(qx,1.25,qz);
        const ps=r3*(1.35+0.2*Math.sin(t*22));
        halo.scale.set(ps,ps,ps);
      }
      const core=allocFx(GEO.sphere,getAddMat('#ffffff',0.95));
      if(core){core.position.set(qx,1.25,qz);core.scale.set(r3*0.7,r3*0.7,r3*0.7)}
      useDynLight(qx,1.5,qz,c,4.5,11);
    }
  }

  // ================= VFX 3D (RAIOS, ONDAS DE CHOQUE, IMPACTOS) =================
  for(let k=0;k<VN;k++){
    const v=VFX[k];if(!v.a)continue;
    const p=1-v.l/v.ml,vx=to3DX(v.x),vz=to3DZ(v.y),r3=to3DS(v.r||34);
    if(v.k==='thunderStrike'){
      const sx=to3DX(v.x2||v.x);
      let cx0=sx,cy0=17,cz0=vz-1.5;
      for(let seg=1;seg<=5;seg++){
        const u=seg/5;
        const nx=lerp(sx,vx,u)+(seg<5?(Math.sin(t*45+seg*7))*0.85:0);
        const ny=lerp(17,0.1,u);
        const nz=lerp(vz-1.5,vz,u)+(seg<5?(Math.cos(t*40+seg*5))*0.6:0);
        const bolt=allocFx(GEO.cyl,getAddMat(v.c,1-p*0.7));
        if(bolt)placeBeamMesh(bolt,cx0,cy0,cz0,nx,ny,nz,0.22*(1-p*0.5));
        const core=allocFx(GEO.cyl,getAddMat('#ffffff',1-p*0.6));
        if(core)placeBeamMesh(core,cx0,cy0,cz0,nx,ny,nz,0.09);
        cx0=nx;cy0=ny;cz0=nz;
      }
      const ring=allocFx(GEO.torus,getAddMat(v.c,1-p));
      if(ring){
        ring.rotation.x=Math.PI/2;ring.position.set(vx,0.15,vz);
        const rs=0.5+p*2.6;ring.scale.set(rs,rs,0.4);
      }
      useDynLight(vx,2.2,vz,v.c,8*(1-p),16);
    }else if(v.k==='aoeWave'||v.k==='quake'){
      const ring=allocFx(GEO.torus,getAddMat(v.c,(1-p)*0.9));
      const rs=Math.max(0.2,r3*p);
      if(ring){ring.rotation.x=Math.PI/2;ring.position.set(vx,0.16,vz);ring.scale.set(rs,rs,0.45)}
      if(v.k==='quake'){
        for(let j=0;j<6;j++){
          const ang=(j/6)*Math.PI*2+p*1.2;
          const pil=allocFx(GEO.cone,getBasicMat('#78350f',1-p*0.8));
          if(pil){
            pil.position.set(vx+Math.cos(ang)*rs*0.7,0.6*(1-p),vz+Math.sin(ang)*rs*0.7);
            pil.scale.set(0.35,1.2*(1-p*0.6),0.35);
          }
        }
      }
      useDynLight(vx,1.2,vz,v.c,4*(1-p),12);
    }else if(v.k==='impact'||v.k==='muzzle'||v.k==='heal'||v.k==='buff'){
      const sp=allocFx(GEO.sphere,getAddMat(v.c,(1-p)*0.85));
      const sc=r3*(v.k==='muzzle'?(1.1-p*0.7):(0.4+p*0.9));
      if(sp){sp.position.set(vx,1.15,vz);sp.scale.set(sc,sc,sc)}
      const ring=allocFx(GEO.torus,getAddMat(v.c,(1-p)*0.9));
      if(ring){ring.rotation.x=Math.PI/2;ring.position.set(vx,v.k==='heal'||v.k==='buff'?0.4+p*2.4:1.0,vz);ring.scale.set(sc*1.1,sc*1.1,0.35)}
      useDynLight(vx,1.5,vz,v.c,4.5*(1-p),10);
    }else if(v.k==='dashLine'){
      const x2=to3DX(v.x2),z2=to3DZ(v.y2);
      const ln=allocFx(GEO.cyl,getAddMat(v.c,(1-p)*0.8));
      if(ln)placeBeamMesh(ln,vx,1.0,vz,x2,1.0,z2,0.22*(1-p));
    }else if(v.k==='slash'){
      const sl=allocFx(GEO.torus,getAddMat(v.c,1-p));
      if(sl){
        sl.position.set(vx,1.2,vz);
        sl.rotation.set(0.4,-(v.ang||0),0);
        const rs=r3*(0.6+p*0.6);sl.scale.set(rs,rs,0.35);
      }
    }
  }

  // ================= PARTÍCULAS 3D COM GRAVIDADE E QUICANDO NO CHÃO =================
  for(let k=0;k<PN;k++){
    const q=PART[k],p3=part3D[k];
    if(!q.a){p3.m.visible=false;p3.init=false;continue}
    if(!p3.init){p3.init=true;p3.y=0.9+Math.random()*0.6;p3.vy=2.5+Math.random()*4.5}
    p3.vy-=18*dt;
    p3.y+=p3.vy*dt;
    if(p3.y<0.08){p3.y=0.08;p3.vy=Math.abs(p3.vy)*0.52}
    const al=clamp((q.l/(q.ml||0.5))*1.3,0.05,1);
    p3.m.visible=true;
    p3.m.position.set(to3DX(q.x),p3.y,to3DZ(q.y));
    const sz=Math.max(0.08,q.sz*0.04);
    p3.m.scale.set(sz,sz,sz);
    p3.m.rotation.x+=dt*8;p3.m.rotation.y+=dt*6;
    p3.m.material=getAddMat(q.c,al);
  }

  // ================= TEXTOS FLUTUANTES 3D =================
  for(let k=0;k<TN;k++){
    const q=TXT[k],sp=txtSprites[k];
    if(!q.a){sp.visible=false;continue}
    sp.visible=true;
    sp.material.map=getTextTex(q.t,q.c,q.s);
    sp.material.opacity=clamp(q.l*1.4,0,1);
    sp.position.set(to3DX(q.x),2.6+(1-q.l)*1.8,to3DZ(q.y));
    const sc=q.s>=20?3.4:2.5;
    sp.scale.set(sc,sc*0.25,1);
  }

  if(renderer)renderer.render(scene,camera);
}
