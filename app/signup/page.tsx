'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { useAdminAuthStore } from '@/store/admin-auth.store'
import { adminAuthApi, SignupPayload } from '@/services/admin.api'
import adminApi from '@/lib/admin-api'

interface SignupFormValues extends SignupPayload {
  confirmPassword: string
}

const field =
  'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/20'
const label = 'mb-1.5 block text-sm font-medium text-gray-700'
const errMsg = 'mt-1 text-xs text-red-500'

export default function AdminSignupPage() {
  const router = useRouter()
  const { accessToken, setAuth } = useAdminAuthStore()

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>()

  const newPassword = watch('password')

  useEffect(() => {
    if (accessToken) router.replace('/')
  }, [accessToken, router])

  const onSubmit = async (data: SignupFormValues) => {
    try {
      const payload: SignupPayload = {
        firstName: data.firstName,
        lastName: data.lastName || undefined,
        email: data.email,
        password: data.password,
      }

      const res = await adminAuthApi.signup(payload)
      const { accessToken: token } = res.data.data

      const profileRes = await adminApi.get<{
        data: { id: string; firstName: string; lastName?: string; email: string }
      }>('/api/admin/auth/profile', { headers: { Authorization: `Bearer ${token}` } })
      setAuth(token, profileRes.data.data)

      router.replace('/')
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Signup failed. Please try again.'
      setError('root', { message })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f9f5f2] px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 text-center">
          <h1 className="font-outfit text-3xl font-semibold text-[#1b3829]">Urbanvana</h1>
          <p className="mt-1 text-sm text-gray-500">Admin Panel</p>
        </div>

        {/* Info banner */}
        <div className="mb-5 flex gap-3 rounded-xl border border-[#3b5844]/20 bg-[#f0f5f1] px-4 py-3">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#3b5844]" />
          <p className="text-xs font-medium text-[#3b5844]">
            Create an admin account to manage your store.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <h2 className="mb-6 font-outfit text-xl font-semibold text-gray-900">Create admin account</h2>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className={label}>First name *</label>
                <input
                  id="firstName"
                  type="text"
                  autoComplete="given-name"
                  {...register('firstName', { required: 'Required' })}
                  className={field}
                  placeholder="Jane"
                />
                {errors.firstName && <p className={errMsg}>{errors.firstName.message}</p>}
              </div>
              <div>
                <label htmlFor="lastName" className={label}>Last name</label>
                <input
                  id="lastName"
                  type="text"
                  autoComplete="family-name"
                  {...register('lastName')}
                  className={field}
                  placeholder="Doe"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className={label}>Email *</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                })}
                className={field}
                placeholder="admin@urbanvana.com"
              />
              {errors.email && <p className={errMsg}>{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={label}>Password *</label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'At least 8 characters' },
                })}
                className={field}
                placeholder="••••••••"
              />
              {errors.password && <p className={errMsg}>{errors.password.message}</p>}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className={label}>Confirm password *</label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (v) => v === newPassword || 'Passwords do not match',
                })}
                className={field}
                placeholder="••••••••"
              />
              {errors.confirmPassword && <p className={errMsg}>{errors.confirmPassword.message}</p>}
            </div>

            {/* Password hint */}
            <p className="text-xs text-gray-400">Password must be at least 8 characters.</p>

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
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-[#3b5844] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
