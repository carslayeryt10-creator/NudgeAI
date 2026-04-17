import { useState, useEffect } from 'react';
import { addDocument, updateDocument, deleteDocument, db } from '@/lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
const COLLECTION = 'tasks';

export function useTasks() {
  const { user } = useFirebaseAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    const q = query(collection(db, COLLECTION), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in-memory natively as firebase didn't allow without index
      data.sort((a, b) => {
        const aVal = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt || 0);
        const bVal = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt || 0);
        return bVal - aVal;
      });
      setTasks(data);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addTask = async (data) => {
    if (!user) return;
    const id = await addDocument(COLLECTION, user.uid, data);
    setTasks(prev => [{ id, userId: user.uid, ...data }, ...prev]);
  };

  const updateTask = async (id, data) => {
    await updateDocument(COLLECTION, id, data);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
  };

  const deleteTask = async (id) => {
    await deleteDocument(COLLECTION, id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return { tasks, isLoading, addTask, updateTask, deleteTask };
}