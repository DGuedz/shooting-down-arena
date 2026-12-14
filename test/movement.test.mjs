import test from 'node:test';
import assert from 'node:assert/strict';
import { advancePlayer } from '../src/movement.mjs';

function walk(forward, strafe, yaw, fps) {
  const position = {x: 0, z: 0};
  const velocity = {x: 0, z: 0};
  for (let i = 0; i < fps; i++) {
    advancePlayer(position, velocity, forward, strafe, yaw, 1 / fps, 19.2);
  }
  return position;
}

test('W acompanha a direção da câmera e D anda para a direita', () => {
  assert.ok(walk(1, 0, 0, 60).z < -4);
  assert.ok(walk(1, 0, Math.PI / 2, 60).x < -4);
  assert.ok(walk(0, 1, Math.PI / 2, 60).z < -4);
});

test('a distância é estável entre 30 e 120 FPS, inclusive na diagonal', () => {
  const straight = walk(1, 0, 0, 30);
  const diagonal = walk(1, 1, .5, 120);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) + straight.z) < 1e-10);
});

test('a borda interrompe a velocidade e uma aba suspensa não causa salto', () => {
  const position = {x: 19.1, z: 0};
  const velocity = {x: 5, z: 0};
  advancePlayer(position, velocity, 0, 1, 0, 1, 19.2);
  assert.equal(position.x, 19.2);
  assert.equal(velocity.x, 0);
  advancePlayer(position, velocity, 1, 0, 0, 100, 19.2);
  assert.ok(position.z < 0 && position.z > -.5);
});
