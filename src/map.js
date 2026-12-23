// Wang corner-autotile lookup verified against PixelLab 320x256 (5x4 grid of 64x64 tiles)
// Bitmask = (NW << 3) | (NE << 2) | (SW << 1) | SE  (1 = upper/feature B, 0 = base A)
export const WANG_TILE_MAP = {
  0:  [1, 3], // AA/AA
  1:  [0, 0], // AA/AB
  2:  [2, 0], // AA/BA
  3:  [1, 0], // AA/BB
  4:  [0, 2], // AB/AA
  5:  [0, 1], // AB/AB
  6:  [4, 2], // AB/BA
  7:  [4, 1], // AB/BB
  8:  [2, 2], // BA/AA
  9:  [3, 2], // BA/AB
  10: [2, 1], // BA/BA
  11: [3, 1], // BA/BB
  12: [1, 2], // BB/AA
  13: [4, 0], // BB/AB
  14: [3, 0], // BB/BA
  15: [1, 1], // BB/BB
};

export const TILE_SIZE = 64;
export const MAP_COLS = 26;
export const MAP_ROWS = 18;

export const ZONES = [
  { id: 1, name: 'Zone 1 · Starter Grounds', x: 8,  y: 9,  w: 10, h: 8, color: 'rgba(217, 155, 78, 0.72)' },
  { id: 2, name: 'Zone 2 · East Meadow',     x: 18, y: 7,  w: 7,  h: 10, color: 'rgba(134, 196, 128, 0.72)' },
  { id: 3, name: 'Zone 3 · West Ridge',      x: 1,  y: 7,  w: 7,  h: 10, color: 'rgba(162, 168, 196, 0.72)' },
  { id: 4, name: 'Zone 4 · The Old Willow',  x: 1,  y: 1,  w: 24, h: 6, color: 'rgba(116, 182, 188, 0.72)' },
];

function createGrid(w, h, fill = 0) {
  return Array.from({ length: h }, () => Array(w).fill(fill));
}

function fillRect(grid, x, y, w, h, value = 1) {
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      if (row >= 0 && row < grid.length && col >= 0 && col < grid[0].length) {
        grid[row][col] = value;
      }
    }
  }
}

function fillEllipse(grid, cx, cy, rx, ry, value = 1) {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      const dx = (col - cx) / rx;
      const dy = (row - cy) / ry;
      if (dx * dx + dy * dy <= 1) {
        grid[row][col] = value;
      }
    }
  }
}

