import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function getUserStats(userId) {
  if (!userId) {
    return { focusTime: 0, tasksDone: 0, missed: 0, streak: 0 };
  }

  try {
    let tasksDone = 0;
    let missed = 0;
    let focusTime = 0;
    let streak = 0;

    // Fetch calendarTasks (or tasks) collection
    const tasksQuery = query(collection(db, 'calendarTasks'), where('userId', '==', userId));
    const tasksSnap = await getDocs(tasksQuery);
    tasksSnap.forEach((doc) => {
      const status = doc.data().status;
      if (status === 'completed') tasksDone++;
      if (status === 'missed') missed++;
    });

    // Also fetch regular generic 'tasks' collection if applicable (Dashboard uses tasks and calendarTasks)
    const normalTasksQuery = query(collection(db, 'tasks'), where('userId', '==', userId));
    const normalTasksSnap = await getDocs(normalTasksQuery);
    normalTasksSnap.forEach((doc) => {
      const status = doc.data().status;
      if (status === 'completed') tasksDone++;
    });

    // Fetch sessions
    const sessionsQuery = query(collection(db, 'focusSessions'), where('userId', '==', userId));
    const sessionsSnap = await getDocs(sessionsQuery);
    sessionsSnap.forEach((doc) => {
      focusTime += (doc.data().actual_minutes || 0);
    });

    // Fetch Streak from userProfiles
    const profileRef = doc(db, 'userProfiles', userId);
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      streak = profileSnap.data().current_streak || 0;
    }

    return { focusTime, tasksDone, missed, streak };
  } catch (error) {
    console.error("Firebase AI Service Error:", error);
    return { focusTime: 0, tasksDone: 0, missed: 0, streak: 0 };
  }
}
