import { useEffect, useMemo, useState } from 'react'
import { Search, Filter } from 'lucide-react'
import type { Category, Part } from '@shared/types'
import { getPriceNotice, getPublicCategories, getPublicParts } from '@/utils/apiClient'
import PartCard from '@/components/PartCard'
import { cn } from '@/lib/utils'

export default function Catalog() {
  const [categories, setCategories] = useState<Category[]>([])
  const [activeCategoryId, setActiveCategoryId] = useState<string>('')
  const [search, setSearch] = useState('')
  const [pendingSearch, setPendingSearch] = useState('')
  const [items, setItems] = useState<Part[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(18)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<string>('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const [cats, priceNotice] = await Promise.all([getPublicCategories(), getPriceNotice()])
      if (!mounted) return
      setCategories(cats)
      setNotice(priceNotice.value)
    })()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    let mounted = true
    setLoading(true)
    ;(async () => {
      try {
        const res = await getPublicParts({
          search,
          categoryId: activeCategoryId || undefined,
          page,
          pageSize,
        })
        if (!mounted) return
        setItems(res.items)
        setTotal(res.total)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [activeCategoryId, page, pageSize, search])

  const pageCount = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [pageSize, total])

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-amber-300/15 bg-white/5 p-6">
        <div className="absolute inset-0 opacity-70">
          <div className="absolute -right-36 -top-44 size-[34rem] rounded-full bg-amber-300/12 blur-3xl" />
          <div className="absolute -left-40 -bottom-52 size-[34rem] rounded-full bg-amber-300/8 blur-3xl" />
        </div>

        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="font-[Changa] text-2xl font-bold text-zinc-50 md:text-3xl">
              أسعار قطع الغيار
            </div>
            <div className="mt-2 text-sm leading-7 text-zinc-300">
              ابحث عن القطعة وشاهد السعر حسب نوع العميل (مواطن/عسكري). التحديثات تتم من داخل لوحة الإدارة.
            </div>
            {notice ? (
              <div className="mt-3 inline-flex rounded-full border border-amber-300/20 bg-black/30 px-4 py-2 text-xs text-zinc-300">
                {notice}
              </div>
            ) : null}
          </div>

          <form
            className="flex w-full max-w-xl items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              setPage(1)
              setSearch(pendingSearch.trim())
            }}
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-amber-200/80" />
              <input
                value={pendingSearch}
                onChange={(e) => setPendingSearch(e.target.value)}
                placeholder="ابحث باسم القطعة أو الكود..."
                className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 pr-11 pl-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-amber-300/35"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15"
            >
              <Filter className="size-4" />
              فلترة
            </button>
          </form>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryChip
            label="الكل"
            active={!activeCategoryId}
            onClick={() => {
              setPage(1)
              setActiveCategoryId('')
            }}
          />
          {categories.map((c) => (
            <CategoryChip
              key={c.id}
              label={c.name}
              active={activeCategoryId === c.id}
              onClick={() => {
                setPage(1)
                setActiveCategoryId(c.id)
              }}
            />
          ))}
        </div>
      </section>

      <section>
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-amber-300/10 bg-white/5"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-amber-300/10 bg-white/5 p-8 text-center text-sm text-zinc-300">
            لا توجد نتائج مطابقة.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <PartCard key={p.id} part={p} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-amber-300/10 bg-white/5 p-4 text-xs text-zinc-300 md:flex-row">
        <div>
          النتائج: <span className="text-zinc-100">{total}</span>
        </div>
        <div className="flex items-center gap-2">
          <PagerButton disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            السابق
          </PagerButton>
          <div className="rounded-full border border-amber-300/15 bg-black/30 px-3 py-2">
            صفحة {page} من {pageCount}
          </div>
          <PagerButton
            disabled={page >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
          >
            التالي
          </PagerButton>
        </div>
      </section>
    </div>
  )
}

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-2 text-xs font-semibold transition',
        active
          ? 'border-amber-300/35 bg-amber-300/15 text-amber-100'
          : 'border-amber-300/10 bg-black/20 text-zinc-300 hover:bg-white/5 hover:text-zinc-100',
      )}
    >
      {label}
    </button>
  )
}

function PagerButton({
  disabled,
  onClick,
  children,
}: {
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'rounded-full border px-4 py-2 font-semibold transition',
        disabled
          ? 'cursor-not-allowed border-amber-300/10 bg-black/10 text-zinc-600'
          : 'border-amber-300/20 bg-black/30 text-zinc-200 hover:bg-black/50',
      )}
    >
      {children}
    </button>
  )
}

