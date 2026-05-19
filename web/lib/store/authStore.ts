import { create } from "zustand";

interface UserData {
  uid: string;
  email: string | null;
  nombre?: string;
  nivelTarjeta?: string;
  esAdmin?: boolean;
}

interface AuthStore {
  user: UserData | null;
  loading: boolean;
  setUser: (user: UserData | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
}));
