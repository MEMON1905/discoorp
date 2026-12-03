// Shared-layout interaction inspired by ibelick/motion-primitives AnimatedBackground.
// https://github.com/ibelick/motion-primitives — MIT, copyright (c) 2024 ibelick.
import { motion, useReducedMotion } from 'motion/react';
import { useId, useState, type ReactNode } from 'react';

export function ActiveSurface({ items, active }: { items: { id: string; href: string; label: ReactNode }[]; active: string }) {
  const id = useId();
  const [hovered, setHovered] = useState<string | null>(null);
  const reduced = useReducedMotion();
  return <div className="active-surface" onMouseLeave={() => setHovered(null)}>
    {items.map(item => <a key={item.id} href={item.href} aria-current={active === item.id ? 'page' : undefined}
      onMouseEnter={() => setHovered(item.id)} onFocus={() => setHovered(item.id)} onBlur={() => setHovered(null)}>
      {(hovered || active) === item.id && <motion.span aria-hidden="true" className="active-surface-bg" layoutId={`active-${id}`} transition={{ duration: reduced ? 0 : 0.18 }} />}
      <span className="active-surface-label">{item.label}</span>
    </a>)}
  </div>;
}
