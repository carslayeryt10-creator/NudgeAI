import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCoXXaJjubeWQpjzkDT2nJJODoYLTTi1oo",
  authDomain: "nudgeai-b5c9a.firebaseapp.com",
  projectId: "nudgeai-b5c9a",
  storageBucket: "nudgeai-b5c9a.firebasestorage.app",
  messagingSenderId: "89365635810",
  appId: "1:89365635810:web:831cff62b4c4f8574034bb",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth & Firestore instances
export const auth = getAuth(app);
export const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();

// ─── Auth Functions ────────────────────────────────────────────────────────────

export const signUp = async (email, password, displayName) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await firebaseUpdateProfile(cred.user, { displayName });
  }
  // Create user profile doc
  await setDoc(doc(db, 'users', cred.user.uid), {
    displayName: displayName || '',
    email,
    createdAt: serverTimestamp(),
  });
  return cred.user;
};

export const logIn = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const logInWithGoogle = async () => {
  const cred = await signInWithPopup(auth, googleProvider);
  // Ensure profile doc exists
  const ref = doc(db, 'users', cred.user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      displayName: cred.user.displayName || '',
      email: cred.user.email || '',
      createdAt: serverTimestamp(),
    });
  }
  return cred.user;
};

export const logOut = () => signOut(auth);

export const onAuthChange = (callback) => onAuthStateChanged(auth, callback);

// ─── Firestore Helpers ─────────────────────────────────────────────────────────

// User profile (single doc per user)
export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, 'userProfiles', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const setUserProfile = async (uid, data) => {
  await setDoc(doc(db, 'userProfiles', uid), data, { merge: true });
};

// Generic collection helpers (all scoped by userId)
export const addDocument = async (collectionName, userId, data) => {
  const ref = await addDoc(collection(db, collectionName), {
    ...data,
    userId,
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const getDocuments = async (collectionName, userId, options = {}) => {
  const { orderByField = 'createdAt', orderDir = 'desc', maxLimit = 100 } = options;
  // Use only the where clause to avoid requiring a composite index
  const q = query(
    collection(db, collectionName),
    where('userId', '==', userId),
    limit(maxLimit)
  );
  const snap = await getDocs(q);
  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  // Sort client-side instead
  return docs.sort((a, b) => {
    const aVal = a[orderByField]?.toMillis ? a[orderByField].toMillis() : (a[orderByField] || 0);
    const bVal = b[orderByField]?.toMillis ? b[orderByField].toMillis() : (b[orderByField] || 0);
    return orderDir === 'desc' ? bVal - aVal : aVal - bVal;
  });
};

export const updateDocument = async (collectionName, docId, data) => {
  await updateDoc(doc(db, collectionName, docId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteDocument = async (collectionName, docId) => {
  await deleteDoc(doc(db, collectionName, docId));
};