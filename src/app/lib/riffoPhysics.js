// src/app/lib/riffoPhysics.js
//
// Física dos Riffos, sem React nem DOM: recebe o corpo, devolve o próximo
// passo. Unidades: px, segundos e graus.

const FRICTION = 1.5; // quanto maior, mais cedo para de deslizar
const BOUNCE = 0.72; // velocidade que sobra depois de bater na parede
const MAX_SPEED = 3200;
const FOLLOW_SPEED = 460;
const FOLLOW_GAP = 95; // distância em que fica do mouse quando segue
const GROUND_FRICTION = 5;
const MAX_STEP = 1 / 60;

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export const createBody = (x, y) => ({
  x,
  y,
  vx: 0,
  vy: 0,
  angle: 0,
  spin: 0,
  squash: 0, // >0 achatado, <0 esticado
  squashV: 0,
  hits: 0, // batidas desde o último arremesso
});

/** Velocidade que faz o corpo deslizar (dx, dy) e parar bem ali. */
export const glideVelocity = (dx, dy) => ({ vx: dx * FRICTION, vy: dy * FRICTION });

/** Velocidade do arremesso a partir das últimas posições do ponteiro. */
export function throwVelocity(samples, now) {
  const recent = samples.filter((s) => now - s.t <= 90);
  if (recent.length < 2) return { vx: 0, vy: 0 };
  const first = recent[0];
  const last = recent[recent.length - 1];
  const dt = Math.max(last.t - first.t, 8) / 1000;
  const vx = (last.x - first.x) / dt;
  const vy = (last.y - first.y) / dt;
  const k = Math.min(1, MAX_SPEED / (Math.hypot(vx, vy) || 1));
  return { vx: vx * k, vy: vy * k };
}

export function launch(body, { vx, vy }) {
  body.vx = vx;
  body.vy = vy;
  body.spin = clamp(vx * 0.45, -900, 900);
  body.hits = 0;
}

// Mola que leva `value` até `target`.
function spring(value, velocity, target, stiffness, damping, dt) {
  const v = velocity + ((target - value) * stiffness - velocity * damping) * dt;
  return [value + v * dt, v];
}

function bounceAxis(body, axis, speed, max) {
  const pos = body[axis];
  if (pos >= 0 && pos <= max) return;
  body[axis] = clamp(pos, 0, max);
  const v = body[speed];
  // Só é batida se ia em direção à parede.
  if ((pos < 0 && v >= 0) || (pos > max && v <= 0)) return;
  const impact = Math.abs(v);
  body[speed] = -v * BOUNCE;
  if (impact < 120) return;
  body.hits += 1;
  body.squashV = (axis === 'y' ? 1 : -1) * Math.min(9, impact / 160);
  body.spin *= -0.7;
}

function substep(body, dt, bounds, { drag, follow, gravity = 0 }) {
  if (drag) {
    // Na mão: cola no ponteiro e balança pendurado conforme o movimento.
    body.vx = (drag.x - body.x) / dt;
    body.vy = (drag.y - body.y) / dt;
    body.x = drag.x;
    body.y = drag.y;
    const swing = clamp(body.vx * 0.03, -38, 38);
    [body.angle, body.spin] = spring(body.angle, body.spin, swing, 160, 12, dt);
  } else {
    const dx = follow ? follow.x - body.x : 0;
    const dy = follow ? follow.y - body.y : 0;
    const distance = Math.hypot(dx, dy);
    if (distance > FOLLOW_GAP) {
      const speed = Math.min(FOLLOW_SPEED, (distance - FOLLOW_GAP) * 3);
      const ease = 1 - Math.exp(-6 * dt);
      body.vx += ((dx / distance) * speed - body.vx) * ease;
      body.vy += ((dy / distance) * speed - body.vy) * ease;
    } else {
      const onFloor = gravity && body.y >= bounds.h - 0.5;
      const decay = Math.exp(-(follow ? 8 : onFloor ? GROUND_FRICTION : FRICTION) * dt);
      body.vx *= decay;
      // Com gravidade só o chão freia a queda; sem ela, desliza e para.
      body.vy = gravity ? body.vy + gravity * dt : body.vy * decay;
    }
    body.x += body.vx * dt;
    body.y += body.vy * dt;
    bounceAxis(body, 'x', 'vx', bounds.w);
    bounceAxis(body, 'y', 'vy', bounds.h);
    // Quiques cada vez menores não terminariam nunca: assenta no chão.
    if (gravity && body.y >= bounds.h && Math.abs(body.vy) < 90) body.vy = 0;

    if (Math.hypot(body.vx, body.vy) > 260 && !follow) {
      body.angle += body.spin * dt;
      body.spin *= Math.exp(-0.8 * dt);
    } else {
      // Perdendo velocidade: termina em pé, na volta completa mais próxima.
      const upright = Math.round(body.angle / 360) * 360;
      [body.angle, body.spin] = spring(body.angle, body.spin, upright, 120, 13, dt);
    }
  }
  [body.squash, body.squashV] = spring(body.squash, body.squashV, 0, 420, 16, dt);
  body.squash = clamp(body.squash, -0.35, 0.35);
}

/**
 * Avança `dt` segundos. `bounds` é o espaço livre ({ w, h }); `drag` e `follow`
 * são alvos { x, y } ou null; `gravity` em px/s² puxa pro chão. Devolve true enquanto ainda há movimento.
 */
export function stepBody(body, dt, bounds, targets = {}) {
  // Divide quadros longos (aba travada) pra não atravessar a parede.
  let left = Math.min(dt, 0.1);
  while (left > 0.0001) {
    const slice = Math.min(left, MAX_STEP);
    substep(body, slice, bounds, targets);
    left -= slice;
  }
  if (targets.drag) return true;

  const moving =
    (targets.gravity && body.y < bounds.h - 0.5) ||
    Math.hypot(body.vx, body.vy) > 6 ||
    Math.abs(body.spin) > 2 ||
    Math.abs(body.angle - Math.round(body.angle / 360) * 360) > 0.3 ||
    Math.abs(body.squash) > 0.004 ||
    Math.abs(body.squashV) > 0.05;
  if (!moving) Object.assign(body, { vx: 0, vy: 0, angle: 0, spin: 0, squash: 0, squashV: 0 });
  return moving;
}

/**
 * Detecta vai e vem: devolve uma função que recebe a posição do ponteiro e diz
 * se houve `turns` mudanças de direção e `distance` px dentro de `windowMs`.
 */
export function createRubDetector({ turns, distance, windowMs }) {
  let moves = [];
  let last = null;
  return (x, y, t) => {
    if (last && t - last.t < windowMs) {
      moves.push({ dx: x - last.x, dy: y - last.y, t });
    } else {
      moves = [];
    }
    last = { x, y, t };
    moves = moves.filter((m) => t - m.t <= windowMs);
    let path = 0;
    let flips = 0;
    let dir = { x: 0, y: 0 };
    for (const m of moves) {
      path += Math.hypot(m.dx, m.dy);
      for (const [axis, d] of [['x', m.dx], ['y', m.dy]]) {
        if (Math.abs(d) < 2) continue;
        if (dir[axis] && Math.sign(d) !== dir[axis]) flips += 1;
        dir = { ...dir, [axis]: Math.sign(d) };
      }
    }
    return flips >= turns && path >= distance;
  };
}