export function createGraveyardMap() {
  const cw = MAP_COLS + 1;
  const ch = MAP_ROWS + 1;

  // Corner masks (1 = feature present at vertex)
  const bogCorners = createGrid(cw, ch, 0);
  const mudCorners = createGrid(cw, ch, 0);
  const dirtCorners = createGrid(cw, ch, 0);
  const cobbleCorners = createGrid(cw, ch, 0);

  // Zone 4: Winding gloomy bog encircling The Old Willow peninsula (North)
  fillEllipse(bogCorners, 17.2, 4.0, 4.8, 2.2, 1);
  fillEllipse(bogCorners, 4.6, 3.8, 2.8, 1.9, 1);
  // Carve a dry willow overlook peninsula so you can walk right up to the tree
  fillEllipse(bogCorners, 9.0, 3.2, 2.4, 1.8, 0);
  // Small stagnant marsh pocket tucked in Zone 2 (East Meadow) southeast corner
  fillEllipse(bogCorners, 22.8, 15.8, 2.2, 1.5, 1);
  // Muddy, damp bog shorelines & low spots around the shed
  fillEllipse(mudCorners, 17.2, 4.0, 5.4, 2.7, 1);
  fillEllipse(mudCorners, 4.6, 3.8, 3.3, 2.4, 1);
  fillEllipse(mudCorners, 22.8, 15.8, 2.7, 1.9, 1);
  fillRect(mudCorners, 9, 13, 3, 2, 1); // around tool shed
  fillRect(mudCorners, 12, 5, 2, 2, 1); // damp trail near north bog

  // Cobblestone main entry path from South Gate up into Zone 1 plaza
  fillRect(cobbleCorners, 12, 9, 3, 9, 1);
  fillRect(cobbleCorners, 10, 12, 7, 2, 1); // small starter courtyard cross
  // Cobble branch west to Zone 3 (West Ridge plaza / columbarium area)
  fillRect(cobbleCorners, 3, 12, 7, 2, 1);
  fillRect(cobbleCorners, 2, 9, 5, 4, 1);

  // Dirt paths connecting grave rows, Zone 2 meadow, and Zone 4 willow overlook
  fillRect(dirtCorners, 10, 9, 13, 1, 1); // cross path to East Meadow
  fillRect(dirtCorners, 11, 4, 2, 6, 1); // path north toward the Old Willow
  fillRect(dirtCorners, 7, 3, 5, 2, 1);  // overlook clearing by willow
  fillRect(dirtCorners, 19, 9, 2, 6, 1); // East Meadow loop spine
  fillRect(dirtCorners, 19, 13, 3, 1, 1);

  // Dirt foundation patches for grave plots in Zone 1 (12 starter plots)
  const plotTiles = [
    // West block of Zone 1 (6 plots)
    { tx: 9, ty: 10 }, { tx: 10, ty: 10 }, { tx: 11, ty: 10 },
    { tx: 9, ty: 11 }, { tx: 10, ty: 11 }, { tx: 11, ty: 11 },
    // East block of Zone 1 (6 plots)
    { tx: 15, ty: 10 }, { tx: 16, ty: 10 }, { tx: 17, ty: 10 },
    { tx: 15, ty: 11 }, { tx: 16, ty: 11 }, { tx: 17, ty: 11 },
  ];

  // Flower grass scatter (East Meadow & willow border)
  const flowerTiles = new Set();
  for (let r = 8; r <= 16; r++) {
    for (let c = 18; c <= 24; c++) {
      if ((c * 7 + r * 13) % 3 === 0) flowerTiles.add(`${c},${r}`);
    }
  }
  ['5,3', '6,4', '11,2', '12,2', '20,3', '21,5', '22,4', '10,15', '16,15'].forEach((k) => flowerTiles.add(k));

  // Decorative headstones already placed on 2 starter plots so the graveyard feels alive
  const starterHeadstones = [
    { tx: 9, ty: 10, label: 'Here lies Barnaby Finch — Challenged a goose and lost.' },
    { tx: 17, ty: 10, label: 'Mabel Crump — Forgot to let go of the toaster.' },
  ];

  // Landmarks / props with interaction messages and optional collision boxes (in tile coords)
  const props = [
    {
      id: 'gate',
      type: 'gate',
      tx: 12, ty: 16.5, w: 2, h: 1,
      solid: false,
      label: 'Wrought-Iron Gate — Deliveries will arrive here when the bell rings.',
    },
    {
      id: 'crematorium',
      type: 'crematorium',
      tx: 15, ty: 13.7, w: 2, h: 1.3,
      solid: true,
      label: 'Stone Pyre & Crematorium — Smells faintly of cedar and bad decisions.',
    },
    {
      id: 'shed',
      type: 'shed',
      tx: 8.6, ty: 13.6, w: 2, h: 1.4,
      solid: true,
      label: 'Tool Shed — Shovels, shears, and one suspiciously clean watering can.',
    },
    {
      id: 'columbarium',
      type: 'columbarium',
      tx: 2.3, ty: 8.2, w: 3.4, h: 1.1,
      solid: true,
      label: 'Columbarium Wall (Zone 3) — Space-saving niches for urns.',
    },
    {
      id: 'willow',
      type: 'willow',
      tx: 8.2, ty: 2.1, w: 1.6, h: 1.2,
      solid: true,
      label: 'The Old Willow (Zone 4) — Prime shaded real estate for VIP families.',
    },
    {
      id: 'nursery',
      type: 'nursery',
      tx: 21.1, ty: 10.2, w: 2.6, h: 2.2,
      solid: false,
      label: 'Flower Nursery (Zone 2) — Fresh marigolds for picky epitaph requests.',
    },
    {
      id: 'boat',
      type: 'boat',
      tx: 16.5, ty: 3.1, w: 1.0, h: 1.6,
      solid: false,
      label: 'Old Rowboat — Drifted here from somewhere nobody asks about.',
    },
    {
      id: 'statue_fox',
      type: 'statue_fox',
      tx: 10.8, ty: 11.9, w: 0.7, h: 0.9,
      solid: true,
      label: 'Fox Guardian Statue — Keeps watch over the cobblestone crossroads.',
    },
    {
      id: 'statue_goat',
      type: 'statue_goat',
      tx: 6.2, ty: 9.0, w: 0.7, h: 0.9,
      solid: true,
      label: 'Stone Ram Statue — Looks mildly unimpressed with your digging form.',
    },
    {
      id: 'statue_crane',
      type: 'statue_crane',
      tx: 11.4, ty: 3.9, w: 0.7, h: 0.9,
      solid: true,
      label: 'Stone Crane Statue — Watching the bog ripples in eternal silence.',
    },
    {
      id: 'tree_nw',
      type: 'tree',
      tx: 2.0, ty: 1.3, w: 1.5, h: 1.6,
      solid: false,
      label: 'Ancient Oak — Good shade for plots that hate direct sunlight.',
    },
    {
      id: 'tree_ne',
      type: 'tree',
      tx: 22.8, ty: 1.5, w: 1.5, h: 1.6,
      solid: false,
      label: 'Ancient Oak — Rustles loudly right when Midnight Arrivals show up.',
    },
    {
      id: 'tree_sw',
      type: 'tree',
      tx: 2.0, ty: 14.2, w: 1.5, h: 1.6,
      solid: false,
      label: 'Ancient Oak — Dropped its leaves squarely on the walkway.',
    },
    {
      id: 'tree_east',
      type: 'tree',
      tx: 22.8, ty: 7.4, w: 1.5, h: 1.6,
      solid: false,
      label: 'Meadow Oak — Shelters the Flower Nursery from bog winds.',
    },
  ];

  // Warm lanterns casting soft glow in dusk/night modes
  const lanterns = [
    { x: 11.7 * TILE_SIZE, y: 16.4 * TILE_SIZE },
    { x: 14.3 * TILE_SIZE, y: 16.4 * TILE_SIZE },
    { x: 11.7 * TILE_SIZE, y: 12.1 * TILE_SIZE },
    { x: 14.3 * TILE_SIZE, y: 12.1 * TILE_SIZE },
    { x: 16.0 * TILE_SIZE, y: 14.1 * TILE_SIZE },
    { x: 4.0 * TILE_SIZE,  y: 9.6 * TILE_SIZE },
    { x: 9.0 * TILE_SIZE,  y: 3.4 * TILE_SIZE },
    { x: 20.6 * TILE_SIZE, y: 10.0 * TILE_SIZE },
  ];

  // Simple seeded grass variant per tile
  const grassVariants = createGrid(MAP_COLS, MAP_ROWS, 0);
  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      grassVariants[r][c] = (c * 17 + r * 31) % 7;
    }
  }

  return {
    cols: MAP_COLS,
    rows: MAP_ROWS,
    tileSize: TILE_SIZE,
    width: MAP_COLS * TILE_SIZE,
    height: MAP_ROWS * TILE_SIZE,
    bogCorners,
    mudCorners,
    dirtCorners,
    cobbleCorners,
    plotTiles,
    flowerTiles,
    starterHeadstones,
    props,
    lanterns,
    grassVariants,
  };
}

