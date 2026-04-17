import React, { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '@/lib/hooks/useProfile';
import { useSessions } from '@/lib/hooks/useSessions';
import { useCalendarTasks } from '@/lib/hooks/useCalendarTasks';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
import { useDummyData } from '@/lib/hooks/useDummyData';
import { AnimatePresence } from 'framer-motion';
import StatsGrid from '@/components/dashboard/StatsGrid';
import WeeklyChart from '@/components/dashboard/WeeklyChart';
import QuickActions from '@/components/dashboard/QuickActions';
import RecentSessions from '@/components/dashboard/RecentSessions';
import NudgeCard from '@/components/shared/NudgeCard';
import LevelBadge from '@/components/shared/LevelBadge';
import PriorityMatrix from '@/components/dashboard/PriorityMatrix';
import DailyOverview from '@/components/dashboard/DailyOverview';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useFirebaseAuth();
  const { profile, isLoading: profileLoading } = useProfile();
  const { sessions } = useSessions();

  const now = new Date();
  const { tasks: calendarTasks, stats: calStats } = useCalendarTasks(now.getMonth(), now.getFullYear());

  useEffect(() => {
    if (!profileLoading && !profile) navigate('/onboarding');
  }, [profile, profileLoading, navigate]);

  // Auto-seed dummy data for new users
  useDummyData(user, profile);

  // Sync streak: if user completed at least one calendar task or session today
  useEffect(() => {
    if (!profile || !user) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const hadActivityToday =
      calendarTasks.some(t => t.date === todayStr && t.status === 'completed') ||
      sessions.some(s => s.session_date === todayStr && s.status === 'completed');

    if (hadActivityToday && profile.last_session_date !== todayStr) {
      // streak update handled in FocusTimer; calendar completions keep streak alive
    }
  }, [calendarTasks, sessions, profile, user]);

  const nudge = useMemo(() => {
    if (!profile) return null;
    const streak = profile.current_streak || 0;
    const count = profile.total_sessions || 0;
    const pendingToday = calendarTasks.filter(t => {
      const todayStr = new Date().toISOString().split('T')[0];
      return t.date === todayStr && t.status === 'planned';
    }).length;

    if (count === 0) return { message: "Ready for your first focus session? Start with just 10 minutes!", actionLabel: "Start now", action: () => navigate('/focus') };
    if (pendingToday > 0) return { message: `You have ${pendingToday} task${pendingToday > 1 ? 's' : ''} planned for today. Let's crush them! 💪`, actionLabel: "View Calendar", action: () => navigate('/calendar') };
    if (streak > 0 && streak < 5) return { message: `You're on a ${streak}-day streak! 🔥 Keep it going today.`, actionLabel: "Focus", action: () => navigate('/focus') };
    if (streak >= 5) return { message: `Amazing ${streak}-day streak! You're building a powerful habit. 🚀`, actionLabel: "Continue", action: () => navigate('/focus') };
    return { message: "Start a quick session to get back on track.", actionLabel: "Let's go", action: () => navigate('/focus') };
  }, [profile, navigate, calendarTasks]);

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
            Hey, {user?.displayName?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Track your focus journey</p>
        </div>
        <LevelBadge xp={profile.total_xp} showProgress />
      </div>

      <AnimatePresence>
        {nudge && <NudgeCard message={nudge.message} action={nudge.action} actionLabel={nudge.actionLabel} />}
      </AnimatePresence>

      {/* Stats include calendar completed tasks */}
      <StatsGrid profile={profile} completedCalendarTasks={calStats.allCompleted} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2 space-y-4">
          <WeeklyChart sessions={sessions} calendarTasks={calendarTasks} />
          <PriorityMatrix tasks={calendarTasks} />
        </div>
        <div className="space-y-4">
          <QuickActions />
          <DailyOverview sessions={sessions} calendarTasks={calendarTasks} />
        </div>
      </div>

      <RecentSessions sessions={sessions} />
    </div>
  );
}