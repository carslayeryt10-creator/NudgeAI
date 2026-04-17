import React from 'react';
import GlassCard from '@/components/shared/GlassCard';
import { AlertCircle, Clock, Minus } from 'lucide-react';

const MATRIX = [
  {
    key: 'important_urgent',
    label: 'Important + Urgent',
    icon: AlertCircle,
    color: 'text-neon-red',
    bg: 'bg-neon-red/10',
    border: 'border-neon-red/20',
    desc: 'Do first',
  },
  {
    key: 'important_not_urgent',
    label: 'Important, Not Urgent',
    icon: Clock,
    color: 'text-neon-yellow',
    bg: 'bg-neon-yellow/10',
    border: 'border-neon-yellow/20',
    desc: 'Schedule',
  },
  {
    key: 'less_important',
    label: 'Less Important',
    icon: Minus,
    color: 'text-neon-blue',
    bg: 'bg-neon-blue/10',
    border: 'border-neon-blue/20',
    desc: 'Do later',
  },
];

export default function PriorityMatrix({ tasks = [] }) {
  const pending = tasks.filter(t => t.status === 'planned' || t.status === 'pending');

  const countByPriority = (key) =>
    pending.filter(t => (t.priority || 'important_urgent') === key).length;

  return (
    <GlassCard>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Task Priority Matrix</h3>
      <div className="grid grid-cols-3 gap-3">
        {MATRIX.map(({ key, label, icon: Icon, color, bg, border, desc }) => {
          const count = countByPriority(key);
          return (
            <div key={key} className={`rounded-xl border p-3 ${bg} ${border}`}>
              <div className={`h-7 w-7 rounded-lg ${bg} border ${border} flex items-center justify-center mb-2`}>
                <Icon className={`h-3.5 w-3.5 ${color}`} />
              </div>
              <p className={`text-2xl font-bold font-mono ${color}`}>{count}</p>
              <p className="text-[11px] font-medium text-foreground/80 leading-tight mt-1">{label}</p>
              <p className={`text-[10px] ${color} mt-0.5`}>{desc}</p>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}