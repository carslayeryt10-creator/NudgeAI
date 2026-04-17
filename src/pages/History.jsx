import React, { useState } from 'react';
import { useSessions } from '@/lib/hooks/useSessions';
import { format, subDays, isAfter } from 'date-fns';
import { Clock, Star, Zap, CalendarDays, Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import GlassCard from '@/components/shared/GlassCard';
import { motion } from 'framer-motion';

export default function History() {
  const [dateFilter, setDateFilter] = useState('all');
  const { sessions, isLoading } = useSessions();

  const filtered = sessions.filter(s => {
    if (s.status !== 'completed') return false;
    if (dateFilter === 'all') return true;
    const days = dateFilter === '7d' ? 7 : dateFilter === '30d' ? 30 : 90;
    const cutoff = subDays(new Date(), days);
    return s.session_date && isAfter(new Date(s.session_date), cutoff);
  });

  const totalMinutes = filtered.reduce((sum, s) => sum + (s.actual_minutes || 0), 0);
  const totalXP = filtered.reduce((sum, s) => sum + (s.xp_earned || 0), 0);
  const avgScore = filtered.length > 0
    ? Math.round(filtered.reduce((sum, s) => sum + (s.productivity_score || 0), 0) / filtered.length)
    : 0;

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-neon-green';
    if (score >= 60) return 'text-neon-blue';
    if (score >= 40) return 'text-neon-yellow';
    return 'text-neon-red';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Session History</h1>
        <Select value={dateFilter} onValueChange={setDateFilter}>
          <SelectTrigger className="w-36 bg-secondary">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
            <SelectItem value="90d">Last 90 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <GlassCard className="text-center p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Focus</p>
          <p className="text-2xl font-bold font-mono text-neon-green mt-1">{totalMinutes}m</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Total XP</p>
          <p className="text-2xl font-bold font-mono text-neon-yellow mt-1">{totalXP}</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Avg Score</p>
          <p className={`text-2xl font-bold font-mono mt-1 ${getScoreColor(avgScore)}`}>{avgScore}</p>
        </GlassCard>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          <GlassCard className="text-center py-12">
            <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
          </GlassCard>
        ) : filtered.length === 0 ? (
          <GlassCard className="text-center py-16">
            <Clock className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="font-semibold text-lg">No sessions found</h3>
            <p className="text-sm text-muted-foreground mt-1">Complete your first focus session to see it here.</p>
          </GlassCard>
        ) : (
          filtered.map((session, i) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <GlassCard animate={false} className="flex items-center gap-4 p-4">
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                  (session.productivity_score || 0) >= 70 ? 'bg-neon-green/10' : 'bg-secondary'
                }`}>
                  <Star className={`h-5 w-5 ${(session.productivity_score || 0) >= 70 ? 'text-neon-green' : 'text-muted-foreground'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold capitalize">{session.session_type} Session</p>
                    <span className={`text-xs font-mono font-bold ${getScoreColor(session.productivity_score || 0)}`}>
                      {session.productivity_score || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      {session.session_date ? format(new Date(session.session_date), 'MMM d, yyyy') : 'Unknown'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {session.actual_minutes || 0}m
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 text-neon-yellow">
                    <Zap className="h-3.5 w-3.5" />
                    <span className="text-sm font-bold font-mono">+{session.xp_earned || 0}</span>
                  </div>
                  {(session.tasks_total || 0) > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {session.tasks_completed}/{session.tasks_total} tasks
                    </p>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}