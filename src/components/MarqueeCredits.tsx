import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const TEXTS = [
  'LOOP — designed for motion •',
  'Inertial scroll engine •',
  'Kinetic typography •',
  'Pinned scrollytelling •',
  'Section snap points •',
  'Parallax depth •',
  'Seamless transitions •',
  'Respect reduced motion •',
];

export function MarqueeCredits({ reduced }: { reduced?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>();
  const [pos, setPos] = useState(0);

  useEffect(() => {
    if (reduced) {
      // simple static version
      return;
    }

    const wrap = wrapRef.current;
    if (!wrap) return;

    let x = 0;
    const speed = 0.4;
    let lastTime = 0;
    let hidden = false;
    let paused = false;

    const onVisibility = () => {
      hidden = document.hidden;
    };
    const onHover = (e: MouseEvent) => {
      const on = wrap.contains(e.target as Node);
      paused = on;
    };

    document.addEventListener('visibilitychange', onVisibility);
    wrap.addEventListener('mouseenter', onHover);
    wrap.addEventListener('mouseleave', onHover);

    function loop(time: number) {
      if (hidden || paused) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min((time - lastTime) / 16, 3);
      lastTime = time;
      x -= speed * dt;
      const blockWidth = 2000; // approx width of repeating block
      if (x <= -blockWidth) x = 0;
      setPos(x);
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      wrap.removeEventListener('mouseenter', onHover);
      wrap.removeEventListener('mouseleave', onHover);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <footer className="py-6 border-t border-white/5 text-center text-sm text-white/30">
        LOOP — designed for motion • Respect reduced motion
      </footer>
    );
  }

  return (
    <footer ref={wrapRef} className="relative overflow-hidden py-4 border-t border-white/5">
      {/* Gradient masks */}
      <div className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none" style={{ background: 'linear-gradient(to right, var(--bg), transparent)' }} />
      <div className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none" style={{ background: 'linear-gradient(to left, var(--bg), transparent)' }} />

      <div
        className="flex items-center whitespace-nowrap will-change-transform"
        style={{ transform: `translateX(${pos}px)`, transition: 'none' }}
      >
        {[...Array(3)].map((_, row) => (
          <div key={row} className="flex items-center gap-6 px-6">
            {TEXTS.map((t, i) => (
              <span key={i} className="text-sm text-white/30 tracking-widest uppercase font-medium select-none">
                {t}
              </span>
            ))}
          </div>
        ))}
      </div>
    </footer>
  );
}
