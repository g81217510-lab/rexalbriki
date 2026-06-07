import { create } from 'zustand'
import type { CustomerTier } from '@shared/types'

type CustomerTierState = {
  tier: CustomerTier
  setTier: (tier: CustomerTier) => void
}

function getInitialTier(): CustomerTier {
  const v = localStorage.getItem('customerTier')
  return v === 'military' ? 'military' : 'citizen'
}

export const useCustomerTierStore = create<CustomerTierState>((set) => ({
  tier: getInitialTier(),
  setTier: (tier) => {
    localStorage.setItem('customerTier', tier)
    set({ tier })
  },
}))

