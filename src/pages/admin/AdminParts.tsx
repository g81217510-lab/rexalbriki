import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { Category, Part } from '@shared/types'
import { useAdminAuthStore } from '@/stores/adminAuthStore'
import {
  adminCreatePart,
  adminDeletePart,
  adminGetCategories,
  adminGetParts,
  adminUpdatePart,
} from '@/utils/apiClient'
import NewPartForm, { type NewPartPayload } from '@/components/admin/NewPartForm'
import PartsTable from '@/components/admin/PartsTable'

export default function AdminParts() {
  const token = useAdminAuthStore((s) => s.token)!

  const [categories, setCategories] = useState<Category[]>([])
  const [parts, setParts] = useState<Part[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [pendingSearch, setPendingSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')

  const filteredParts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q
      ? parts.filter((p) => {
          const sku = (p.sku || '').toLowerCase()
          return p.name.toLowerCase().includes(q) || sku.includes(q)
        })
      : parts
  }, [parts, search])

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const [cats, items] = await Promise.all([adminGetCategories(token), adminGetParts(token, { categoryId })])
      setCategories(cats)
      setParts(items)
    } catch (err) {
      setError((err as Error).message || 'load_failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [categoryId])

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-amber-300/15 bg-white/5 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="font-[Changa] text-2xl font-bold text-zinc-50">إدارة القطع والأسعار</div>
            <div className="mt-2 text-sm text-zinc-300">تعديل سعر المواطن وسعر العسكري مباشرة من الجدول.</div>
          </div>

          <div className="flex w-full max-w-xl flex-col gap-2 md:flex-row md:items-center">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-amber-200/80" />
              <input
                value={pendingSearch}
                onChange={(e) => setPendingSearch(e.target.value)}
                className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 pr-11 pl-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
                placeholder="بحث سريع..."
              />
            </div>
            <button
              type="button"
              onClick={() => setSearch(pendingSearch)}
              className="h-11 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-5 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15"
            >
              بحث
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-xs font-semibold text-zinc-200 outline-none transition focus:border-amber-300/35"
          >
            <option value="">كل التصنيفات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={refresh}
            className="h-10 rounded-2xl border border-amber-300/15 bg-black/30 px-4 text-xs font-semibold text-zinc-200 transition hover:bg-black/50"
          >
            تحديث
          </button>
        </div>
      </section>

      <NewPartForm
        categories={categories}
        disabled={loading}
        onCreate={async (payload: NewPartPayload) => {
          await adminCreatePart(token, payload)
          await refresh()
        }}
      />

      {error ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="h-44 animate-pulse rounded-3xl border border-amber-300/10 bg-white/5" />
      ) : (
        <PartsTable
          parts={filteredParts}
          disabled={loading}
          onUpdate={async (id, patch) => {
            await adminUpdatePart(token, id, patch)
            await refresh()
          }}
          onDelete={async (id) => {
            await adminDeletePart(token, id)
            await refresh()
          }}
        />
      )}
    </div>
  )
}

