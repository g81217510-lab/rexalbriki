import { useState } from 'react'
import type { Category } from '@shared/types'

export type NewPartPayload = {
  name: string
  sku?: string
  description?: string
  categoryId: string
  priceCitizen: number
  priceMilitary: number
  isAvailable: boolean
  isPublished: boolean
}

export default function NewPartForm({
  categories,
  onCreate,
  disabled,
}: {
  categories: Category[]
  disabled: boolean
  onCreate: (payload: NewPartPayload) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priceCitizen, setPriceCitizen] = useState('')
  const [priceMilitary, setPriceMilitary] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [isPublished, setIsPublished] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <form
      className="rounded-3xl border border-amber-300/10 bg-white/5 p-4"
      onSubmit={async (e) => {
        e.preventDefault()
        setSaving(true)
        setError(null)
        try {
          await onCreate({
            name: name.trim(),
            categoryId,
            priceCitizen: Number(priceCitizen),
            priceMilitary: Number(priceMilitary),
            isAvailable,
            isPublished,
          })
          setName('')
          setCategoryId('')
          setPriceCitizen('')
          setPriceMilitary('')
          setIsAvailable(true)
          setIsPublished(true)
        } catch (err) {
          setError((err as Error).message || 'create_failed')
        } finally {
          setSaving(false)
        }
      }}
    >
      <div className="mb-3 font-[Changa] text-base font-bold text-zinc-50">إضافة قطعة جديدة</div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Field label="اسم القطعة">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
            placeholder="مثال: فلتر زيت"
          />
        </Field>

        <Field label="التصنيف">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
          >
            <option value="">اختر تصنيف</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="سعر المواطن (ر.س)">
          <input
            value={priceCitizen}
            onChange={(e) => setPriceCitizen(e.target.value)}
            className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
            inputMode="decimal"
            placeholder="0"
          />
        </Field>

        <Field label="سعر العسكري (ر.س)">
          <input
            value={priceMilitary}
            onChange={(e) => setPriceMilitary(e.target.value)}
            className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
            inputMode="decimal"
            placeholder="0"
          />
        </Field>

        <Field label="التوفر">
          <select
            value={isAvailable ? '1' : '0'}
            onChange={(e) => setIsAvailable(e.target.value === '1')}
            className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
          >
            <option value="1">متوفر</option>
            <option value="0">غير متوفر</option>
          </select>
        </Field>

        <Field label="الظهور">
          <select
            value={isPublished ? '1' : '0'}
            onChange={(e) => setIsPublished(e.target.value === '1')}
            className="h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
          >
            <option value="1">ظاهر للعملاء</option>
            <option value="0">مخفي</option>
          </select>
        </Field>
      </div>

      {error ? (
        <div className="mt-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="submit"
          disabled={
            disabled ||
            saving ||
            !name.trim() ||
            !categoryId ||
            Number.isNaN(Number(priceCitizen)) ||
            Number.isNaN(Number(priceMilitary))
          }
          className="h-11 rounded-2xl border border-amber-300/25 bg-amber-300/10 px-6 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? 'جاري الحفظ...' : 'إضافة'}
        </button>
      </div>
    </form>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-zinc-300">{label}</label>
      <div className="mt-2">{children}</div>
    </div>
  )
}

