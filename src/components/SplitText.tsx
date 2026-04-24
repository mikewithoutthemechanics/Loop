import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

function splitText(text: string) {
  return text.split('').map((ch, i) => (
    <span key={i} className="char inline-block">
      {ch === ' ' ? '\u00A0' : ch}
    </span>
  ));
}

export function SplitText({ children }: { children: string | string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = Array.isArray(children) ? children.join('') : children;

  useEffect(() => {
    if (!ref.current) return;
    const chars = ref.current.querySelectorAll('.char');
    gsap.fromTo(chars, {
      y: '120%',
      opacity: 0.1
    }, {
      y: 0,
      opacity: 1,
      duration: 0.6,
      stagger: 0.025,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: ref.current,
        start: 'top 90%',
        toggleActions: 'play none none reverse'
      }
    });
  }, [text]);

  return <span ref={ref}>{splitText(text)}</span>;
}
