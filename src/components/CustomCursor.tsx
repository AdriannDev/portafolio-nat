import { useEffect, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';

interface CustomCursorProps {
  label: string | null;
}

export function CustomCursor({ label }: CustomCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const handleMove = (e: MouseEvent) => {
      mouseX.set(Math.min(e.clientX + 14, window.innerWidth - 130));
      mouseY.set(Math.min(e.clientY + 14, window.innerHeight - 40));
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: mouseX, y: mouseY }}
      initial={false}
      animate={{
        opacity: label ? 1 : 0,
        scale: label ? 1 : 0.96
      }}
      transition={{ duration: label ? 0.13 : 0.08, ease: [0.23, 1, 0.32, 1] }}
      className="no-print pointer-events-none fixed top-0 left-0 z-[100]"
    >
      <div className="flex items-center gap-1.5 rounded-full bg-[#141414] px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-[#F5F3EE] shadow-[0_10px_30px_rgba(20,20,20,0.22)]">
        <span>{label}</span>
      </div>
    </motion.div>
  );
}
