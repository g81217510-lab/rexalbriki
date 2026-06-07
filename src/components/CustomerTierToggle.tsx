import { useCustomerTierStore } from '@/stores/customerTierStore'
import { cn } from '@/lib/utils'

export default function CustomerTierToggle() {
  const tier = useCustomerTierStore((s) => s.tier)
  const setTier = useCustomerTierStore((s) => s.setTier)

  return (
    <div className="inline-flex rounded-full border border-amber-300/30 bg-black/40 p-1">
      <button
        type="button"
        onClick={() => setTier('citizen')}
        className={cn(
          'rounded-full px-3 py-1 text-xs font-medium transition',
          tier === 'citizen'
            ? 'bg-amber-300/20 text-amber-100 shadow-[0_0_0_1px_rgba(217,181,110,0.35)_inset]'
            : 'text-zinc-300 hover:text-zinc-100',
        )}
      >
        مواطن
      </button>
      <button
        type="button"
        onClick={() => setTier('military')}
        className={cn(
          'rounded-full px-3 py-1 text-xs font-medium transition',
          tier === 'military'
            ? 'bg-amber-300/20 text-amber-100 shadow-[0_0_0_1px_rgba(217,181,110,0.35)_inset]'
            : 'text-zinc-300 hover:text-zinc-100',
        )}
      >
        عسكري
      </button>
    </div>
  )
}

