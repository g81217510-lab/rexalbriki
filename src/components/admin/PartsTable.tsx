import { useEffect, useMemo, useState } from 'react'
import type { Part } from '@shared/types'
import { Save, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type RowState = {
  priceCitizen: string
  priceMilitary: string
  isAvailable: boolean
  isPublished: boolean
}

export default function PartsTable({
  parts,
  onUpdate,
  onDelete,
  disabled,
}: {
  parts: Part[]
  disabled: boolean
  onUpdate: (
    id: string,
    patch: Partial<Pick<Part, 'priceCitizen' | 'priceMilitary' | 'isAvailable' | 'isPublished'>>,
  ) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const initial = useMemo(() => {
    const m = new Map<string, RowState>()
    for (const p of parts) {
      m.set(p.id, {
        priceCitizen: String(p.priceCitizen),
        priceMilitary: String(p.priceMilitary),
        isAvailable: p.isAvailable,
        isPublished: p.isPublished,
      })
    }
    return m
  }, [parts])

  const [rows, setRows] = useState<Map<string, RowState>>(initial)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    setRows(initial)
  }, [initial])

  return (
    <div className="overflow-hidden rounded-3xl border border-amber-300/10 bg-white/5">
      <div className="overflow-x-auto">
        <table className="min-w-[860px] w-full border-collapse text-sm">
          <thead className="bg-black/30 text-xs text-zinc-400">
            <tr>
              <th className="p-3 text-right font-semibold">القطعة</th>
              <th className="p-3 text-right font-semibold">التصنيف</th>
              <th className="p-3 text-right font-semibold">سعر المواطن</th>
              <th className="p-3 text-right font-semibold">سعر العسكري</th>
              <th className="p-3 text-right font-semibold">التوفر</th>
              <th className="p-3 text-right font-semibold">الظهور</th>
              <th className="p-3 text-right font-semibold">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => {
              const state = rows.get(p.id) || {
                priceCitizen: String(p.priceCitizen),
                priceMilitary: String(p.priceMilitary),
                isAvailable: p.isAvailable,
                isPublished: p.isPublished,
              }

              const isDirty =
                state.priceCitizen !== String(p.priceCitizen) ||
                state.priceMilitary !== String(p.priceMilitary) ||
                state.isAvailable !== p.isAvailable ||
                state.isPublished !== p.isPublished

              const disabledRow = disabled || savingId === p.id || deletingId === p.id

              return (
                <tr key={p.id} className="border-t border-amber-300/8">
                  <td className="p-3">
                    <div className="font-semibold text-zinc-100">{p.name}</div>
                    {p.sku ? <div className="mt-1 text-xs text-zinc-500">{p.sku}</div> : null}
                  </td>
                  <td className="p-3 text-zinc-300">{p.categoryName}</td>
                  <td className="p-3">
                    <input
                      value={state.priceCitizen}
                      onChange={(e) => setRow(p.id, { ...state, priceCitizen: e.target.value })}
                      disabled={disabledRow}
                      inputMode="decimal"
                      className="h-10 w-28 rounded-xl border border-amber-300/15 bg-black/35 px-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35 disabled:opacity-50"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      value={state.priceMilitary}
                      onChange={(e) => setRow(p.id, { ...state, priceMilitary: e.target.value })}
                      disabled={disabledRow}
                      inputMode="decimal"
                      className="h-10 w-28 rounded-xl border border-amber-300/15 bg-black/35 px-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35 disabled:opacity-50"
                    />
                  </td>
                  <td className="p-3">
                    <select
                      value={state.isAvailable ? '1' : '0'}
                      onChange={(e) => setRow(p.id, { ...state, isAvailable: e.target.value === '1' })}
                      disabled={disabledRow}
                      className="h-10 rounded-xl border border-amber-300/15 bg-black/35 px-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35 disabled:opacity-50"
                    >
                      <option value="1">متوفر</option>
                      <option value="0">غير متوفر</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={state.isPublished ? '1' : '0'}
                      onChange={(e) => setRow(p.id, { ...state, isPublished: e.target.value === '1' })}
                      disabled={disabledRow}
                      className="h-10 rounded-xl border border-amber-300/15 bg-black/35 px-3 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35 disabled:opacity-50"
                    >
                      <option value="1">ظاهر</option>
                      <option value="0">مخفي</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={disabledRow || !isDirty || Number.isNaN(Number(state.priceCitizen)) || Number.isNaN(Number(state.priceMilitary))}
                        onClick={async () => {
                          setSavingId(p.id)
                          try {
                            await onUpdate(p.id, {
                              priceCitizen: Number(state.priceCitizen),
                              priceMilitary: Number(state.priceMilitary),
                              isAvailable: state.isAvailable,
                              isPublished: state.isPublished,
                            })
                          } finally {
                            setSavingId(null)
                          }
                        }}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition',
                          disabledRow || !isDirty
                            ? 'cursor-not-allowed border-amber-300/10 bg-black/10 text-zinc-600'
                            : 'border-amber-300/20 bg-amber-300/10 text-amber-100 hover:bg-amber-300/15',
                        )}
                      >
                        <Save className="size-4" />
                        حفظ
                      </button>
                      <button
                        type="button"
                        disabled={disabledRow}
                        onClick={async () => {
                          if (!confirm('حذف القطعة؟')) return
                          setDeletingId(p.id)
                          try {
                            await onDelete(p.id)
                          } finally {
                            setDeletingId(null)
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
            })}
          </tbody>
        </table>
      </div>
    </div>
  )

  function setRow(id: string, row: RowState) {
    setRows((prev) => {
      const next = new Map(prev)
      next.set(id, row)
      return next
    })
  }
}

