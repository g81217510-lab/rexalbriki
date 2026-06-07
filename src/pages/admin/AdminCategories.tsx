import { useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import type { Category } from '@shared/types'
import { useAdminAuthStore } from '@/stores/adminAuthStore'
import { adminCreateCategory, adminDeleteCategory, adminGetCategories, adminUpdateCategory } from '@/utils/apiClient'

export default function AdminCategories() {
  const token = useAdminAuthStore((s) => s.token)!

  const [items, setItems] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [sortOrder, setSortOrder] = useState('0')

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const res = await adminGetCategories(token)
      setItems(res)
    } catch (err) {
      setError((err as Error).message || 'load_failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-amber-300/15 bg-white/5 p-6">
        <div className="font-[Changa] text-2xl font-bold text-zinc-50">إدارة التصنيفات</div>
        <div className="mt-2 text-sm text-zinc-300">أضف تصنيفات ورتّبها حسب الأهمية.</div>
      </section>

      <form
        className="rounded-3xl border border-amber-300/10 bg-white/5 p-4"
        onSubmit={async (e) => {
          e.preventDefault()
          await adminCreateCategory(token, { name: name.trim(), sortOrder: Number(sortOrder), isActive: true })
          setName('')
          setSortOrder('0')
          await refresh()
        }}
      >
        <div className="mb-3 font-[Changa] text-base font-bold text-zinc-50">تصنيف جديد</div>
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-300">الاسم</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
              placeholder="مثال: الفرامل"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300">الترتيب</label>
            <input
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              inputMode="numeric"
              className="mt-2 h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
              placeholder="0"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={!name.trim() || Number.isNaN(Number(sortOrder))}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/25 bg-amber-300/10 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="size-4" />
              إضافة
            </button>
          </div>
        </div>
      </form>

      {error ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <section className="overflow-hidden rounded-3xl border border-amber-300/10 bg-white/5">
        <div className="overflow-x-auto">
          <table className="min-w-[720px] w-full border-collapse text-sm">
            <thead className="bg-black/30 text-xs text-zinc-400">
              <tr>
                <th className="p-3 text-right font-semibold">الاسم</th>
                <th className="p-3 text-right font-semibold">الترتيب</th>
                <th className="p-3 text-right font-semibold">الحالة</th>
                <th className="p-3 text-right font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-sm text-zinc-400">
                    جاري التحميل...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-sm text-zinc-400">
                    لا توجد تصنيفات.
                  </td>
                </tr>
              ) : (
                items.map((c) => <CategoryRow key={c.id} category={c} token={token} onChanged={refresh} />)
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function CategoryRow({
  category,
  token,
  onChanged,
}: {
  category: Category
  token: string
  onChanged: () => Promise<void>
}) {
  const [name, setName] = useState(category.name)
  const [sortOrder, setSortOrder] = useState(String(category.sortOrder))
  const [isActive, setIsActive] = useState(category.isActive)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const dirty = name !== category.name || sortOrder !== String(category.sortOrder) || isActive !== category.isActive

  return (
    <tr className="border-t border-amber-300/8">
      <td className="p-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-10 w-full rounded-xl border border-amber-300/15 bg-black/35 px-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
        />
      </td>
      <td className="p-3">
        <input
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          inputMode="numeric"
          className="h-10 w-28 rounded-xl border border-amber-300/15 bg-black/35 px-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
        />
      </td>
      <td className="p-3">
        <select
          value={isActive ? '1' : '0'}
          onChange={(e) => setIsActive(e.target.value === '1')}
          className="h-10 rounded-xl border border-amber-300/15 bg-black/35 px-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
        >
          <option value="1">نشط</option>
          <option value="0">مخفي</option>
        </select>
      </td>
      <td className="p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!dirty || saving || deleting || Number.isNaN(Number(sortOrder))}
            onClick={async () => {
              setSaving(true)
              try {
                await adminUpdateCategory(token, category.id, {
                  name: name.trim(),
                  sortOrder: Number(sortOrder),
                  isActive,
                })
                await onChanged()
              } finally {
                setSaving(false)
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/10 px-3 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="size-4" />
            حفظ
          </button>
          <button
            type="button"
            disabled={saving || deleting}
            onClick={async () => {
              if (!confirm('حذف التصنيف؟')) return
              setDeleting(true)
              try {
                await adminDeleteCategory(token, category.id)
                await onChanged()
              } finally {
                setDeleting(false)
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="size-4" />
            حذف
          </button>
        </div>
      </td>
    </tr>
  )
}

