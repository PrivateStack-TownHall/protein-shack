import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      role: 'GUEST', // Default: GUEST

      login: (userData, token) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('ps_auth_token', token);
          // Set cookie for Next.js middleware RBAC
          document.cookie = `auth_token=${token}; path=/; max-age=604800; SameSite=Lax`;
          document.cookie = `user_role=${userData.role}; path=/; max-age=604800; SameSite=Lax`;
        }
        set({
          user: userData,
          token,
          role: userData.role || 'MEMBER',
        });
      },

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('ps_auth_token');
          document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
          document.cookie = 'user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        }
        set({
          user: null,
          token: null,
          role: 'GUEST',
        });
      },

      updateUser: (updatedData) => {
        set((state) => ({
          user: { ...state.user, ...updatedData },
        }));
      },

      isAdmin: () => get().role === 'ADMIN',
      isMember: () => get().role === 'MEMBER' || get().role === 'ADMIN',
      isGuest: () => get().role === 'GUEST',
    }),
    {
      name: 'ps_auth_storage',
    }
  )
);
