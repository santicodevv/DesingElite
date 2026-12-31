import { useEffect, useRef } from 'react';

const LINK_RADIUS = 220; // distancia al cursor en la que las luces se conectan
const PUSH_RADIUS = 90; // distancia a la que se apartan del cursor
const PULSE_SPEED = 0.7; // px por ms de la onda al hacer clic

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  driftX: number;
  driftY: number;
  size: number;
  alpha: number;
}

/** Escena de fondo: la imagen sigue al ratón y las luces reaccionan al cursor y a los clics. */
export default function InteractiveBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !image || !canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let pulses: { x: number; y: number; start: number }[] = [];
    const mouse = { x: 0, y: 0, active: false };
    const shift = { x: 0, y: 0 };
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const sameWidth = width === root.clientWidth;
      width = root.clientWidth;
      height = root.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // En móvil la barra del navegador cambia solo el alto: no reiniciar las luces
      if (sameWidth && particles.length) return;
      const count = Math.min(170, Math.round((width * height) / 8500));
      particles = Array.from({ length: count }, () => {
        const driftX = (Math.random() - 0.5) * 0.3;
        const driftY = -0.08 - Math.random() * 0.25;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: driftX,
          vy: driftY,
          driftX,
          driftY,
          size: 0.8 + Math.random() * 1.7,
          alpha: 0.25 + Math.random() * 0.6,
        };
      });
    };

    const draw = (now: number) => {
      const step = Math.min((now - last) / 16.7, 3);
      last = now;
      ctx.clearRect(0, 0, width, height);

      const targetX = mouse.active ? (mouse.x / width - 0.5) * -28 : 0;
      const targetY = mouse.active ? (mouse.y / height - 0.5) * -18 : 0;
      shift.x += (targetX - shift.x) * 0.05 * step;
      shift.y += (targetY - shift.y) * 0.05 * step;
      image.style.transform = `translate3d(${shift.x}px, ${shift.y}px, 0) scale(1.06)`;

      pulses = pulses.filter((p) => now - p.start < 900);
      for (const pulse of pulses) {
        const age = now - pulse.start;
        ctx.strokeStyle = `rgba(29, 153, 128, ${0.35 * (1 - age / 900)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, Math.max(0, age * PULSE_SPEED), 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (mouse.active && dist < PUSH_RADIUS) {
          const force = (1 - dist / PUSH_RADIUS) * 0.35 * step;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
        for (const pulse of pulses) {
          const px = p.x - pulse.x;
          const py = p.y - pulse.y;
          const pd = Math.hypot(px, py) || 1;
          if (Math.abs(pd - (now - pulse.start) * PULSE_SPEED) < 24) {
            p.vx += (px / pd) * 0.6 * step;
            p.vy += (py / pd) * 0.6 * step;
          }
        }
        const ease = Math.min(1, 0.03 * step);
        p.vx += (p.driftX - p.vx) * ease;
        p.vy += (p.driftY - p.vy) * ease;
        p.x += p.vx * step;
        p.y += p.vy * step;
        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        else if (p.y > height + 10) p.y = -10;

        const near = mouse.active ? Math.max(0, 1 - dist / LINK_RADIUS) : 0;
        if (near > 0) {
          ctx.strokeStyle = `rgba(29, 153, 128, ${near * 0.45})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${near > 0 ? '29, 153, 128' : '190, 240, 200'}, ${Math.min(1, p.alpha + near * 0.5)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + near * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      root.style.setProperty('--mx', `${e.clientX}px`);
      root.style.setProperty('--my', `${e.clientY}px`);
    };
    const onLeave = () => {
      mouse.active = false;
    };
    const onDown = (e: PointerEvent) => {
      pulses.push({ x: e.clientX, y: e.clientY, start: performance.now() });
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="scene" ref={rootRef} aria-hidden="true">
      <div className="scene-image" ref={imageRef} />
      <div className="scene-shade" />
      <canvas ref={canvasRef} />
    </div>
  );
}
