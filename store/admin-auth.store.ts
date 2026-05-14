'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AdminUser {
  id: string
  firstName: string
  lastName?: string
  email: string
}

interface AdminAuthState {
  accessToken: string | null
  admin: AdminUser | null
  setAuth: (token: string, admin: AdminUser) => void
  logout: () => void
}

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      admin: null,
      setAuth: (accessToken, admin) => set({ accessToken, admin }),
      logout: () => set({ accessToken: null, admin: null }),
    }),
    { name: 'admin-auth' },
  ),
)
