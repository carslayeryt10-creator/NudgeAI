import React from 'react';
import { format } from 'date-fns';
import { Clock, Star, Zap } from 'lucide-react';
import GlassCard from '@/components/shared/GlassCard';
import { Link } from 'react-router-dom';

export default function RecentSessions({ sessions }) {
  const recent = sessions
    .filter(s => s.status === 'completed')
    .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
    .slice(0, 5);

  if (recent.length === 0) {
    return (
      <GlassCard className="flex flex-col items-center justify-center py-10 text-center">
        <div className="h-14 w-14 rounded-full bg-secondary flex items-center justify-center mb-4">
          <Clock className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold">No sessions yet</h3>
        <p className="text-sm text-muted-foreground mt-1">Start your first focus session to see it here.</p>
        <Link to="/focus" className="mt-4 text-sm text-primary font-medium hover:underline">
          Start a session →
        </Link>
      </GlassCard>
    );
  }

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recent Sessions</h3>
        <Link to="/history" className="text-xs text-primary hover:underline">View all</Link>
      </div>
      <div className="space-y-3">
        {recent.map(session => (
          <div key={session.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Star className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session.session_type} session</p>
              <p className="text-xs text-muted-foreground">
                {session.session_date ? format(new Date(session.session_date), 'MMM d') : 'Today'} · {session.actual_minutes || 0}m
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center gap-1 text-primary">
                <Zap className="h-3 w-3" />
                <span className="text-sm font-mono font-bold">{session.xp_earned || 0}</span>
              </div>
              <p className="text-xs text-muted-foreground">score: {session.productivity_score || 0}</p>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}