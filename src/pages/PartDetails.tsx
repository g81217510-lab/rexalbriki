import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, BadgeX } from 'lucide-react'
import type { Part } from '@shared/types'
import { getPublicPart } from '@/utils/apiClient'
import { useCustomerTierStore } from '@/stores/customerTierStore'
import { getPartIcon } from '@/utils/partIcons'

function formatSar(value: number) {
  return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR' }).format(value)
}

export default function PartDetails() {
  const { id } = useParams()
  const tier = useCustomerTierStore((s) => s.tier)
  const [loading, setLoading] = useState(true)
  const [part, setPart] = useState<Part | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)
    ;(async () => {
      try {
        const res = await getPublicPart(id || '')
        if (!mounted) return
        setPart(res.item)
      } catch (e) {
        if (!mounted) return
        setError((e as Error).message || 'request_failed')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [id])

  const price = part ? (tier === 'military' ? part.priceMilitary : part.priceCitizen) : 0
  const otherPrice = part ? (tier === 'military' ? part.priceCitizen : part.priceMilitary) : 0
  const otherLabel = tier === 'military' ? 'سعر المواطن' : 'سعر العسكري'

  if (loading) {
    return (
      <div className="rounded-3xl border border-amber-300/10 bg-white/5 p-6">
        <div className="h-5 w-36 animate-pulse rounded bg-white/10" />
        <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-white/10" />
        <div className="mt-4 h-28 animate-pulse rounded-2xl bg-white/5" />
      </div>
    )
  }

  if (error || !part) {
    return (
      <div className="rounded-3xl border border-amber-300/10 bg-white/5 p-8 text-center text-sm text-zinc-300">
        لم يتم العثور على القطعة.
        <div className="mt-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-black/30 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-black/50"
          >
            <ArrowRight className="size-4" />
            الرجوع للكتالوج
          </Link>
        </div>
      </div>
    )
  }

  const Icon = getPartIcon(part.categoryId)

  return (
    <div className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-full border border-amber-300/15 bg-black/30 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-black/50"
      >
        <ArrowRight className="size-4" />
        الرجوع
      </Link>

      <section className="overflow-hidden rounded-3xl border border-amber-300/15 bg-white/5">
        <div className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 font-[Changa] text-2xl font-bold text-zinc-50">{part.name}</div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="rounded-full border border-amber-300/15 bg-black/30 px-3 py-1">
                  {part.categoryName}
                </span>
                {part.sku ? (
                  <span className="rounded-full border border-amber-300/10 bg-black/20 px-3 py-1">
                    الكود: {part.sku}
                  </span>
                ) : null}
                <span className="rounded-full border border-amber-300/10 bg-black/20 px-3 py-1">
                  آخر تحديث: {new Date(part.updatedAt).toLocaleDateString('ar-SA')}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-300/15 bg-black/35 p-4">
              <div className="text-xs font-semibold text-zinc-300">السعر الحالي</div>
              <div className="mt-1 font-[Changa] text-3xl font-bold text-amber-100">
                {formatSar(price)}
              </div>
              <div className="mt-2 text-xs text-zinc-400">
                {otherLabel}: <span className="text-zinc-200">{formatSar(otherPrice)}</span>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-zinc-300">
                {part.isAvailable ? (
                  <>
                    <BadgeCheck className="size-4 text-emerald-400" />
                    متوفر
                  </>
                ) : (
                  <>
                    <BadgeX className="size-4 text-rose-400" />
                    غير متوفر
                  </>
                )}
              </div>
            </div>
          </div>

          {part.description ? (
            <div className="mt-6 rounded-2xl border border-amber-300/10 bg-black/20 p-4 text-sm leading-7 text-zinc-200">
              {part.description}
            </div>
          ) : null}
        </div>

        <div className="border-t border-amber-300/10 bg-black/25 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="text-xs text-zinc-400">
              للتأكد من التوفر أو طلب تركيب/خدمة، تواصل معنا عبر صفحة التواصل.
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-2xl border border-amber-300/25 bg-amber-300/10 px-5 py-3 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15"
            >
              التواصل
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

