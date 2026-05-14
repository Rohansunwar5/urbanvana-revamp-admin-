'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminAuthStore } from '@/store/admin-auth.store'

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const accessToken = useAdminAuthStore((s) => s.accessToken)

  useEffect(() => {
    if (!accessToken) router.replace('/login')
  }, [accessToken, router])

  if (!accessToken) return null
  return <>{children}</>
}
