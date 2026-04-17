import React from 'react';
import { Link } from 'react-router-dom';
import { Play, CalendarDays, Target } from 'lucide-react';
import GlassCard from '@/components/shared/GlassCard';

export default function QuickActions() {
  const actions = [
    { label: 'Start Focus', desc: 'Begin a focus session', icon: Play, path: '/focus', color: 'text-neon-green bg-neon-green/10 hover:bg-neon-green/20' },
    { label: 'Calendar', desc: 'Plan & track tasks', icon: CalendarDays, path: '/calendar', color: 'text-neon-blue bg-neon-blue/10 hover:bg-neon-blue/20' },
    { label: 'Set Goal', desc: 'Update daily target', icon: Target, path: '/settings', color: 'text-neon-yellow bg-neon-yellow/10 hover:bg-neon-yellow/20' },
  ];

  return (
    <GlassCard>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Quick Actions</h3>
      <div className="space-y-2">
        {actions.map(({ label, desc, icon: Icon, path, color }) => (
          <Link
            key={path}
            to={path}
            className={`flex items-center gap-3 p-3 rounded-lg transition-all ${color}`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </GlassCard>
  );
}