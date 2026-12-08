"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import { useReducedMotion } from "framer-motion";

const DOTS = [
  { top: "14%", left: "18%", size: 4 },
  { top: "24%", left: "78%", size: 3 },
  { top: "38%", left: "12%", size: 3 },
  { top: "48%", left: "86%", size: 4 },
  { top: "64%", left: "24%", size: 3 },
  { top: "72%", left: "74%", size: 5 },
  { top: "20%", left: "48%", size: 3 },
  { top: "82%", left: "44%", size: 3 },
];

export function DarkAmbientBg() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = containerRef.current;
    if (!root || reduced) return;

    const orbs = root.querySelectorAll<HTMLElement>("[data-ambient-orb]");
    const dots = root.querySelectorAll<HTMLElement>("[data-ambient-dot]");

    const orbAnim = animate(orbs, {
      translateY: [-14, 14],
      translateX: [-10, 10],
      scale: [0.96, 1.05],
      opacity: [0.35, 0.65],
      duration: 6000,
      delay: stagger(900),
      direction: "alternate",
      loop: true,
      ease: "inOutSine",
    });

    const dotAnim = animate(dots, {
      opacity: [0.12, 0.55],
      scale: [0.85, 1.35],
      translateY: [-6, 6],
      duration: 3600,
      delay: stagger(280),
      direction: "alternate",
      loop: true,
      ease: "inOutQuad",
    });

    return () => {
      orbAnim.pause();
      dotAnim.pause();
    };
  }, [reduced]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050608]"
    >
      <div
        data-ambient-orb
        className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[120px]"
      />
      <div
        data-ambient-orb
        className="absolute -bottom-28 -right-20 h-[460px] w-[460px] rounded-full bg-indigo-500/10 blur-[130px]"
      />
      {DOTS.map((dot, idx) => (
        <span
          key={idx}
          data-ambient-dot
          style={{
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
          }}
          className="absolute rounded-full bg-sky-300/40"
        />
      ))}
    </div>
  );
}
