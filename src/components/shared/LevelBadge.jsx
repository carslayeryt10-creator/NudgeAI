import React from 'react';
import { cn } from '@/lib/utils';

const LEVELS = [
  { name: 'Beginner', minXP: 0, color: 'text-muted-foreground' },
  { name: 'Focused', minXP: 500, color: 'text-neon-blue' },
  { name: 'Dedicated', minXP: 1500, color: 'text-neon-green' },
  { name: 'Expert', minXP: 3500, color: 'text-neon-yellow' },
  { name: 'Master', minXP: 7000, color: 'text-neon-purple' },
];

export function getLevel(xp) {
  let level = LEVELS[0];
  for (const l of LEVELS) {
    if (xp >= l.minXP) level = l;
  }
  const idx = LEVELS.indexOf(level);
  const next = LEVELS[idx + 1];
  const progress = next ? ((xp - level.minXP) / (next.minXP - level.minXP)) * 100 : 100;
  return { ...level, levelNumber: idx + 1, nextLevel: next, progress: Math.min(progress, 100) };
}

export default function LevelBadge({ xp, showProgress = false }) {
  const level = getLevel(xp || 0);

  return (
    <div className="flex items-center gap-2">
      <span className={cn('text-xs font-bold uppercase tracking-wider', level.color)}>
        Lv.{level.levelNumber} {level.name}
      </span>
      {showProgress && level.nextLevel && (
        <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden max-w-24">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${level.progress}%` }}
          />
        </div>
      )}
    </div>
  );
}