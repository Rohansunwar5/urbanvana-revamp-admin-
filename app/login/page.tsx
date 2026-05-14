'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { useAdminAuthStore } from '@/store/admin-auth.store'
import { adminAuthApi, LoginPayload } from '@/services/admin.api'
import adminApi from '@/lib/admin-api'

export default function AdminLoginPage() {
  const router = useRouter()
  const { accessToken, setAuth } = useAdminAuthStore()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginPayload>()

  useEffect(() => {
    if (accessToken) {
      router.replace('/')
    }
  }, [accessToken, router])

  const onSubmit = async (data: LoginPayload) => {
    try {
      const res = await adminAuthApi.login(data)
      const { accessToken: token } = res.data.data

      const profileRes = await adminApi.get<{
        data: { id: string; firstName: string; lastName?: string; email: string }
      }>('/api/admin/auth/profile', { headers: { Authorization: `Bearer ${token}` } })
      setAuth(token, profileRes.data.data)

      router.replace('/')
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Invalid email or password'
      setError('root', { message })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f9f5f2] px-4">
      <div className="w-full max-w-sm">
        {/* Logo / Brand */}
        <div className="mb-8 text-center">
          <h1 className="font-outfit text-3xl font-semibold text-[#1b3829]">Urbanvana</h1>
          <p className="mt-1 text-sm text-gray-500">Admin Panel</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <h2 className="mb-6 font-outfit text-xl font-semibold text-gray-900">Sign in</h2>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                })}
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/20"
                placeholder="admin@sovarest.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register('password', { required: 'Password is required' })}
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/20"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>

            {/* Root error */}
            {errors.root && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {errors.root.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-lg bg-[#1b3829] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3b5844] disabled:opacity-60"
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-gray-400">
          Need to create an admin account?{' '}
          <Link href="/signup" className="font-medium text-[#3b5844] hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
