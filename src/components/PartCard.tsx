import type { Part } from '@shared/types'
import { Link } from 'react-router-dom'
import { BadgeCheck, BadgeX, ArrowLeft } from 'lucide-react'
import { useCustomerTierStore } from '@/stores/customerTierStore'
import { getPartIcon } from '@/utils/partIcons'

function formatSar(value: number) {
  return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR' }).format(value)
}

export default function PartCard({ part }: { part: Part }) {
  const tier = useCustomerTierStore((s) => s.tier)
  const price = tier === 'military' ? part.priceMilitary : part.priceCitizen
  const Icon = getPartIcon(part.categoryId)

  return (
    <Link
      to={`/part/${part.id}`}
      className="group relative overflow-hidden rounded-2xl border border-amber-300/15 bg-white/5 p-4 transition hover:border-amber-300/30 hover:bg-white/7"
    >
      <div className="absolute inset-0 opacity-0 transition group-hover:opacity-100">
        <div className="absolute -left-20 -top-24 size-56 rounded-full bg-amber-300/10 blur-2xl" />
      </div>

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-amber-300/15 bg-black/35 text-amber-200">
              <Icon className="size-4" />
            </span>
            <div className="truncate font-[Changa] text-sm font-semibold text-zinc-50">{part.name}</div>
          </div>
          <div className="mt-1 truncate text-xs text-zinc-400">{part.categoryName}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-sm font-semibold text-amber-100">{formatSar(price)}</div>
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-400">
            {part.isAvailable ? (
              <>
                <BadgeCheck className="size-3 text-emerald-400" />
                متوفر
              </>
            ) : (
              <>
                <BadgeX className="size-3 text-rose-400" />
                غير متوفر
              </>
            )}
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between text-[11px] text-zinc-500">
        <div className="truncate">آخر تحديث: {new Date(part.updatedAt).toLocaleDateString('ar-SA')}</div>
        <div className="inline-flex items-center gap-1 text-amber-200/80 transition group-hover:text-amber-200">
          التفاصيل
          <ArrowLeft className="size-3" />
        </div>
      </div>
    </Link>
  )
}

