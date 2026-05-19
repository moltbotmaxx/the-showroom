"use client";

import { useAuth } from "./useAuth";

export const useAdmin = () => {
  const { user, isAdmin, loading } = useAuth();
  return { isAdmin: isAdmin && !loading, user, loading };
};
