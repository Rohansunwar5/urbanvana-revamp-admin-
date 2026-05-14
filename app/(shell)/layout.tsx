import type { Metadata } from 'next'
import Sidebar from '@/components/admin/Sidebar'
import Topbar from '@/components/admin/Topbar'
import AdminGuard from '@/components/admin/AdminGuard'

export const metadata: Metadata = {
  title: 'Admin — Urbanvana',
}

export default function AdminShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-[#f9f5f2]">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Topbar />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>
    </AdminGuard>
  )
}
