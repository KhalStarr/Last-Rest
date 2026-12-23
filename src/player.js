import { isSolidAt, TILE_SIZE } from './map.js';

export function createPlayer() {
  return {
    x: 13 * TILE_SIZE,
    y: 14.5 * TILE_SIZE,
    speed: 220,
    radius: 14,
    dir: 'south',
    walkPhase: 0,
    moving: false,
  };
}

export function updatePlayer(player, keys, dt, map) {
  let vx = 0;
  let vy = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) vy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) vy += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) vx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) vx += 1;

  player.moving = vx !== 0 || vy !== 0;
  if (player.moving) {
    const len = Math.hypot(vx, vy);
    vx /= len;
    vy /= len;

    if (Math.abs(vx) > Math.abs(vy)) {
      player.dir = vx > 0 ? 'east' : 'west';
    } else {
      player.dir = vy > 0 ? 'south' : 'north';
    }

    const nextX = player.x + vx * player.speed * dt;
    if (!isSolidAt(map, nextX, player.y, player.radius)) {
      player.x = nextX;
    }

    const nextY = player.y + vy * player.speed * dt;
    if (!isSolidAt(map, player.x, nextY, player.radius)) {
      player.y = nextY;
    }

    player.walkPhase += dt * 10;
  } else {
    player.walkPhase = 0;
  }
}

export function renderPlayer(ctx, player, playerSprites) {
  const x = Math.round(player.x);
  const y = Math.round(player.y);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const dir = player.dir;
  let sprite = null;
  if (playerSprites) {
    if (player.moving && playerSprites.walk?.[dir]?.length) {
      const frames = playerSprites.walk[dir];
      const idx = Math.floor(player.walkPhase) % frames.length;
      sprite = frames[idx];
    } else if (playerSprites.idle?.[dir]) {
      sprite = playerSprites.idle[dir];
    }
  }

  if (sprite) {
    // Draw pixel-art chibi sprite scaled cleanly from its frame
    const drawSize = 72;
    ctx.drawImage(sprite, x - drawSize / 2, y - drawSize + 20, drawSize, drawSize);
    return;
  }

  // Fallback placeholder if sprites haven't loaded
  ctx.fillStyle = '#3b4a43';
  ctx.fillRect(x - 11, y - 22, 22, 22);
  ctx.fillStyle = '#e5c6a8';
  ctx.fillRect(x - 8, y - 36, 16, 13);
}
