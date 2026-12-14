// Simulação horizontal compartilhável. O yaw gira em torno de +Y e a frente é -Z.
export function advancePlayer(position, velocity, forward, strafe, yaw, elapsed, limit, moveSpeed = 5) {
  // Ao voltar de uma aba suspensa, descarta o tempo em que o jogo estava inativo.
  const dt = Math.max(0, Math.min(elapsed, 0.1));
  const length = Math.max(1, Math.hypot(forward, strafe));
  const speed = moveSpeed / length;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const targetX = (strafe * cos - forward * sin) * speed;
  const targetZ = (-strafe * sin - forward * cos) * speed;

  // Integra a aceleração e a frenagem exponenciais independentemente dos FPS.
  const response = -Math.expm1(-8 * dt);
  const dx = targetX * dt + (velocity.x - targetX) * response / 8;
  const dz = targetZ * dt + (velocity.z - targetZ) * response / 8;
  velocity.x += (targetX - velocity.x) * response;
  velocity.z += (targetZ - velocity.z) * response;

  const x = position.x + dx;
  const z = position.z + dz;
  position.x = Math.max(-limit, Math.min(x, limit));
  position.z = Math.max(-limit, Math.min(z, limit));
  if (position.x !== x) velocity.x = 0;
  if (position.z !== z) velocity.z = 0;
}
