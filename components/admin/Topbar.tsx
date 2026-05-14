'use client'

import { useAdminAuthStore } from '@/store/admin-auth.store'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'

export default function Topbar() {
  const { admin, logout } = useAdminAuthStore()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.replace('/login')
  }

  const initials = admin
    ? `${admin.firstName[0]}${admin.lastName?.[0] ?? ''}`.toUpperCase()
    : 'A'

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-6">
      <div />
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-gray-800">
            {admin?.firstName} {admin?.lastName ?? ''}
          </p>
          <p className="text-xs text-gray-400">{admin?.email}</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3b5844] text-sm font-bold text-white">
          {initials}
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          title="Sign out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  )
}
