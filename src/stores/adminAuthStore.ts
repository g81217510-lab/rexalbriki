import { create } from 'zustand'

type AdminAuthState = {
  token: string | null
  setToken: (token: string | null) => void
  logout: () => void
}

function getInitialToken(): string | null {
  const t = localStorage.getItem('adminToken')
  return t && t.trim() ? t : null
}

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  token: getInitialToken(),
  setToken: (token) => {
    if (token) localStorage.setItem('adminToken', token)
    else localStorage.removeItem('adminToken')
    set({ token })
  },
  logout: () => {
    localStorage.removeItem('adminToken')
    set({ token: null })
  },
}))

