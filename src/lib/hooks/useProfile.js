import { useState, useEffect } from 'react';
import { setUserProfile, db } from '@/lib/firebase';
import { onSnapshot, doc } from 'firebase/firestore';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
export function useProfile() {
  const { user } = useFirebaseAuth();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    const unsubscribe = onSnapshot(doc(db, 'userProfiles', user.uid), (snap) => {
      if (snap.exists()) {
        setProfile({ id: snap.id, ...snap.data() });
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const updateProfile = {
    mutate: async (data, options = {}) => {
      if (!user) return;
      await setUserProfile(user.uid, data);
      setProfile(prev => ({ ...prev, ...data }));
      options.onSuccess?.();
    },
    isPending: false,
  };

  return { profile, isLoading, updateProfile };
}