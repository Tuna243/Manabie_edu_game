"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useHubTheme } from "@/contexts/ThemeContext";

interface ParticleItem {
  id: number;
  left: number;
  delay: number;
  duration: number;
  drift: number;
  size: number;
  char: string;
}

export function SeasonalDecorations() {
  const { theme, config } = useHubTheme();
  const reduceMotion = useReducedMotion();
  const [particles, setParticles] = useState<ParticleItem[]>([]);

  useEffect(() => {
    if (!config.effects_enabled || theme.particleKind === "none" || theme.particleChars.length === 0) {
      setParticles([]);
      return;
    }

    const count = reduceMotion ? 6 : 16;
    const generated: ParticleItem[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 98,
      delay: Math.random() * 8,
      duration: 9 + Math.random() * 7,
      drift: -30 + Math.random() * 60,
      size: 13 + Math.random() * 9,
      char: theme.particleChars[i % theme.particleChars.length],
    }));
    setParticles(generated);
  }, [config.effects_enabled, theme.particleKind, theme.particleChars, reduceMotion]);

  if (particles.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <motion.span
          key={`${theme.id}-${p.id}`}
          initial={{ y: "-8vh", x: 0, opacity: 0 }}
          animate={{
            y: "108vh",
            x: [0, p.drift, 0],
            opacity: [0, 0.72, 0.72, 0],
            rotate: [0, p.drift > 0 ? 180 : -180],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            left: `${p.left}%`,
            fontSize: `${p.size}px`,
          }}
          className="fixed top-0 select-none drop-shadow-sm"
        >
          {p.char}
        </motion.span>
      ))}
    </div>
  );
}
