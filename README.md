# ⚡ Pokémon Action Arena 3v3 — Plataforma Web 3D Multiusuário

Aplicação web interativa de batalhas em tempo real desenvolvida em **JavaScript puro (ES6+)** com renderização 3D via **Three.js (WebGL)**, comunicação multiplayer P2P via **WebRTC (PeerJS)** e integração assíncrona com a **PokéAPI**.

🔗 **[Acessar Demonstração Online (GitHub Pages)](https://marcoshr011.github.io/Batalha-Pok-mon/)**

---

## 🏗️ Arquitetura & Destaques Técnicos

O projeto foi estruturado de forma **modular e desacoplada** (sem frameworks pesados), separando responsabilidades em camadas independentes para facilitar a manutenção e garantir alta performance a 60 FPS:

* **Motor 3D & Otimização Gráfica (`render.js`):**
  * Renderização WebGL com `THREE.WebGLRenderer`, iluminação dinâmica (`PointLight` pool), sombras suaves (`PCFSoftShadowMap`) e 5 arenas temáticas procedurais.
  * Carregamento assíncrono de modelos 3D (`.glb` via `GLTFLoader`) com *fallback* automático para sprites em alta resolução.
  * **Object Pooling** (`fxPool`, `part3D`) para partículas, projéteis e efeitos visuais, evitando alocação excessiva de memória e quedas de frame (*Garbage Collection*).
  * **Raycasting** no plano 3D para conversão precisa das coordenadas do mouse em mira espacial livre.

* **Rede Multiplayer P2P & Estado Autoritativo (`network.js`):**
  * Suporte para partidas locais (1v1 ou Arena 4P contra IA) e **multiplayer online de 2 a 4 jogadores** via códigos de sala usando **WebRTC (PeerJS)**.
  * Arquitetura **Host-Autoritativo vs. Guest**: o cliente anfitrião processa a física e valida colisões/danos, transmitindo *snapshots* compactos de estado a ~30Hz para os demais jogadores, enquanto os *guests* enviam apenas pacotes leves de *input*.

* **Motor de Simulação, Física & IA (`combat.js`):**
  * Loop de simulação baseado em **Fixed Timestep (60Hz)** com acumulador de delta-time, garantindo consistência física independente da taxa de atualização do monitor.
  * Detecção de colisão contínua (distância segmento-círculo) para projéteis de alta velocidade e feixes volumétricos.
  * Inteligência Artificial com perfis comportamentais dinâmicos (*Rush, Sniper, Tank, Trickster, Balanced*), avaliação de vantagem elemental e desvio reativo de projéteis.

* **Consumo de APIs REST & Cache Persistente (`data.js`):**
  * Integração assíncrona com a **PokéAPI** (`fetch`, `Promise.all`) para obtenção dinâmica de golpes oficiais e habilidades passivas dos 493 Pokémon (Gerações 1 a 4).
  * Controle de *timeout* via `AbortController`, deduplicação de requisições em andamento (`KIT_INFLIGHT`) e camada de **cache persistente em `localStorage`** para carregamento instantâneo em acessos futuros.

* **Áudio Procedural & Interface Responsiva (`audio.js`, `ui.js`):**
  * Sintetizador *chiptune* em tempo real construído sobre a **Web Audio API** (`AudioContext`, osciladores e envelopes de ganho), alternando trilhas dinamicamente entre lobby e combate.
  * HUD responsivo com suporte a teclado, mouse e controles *multi-touch* para dispositivos móveis.

---

## 📂 Estrutura de Arquivos

```text
├── index.html      # Estrutura da aplicação, importmap Three.js e telas (Lobby / Arena)
├── style.css       # Estilização responsiva e layout inspirado em consoles portáteis
├── data.js         # Base de dados (493 Pokémon), tabela de tipos e client PokéAPI com cache
├── audio.js        # Motor de áudio procedural (Web Audio API) e efeitos sonoros
├── network.js      # Gerenciamento de salas e sincronização P2P via WebRTC (PeerJS)
├── combat.js       # Loop de física (60Hz), regras de batalha, colisões e IA
├── render.js       # Cena 3D Three.js, arenas procedurais, raycasting e object pooling
└── ui.js           # Atualização reativa do HUD, binding de eventos e controles touch
```
