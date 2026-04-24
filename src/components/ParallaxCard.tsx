import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function ParallaxCard({ index, reduced }: { index: number; reduced?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced || !ref.current) return;
    const card = ref.current;
    const onMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
      gsap.to(card, { x, y, duration: 1.2, ease: 'power2.out' });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced]);

  return (
    <div ref={ref} className="relative bg-[var(--bg)] border border-white/5 rounded-xl p-6 overflow-hidden group transition-transform duration-300 will-change-transform">
      <div className="absolute -inset-px bg-gradient-to-br from-white/5 to-transparent rounded-xl pointer-events-none" />
      <div className="relative z-10">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--accent)]/20 to-transparent mb-4 flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--accent)]">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <h3 className="font-semibold text-lg mb-2">Depth Layer {index}</h3>
        <p className="text-sm text-white/40">Micro-parallax responds to cursor movement with subtle depth.</p>
      </div>
    </div>
  );
}
