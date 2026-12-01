// camera.js — caméra 2D virtuelle : position, zoom, léger mouvement à l'épaule (déterministe)
function camAt(shot, t) {
  const u = clamp((t - shot.t0) / Math.max(.001, shot.t1 - shot.t0), 0, 1), e = (shot.ease || smooth)(u);
  const h = shot.hand === undefined ? 1 : shot.hand;
  return {
    x: lerp(shot.c0.x, shot.c1.x, e) + wob(t, 1.3, .31) * 4.5 * h,
    y: lerp(shot.c0.y, shot.c1.y, e) + wob(t, 2.1, .27) * 4.5 * h,
    z: lerp(shot.c0.z, shot.c1.z, e) * (1 + wob(t, 3.7, .2) * .0035 * h),
    r: wob(t, 4.9, .17) * .0022 * h,
  };
}
function applyCam(ctx, c) { ctx.translate(W / 2, H / 2); ctx.rotate(c.r); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); }
