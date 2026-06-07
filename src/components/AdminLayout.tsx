import { Link, NavLink, Navigate, Outlet } from 'react-router-dom'
import { Shield, LogOut, Boxes, Tags, Settings } from 'lucide-react'
import { useAdminAuthStore } from '@/stores/adminAuthStore'
import { cn } from '@/lib/utils'

export default function AdminLayout() {
  const token = useAdminAuthStore((s) => s.token)
  const logout = useAdminAuthStore((s) => s.logout)

  if (!token) return <Navigate to="/admin" replace />

  return (
    <div className="min-h-screen bg-[#0b0b0d]">
      <header className="sticky top-0 z-20 border-b border-amber-300/15 bg-black/50 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/admin/parts" className="inline-flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl border border-amber-300/25 bg-amber-300/10 text-amber-200">
              <Shield className="size-4" />
            </span>
            <span className="font-[Changa] text-base font-bold text-zinc-50">لوحة الإدارة</span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            <AdminNavItem to="/admin/parts" label="القطع" icon={<Boxes className="size-4" />} />
            <AdminNavItem to="/admin/categories" label="التصنيفات" icon={<Tags className="size-4" />} />
            <AdminNavItem to="/admin/settings" label="الإعدادات" icon={<Settings className="size-4" />} />
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-full border border-amber-300/15 bg-black/30 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-black/50"
            >
              واجهة العملاء
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/15"
            >
              <LogOut className="size-4" />
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

function AdminNavItem({
  to,
  label,
  icon,
}: {
  to: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition',
          isActive
            ? 'border-amber-300/25 bg-amber-300/15 text-amber-100'
            : 'border-amber-300/10 bg-black/30 text-zinc-200 hover:bg-black/50',
        )
      }
    >
      {icon}
      {label}
    </NavLink>
  )
}

