import React, { useEffect, useRef } from 'react';

export function CursorRing() {
  const ringRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover)').matches;
    if (prefersReduced || !finePointer || !ringRef.current) return undefined;

    const ring = ringRef.current;
    let cx = -100;
    let cy = -100;
    let tx = -100;
    let ty = -100;
    let rafId = 0;

    const handleMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      ring.classList.add('visible');
      const interactive = e.target?.closest?.('a, button, article, [role="button"]');
      ring.classList.toggle('active', Boolean(interactive));
    };

    const handleLeave = () => {
      ring.classList.remove('visible', 'active');
    };

    const animate = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      ring.style.left = `${cx}px`;
      ring.style.top = `${cy}px`;
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return <div className="cursor-ring" ref={ringRef} aria-hidden="true" />;
}
