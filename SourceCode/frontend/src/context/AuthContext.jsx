import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncUser = useCallback(async () => {
    const response = await apiClient.post('/auth/sync');
    setUser(response.data);
    return response.data;
  }, []);

  useEffect(() => onAuthStateChanged(auth, async (currentUser) => {
    setFirebaseUser(currentUser);

    if (!currentUser) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      await syncUser();
    } catch (error) {
      setUser(null);
      console.error('Unable to sync the signed-in user with the backend.', error);
    } finally {
      setLoading(false);
    }
  }), [syncUser]);

  const login = useCallback(async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    setFirebaseUser(credential.user);
    return syncUser();
  }, [syncUser]);

  const loginWithGoogle = useCallback(async () => {
    const credential = await signInWithPopup(auth, new GoogleAuthProvider());
    setFirebaseUser(credential.user);
    return syncUser();
  }, [syncUser]);

  const register = useCallback(async (email, password, displayName) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    setFirebaseUser(credential.user);
    return syncUser();
  }, [syncUser]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setFirebaseUser(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    firebaseUser,
    user,
    loading,
    login,
    loginWithGoogle,
    register,
    logout,
  }), [firebaseUser, user, loading, login, loginWithGoogle, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
