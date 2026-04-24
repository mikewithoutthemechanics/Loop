import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

const SECTIONS = [
  { label: 'Pinpoint', desc: 'Pinned scrollytelling frames freeze while content swaps inside them.', color: '#00e5c4' },
  { label: 'Snap', desc: 'Section boundaries gently snap, easing into perfect alignment.', color: '#6040ff' },
  { label: 'Scrub', desc: 'Timelines scrub fluidly synced to scroll with subtle inertia.', color: '#fbbf24' },
  { label: 'Blend', desc: 'Seamless opacity + perspective transitions hide all seams.', color: '#06b6d4' },
];

export function ScrollySection() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray('.scrolly-step');
      if (!sections.length) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top top',
          end: () => `+=${sections.length * 100}%`,
          pin: true,
          anticipatePin: 1,
          scrub: 1,
          snap: {
            snapTo: 1 / Math.max(1, sections.length - 1),
            duration: 0.8,
            ease: 'power2.out',
            inertia: false,
          },
          onUpdate: (self) => {
            const idx = Math.min(Math.floor(self.progress * sections.length), sections.length - 1);
            setActive(idx);
          },
        },
      });

      // subtle wipe mask
      const wipe = document.querySelector('#scrolly-wipe-mask') as HTMLDivElement | null;
      if (wipe) {
        tl.fromTo(wipe,
          { scaleX: 0, transformOrigin: 'left center', opacity: 0.6 },
          { scaleX: 1, duration: 0.3, ease: 'power2.inOut', opacity: 0.8 },
          0
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="relative h-screen overflow-hidden">
      {/* subtle wipe mask */}
      <div
        id="scrolly-wipe-mask"
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[var(--bg)] via-white/5 to-[var(--bg)] opacity-0 scale-x-0"
        style={{ mixBlendMode: 'overlay' }}
      />

      <div className="absolute inset-0 grid lg:grid-cols-2">
        {/* Left — content */}
        <div className="relative z-10 flex flex-col justify-center px-8 lg:px-24 py-16">
          <span className="text-[var(--accent)] text-xs tracking-[0.3em] font-bold uppercase mb-6">Scrollytelling</span>
          <div className="relative h-[360px]">
            {SECTIONS.map((s, i) => (
              <div
                key={i}
                className={`absolute inset-0 transition-all duration-700 ease-in-out ${i === active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'}`}
              >
                <div className="w-12 h-1 mb-4 rounded-full" style={{ backgroundColor: s.color }} />
                <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">{s.label}</h2>
                <p className="text-lg text-white/50 max-w-md leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* progress indicators */}
          <div className="flex gap-3 mt-12">
            {SECTIONS.map((_, i) => (
              <div
                key={i}
                className={`h-1 transition-all duration-500 rounded-full ${
                  i === active ? 'w-12 bg-[var(--accent)]' : 'w-4 bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right — visual */}
        <div className="hidden lg:block relative overflow-hidden bg-[var(--card)]">
          {SECTIONS.map((s, i) => (
            <div
              key={i}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                i === active ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-105 rotate-1'
              }`}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 rounded-full blur-[160px] opacity-15" style={{ backgroundColor: s.color }} />
              </div>
              <svg width="100%" height="100%" viewBox="0 0 800 600" className="p-12 opacity-10" fill="none">
                <circle cx="400" cy="300" r={120 + i * 20} stroke="white" strokeWidth="1" />
                <path d={`M${300 + i * 20} 250 Q400 ${150 + i * 30} ${500 - i * 20} 250`} stroke="white" strokeWidth="1" fill="none" />
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* markers */}
      {SECTIONS.map((_, i) => <div key={i} className="scrolly-step" />)}
    </div>
  );
}
