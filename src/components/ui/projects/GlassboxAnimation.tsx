"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// A tiny see-through network: signals travel from the input layer to the
// output, and one digit lights up, as in the Glassbox Digits app.
const LAYERS = [4, 6, 5, 3];
const W = 280;
const H = 96;

function nodes() {
  return LAYERS.map((n, l) =>
    Array.from({ length: n }, (_, i) => ({
      x: 24 + (l * (W - 48)) / (LAYERS.length - 1),
      y: 12 + ((i + 0.5) * (H - 24)) / n,
    })),
  );
}

export function GlassboxAnimation() {
  const [cycle, setCycle] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCycle((c) => c + 1), 3600);
    return () => clearInterval(id);
  }, []);

  const N = nodes();
  const winner = cycle % 3;
  const edges = N.slice(0, -1).flatMap((layer, l) =>
    layer.flatMap((a, i) => N[l + 1].map((b, j) => ({ a, b, l, key: `${l}-${i}-${j}`, strong: (i * 7 + j * 3 + cycle) % 4 === 0 }))),
  );

  return (
    <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-brand-bg-soft px-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full max-w-[300px]" aria-hidden="true">
        {edges.map((e) => (
          <path
            key={e.key}
            d={`M${e.a.x},${e.a.y} C${(e.a.x + e.b.x) / 2},${e.a.y} ${(e.a.x + e.b.x) / 2},${e.b.y} ${e.b.x},${e.b.y}`}
            fill="none"
            stroke="var(--color-brand-accent)"
            strokeOpacity={e.strong ? 0.55 : 0.1}
            strokeWidth={e.strong ? 1.1 : 0.6}
          />
        ))}
        {edges
          .filter((e) => e.strong)
          .map((e) => (
            <motion.circle
              key={`p-${cycle}-${e.key}`}
              r={1.6}
              fill="var(--color-brand-accent)"
              initial={{ cx: e.a.x, cy: e.a.y, opacity: 0 }}
              animate={{ cx: e.b.x, cy: e.b.y, opacity: [0, 1, 0] }}
              transition={{ duration: 0.9, delay: e.l * 0.8, ease: "easeInOut" }}
            />
          ))}
        {N.map((layer, l) =>
          layer.map((p, i) => {
            const out = l === LAYERS.length - 1;
            return (
              <motion.circle
                key={`n-${cycle}-${l}-${i}`}
                cx={p.x}
                cy={p.y}
                r={out ? 5 : 3.2}
                stroke="var(--color-brand-accent)"
                strokeOpacity={0.6}
                initial={{ fill: "rgba(0,0,0,0)" }}
                animate={{ fill: out && i === winner ? "var(--color-brand-accent)" : "rgba(0,0,0,0)" }}
                transition={{ delay: out ? 2.5 : 0, duration: 0.4 }}
              />
            );
          }),
        )}
      </svg>
    </div>
  );
}