export function getCornerMask(cornerGrid, tx, ty) {
  const nw = cornerGrid[ty]?.[tx] ? 1 : 0;
  const ne = cornerGrid[ty]?.[tx + 1] ? 1 : 0;
  const sw = cornerGrid[ty + 1]?.[tx] ? 1 : 0;
  const se = cornerGrid[ty + 1]?.[tx + 1] ? 1 : 0;
  return (nw << 3) | (ne << 2) | (sw << 1) | se;
}

export function getZoneAt(tx, ty) {
  for (const z of ZONES) {
    if (tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h) {
      return z;
    }
  }
  return ZONES[0];
}

export function isWaterTile(map, tx, ty) {
  return getCornerMask(map.bogCorners, tx, ty) === 15;
}

export function isSolidAt(map, px, py, radius = 14) {
  // Perimeter stone fence (1-tile border, with entrance gap at bottom center)
  const left = px - radius;
  const right = px + radius;
  const top = py - radius;
  const bottom = py + radius;

  if (left < TILE_SIZE || right > map.width - TILE_SIZE || top < TILE_SIZE) {
    return true;
  }
  if (bottom > map.height - TILE_SIZE) {
    const inGateGap = px > 12.1 * TILE_SIZE && px < 13.9 * TILE_SIZE;
    if (!inGateGap || bottom > map.height - 6) return true;
  }

  // Deep bog water collision
  const samples = [
    [left, top], [right, top], [left, bottom], [right, bottom],
  ];
  for (const [sx, sy] of samples) {
    const tx = Math.floor(sx / TILE_SIZE);
    const ty = Math.floor(sy / TILE_SIZE);
    if (tx >= 0 && tx < map.cols && ty >= 0 && ty < map.rows) {
      const mask = getCornerMask(map.bogCorners, tx, ty);
      if (mask === 15) return true;
      // Soft edge check for mostly-water tiles
      if ((mask === 7 || mask === 11 || mask === 13 || mask === 14) &&
          Math.hypot(sx - (tx + 0.5) * TILE_SIZE, sy - (ty + 0.5) * TILE_SIZE) < 18) {
        return true;
      }
    }
  }

  // Solid prop footprints
  for (const p of map.props) {
    if (!p.solid) continue;
    const x1 = p.tx * TILE_SIZE + 8;
    const y1 = p.ty * TILE_SIZE + 8;
    const x2 = (p.tx + p.w) * TILE_SIZE - 8;
    const y2 = (p.ty + p.h) * TILE_SIZE - 6;
    if (right > x1 && left < x2 && bottom > y1 && top < y2) {
      return true;
    }
  }

  return false;
}

