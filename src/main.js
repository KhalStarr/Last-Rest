import { createGraveyardMap, getZoneAt, prepareGloomyAssets, renderMapTerrain, TILE_SIZE } from './map.js';
import { createPlayer, renderPlayer, updatePlayer } from './player.js';

const GAME_VERSION = '0.3.1';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const zoneBadge = document.getElementById('zone-badge');
const versionBadge = document.getElementById('version-badge');
const coordsEl = document.getElementById('coords');
const promptEl = document.getElementById('prompt');
const toastEl = document.getElementById('toast');
const btnZones = document.getElementById('btn-zones');
const btnNight = document.getElementById('btn-night');
const btnReload = document.getElementById('btn-reload');

if (versionBadge) versionBadge.textContent = `v${GAME_VERSION}`;

const TIME_MODES = [
  { name: 'Day',   tint: 'rgba(255, 240, 200, 0.04)', glow: 0.14 },
  { name: 'Dusk',  tint: 'rgba(42, 26, 48, 0.34)',    glow: 0.38 },
  { name: 'Night', tint: 'rgba(14, 18, 36, 0.62)',    glow: 0.56 },
];

const state = {
  showZones: true,
  timeModeIndex: 1, // Dusk default so the warm lanterns shine
  zoom: 1,
  time: 0,
  toastTimer: 0,
};

const keys = new Set();
const map = createGraveyardMap();
const player = createPlayer();
const camera = { x: player.x, y: player.y };

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = `${src}?v=${GAME_VERSION}`;
  });
}

function forceReloadWithCacheBust() {
  const url = new URL(window.location.href);
  url.searchParams.set('r', String(Date.now()));
  window.location.replace(url.toString());
}

async function checkForNewVersion() {
  try {
    const res = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.version && data.version !== GAME_VERSION) {
      showToast(`New build v${data.version} detected — reloading…`);
      setTimeout(forceReloadWithCacheBust, 900);
    }
  } catch {
    // Offline or blocked — ignore quietly
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  state.toastTimer = 3.5;
}

function findNearestInteractable() {
  let best = null;
  let bestDist = 92;

  for (const p of map.props) {
    const cx = (p.tx + p.w / 2) * TILE_SIZE;
    const cy = (p.ty + p.h / 2) * TILE_SIZE;
    const d = Math.hypot(player.x - cx, player.y - cy);
    if (d < bestDist + Math.max(p.w, p.h) * 20) {
      bestDist = d;
      best = p.label;
    }
  }

  for (const hs of map.starterHeadstones) {
    const cx = (hs.tx + 0.5) * TILE_SIZE;
    const cy = (hs.ty + 0.5) * TILE_SIZE;
    const d = Math.hypot(player.x - cx, player.y - cy);
    if (d < 64 && d < bestDist) {
      bestDist = d;
      best = hs.label;
    }
  }

  return best;
}

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(320, Math.floor(rect.width));
  canvas.height = Math.max(240, Math.floor(rect.height));
  ctx.imageSmoothingEnabled = false;
}

function toggleZones() {
  state.showZones = !state.showZones;
  btnZones.textContent = `Zones: ${state.showZones ? 'On' : 'Off'}`;
}

function cycleTimeMode() {
  state.timeModeIndex = (state.timeModeIndex + 1) % TIME_MODES.length;
  btnNight.textContent = `Mode: ${TIME_MODES[state.timeModeIndex].name}`;
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('focus', checkForNewVersion);
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);

  if (e.code === 'KeyZ') toggleZones();
  if (e.code === 'KeyN') cycleTimeMode();
  if (e.code === 'KeyE') {
    const info = findNearestInteractable();
    if (info) showToast(info);
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = e.deltaY > 0 ? -0.1 : 0.1;
  state.zoom = Math.min(1.8, Math.max(0.6, state.zoom + delta));
}, { passive: false });

btnZones.addEventListener('click', toggleZones);
btnNight.addEventListener('click', cycleTimeMode);
if (btnReload) btnReload.addEventListener('click', forceReloadWithCacheBust);

