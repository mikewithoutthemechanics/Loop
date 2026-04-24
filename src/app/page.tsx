'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import Lenis from 'lenis';

import { ScrollySection } from '../components/ScrollySection';
import { ParallaxCard } from '../components/ParallaxCard';
import { WorkStrip } from '../components/WorkStrip';
import { MarqueeCredits } from '../components/MarqueeCredits';
import { ReducedMotionProvider, useReducedMotion } from '../components/ReducedMotion';
import { SplitText } from '../components/SplitText';

function InnerApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      // Minimal behavior: simple fade-ins, no scroll hijack
      gsap.utils.toArray('.fade-in-up').forEach((el: any, i) => {
        gsap.fromTo(el, { y: 40, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.8, delay: i * 0.1,
          scrollTrigger: { trigger: el, toggleActions: 'play none none reverse' }
        });
      });
      return;
    }

    // --- Lenis inertial scroll synced with GSAP ---
    const lenis = new Lenis({
      lerp: 0.07,
      smooth: true,
      smoothTouch: false,
      orientation: 'vertical',
    });

    function raf(time: number) {
      lenis.raf(time);
      ScrollTrigger.update();
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Clean up on unmount
    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach(t => t.kill());
      gsap.ticker.remove(() => {});
    };
  }, [reduced]);

  // Keyboard/hint for navigation (subtle)
  const [showHint, setShowHint] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 4000);
    return () => clearTimeout(t);
  }, []);

  if (reduced) {
    return (
      <main className="min-h-screen">
        <ReducedMotionLanding />
        <section className="py-24 px-6 max-w-4xl mx-auto space-y-24">
          <ReducedMotionFeatures />
        </section>
        <WorkStrip reduced />
        <MarqueeCredits reduced />
      </main>
    );
  }

  return (
    <main ref={containerRef} className="min-h-screen overflow-hidden">
      {/* Hero with parallax */}
      <Hero />

      {/* Scrollytelling pinned section */}
      <ScrollySection />

      {/* Work strip */}
      <WorkStrip />

      {/* Parallax cards */}
      <section className="relative py-32 px-6 bg-[var(--card)]">
        <h2 className="text-center text-3xl md:text-5xl font-bold mb-16">
          <SplitText>Depth & Details</SplitText>
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[1,2,3].map(i => (
            <ParallaxCard key={i} index={i} />
          ))}
        </div>
      </section>

      <MarqueeCredits />
    </main>
  );
}

function Hero() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.fromTo(ref.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.4 }
      )
      .fromTo(textRef.current?.querySelectorAll('.char'), {
        y: '120%', opacity: 0.1
      }, {
        y: 0, opacity: 1, stagger: 0.025, duration: 1.2, ease: 'power2.out'
      }, '-=0.6');
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={ref} className="relative h-screen flex items-center justify-center overflow-hidden px-6">
      {/* Parallax background layers */}
      <ParallaxHeroBg />
      <div ref={textRef} className="relative z-10 text-center pointer-events-none select-none">
        <h1 className="text-5xl md:text-8xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/40">
          <SplitText>LOOP</SplitText>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-white/40 tracking-widest uppercase">
          Inertial Scrollytelling
        </p>
      </div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center pt-2">
          <div className="w-1 h-2 bg-white/40 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}

function ParallaxHeroBg() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / innerWidth - 0.5) * 20;
      const y = (e.clientY / innerHeight - 0.5) * 20;
      gsap.to(el, { x, y, duration: 1.5, ease: 'power2.out' });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);
  return (
    <>
      <div ref={ref} className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00e5c4] blur-[200px] opacity-20 mix-blend-screen" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-[#6040ff] blur-[200px] opacity-15 mix-blend-screen" />
      </div>
      {/* Noise overlay for texture */}
      <div className="absolute inset-0 -z-10 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'1.5\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'1\'/%3E%3C/svg%3E")' }} />
    </>
  );
}

function ReducedMotionLanding() {
  return (
    <section className="h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-5xl md:text-7xl font-black mb-6">LOOP</h1>
        <p className="text-white/50">Inertial Scrollytelling</p>
      </div>
    </section>
  );
}

function ReducedMotionFeatures() {
  return (
    <div className="space-y-24">
      <div>
        <h2 className="text-2xl font-bold mb-4">Capabilities</h2>
        <p className="text-white/50">A lightweight, accessible presentation of features without motion-heavy effects.</p>
      </div>
      {[1,2,3].map(i => (
        <div key={i} className="border border-white/10 rounded-xl p-8">
          <h3 className="text-lg font-semibold mb-2">Feature {i}</h3>
          <p className="text-sm text-white/40">Static content optimized for reduced motion preferences.</p>
        </div>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <ReducedMotionProvider>
      <InnerApp />
    </ReducedMotionProvider>
  );
}