function drawWangLayer(ctx, img, cornerGrid, map) {
  for (let ty = 0; ty < map.rows; ty++) {
    for (let tx = 0; tx < map.cols; tx++) {
      const mask = getCornerMask(cornerGrid, tx, ty);
      if (mask === 0) continue;
      const [sx, sy] = WANG_TILE_MAP[mask];
      ctx.drawImage(
        img,
        sx * TILE_SIZE, sy * TILE_SIZE, TILE_SIZE, TILE_SIZE,
        tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE
      );
    }
  }
}

function tintImageForGloom(img, filter) {
  const off = document.createElement('canvas');
  off.width = img.width;
  off.height = img.height;
  const octx = off.getContext('2d');
  octx.filter = filter;
  octx.drawImage(img, 0, 0);
  return off;
}

export function prepareGloomyAssets(assets) {
  // Desaturated, cool olive-slate grade so grass feels overcast and gloomy
  return {
    ...assets,
    gloomyGrass: tintImageForGloom(assets.bogWang, 'saturate(0.58) brightness(0.76) hue-rotate(-6deg)'),
    gloomyFlower: tintImageForGloom(assets.flowerGrass, 'saturate(0.52) brightness(0.72) hue-rotate(-8deg)'),
    bogWang: tintImageForGloom(assets.bogWang, 'saturate(0.82) brightness(0.84)'),
    mudOverlay: tintImageForGloom(assets.mudOverlay, 'saturate(0.75) brightness(0.86)'),
    dirtOverlay: tintImageForGloom(assets.dirtOverlay, 'saturate(0.78) brightness(0.88)'),
    cobbleOverlay: tintImageForGloom(assets.cobbleOverlay, 'saturate(0.8) brightness(0.88)'),
    treeSprite: assets.treeSprite ? tintImageForGloom(assets.treeSprite, 'saturate(0.65) brightness(0.82) hue-rotate(-6deg)') : null,
  };
}

