import { useState, useEffect } from 'react';
import {
  collection, query, where, onSnapshot,
  addDoc, updateDoc, deleteDoc, doc, serverTimestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
import { format, isBefore, startOfDay } from 'date-fns';

export function useCalendarTasks(month, year) {
  const { user } = useFirebaseAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Real-time listener scoped to current user
  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const q = query(
      collection(db, 'calendarTasks'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      // Auto-mark missed tasks
      const today = startOfDay(new Date());
      const updated = data.map(t => {
        if (
          t.status === 'planned' &&
          isBefore(startOfDay(new Date(t.date)), today)
        ) {
          return { ...t, status: 'missed' };
        }
        return t;
      });
      setTasks(updated);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  // Filter by month/year for calendar display
  const monthTasks = tasks.filter(t => {
    if (!t.date) return false;
    const d = new Date(t.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  // Group by date string
  const tasksByDate = monthTasks.reduce((acc, t) => {
    if (!acc[t.date]) acc[t.date] = [];
    acc[t.date].push(t);
    return acc;
  }, {});

  const addTask = async (date, task, notes = '', priority = 'important_urgent') => {
    if (!user) return;
    await addDoc(collection(db, 'calendarTasks'), {
      userId: user.uid,
      date,
      task,
      notes,
      priority,
      status: 'planned',
      createdAt: serverTimestamp(),
    });
  };

  const updateTask = async (id, data) => {
    await updateDoc(doc(db, 'calendarTasks', id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, 'calendarTasks', id));
  };

  const completeTask = async (id, date) => {
    await updateTask(id, { status: 'completed' });
  };

  // Stats for dashboard sync
  const allCompleted = tasks.filter(t => t.status === 'completed').length;
  const allPlanned = tasks.filter(t => t.status === 'planned').length;
  const allMissed = tasks.filter(t => t.status === 'missed').length;

  return {
    tasks,
    monthTasks,
    tasksByDate,
    loading,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    stats: { allCompleted, allPlanned, allMissed },
  };
}