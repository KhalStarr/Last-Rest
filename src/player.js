import { isSolidAt, TILE_SIZE } from './map.js';

export function createPlayer() {
  return {
    x: 13 * TILE_SIZE,
    y: 14.5 * TILE_SIZE,
    speed: 220,
    radius: 14,
    dir: 'up',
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
      player.dir = vx > 0 ? 'right' : 'left';
    } else {
      player.dir = vy > 0 ? 'down' : 'up';
    }

    const nextX = player.x + vx * player.speed * dt;
    if (!isSolidAt(map, nextX, player.y, player.radius)) {
      player.x = nextX;
    }

    const nextY = player.y + vy * player.speed * dt;
    if (!isSolidAt(map, player.x, nextY, player.radius)) {
      player.y = nextY;
    }

    player.walkPhase += dt * 11;
  } else {
    player.walkPhase = 0;
  }
}

export function renderPlayer(ctx, player) {
  const bob = player.moving ? Math.abs(Math.sin(player.walkPhase)) * 3 : 0;
  const x = Math.round(player.x);
  const y = Math.round(player.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots
  const stride = player.moving ? Math.sin(player.walkPhase) * 4 : 0;
  ctx.fillStyle = '#2d221c';
  ctx.fillRect(x - 8, y - 2 + stride * 0.5, 6, 7);
  ctx.fillRect(x + 2, y - 2 - stride * 0.5, 6, 7);

  // Groundskeeper coat
  ctx.fillStyle = '#3b4a43';
  ctx.fillRect(x - 11, y - 22 - bob, 22, 22);
  // Scarf
  ctx.fillStyle = '#b97b42';
  ctx.fillRect(x - 10, y - 24 - bob, 20, 5);

  // Head
  ctx.fillStyle = '#e5c6a8';
  ctx.fillRect(x - 8, y - 36 - bob, 16, 13);

  // Hat
  ctx.fillStyle = '#2b2625';
  ctx.fillRect(x - 12, y - 38 - bob, 24, 5);
  ctx.fillRect(x - 8, y - 46 - bob, 16, 9);

  // Eyes when facing down/side
  if (player.dir !== 'up') {
    ctx.fillStyle = '#241b17';
    const ex = player.dir === 'left' ? -3 : player.dir === 'right' ? 3 : 0;
    ctx.fillRect(x - 4 + ex, y - 31 - bob, 2, 3);
    ctx.fillRect(x + 2 + ex, y - 31 - bob, 2, 3);
  }

  // Handheld warm lantern
  const lx = player.dir === 'left' ? x - 16 : x + 16;
  const ly = y - 16 - bob;
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(lx - 3, ly - 3, 6, 7);
  ctx.strokeStyle = '#2b241f';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(lx - 3, ly - 3, 6, 7);
}
