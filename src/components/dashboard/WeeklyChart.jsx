import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import GlassCard from '@/components/shared/GlassCard';
import { format, subDays } from 'date-fns';

export default function WeeklyChart({ sessions, calendarTasks = [] }) {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');

    const daySessions = sessions.filter(s => s.session_date === dateStr && s.status === 'completed');
    const focusMinutes = daySessions.reduce((sum, s) => sum + (s.actual_minutes || 0), 0);

    const dayCalTasks = calendarTasks.filter(t => t.date === dateStr);
    const completedTasks = dayCalTasks.filter(t => t.status === 'completed').length;

    return {
      day: format(date, 'EEE'),
      focus: focusMinutes,
      tasks: completedTasks,
    };
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-xl text-xs space-y-1">
        <p className="font-medium text-foreground">{label}</p>
        <p className="text-primary">{payload[0]?.value || 0} min focused</p>
        <p className="text-neon-yellow">{payload[1]?.value || 0} tasks done</p>
      </div>
    );
  };

  return (
    <GlassCard>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Weekly Overview</h3>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={last7Days} barSize={16} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} cursor={false} />
            <Bar dataKey="focus" name="Focus (min)" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="tasks" name="Tasks done" fill="#EAB308" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-4 mt-2 justify-end">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" /> Focus time
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="w-2.5 h-2.5 rounded-sm bg-neon-yellow inline-block" /> Tasks done
        </span>
      </div>
    </GlassCard>
  );
}