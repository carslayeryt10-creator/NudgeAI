import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap, Clock, CheckCircle2, ArrowRight, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GlassCard from '@/components/shared/GlassCard';

const quotes = [
  "The secret of getting ahead is getting started.",
  "Focus is the new IQ.",
  "Do one thing at a time, and do well.",
  "Deep work is like a superpower in our economy.",
  "Where focus goes, energy flows.",
];

export default function SessionComplete({ data, onContinue, onFinish }) {
  const quote = quotes[Math.floor(Math.random() * quotes.length)];

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-neon-green';
    if (score >= 60) return 'text-neon-blue';
    if (score >= 40) return 'text-neon-yellow';
    return 'text-neon-red';
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        <GlassCard className="text-center space-y-6 p-8">
          {/* Trophy animation */}
          <motion.div
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/20"
          >
            <Trophy className="h-10 w-10 text-primary" />
          </motion.div>

          <div>
            <h2 className="text-2xl font-bold">Session Complete!</h2>
            <p className="text-muted-foreground mt-1 text-sm italic">"{quote}"</p>
          </div>

          {/* Score */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">Productivity Score</p>
            <span className={`text-6xl font-mono font-bold ${getScoreColor(data.score)}`}>
              {data.score}
            </span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="h-10 w-10 mx-auto rounded-lg bg-neon-blue/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-neon-blue" />
              </div>
              <p className="text-lg font-bold font-mono mt-2">{data.actualMinutes}m</p>
              <p className="text-xs text-muted-foreground">Focused</p>
            </div>
            <div className="text-center">
              <div className="h-10 w-10 mx-auto rounded-lg bg-neon-yellow/10 flex items-center justify-center">
                <Zap className="h-5 w-5 text-neon-yellow" />
              </div>
              <p className="text-lg font-bold font-mono mt-2">+{data.xp}</p>
              <p className="text-xs text-muted-foreground">XP Earned</p>
            </div>
            <div className="text-center">
              <div className="h-10 w-10 mx-auto rounded-lg bg-neon-green/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-neon-green" />
              </div>
              <p className="text-lg font-bold font-mono mt-2">{data.completedTasks}/{data.totalTasks}</p>
              <p className="text-xs text-muted-foreground">Tasks</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onContinue} className="flex-1 gap-2">
              <Coffee className="h-4 w-4" /> Take Break
            </Button>
            <Button onClick={onFinish} className="flex-1 gap-2">
              Done <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}