import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../motion';

/**
 * Interactive yarn masthead: a verlet-physics strand runs from a yarn ball to your cursor (the hook) and
 * turns into chain stitches along the way. Drag the ball to move it; scrolling unravels more yarn.
 */
const N = 46;
export function YarnHero() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [chains, setChains] = useState(0);
  useEffect(() => {
    const cv = ref.current!; const ctx = cv.getContext('2d')!;
    const reduce = prefersReducedMotion();
    let w = 0, h = 0, raf = 0, frame = 0, t0 = performance.now();
    const ball = { x: 0, y: 0, r: 70, drag: false, dx: 0, dy: 0, spin: 0 };
    const tip = { x: 0, y: 0, tx: 0, ty: 0, active: false, lastMove: 0 };
    const pts = Array.from({ length: N }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1); const r = cv.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!ball.x) { ball.x = w * 0.3; ball.y = h * 0.62; tip.x = tip.tx = w * 0.72; tip.y = tip.ty = h * 0.35; pts.forEach((p, i) => { p.x = p.px = ball.x + (tip.x - ball.x) * (i / (N - 1)); p.y = p.py = ball.y + (tip.y - ball.y) * (i / (N - 1)); }); }
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const local = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const down = (e: PointerEvent) => { const p = local(e); if (Math.hypot(p.x - ball.x, p.y - ball.y) < ball.r + 10) { ball.drag = true; ball.dx = p.x - ball.x; ball.dy = p.y - ball.y; cv.setPointerCapture(e.pointerId); } };
    const move = (e: PointerEvent) => {
      const p = local(e);
      if (ball.drag) { const nx = p.x - ball.dx, ny = p.y - ball.dy; ball.spin += (nx - ball.x) * 0.02; ball.x = nx; ball.y = ny; return; }
      if (p.x >= 0 && p.y >= 0 && p.x <= w && p.y <= h) { tip.tx = p.x; tip.ty = p.y; tip.active = true; tip.lastMove = performance.now(); }
    };
    const up = () => { ball.drag = false; };
    cv.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    const draw = (t: number) => {
      const scroll = Math.min(1, window.scrollY / Math.max(1, h));
      const R = 70 * (1 - scroll * 0.45) * Math.min(1, w / 520);
      ball.r = R;
      if (!tip.active || t - tip.lastMove > 2500) { const k = (t - t0) / 1000; tip.tx = w * (0.68 + Math.sin(k * 0.7) * 0.12); tip.ty = h * (0.36 + Math.sin(k * 1.1) * 0.12); }
      tip.x += (tip.tx - tip.x) * 0.18; tip.y += (tip.ty - tip.y) * 0.18;
      const seg = (Math.hypot(tip.x - ball.x, tip.y - ball.y) * (1.12 + scroll * 0.8)) / (N - 1);
      // verlet integrate
      for (let i = 1; i < N - 1; i++) { const p = pts[i]; const vx = (p.x - p.px) * 0.96, vy = (p.y - p.py) * 0.96; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 0.35; }
      for (let it = 0; it < 14; it++) {
        pts[0].x = ball.x + R * 0.7; pts[0].y = ball.y - R * 0.3; pts[N - 1].x = tip.x; pts[N - 1].y = tip.y;
        for (let i = 0; i < N - 1; i++) {
          const a = pts[i], b = pts[i + 1]; const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; const diff = (d - seg) / d / 2;
          if (i > 0) { a.x += dx * diff; a.y += dy * diff; } if (i + 1 < N - 1) { b.x -= dx * diff; b.y -= dy * diff; }
        }
      }
      ctx.clearRect(0, 0, w, h);
      // strand
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#24123A'; ctx.lineWidth = 9; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
      ctx.strokeStyle = '#F7A8D8'; ctx.lineWidth = 5; ctx.stroke();
      // chain stitches along the last part of the strand (the bit already "worked")
      const worked = Math.floor(N * (0.35 + scroll * 0.5));
      let count = 0;
      for (let i = N - 2; i > N - 1 - worked && i > 1; i -= 2) {
        const a = pts[i], b = pts[i - 1]; const ang = Math.atan2(b.y - a.y, b.x - a.x);
        ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang);
        ctx.fillStyle = count % 2 ? '#BDEFD5' : '#F9D65C'; ctx.strokeStyle = '#24123A'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 1.6, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore(); count++;
      }
      // yarn ball
      ball.spin *= 0.95;
      ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(ball.spin + (t / 4000));
      ctx.fillStyle = '#F7A8D8'; ctx.strokeStyle = '#24123A'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(36,18,58,.75)';
      for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(0, 0, R * 0.98, Math.abs(k) * R * 0.14 + 2, 0.6, 0, Math.PI * 2); ctx.stroke(); }
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * R * 0.2 + 3, R * 0.98, -0.3, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      // googly eyes on the ball (it watches the hook)
      const look = Math.atan2(tip.y - ball.y, tip.x - ball.x);
      for (const sx of [-0.28, 0.22]) {
        const ex = ball.x + sx * R, ey = ball.y - R * 0.12;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#24123A'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ex, ey, R * 0.17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#24123A'; ctx.beginPath(); ctx.arc(ex + Math.cos(look) * R * 0.07, ey + Math.sin(look) * R * 0.07, R * 0.08, 0, Math.PI * 2); ctx.fill();
      }
      // hook at the tip
      ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(-0.8);
      ctx.strokeStyle = '#24123A'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 90); ctx.stroke();
      ctx.strokeStyle = '#A99BF0'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = '#24123A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-4, 2, 5, 0, Math.PI); ctx.stroke();
      ctx.fillStyle = '#F9D65C'; ctx.strokeStyle = '#24123A'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-8, 50, 16, 26, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (++frame % 20 === 0) setChains(count);
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, []);
  return (
    <div className="yarn">
      <canvas ref={ref} className="yarn__canvas" role="img" aria-label="A googly-eyed pink yarn ball with a strand that follows your cursor and turns into chain stitches. Drag the ball to move it." />
      <div className="hud hud--tl mono" aria-hidden="true">LESSON 02 · CHAIN<br />WEIGHT 4 · HOOK 5 MM</div>
      <div className="hud hud--tr mono" aria-hidden="true">CHAINS {String(chains).padStart(2, '0')}<br />TENSION: RELAXED</div>
      <div className="hud hud--bl mono" aria-hidden="true">DIRECTIONS: 1. MOVE THE HOOK 2. DRAG THE BALL 3. SCROLL TO UNRAVEL</div>
    </div>
  );
}
