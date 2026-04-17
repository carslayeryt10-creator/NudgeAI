import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function GlassCard({ children, className, animate = true, ...props }) {
  const Comp = animate ? motion.div : 'div';
  const animProps = animate ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4 }
  } : {};

  return (
    <Comp
      className={cn(
        'bg-card/60 backdrop-blur-xl border border-border rounded-xl p-5',
        className
      )}
      {...animProps}
      {...props}
    >
      {children}
    </Comp>
  );
}