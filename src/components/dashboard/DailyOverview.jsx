import React from 'react';
import GlassCard from '@/components/shared/GlassCard';
import { CheckCircle2, Timer, Zap } from 'lucide-react';
import { format } from 'date-fns';

export default function DailyOverview({ sessions = [], calendarTasks = [] }) {
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const todaySessions = sessions.filter(s => s.session_date === todayStr && s.status === 'completed');
  const focusToday = todaySessions.reduce((sum, s) => sum + (s.actual_minutes || 0), 0);

  const todayTasks = calendarTasks.filter(t => t.date === todayStr && t.status === 'completed');

  const avgScore = todaySessions.length > 0
    ? Math.round(todaySessions.reduce((sum, s) => sum + (s.productivity_score || 0), 0) / todaySessions.length)
    : 0;

  const scoreColor = avgScore >= 80 ? 'text-neon-green' : avgScore >= 50 ? 'text-neon-yellow' : 'text-neon-red';

  const items = [
    { label: 'Focus Time', value: `${focusToday}m`, icon: Timer, color: 'text-neon-green', bg: 'bg-neon-green/10' },
    { label: 'Tasks Done', value: todayTasks.length, icon: CheckCircle2, color: 'text-neon-blue', bg: 'bg-neon-blue/10' },
    { label: 'Avg Score', value: `${avgScore}`, icon: Zap, color: scoreColor, bg: 'bg-neon-yellow/10' },
  ];

  return (
    <GlassCard>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Today's Overview</h3>
      <div className="grid grid-cols-3 gap-3">
        {items.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="text-center">
            <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className={`text-xl font-bold font-mono ${color}`}>{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}