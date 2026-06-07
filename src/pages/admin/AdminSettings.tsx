import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { useAdminAuthStore } from '@/stores/adminAuthStore'
import { adminGetSettings, adminUpdateSettings } from '@/utils/apiClient'

export default function AdminSettings() {
  const token = useAdminAuthStore((s) => s.token)!

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [priceNotice, setPriceNotice] = useState('')
  const [footerText, setFooterText] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await adminGetSettings(token)
        if (!mounted) return
        setPriceNotice(res.priceNotice)
        setFooterText(res.footerText)
      } catch (err) {
        if (!mounted) return
        setError((err as Error).message || 'load_failed')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [token])

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-amber-300/15 bg-white/5 p-6">
        <div className="font-[Changa] text-2xl font-bold text-zinc-50">الإعدادات</div>
        <div className="mt-2 text-sm text-zinc-300">إعدادات بسيطة تظهر لواجهة العملاء.</div>
      </section>

      <section className="rounded-3xl border border-amber-300/10 bg-white/5 p-5">
        <div className="text-sm font-semibold text-zinc-100">تنبيه الأسعار (يظهر في واجهة العملاء)</div>
        <textarea
          value={priceNotice}
          onChange={(e) => setPriceNotice(e.target.value)}
          disabled={loading}
          className="mt-3 min-h-28 w-full rounded-2xl border border-amber-300/15 bg-black/35 p-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35 disabled:opacity-50"
          placeholder="مثال: الأسعار قابلة للتغيير حسب توفر القطعة."
        />

        <div className="mt-6 text-sm font-semibold text-zinc-100">نص الفوتر (أسفل الموقع)</div>
        <textarea
          value={footerText}
          onChange={(e) => setFooterText(e.target.value)}
          disabled={loading}
          className="mt-3 min-h-20 w-full rounded-2xl border border-amber-300/15 bg-black/35 p-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35 disabled:opacity-50"
          placeholder="مثال: تابعنا لتحديثات الأسعار والعروض."
        />

        {error ? (
          <div className="mt-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={loading || saving}
            onClick={async () => {
              setSaving(true)
              setError(null)
              try {
                await adminUpdateSettings(token, { priceNotice, footerText })
              } catch (err) {
                setError((err as Error).message || 'save_failed')
              } finally {
                setSaving(false)
              }
            }}
            className="inline-flex h-11 items-center gap-2 rounded-2xl border border-amber-300/25 bg-amber-300/10 px-6 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="size-4" />
            {saving ? 'جاري الحفظ...' : 'حفظ'}
          </button>
        </div>
      </section>
    </div>
  )
}

