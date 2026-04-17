import { useEffect, useRef } from 'react';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { format, subDays } from 'date-fns';

export function useDummyData(user, profile) {
  const seeded = useRef(false);

  useEffect(() => {
    if (!user || !profile || seeded.current) return;
    // Only seed if user has no sessions (new user)
    if ((profile.total_sessions || 0) > 0) return;

    seeded.current = true;
    seedDummyData(user.uid);
  }, [user, profile]);
}

async function seedDummyData(userId) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  const twoDaysAgo = format(subDays(new Date(), 2), 'yyyy-MM-dd');
  const tomorrow = format(subDays(new Date(), -1), 'yyyy-MM-dd');

  // Check if already seeded (has calendar tasks)
  const q = query(collection(db, 'calendarTasks'), where('userId', '==', userId));
  const snap = await getDocs(q);
  if (snap.size > 0) return;

  // Seed calendar tasks
  const calTasks = [
    { date: today, task: 'Complete DSA practice', priority: 'important_urgent', status: 'planned', notes: 'Focus on arrays and recursion' },
    { date: today, task: 'Watch ML lecture', priority: 'important_not_urgent', status: 'planned', notes: 'Chapter 3 - Gradient Descent' },
    { date: today, task: 'Check emails', priority: 'less_important', status: 'completed', notes: '' },
    { date: yesterday, task: 'Review project proposal', priority: 'important_urgent', status: 'completed', notes: '' },
    { date: yesterday, task: 'Read research paper', priority: 'important_not_urgent', status: 'completed', notes: '' },
    { date: twoDaysAgo, task: 'Morning workout', priority: 'important_not_urgent', status: 'completed', notes: '' },
    { date: tomorrow, task: 'Team standup prep', priority: 'important_urgent', status: 'planned', notes: '' },
  ];

  for (const t of calTasks) {
    await addDoc(collection(db, 'calendarTasks'), { ...t, userId, createdAt: serverTimestamp() });
  }

  // Seed focus sessions
  const sessions = [
    { duration_minutes: 25, actual_minutes: 25, session_type: 'pomodoro', status: 'completed', distraction_attempts: 1, productivity_score: 82, xp_earned: 173, tasks_completed: 2, tasks_total: 2, session_date: today },
    { duration_minutes: 40, actual_minutes: 38, session_type: 'deep_work', status: 'completed', distraction_attempts: 0, productivity_score: 91, xp_earned: 207, tasks_completed: 1, tasks_total: 1, session_date: yesterday },
    { duration_minutes: 25, actual_minutes: 22, session_type: 'pomodoro', status: 'completed', distraction_attempts: 2, productivity_score: 74, xp_earned: 155, tasks_completed: 1, tasks_total: 2, session_date: twoDaysAgo },
  ];

  for (const s of sessions) {
    await addDoc(collection(db, 'focusSessions'), { ...s, userId, createdAt: serverTimestamp() });
  }
}