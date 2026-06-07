import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import PublicLayout from '@/components/PublicLayout'
import Catalog from '@/pages/Catalog'
import PartDetails from '@/pages/PartDetails'
import Contact from '@/pages/Contact'
import AdminLogin from '@/pages/admin/AdminLogin'
import AdminLayout from '@/components/AdminLayout'
import AdminParts from '@/pages/admin/AdminParts'
import AdminCategories from '@/pages/admin/AdminCategories'
import AdminSettings from '@/pages/admin/AdminSettings'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Catalog />} />
          <Route path="/part/:id" element={<PartDetails />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        <Route path="/admin" element={<AdminLogin />} />
        <Route element={<AdminLayout />}>
          <Route path="/admin/parts" element={<AdminParts />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </Router>
  )
}
