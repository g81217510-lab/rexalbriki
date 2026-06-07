import { Link, NavLink, Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Wrench, Shield } from 'lucide-react'
import CustomerTierToggle from '@/components/CustomerTierToggle'
import { cn } from '@/lib/utils'
import { getFooterText } from '@/utils/apiClient'

export default function PublicLayout() {
  const [footerText, setFooterText] = useState<string>('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await getFooterText()
        if (!mounted) return
        setFooterText(res.value)
      } catch {
        if (!mounted) return
        setFooterText('')
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#0b0b0d]">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(1200px_600px_at_50%_-20%,rgba(217,181,110,0.22),transparent),radial-gradient(900px_500px_at_10%_20%,rgba(217,181,110,0.12),transparent),radial-gradient(700px_400px_at_90%_30%,rgba(217,181,110,0.10),transparent)]" />

      <header className="sticky top-0 z-20 border-b border-amber-300/15 bg-black/40 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="group inline-flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl border border-amber-300/25 bg-amber-300/10 text-amber-200">
              <Wrench className="size-4" />
            </span>
            <span className="font-[Changa] text-base font-bold tracking-wide text-zinc-50">
              ورشة السيارات
            </span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            <TopNavItem to="/" label="قطع الغيار" />
            <TopNavItem to="/contact" label="التواصل" />
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/15"
            >
              <Shield className="size-4" />
              دخول الموظفين
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <CustomerTierToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-amber-300/10 bg-black/30">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-zinc-400">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>© {new Date().getFullYear()} ورشة السيارات</div>
            <div className="text-zinc-500">{footerText || 'تابعنا لتحديثات الأسعار والعروض.'}</div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function TopNavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'rounded-full px-3 py-2 text-xs font-semibold transition',
          isActive ? 'bg-amber-300/15 text-amber-100' : 'text-zinc-200 hover:bg-white/5',
        )
      }
    >
      {label}
    </NavLink>
  )
}

