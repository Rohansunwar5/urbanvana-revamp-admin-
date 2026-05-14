'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { User, Lock, CheckCircle2 } from 'lucide-react'
import { useAdminAuthStore } from '@/store/admin-auth.store'
import { adminAuthApi } from '@/services/admin.api'

interface ChangePasswordValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export default function SettingsPage() {
  const { admin } = useAdminAuthStore()
  const [pwSuccess, setPwSuccess] = useState(false)
  const [pwError, setPwError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>()

  const newPassword = watch('newPassword')

  const handleChangePassword = async (values: ChangePasswordValues) => {
    setPwError(null)
    setPwSuccess(false)
    try {
      await adminAuthApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      setPwSuccess(true)
      reset()
      setTimeout(() => setPwSuccess(false), 4000)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to change password.'
      setPwError(msg)
    }
  }

  const field =
    'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/15'
  const label = 'block mb-1.5 text-sm font-medium text-gray-700'
  const err = 'mt-1 text-xs text-red-500'

  const initials = admin
    ? `${admin.firstName[0]}${admin.lastName?.[0] ?? ''}`.toUpperCase()
    : 'A'

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Settings</h1>

      {/* Profile card */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-[#3b5844]" />
          <h2 className="font-outfit text-sm font-semibold text-gray-700">Profile</h2>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#3b5844] text-xl font-bold text-white">
            {initials}
          </div>
          <div className="space-y-1">
            <p className="font-outfit text-lg font-semibold text-gray-900">
              {admin?.firstName} {admin?.lastName ?? ''}
            </p>
            <p className="text-sm text-gray-400">{admin?.email}</p>
            <span className="inline-block rounded-full bg-[#f0f5f1] px-2.5 py-0.5 text-xs font-medium text-[#3b5844]">
              Administrator
            </span>
          </div>
        </div>
      </section>

      {/* Change password */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <Lock size={16} className="text-[#3b5844]" />
          <h2 className="font-outfit text-sm font-semibold text-gray-700">Change Password</h2>
        </div>

        <form onSubmit={handleSubmit(handleChangePassword)} className="space-y-4">
          <div>
            <label className={label}>Current password</label>
            <input
              {...register('currentPassword', { required: 'Current password is required' })}
              type="password"
              autoComplete="current-password"
              className={field}
              placeholder="••••••••"
            />
            {errors.currentPassword && (
              <p className={err}>{errors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label className={label}>New password</label>
            <input
              {...register('newPassword', {
                required: 'New password is required',
                minLength: { value: 8, message: 'At least 8 characters' },
              })}
              type="password"
              autoComplete="new-password"
              className={field}
              placeholder="••••••••"
            />
            {errors.newPassword && (
              <p className={err}>{errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className={label}>Confirm new password</label>
            <input
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (v) => v === newPassword || 'Passwords do not match',
              })}
              type="password"
              autoComplete="new-password"
              className={field}
              placeholder="••••••••"
            />
            {errors.confirmPassword && (
              <p className={err}>{errors.confirmPassword.message}</p>
            )}
          </div>

          {pwError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{pwError}</p>
          )}

          {pwSuccess && (
            <div className="flex items-center gap-2 rounded-lg bg-[#f0f5f1] px-3 py-2">
              <CheckCircle2 size={15} className="text-[#3b5844]" />
              <p className="text-sm font-medium text-[#3b5844]">Password changed successfully.</p>
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#1b3829] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
            >
              {isSubmitting ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* Danger zone */}
      <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
        <h2 className="font-outfit text-sm font-semibold text-red-500 mb-3">Session</h2>
        <p className="text-sm text-gray-500 mb-4">
          Signing out will clear your local session. You will need to log in again.
        </p>
        <SignOutButton />
      </section>
    </div>
  )
}

function SignOutButton() {
  const { logout } = useAdminAuthStore()

  const handleSignOut = () => {
    logout()
    window.location.href = '/login'
  }

  return (
    <button
      onClick={handleSignOut}
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
    >
      Sign out
    </button>
  )
}
