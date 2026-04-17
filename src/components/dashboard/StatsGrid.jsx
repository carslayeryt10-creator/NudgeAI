import React from 'react';
import { Timer, Flame, CheckCircle2, Zap } from 'lucide-react';
import GlassCard from '@/components/shared/GlassCard';

export default function StatsGrid({ profile, completedCalendarTasks = 0 }) {
  const totalCompleted = (profile?.total_sessions || 0) + completedCalendarTasks;

  const stats = [
    {
      label: 'Focus Today',
      value: `${profile?.total_focus_minutes || 0}`,
      unit: 'min',
      target: profile?.daily_focus_target ? `/ ${profile.daily_focus_target}` : null,
      icon: Timer,
      color: 'text-neon-green',
      bgColor: 'bg-neon-green/10',
    },
    {
      label: 'Current Streak',
      value: `${profile?.current_streak || 0}`,
      unit: 'days',
      icon: Flame,
      color: 'text-neon-red',
      bgColor: 'bg-neon-red/10',
    },
    {
      label: 'Tasks Done',
      value: `${completedCalendarTasks}`,
      unit: 'total',
      icon: CheckCircle2,
      color: 'text-neon-blue',
      bgColor: 'bg-neon-blue/10',
    },
    {
      label: 'Total XP',
      value: `${profile?.total_xp || 0}`,
      unit: 'xp',
      icon: Zap,
      color: 'text-neon-yellow',
      bgColor: 'bg-neon-yellow/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
      {stats.map((stat, i) => (
        <GlassCard key={stat.label} className="p-4" style={{ transitionDelay: `${i * 0.1}s` }}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className={`text-2xl lg:text-3xl font-bold font-mono ${stat.color}`}>{stat.value}</span>
                <span className="text-xs text-muted-foreground">{stat.unit}</span>
              </div>
              {stat.target && (
                <p className="text-xs text-muted-foreground mt-0.5">{stat.target} min goal</p>
              )}
            </div>
            <div className={`h-9 w-9 rounded-xl ${stat.bgColor} flex items-center justify-center shrink-0`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}