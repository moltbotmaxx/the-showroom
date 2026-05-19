"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { useAuthStore } from "../store/authStore";
import { getUser, getUserByEmail } from "../firestore";

export const useAuth = () => {
  const { user, loading, setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Intentar buscar por UID primero, luego por email como fallback
        let userData = await getUser(firebaseUser.uid);
        if (!userData && firebaseUser.email) {
          userData = await getUserByEmail(firebaseUser.email);
        }
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          ...(userData || {}),
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setLoading]);

  return {
    user,
    loading,
    isAuthenticated: user !== null,
    isAdmin: user?.esAdmin === true,
  };
};
