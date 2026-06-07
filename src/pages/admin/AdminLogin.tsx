import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { adminLogin } from '@/utils/apiClient'
import { useAdminAuthStore } from '@/stores/adminAuthStore'

export default function AdminLogin() {
  const token = useAdminAuthStore((s) => s.token)
  const setToken = useAdminAuthStore((s) => s.setToken)
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (token) return <Navigate to="/admin/parts" replace />

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="overflow-hidden rounded-3xl border border-amber-300/15 bg-white/5">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl border border-amber-300/25 bg-amber-300/10 text-amber-200">
              <ShieldCheck className="size-6" />
            </span>
            <div>
              <div className="font-[Changa] text-2xl font-bold text-zinc-50">دخول الموظفين</div>
              <div className="mt-1 text-sm text-zinc-400">تسجيل دخول بكلمة سر لإدارة الأسعار والقطع</div>
            </div>
          </div>

          <form
            className="mt-6 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault()
              setLoading(true)
              setError(null)
              try {
                const t = await adminLogin(password)
                setToken(t)
                navigate('/admin/parts', { replace: true })
              } catch (err) {
                const msg = (err as Error).message || 'login_failed'
                if (msg === 'api_unavailable') {
                  setError('تعذر الاتصال بالسيرفر. شغّل السيرفر ثم أعد المحاولة.')
                } else if (msg === 'invalid_credentials') {
                  setError('كلمة السر غير صحيحة')
                } else if (msg === 'server_misconfigured') {
                  setError('السيرفر غير مهيأ. تأكد من ملف .env')
                } else {
                  setError(msg)
                }
              } finally {
                setLoading(false)
              }
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-zinc-300">كلمة السر</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 h-11 w-full rounded-2xl border border-amber-300/15 bg-black/35 px-4 text-sm text-zinc-100 outline-none transition focus:border-amber-300/35"
                placeholder="••••••••"
              />
              <label className="mt-3 inline-flex select-none items-center gap-2 text-xs text-zinc-400">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="size-4 rounded border border-amber-300/20 bg-black/35 accent-amber-300/80"
                />
                إظهار كلمة السر
              </label>
            </div>

            {error ? (
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                تعذر تسجيل الدخول: {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={!password || loading}
              className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-amber-300/25 bg-amber-300/10 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'جاري الدخول...' : 'دخول'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

