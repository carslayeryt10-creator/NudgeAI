import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NudgeCard({ message, action, actionLabel, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      className="relative bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-center gap-4"
    >
      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
        <Sparkles className="h-5 w-5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{message}</p>
      </div>
      {action && (
        <Button size="sm" onClick={action} className="shrink-0">
          {actionLabel || 'Go'}
        </Button>
      )}
      {onDismiss && (
        <button onClick={onDismiss} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      )}
    </motion.div>
  );
}