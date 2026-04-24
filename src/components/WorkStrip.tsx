import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import * as THREE from 'three';

interface WorkItem {
  id: number;
  title: string;
  desc: string;
  color: string;
  image?: string;
}

const WORKS: WorkItem[] = [
  { id: 1, title: 'AI Match Engine', desc: 'Instant buyer-property matching', color: '#00e5c4' },
  { id: 2, title: 'Smart CRM', desc: 'Automated lead nurture', color: '#6040ff' },
  { id: 3, title: 'Market Analytics', desc: 'Live dashboards & forecasting', color: '#fbbf24' },
  { id: 4, title: 'Maintenance Hub', desc: 'AI triage and scheduling', color: '#06b6d4' },
  { id: 5, title: 'Tenant Portal', desc: 'Rent pay & requests', color: '#84cc16' },
];

export function WorkStrip({ reduced }: { reduced?: boolean }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglIndex, setWebglIndex] = useState<number | null>(null);
  const rafRef = useRef<number>();

  // Horizontal scroll animation (auto slow pan)
  useEffect(() => {
    if (reduced || !stripRef.current) return;
    const strip = stripRef.current;
    const inner = strip.querySelector('.strip-inner') as HTMLDivElement;
    if (!inner) return;

    let pos = 0;
    const speed = 0.35;

    function loop() {
      const w = inner.scrollWidth;
      const cw = strip.clientWidth;
      pos -= speed;
      if (Math.abs(pos) >= w / 2) pos = 0;
      inner.style.transform = `translateX(${pos}px)`;
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [reduced]);

  // Simple Three.js plane with noise displacement on hover (when webglIndex != null)
  useEffect(() => {
    if (reduced || !canvasRef.current || webglIndex === null) {
      if (canvasRef.current) canvasRef.current.style.opacity = '0';
      return;
    }
    const canvas = canvasRef.current;
    canvas.style.opacity = '1';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 10);
    camera.position.z = 2;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(400, 300);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Plane with shader material
    const geometry = new THREE.PlaneGeometry(2.5, 1.8);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uColor: { value: new THREE.Color(WORKS[webglIndex % WORKS.length].color) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        uniform vec3 uColor;
        varying vec2 vUv;

        float noise(vec2 p) {
          return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453);
        }

        void main() {
          vec2 p = vUv * 4.0;
          float n = noise(p + uTime * 0.5) * 0.5 + noise(p * 2.0 - uTime * 0.3) * 0.25;
          vec3 color = mix(vec3(0.05), uColor, n * uIntensity + 0.1);
          gl_FragColor = vec4(color, 0.9);
        }
      `,
      transparent: true,
    });

    const plane = new THREE.Mesh(geometry, material);
    scene.add(plane);

    let lastTime = 0;
    function animate(time: number) {
      const dt = (time - lastTime) / 1000;
      lastTime = time;
      material.uniforms.uTime.value = time / 1000;
      material.uniforms.uIntensity.value = THREE.MathUtils.lerp(material.uniforms.uIntensity.value, 1.0, 0.02);
      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(animate);
    }
    rafRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      renderer.setSize(400, 300);
      camera.aspect = 400 / 300;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [webglIndex, reduced]);

  const handleItemEnter = (i: number) => {
    setWebglIndex(i);
    const el = stripRef.current?.querySelector(`[data-work="${i}"]`) as HTMLDivElement | null;
    if (el) {
      gsap.to(el, { scale: 1.02, duration: 0.5, ease: 'power2.out' });
    }
  };

  const handleItemLeave = (i: number) => {
    setWebglIndex(null);
    const el = stripRef.current?.querySelector(`[data-work="${i}"]`) as HTMLDivElement | null;
    if (el) {
      gsap.to(el, { scale: 1, duration: 0.5, ease: 'power2.out' });
    }
  };

  return (
    <section className="relative py-16">
      <h2 className="text-center text-2xl md:text-4xl font-bold mb-6">
        <span className="text-[var(--accent)]">Work</span> Strip
      </h2>
      <p className="text-center text-white/40 mb-8">Horizontally scrolling — subtle WebGL distortion on cards.</p>

      {/* WebGL overlay (appears on hover) */}
      <div className="relative h-[320px] mb-4 pointer-events-none">
        <canvas ref={canvasRef} className="absolute left-1/2 -translate-x-1/2 top-0 w-[400px] h-[300px] opacity-0 transition-opacity duration-500 pointer-events-auto" />
      </div>

      {/* Horizontal strip */}
      <div
        ref={stripRef}
        className="overflow-hidden whitespace-nowrack pt-4 pb-8"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="strip-inner inline-flex gap-6 px-6">
          {WORKS.map((w) => (
            <div
              key={w.id}
              data-work={w.id}
              className="inline-flex shrink-0 w-64 cursor-pointer group"
              onMouseEnter={() => handleItemEnter(w.id)}
              onMouseLeave={() => handleItemLeave(w.id)}
            >
              <div className="w-full aspect-[5/4] rounded-xl border border-white/10 bg-[var(--card)] p-4 flex flex-col items-center justify-center text-center transition-transform duration-500 group-hover:border-[var(--accent)]/30">
                <div className="w-10 h-10 rounded-full mb-3" style={{ backgroundColor: `${w.color}30` }}>
                  <div className="w-full h-full flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={w.color} strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <path d="M9 9h6m-6 4h4" />
                    </svg>
                  </div>
                </div>
                <h3 className="font-semibold mb-1">{w.title}</h3>
                <p className="text-xs text-white/40">{w.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
