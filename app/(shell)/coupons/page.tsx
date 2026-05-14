'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, PowerOff, Tag, CheckCircle2, XCircle, Clock, Users, X } from 'lucide-react'
import {
  adminCouponsApi,
  Coupon,
  CouponUsageEntry,
  CreateCouponPayload,
  UpdateCouponPayload,
} from '@/services/admin-coupons.api'
import CouponSlideOver from '@/components/admin/coupons/CouponSlideOver'

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

function couponStatus(c: Coupon): 'active' | 'expired' | 'upcoming' | 'inactive' {
  if (!c.isActive) return 'inactive'
  const now = new Date()
  if (new Date(c.startsAt) > now) return 'upcoming'
  if (c.expiresAt && new Date(c.expiresAt) < now) return 'expired'
  return 'active'
}

const STATUS_UI = {
  active:   { label: 'Active',    cls: 'bg-[#f0f5f1] text-[#3b5844]',  Icon: CheckCircle2 },
  expired:  { label: 'Expired',   cls: 'bg-gray-100 text-gray-400',     Icon: XCircle },
  upcoming: { label: 'Upcoming',  cls: 'bg-amber-50 text-amber-700',    Icon: Clock },
  inactive: { label: 'Inactive',  cls: 'bg-red-50 text-red-500',        Icon: XCircle },
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [slideOpen, setSlideOpen] = useState(false)
  const [editing, setEditing] = useState<Coupon | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null)
  const [usageCoupon, setUsageCoupon] = useState<Coupon | null>(null)
  const [usageEntries, setUsageEntries] = useState<CouponUsageEntry[]>([])
  const [usageLoading, setUsageLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminCouponsApi.list()
      setCoupons(res.data.data)
    } catch {
      setError('Failed to load coupons.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setFormError(null); setSlideOpen(true) }
  const openEdit = (c: Coupon) => { setEditing(c); setFormError(null); setSlideOpen(true) }
  const closeSlide = () => { setSlideOpen(false); setEditing(null) }

  const handleSubmit = async (
    payload: CreateCouponPayload | UpdateCouponPayload,
    isEdit: boolean,
  ) => {
    setSubmitting(true)
    setFormError(null)
    try {
      if (isEdit && editing) {
        const res = await adminCouponsApi.update(editing._id, payload as UpdateCouponPayload)
        setCoupons((prev) => prev.map((c) => (c._id === editing._id ? res.data.data : c)))
      } else {
        const res = await adminCouponsApi.create(payload as CreateCouponPayload)
        setCoupons((prev) => [res.data.data, ...prev])
      }
      closeSlide()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to save coupon.'
      setFormError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const openUsage = async (coupon: Coupon) => {
    setUsageCoupon(coupon)
    setUsageEntries([])
    setUsageLoading(true)
    try {
      const res = await adminCouponsApi.usage(coupon._id)
      const raw = res.data?.data ?? res.data
      setUsageEntries(Array.isArray(raw) ? raw : [])
    } catch {
      setUsageEntries([])
    } finally {
      setUsageLoading(false)
    }
  }

  const handleDeactivate = async (coupon: Coupon) => {
    if (!confirm(`Deactivate coupon "${coupon.code}"?`)) return
    setDeactivatingId(coupon._id)
    try {
      await adminCouponsApi.deactivate(coupon._id)
      setCoupons((prev) =>
        prev.map((c) => (c._id === coupon._id ? { ...c, isActive: false } : c)),
      )
    } catch {
      alert('Failed to deactivate coupon.')
    } finally {
      setDeactivatingId(null)
    }
  }

  return (
    <>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Coupons</h1>
            <p className="mt-0.5 text-sm text-gray-400">{coupons.length} total</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-lg bg-[#1b3829] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3b5844]"
          >
            <Plus size={16} />
            New Coupon
          </button>
        </div>

        {formError && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{formError}</div>
        )}
        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
        )}

        {/* Stats strip */}
        {!loading && coupons.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(['active', 'upcoming', 'expired', 'inactive'] as const).map((s) => {
              const count = coupons.filter((c) => couponStatus(c) === s).length
              const ui = STATUS_UI[s]
              return (
                <div key={s} className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
                  <p className="text-xs text-gray-400">{ui.label}</p>
                  <p className="mt-0.5 font-outfit text-2xl font-semibold text-gray-900">{count}</p>
                </div>
              )
            })}
          </div>
        )}

        {/* Table */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="divide-y divide-gray-50">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-8 w-24 animate-pulse rounded-lg bg-gray-100" />
                  <div className="flex-1 h-3 animate-pulse rounded bg-gray-100" />
                  <div className="h-5 w-16 animate-pulse rounded-full bg-gray-100" />
                </div>
              ))}
            </div>
          ) : coupons.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <Tag size={32} className="text-gray-200" />
              <p className="text-sm text-gray-400">No coupons yet. Create your first one.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-50 bg-gray-50/50">
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Code</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Discount</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Min order</th>
                    <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Used / Limit</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Validity</th>
                    <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Status</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {coupons.map((c) => {
                    const st = couponStatus(c)
                    const ui = STATUS_UI[st]
                    return (
                      <tr key={c._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div>
                            <span className="font-mono text-sm font-bold text-gray-800 tracking-wide">
                              {c.code}
                            </span>
                            {c.description && (
                              <p className="text-xs text-gray-400 mt-0.5 max-w-[160px] truncate">
                                {c.description}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-gray-800">
                            {c.type === 'percent'
                              ? `${c.value}%`
                              : formatCurrency(c.value)}
                          </span>
                          {c.type === 'percent' && c.maxDiscountAmount > 0 && (
                            <p className="text-xs text-gray-400">
                              up to {formatCurrency(c.maxDiscountAmount)}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-gray-600">
                          {c.minOrderValue > 0 ? formatCurrency(c.minOrderValue) : '—'}
                        </td>
                        <td className="px-5 py-3.5 text-center text-gray-600">
                          <span className={c.usageLimit > 0 && c.usedCount >= c.usageLimit ? 'text-red-500 font-semibold' : ''}>
                            {c.usedCount}
                          </span>
                          <span className="text-gray-300"> / </span>
                          <span>{c.usageLimit > 0 ? c.usageLimit : '∞'}</span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-500 whitespace-nowrap">
                          <p>{formatDate(c.startsAt)}</p>
                          {c.expiresAt ? (
                            <p className="text-gray-400">→ {formatDate(c.expiresAt)}</p>
                          ) : (
                            <p className="text-gray-300">No expiry</p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${ui.cls}`}>
                            <ui.Icon size={10} />
                            {ui.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openUsage(c)}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-[#1b3829]"
                              title="View usage"
                            >
                              <Users size={14} />
                            </button>
                            <button
                              onClick={() => openEdit(c)}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-[#1b3829]"
                              title="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            {c.isActive && (
                              <button
                                onClick={() => handleDeactivate(c)}
                                disabled={deactivatingId === c._id}
                                className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                                title="Deactivate"
                              >
                                <PowerOff size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <CouponSlideOver
        open={slideOpen}
        coupon={editing}
        submitting={submitting}
        onClose={closeSlide}
        onSubmit={handleSubmit}
      />

      {/* Usage slide-over */}
      {usageCoupon && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            onClick={() => setUsageCoupon(null)}
          />
          <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h2 className="font-outfit text-lg font-semibold text-[#1b3829]">
                  Usage — <span className="font-mono">{usageCoupon.code}</span>
                </h2>
                <p className="mt-0.5 text-sm text-gray-400">
                  {usageCoupon.usedCount} redemption{usageCoupon.usedCount !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => setUsageCoupon(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {usageLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-100" />
                  ))}
                </div>
              ) : usageEntries.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-16">
                  <Users size={28} className="text-gray-200" />
                  <p className="text-sm text-gray-400">No redemptions yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {usageEntries.map((entry, i) => {
                    const name = entry.user
                      ? `${entry.user.firstName} ${entry.user.lastName}`
                      : entry.guestEmail ?? 'Guest'
                    const email = entry.user?.email ?? entry.guestEmail ?? '—'
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-800">{name}</p>
                          <p className="text-xs text-gray-400">{email}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            Order: <span className="font-mono">{entry.orderId}</span>
                          </p>
                        </div>
                        <div className="text-right shrink-0 ml-4">
                          <p className="text-sm font-semibold text-[#3b5844]">
                            −{formatCurrency(entry.discountAmount)}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(entry.usedAt).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric',
                            })}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}