function drawAtmosphere(ctx, mode) {
  ctx.fillStyle = mode.tint;
  ctx.fillRect(0, 0, map.width, map.height);

  // Warm radial lantern + player + crematorium glow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const lights = [
    ...map.lanterns.map((l) => ({ x: l.x, y: l.y - 42, r: 145, a: mode.glow })),
    { x: player.x, y: player.y - 18, r: 105, a: mode.glow * 0.65 },
    { x: 16.0 * TILE_SIZE, y: 14.5 * TILE_SIZE, r: 165, a: mode.glow * 1.15 },
  ];

  for (const light of lights) {
    const flicker = 0.94 + Math.sin(state.time * 5 + light.x * 0.03) * 0.06;
    const grad = ctx.createRadialGradient(light.x, light.y, 4, light.x, light.y, light.r * flicker);
    grad.addColorStop(0, `rgba(255, 198, 108, ${light.a})`);
    grad.addColorStop(0.5, `rgba(232, 134, 62, ${light.a * 0.35})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(light.x, light.y, light.r * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

async function loadChibiSprites() {
  const dirs = ['south', 'north', 'east', 'west'];
  const idle = {};
  const walk = {};

  await Promise.all(dirs.map(async (dir) => {
    idle[dir] = await loadImage(`assets/Chibi/Idle/rotations/${dir}.png`);
    const frames = [];
    for (let i = 0; i < 6; i++) {
      const idx = String(i).padStart(3, '0');
      frames.push(await loadImage(`assets/Chibi/Idle/animations/Walking/${dir}/frame_${idx}.png`));
    }
    walk[dir] = frames;
  }));

  return { idle, walk };
}

async function start() {
  resizeCanvas();
  setInterval(checkForNewVersion, 15000);

  let assets;
  let playerSprites;
  try {
    const [
      dirtWang, bogWang, mudOverlay, dirtOverlay, cobbleOverlay, flowerGrass, tilledSoil,
      treeSprite, boatSprite, lanternSprite, goatStatue, craneStatue, foxStatue,
      fenceSouth, fenceGateSouth,
      chibi,
    ] = await Promise.all([
      loadImage('assets/Terrain/dirt_path_wang.png'),
      loadImage('assets/Terrain/bog_water_wang.png'),
      loadImage('assets/Terrain/mud_overlay_wang.png'),
      loadImage('assets/Terrain/dirt_path_overlay.png'),
      loadImage('assets/Terrain/cobble_path_overlay.png'),
      loadImage('assets/Terrain/flower_grass_64x64.png'),
      loadImage('assets/Terrain/tilled_soil_wang.png'),
      loadImage('assets/Object_0/Object_0/rotations/Object_0.png'),
      loadImage('assets/Object_0_copy/Object_0_copy/rotations/Object_0_copy.png'),
      loadImage('assets/Object_0_copy_2/Object_0_copy_2/rotations/Object_0_copy_2.png'),
      loadImage('assets/Object_0_copy_3/Object_0_copy_3/rotations/Object_0_copy_3.png'),
      loadImage('assets/Object_0_copy_4/Object_0_copy_4/rotations/Object_0_copy_4.png'),
      loadImage('assets/japanese_animals_statues/japanese_animals_statues/rotations/japanese_animals_statues.png'),
      loadImage('assets/Fences/Fence/rotations/south.png'),
      loadImage('assets/Fences/Fence_Gate_V2/rotations/south.png'),
      loadChibiSprites(),
    ]);

    assets = prepareGloomyAssets({
      dirtWang, bogWang, mudOverlay, dirtOverlay, cobbleOverlay, flowerGrass, tilledSoil,
      treeSprite, boatSprite, lanternSprite, goatStatue, craneStatue, foxStatue,
      fenceSouth, fenceGateSouth,
    });
    playerSprites = chibi;
  } catch (err) {
    ctx.fillStyle = '#151210';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e8dcc6';
    ctx.font = '14px ui-monospace, monospace';
    ctx.fillText('Error loading game assets. Run from a local server (e.g. python3 -m http.server).', 24, 48);
    ctx.fillText(String(err), 24, 72);
    return;
  }

  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    state.time += dt;

    updatePlayer(player, keys, dt, map);

    // Smooth camera follow clamped to map bounds
    camera.x += (player.x - camera.x) * Math.min(1, dt * 8);
    camera.y += (player.y - camera.y) * Math.min(1, dt * 8);

    const viewW = canvas.width / state.zoom;
    const viewH = canvas.height / state.zoom;
    const minCamX = Math.min(map.width / 2, viewW / 2);
    const maxCamX = Math.max(map.width / 2, map.width - viewW / 2);
    const minCamY = Math.min(map.height / 2, viewH / 2);
    const maxCamY = Math.max(map.height / 2, map.height - viewH / 2);
    const camX = Math.max(minCamX, Math.min(maxCamX, camera.x));
    const camY = Math.max(minCamY, Math.min(maxCamY, camera.y));

    ctx.fillStyle = '#100e0c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(Math.round(viewW / 2 - camX), Math.round(viewH / 2 - camY));

    renderMapTerrain(ctx, map, assets, state.showZones, state.time);
    renderPlayer(ctx, player, playerSprites);
    drawAtmosphere(ctx, TIME_MODES[state.timeModeIndex]);

    ctx.restore();

    // Update HUD
    const tx = Math.floor(player.x / TILE_SIZE);
    const ty = Math.floor(player.y / TILE_SIZE);
    const zone = getZoneAt(tx, ty);
    zoneBadge.textContent = zone.name;
    coordsEl.textContent = `Tile ${tx}, ${ty}`;

    const nearest = findNearestInteractable();
    if (nearest) {
      promptEl.textContent = 'Press E to inspect';
      promptEl.classList.remove('hidden');
    } else {
      promptEl.classList.add('hidden');
    }

    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.add('hidden');
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

start();
