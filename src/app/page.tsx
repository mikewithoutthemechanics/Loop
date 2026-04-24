'use client';

import { useEffect, useRef, useState } from 'react';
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
      gsap.utils.toArray('.fade-in-up').forEach((el: any, i) => {
        gsap.fromTo(el, { y: 40, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.8, delay: i * 0.1,
          scrollTrigger: { trigger: el, toggleActions: 'play none none reverse' }
        });
      });
      return;
    }

    const lenis = new Lenis({ lerp: 0.07, smooth: true, smoothTouch: false });
    function raf(time: number) {
      lenis.raf(time);
      ScrollTrigger.update();
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    gsap.registerPlugin(ScrollTrigger);

    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach(t => t.kill());
      gsap.ticker.remove(() => {});
    };
  }, [reduced]);

  const [showHint, setShowHint] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 4000);
    return () => clearTimeout(t);
  }, []);

  if (reduced) {
    return (
      <main className="min-h-screen">
        <ReducedMotionLanding />
        <section className="py-24 px-6 max-w-6xl mx-auto space-y-24">
          <ReducedMotionFeatures />
        </section>
        <WorkStrip reduced />
        <MarqueeCredits reduced />
      </main>
    );
  }

  return (
    <main ref={containerRef} className="min-h-screen overflow-hidden">
      <PropertyHero />
      <ScrollySection />
      <WorkStrip />
      <PropertiesShowcase />
      <MarqueeCredits />
    </main>
  );
}

function PropertyHero() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.fromTo(ref.current, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4 })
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
      <PropertyHeroBg />
      <div ref={textRef} className="relative z-10 text-center pointer-events-none select-none">
        <h1 className="text-5xl md:text-8xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/40">
          <SplitText>PropAgent</SplitText>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-white/40 tracking-widest uppercase">
          AI-Powered Property Platform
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

function PropertyHeroBg() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const onMove = (e: MouseEvent) => {
      const x = ((e.clientX / innerWidth) - 0.5) * 20;
      const y = ((e.clientY / innerHeight) - 0.5) * 20;
      gsap.to(ref.current, { x, y, duration: 1.5, ease: 'power2.out' });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <>
      <div ref={ref} className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00e5c4] blur-[200px] opacity-20 mix-blend-screen" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-[#6040ff] blur-[200px] opacity-15 mix-blend-screen" />
        {/* subtle property silhouette */}
        <svg className="absolute inset-0 w-full h-full opacity-5" viewBox="0 0 1200 600" fill="none">
          <rect x="100" y="300" width="200" height="200" stroke="white" strokeWidth="1" />
          <rect x="400" y="250" width="250" height="250" stroke="white" strokeWidth="1" />
          <rect x="750" y="280" width="180" height="180" stroke="white" strokeWidth="1" />
        </svg>
      </div>
      <div className="absolute inset-0 -z-10 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'1.5\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'1\'/%3E%3C/svg%3E")' }} />
    </>
  );
}

function ReducedMotionLanding() {
  return (
    <section className="h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-5xl md:text-7xl font-black mb-6">PropAgent</h1>
        <p className="text-white/50">AI-Powered Property Platform</p>
      </div>
    </section>
  );
}

function ReducedMotionFeatures() {
  const features = [
    { title: 'Precision Matching', desc: 'AI matches buyers to ideal properties using deep attribute analysis.' },
    { title: 'Intelligent CRM', desc: 'Automated nurturing and predictive follow-ups for every lead.' },
    { title: 'Advanced Analytics', desc: 'Real-time dashboards on yield, vacancy, and market velocity.' },
  ];
  return (
    <div className="space-y-12">
      {features.map((f, i) => (
        <div key={i} className="border border-white/10 rounded-xl p-8">
          <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
          <p className="text-white/50 text-sm">{f.desc}</p>
        </div>
      ))}
    </div>
  );
}

function PropertiesShowcase() {
  const props = [
    { id: 1, title: 'Modern Downtown Loft', price: '$1,250,000', occupancy: '98%', color: '#00e5c4' },
    { id: 2, title: 'Suburban Family Estate', price: '$2,400,000', occupancy: '100%', color: '#6040ff' },
    { id: 3, title: 'Coastal Investment Units', price: '$3,100,000', occupancy: '95%', color: '#fbbf24' },
  ];

  return (
    <section className="py-24 px-6 bg-[#14141f]">
      <h2 className="text-center text-3xl md:text-5xl font-bold mb-16">
        <SplitText>Active Portfolio</SplitText>
      </h2>
      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {props.map(p => (
          <ParallaxCard key={p.id} index={p.id} reduced={false} />
        ))}
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <ReducedMotionProvider>
      <InnerApp />
    </ReducedMotionProvider>
  );
}