export function renderMapTerrain(ctx, map, assets, showZones, time) {
  // 1. Dull, gloomy base grass sourced from bog_water_wang tile (1, 3)
  const grassSheet = assets.gloomyGrass || assets.bogWang;
  const flowerSheet = assets.gloomyFlower || assets.flowerGrass;
  for (let ty = 0; ty < map.rows; ty++) {
    for (let tx = 0; tx < map.cols; tx++) {
      const flower = map.flowerTiles.has(`${tx},${ty}`);
      if (flower) {
        ctx.drawImage(flowerSheet, tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      } else {
        ctx.drawImage(
          grassSheet,
          1 * TILE_SIZE, 3 * TILE_SIZE, TILE_SIZE, TILE_SIZE,
          tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE
        );
      }
      // Soft overcast wash + border darkening to frame the graveyard
      ctx.fillStyle = (tx === 0 || ty === 0 || tx === map.cols - 1 || ty === map.rows - 1)
        ? 'rgba(18, 22, 22, 0.34)'
        : 'rgba(24, 32, 34, 0.08)';
      ctx.fillRect(tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }

  // 2. Bog water pond (Zone 4)
  drawWangLayer(ctx, assets.bogWang, map.bogCorners, map);

  // 3. Mud shores & shed mud (transparent overlay Wang)
  drawWangLayer(ctx, assets.mudOverlay, map.mudCorners, map);

  // 4. Dirt paths (transparent overlay Wang)
  drawWangLayer(ctx, assets.dirtOverlay, map.dirtCorners, map);

  // 5. Cobblestone walkways & West Ridge plaza (transparent overlay Wang)
  drawWangLayer(ctx, assets.cobbleOverlay, map.cobbleCorners, map);

  // 6. Tilled plot beds for the 12 starter graves in Zone 1
  for (const plot of map.plotTiles) {
    const px = plot.tx * TILE_SIZE;
    const py = plot.ty * TILE_SIZE;
    ctx.drawImage(
      assets.tilledSoil,
      1 * TILE_SIZE, 1 * TILE_SIZE, TILE_SIZE, TILE_SIZE,
      px + 8, py + 10, TILE_SIZE - 16, TILE_SIZE - 20
    );
    ctx.strokeStyle = 'rgba(56, 40, 28, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 8, py + 10, TILE_SIZE - 16, TILE_SIZE - 20);
  }

  // 7. Flower Nursery beds in Zone 2
  const nx = 21.1 * TILE_SIZE;
  const ny = 10.2 * TILE_SIZE;
  for (let i = 0; i < 3; i++) {
    const by = ny + i * 46;
    ctx.fillStyle = '#5c3f28';
    ctx.fillRect(nx, by, 148, 30);
    ctx.strokeStyle = '#3b2819';
    ctx.lineWidth = 3;
    ctx.strokeRect(nx, by, 148, 30);
    for (let f = 0; f < 6; f++) {
      const fx = nx + 16 + f * 23;
      const fy = by + 14 + (f % 2) * 3;
      ctx.fillStyle = i === 0 ? '#e8a84a' : i === 1 ? '#e2ded2' : '#c682d6';
      ctx.fillRect(fx - 4, fy - 4, 8, 8);
      ctx.fillStyle = '#4e733b';
      ctx.fillRect(fx - 2, fy + 4, 4, 6);
    }
  }

  // 8. Perimeter stone wall / wrought-iron fence
  drawPerimeterWall(ctx, map);

  // 9. Optional Zone boundary overlay
  if (showZones) {
    ctx.save();
    for (const z of ZONES) {
      ctx.strokeStyle = z.color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 8]);
      ctx.strokeRect(z.x * TILE_SIZE + 2, z.y * TILE_SIZE + 2, z.w * TILE_SIZE - 4, z.h * TILE_SIZE - 4);
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(21, 18, 16, 0.72)';
      ctx.font = 'bold 12px ui-monospace, monospace';
      const labelW = ctx.measureText(z.name).width + 14;
      ctx.fillRect(z.x * TILE_SIZE + 10, z.y * TILE_SIZE + 10, labelW, 22);
      ctx.fillStyle = '#f2e6cf';
      ctx.fillText(z.name, z.x * TILE_SIZE + 17, z.y * TILE_SIZE + 25);
    }
    ctx.restore();
  }

  // 10. Starter headstones
  for (const hs of map.starterHeadstones) {
    const x = hs.tx * TILE_SIZE + TILE_SIZE / 2;
    const y = hs.ty * TILE_SIZE + 16;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b8a88';
    ctx.fillRect(x - 11, y - 6, 22, 24);
    ctx.fillStyle = '#a6a5a2';
    ctx.fillRect(x - 9, y - 12, 18, 8);
    ctx.fillStyle = '#5c5b59';
    ctx.fillRect(x - 6, y + 2, 12, 3);
    ctx.fillRect(x - 4, y + 8, 8, 3);
  }

  // 11. World landmarks / props
  drawProps(ctx, map, assets, time);
}

function drawPerimeterWall(ctx, map) {
  const s = TILE_SIZE;
  // North wall
  for (let tx = 0; tx < map.cols; tx++) {
    drawStoneSegment(ctx, tx * s, 10, s, 40);
  }
  // West & East walls
  for (let ty = 1; ty < map.rows; ty++) {
    drawStoneSegment(ctx, 12, ty * s, 36, s);
    drawStoneSegment(ctx, map.width - 48, ty * s, 36, s);
  }
  // South wall with entrance gap at cols 12..13
  for (let tx = 0; tx < map.cols; tx++) {
    if (tx === 12 || tx === 13) continue;
    drawStoneSegment(ctx, tx * s, map.height - 46, s, 34);
  }
}

function drawStoneSegment(ctx, x, y, w, h) {
  ctx.fillStyle = '#4a4542';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#68625e';
  ctx.fillRect(x + 2, y + 2, w - 4, Math.max(8, h * 0.35));
  ctx.strokeStyle = '#2d2826';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function drawProps(ctx, map, assets, time) {
  // Wooden nursery fence along the front of Zone 2 Flower Nursery
  if (assets.fenceSouth && assets.fenceGateSouth) {
    const fy = 12.6 * TILE_SIZE;
    const fxStart = 20.6 * TILE_SIZE;
    for (let i = 0; i < 4; i++) {
      const sprite = i === 1 ? assets.fenceGateSouth : assets.fenceSouth;
      ctx.drawImage(sprite, fxStart + i * 48, fy, 48, 48);
    }
  }

  for (const p of map.props) {
    const x = p.tx * TILE_SIZE;
    const y = p.ty * TILE_SIZE;
    const w = p.w * TILE_SIZE;
    const h = p.h * TILE_SIZE;

    if (p.type === 'gate') {
      // Twin wrought-iron gate pillars
      ctx.fillStyle = '#4e4844';
      ctx.fillRect(x - 14, y - 20, 26, 52);
      ctx.fillRect(x + w - 12, y - 20, 26, 52);
      ctx.fillStyle = '#706861';
      ctx.fillRect(x - 16, y - 24, 30, 8);
      ctx.fillRect(x + w - 14, y - 24, 30, 8);
      // Iron arch hint
      ctx.strokeStyle = '#221f1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + w / 2, y - 16, w / 2 + 2, Math.PI, 0);
      ctx.stroke();
    } else if (p.type === 'crematorium') {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(x + 4, y + h - 10, w - 8, 16);
      ctx.fillStyle = '#5c5550';
      ctx.fillRect(x + 8, y + 10, w - 16, h - 10);
      ctx.fillStyle = '#3f3a36';
      ctx.fillRect(x + 16, y - 18, 34, 32); // chimney
      // Glowing hearth embers
      const flicker = 0.75 + Math.sin(time * 8) * 0.2;
      ctx.fillStyle = `rgba(235, 130, 48, ${flicker})`;
      ctx.fillRect(x + 44, y + 34, 40, 28);
      ctx.fillStyle = `rgba(255, 212, 112, ${flicker})`;
      ctx.fillRect(x + 54, y + 42, 20, 16);
      ctx.strokeStyle = '#2a2420';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 8, y + 10, w - 16, h - 10);
    } else if (p.type === 'shed') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x + 6, y + h - 8, w - 12, 16);
      ctx.fillStyle = '#6b4d35';
      ctx.fillRect(x + 8, y + 20, w - 16, h - 20);
      // Pitched dark roof
      ctx.fillStyle = '#3a2c24';
      ctx.fillRect(x, y, w, 30);
      ctx.fillStyle = '#4e3c31';
      ctx.fillRect(x + 4, y + 4, w - 8, 12);
      // Door
      ctx.fillStyle = '#402c1c';
      ctx.fillRect(x + w / 2 - 14, y + 40, 28, h - 40);
      ctx.fillStyle = '#d99b4e';
      ctx.fillRect(x + w / 2 + 6, y + 58, 5, 5);
    } else if (p.type === 'columbarium') {
      ctx.fillStyle = '#6e6a65';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#8d8882';
      ctx.fillRect(x - 4, y - 8, w + 8, 12);
      // Urn niches
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.fillStyle = '#2c2927';
          ctx.fillRect(x + 14 + c * 33, y + 16 + r * 22, 22, 16);
          if ((r + c) % 3 === 0) {
            ctx.fillStyle = '#c89b5d';
            ctx.fillRect(x + 21 + c * 33, y + 20 + r * 22, 8, 10);
          }
        }
      }
    } else if (p.type === 'willow') {
      // Soft ground shadow
      ctx.fillStyle = 'rgba(18, 28, 20, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h - 4, 82, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      // Trunk
      ctx.fillStyle = '#4f3a2a';
      ctx.fillRect(x + w / 2 - 14, y + 20, 28, 56);
      // Draped canopy
      ctx.fillStyle = '#3f6346';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + 6, 76, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#567f56';
      ctx.beginPath();
      ctx.ellipse(x + w / 2 - 12, y - 4, 52, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      // Hanging willow vines
      ctx.fillStyle = 'rgba(72, 110, 72, 0.85)';
      for (let i = -3; i <= 3; i++) {
        const sway = Math.sin(time * 1.8 + i) * 3;
        ctx.fillRect(x + w / 2 + i * 19 + sway, y + 24, 5, 36 + (Math.abs(i) % 2) * 14);
      }
    } else if (p.type === 'boat' && assets.boatSprite) {
      const bob = Math.sin(time * 1.6) * 2.5;
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = '#0e1718';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2 + 8, 28, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.drawImage(assets.boatSprite, x, y + bob, 60, 96);
    } else if (p.type === 'statue_fox' && assets.foxStatue) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h - 4, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(assets.foxStatue, x - 6, y - 14, 56, 68);
    } else if (p.type === 'statue_goat' && assets.goatStatue) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h - 4, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(assets.goatStatue, x - 4, y - 16, 48, 74);
    } else if (p.type === 'statue_crane' && assets.craneStatue) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h - 4, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(assets.craneStatue, x - 4, y - 16, 46, 74);
    } else if (p.type === 'tree' && assets.treeSprite) {
      ctx.fillStyle = 'rgba(14, 22, 18, 0.34)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h - 6, 46, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(assets.treeSprite, x - 16, y - 18, 128, 140);
    }
  }

  // Real pixel-art iron lantern posts
  for (const l of map.lanterns) {
    if (assets.lanternSprite) {
      ctx.drawImage(assets.lanternSprite, l.x - 16, l.y - 54, 32, 60);
    } else {
      ctx.fillStyle = '#2d2926';
      ctx.fillRect(l.x - 3, l.y - 26, 6, 28);
      ctx.fillStyle = '#ffd27d';
      ctx.fillRect(l.x - 5, l.y - 32, 10, 9);
    }
  }
}
