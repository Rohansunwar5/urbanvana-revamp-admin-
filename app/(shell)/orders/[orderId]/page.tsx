'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { ChevronLeft, Package, MapPin, CreditCard, Clock, Truck, RotateCcw } from 'lucide-react'
import {
  adminOrdersApi,
  Order,
  OrderStatus,
  NEXT_STATUSES,
  STATUS_LABEL,
  STATUS_COLOR,
} from '@/services/admin-orders.api'

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

interface StatusFormValues {
  status: OrderStatus
  note: string
  courier: string
  trackingId: string
  trackingUrl: string
}

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)
  const [refunding, setRefunding] = useState(false)
  const [updateError, setUpdateError] = useState<string | null>(null)

  const { register, handleSubmit, watch, reset, formState: { errors: formErrors } } =
    useForm<StatusFormValues>()

  const selectedStatus = watch('status') as OrderStatus | undefined

  useEffect(() => {
    adminOrdersApi.get(orderId)
      .then((r) => setOrder(r.data.data))
      .catch(() => setError('Order not found.'))
      .finally(() => setLoading(false))
  }, [orderId])

  const handleStatusUpdate = async (values: StatusFormValues) => {
    if (!order) return
    setUpdating(true)
    setUpdateError(null)
    try {
      const body: Parameters<typeof adminOrdersApi.updateStatus>[1] = {
        status: values.status,
        ...(values.note ? { note: values.note } : {}),
        ...(values.status === 'shipped'
          ? {
              trackingInfo: {
                courier: values.courier || undefined,
                trackingId: values.trackingId || undefined,
                trackingUrl: values.trackingUrl || undefined,
              },
            }
          : {}),
      }
      const res = await adminOrdersApi.updateStatus(order.orderId, body)
      setOrder(res.data.data)
      reset()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to update status.'
      setUpdateError(msg)
    } finally {
      setUpdating(false)
    }
  }

  const handleRefund = async () => {
    if (!order || !confirm('Mark this order as refunded?')) return
    setRefunding(true)
    try {
      const res = await adminOrdersApi.initiateRefund(order.orderId)
      setOrder(res.data.data)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to initiate refund.'
      alert(msg)
    } finally {
      setRefunding(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 animate-pulse rounded bg-gray-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="rounded-xl bg-red-50 px-4 py-6 text-center text-sm text-red-500">
        {error ?? 'Order not found.'}
      </div>
    )
  }

  const nextStatuses = NEXT_STATUSES[order.status]
  const canRefund = order.payment.status === 'paid' && order.status === 'delivered'

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link href="/orders" className="flex items-center gap-1 text-sm text-gray-400 hover:text-[#1b3829]">
          <ChevronLeft size={16} />
          Orders
        </Link>
        <span className="text-gray-300">/</span>
        <span className="font-mono text-sm text-gray-600">#{order.orderId}</span>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">
            Order #{order.orderId}
          </h1>
          <p className="mt-0.5 text-sm text-gray-400">{formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLOR[order.status]}`}>
            {STATUS_LABEL[order.status]}
          </span>
          {canRefund && (
            <button
              onClick={handleRefund}
              disabled={refunding}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-60"
            >
              <RotateCcw size={14} />
              {refunding ? 'Processing…' : 'Refund'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left col: items + billing */}
        <div className="space-y-5 lg:col-span-2">
          {/* Items */}
          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-50 px-5 py-4">
              <Package size={16} className="text-[#3b5844]" />
              <h2 className="font-outfit text-sm font-semibold text-gray-700">Items</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  {item.image ? (
                    <img src={item.image} alt={item.productName} className="h-12 w-12 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-300">
                      No img
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{item.productName}</p>
                    <p className="text-xs text-gray-400">
                      {item.attributeLabels.join(' · ')} · SKU: {item.sku}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-medium text-gray-800">{formatCurrency(item.priceAtPurchase)}</p>
                    <p className="text-xs text-gray-400">×{item.qty}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Billing */}
          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-50 px-5 py-4">
              <CreditCard size={16} className="text-[#3b5844]" />
              <h2 className="font-outfit text-sm font-semibold text-gray-700">Billing</h2>
            </div>
            <div className="space-y-2 px-5 py-4 text-sm">
              <Row label="Subtotal" value={formatCurrency(order.billing.subtotal)} />
              {order.billing.couponCode && (
                <Row
                  label={`Coupon (${order.billing.couponCode})`}
                  value={`−${formatCurrency(order.billing.couponDiscount)}`}
                  valueClass="text-[#3b5844]"
                />
              )}
              <Row label="Shipping" value={formatCurrency(order.billing.shippingCharge)} />
              {order.billing.shippingTax > 0 && (
                <Row label="Shipping tax" value={formatCurrency(order.billing.shippingTax)} />
              )}
              <div className="border-t border-gray-100 pt-2">
                <Row label="Total" value={formatCurrency(order.billing.total)} valueClass="font-bold text-gray-900" labelClass="font-semibold text-gray-700" />
              </div>
            </div>
            <div className="border-t border-gray-50 px-5 py-3 text-xs text-gray-400 space-y-1">
              <p>Gateway: {order.payment.gateway}</p>
              <p>Razorpay order: {order.payment.razorpayOrderId}</p>
              {order.payment.razorpayPaymentId && (
                <p>Payment ID: {order.payment.razorpayPaymentId}</p>
              )}
              {order.payment.paidAt && <p>Paid at: {formatDateTime(order.payment.paidAt)}</p>}
            </div>
          </section>

          {/* Timeline */}
          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-50 px-5 py-4">
              <Clock size={16} className="text-[#3b5844]" />
              <h2 className="font-outfit text-sm font-semibold text-gray-700">Timeline</h2>
            </div>
            <div className="px-5 py-4">
              {order.timeline.length === 0 ? (
                <p className="text-sm text-gray-400">No events yet.</p>
              ) : (
                <ol className="relative border-l border-gray-100 space-y-4 ml-2">
                  {[...order.timeline].reverse().map((entry, i) => (
                    <li key={i} className="ml-4">
                      <div className="absolute -left-1.5 mt-1 h-3 w-3 rounded-full border-2 border-white bg-[#3b5844]" />
                      <div>
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLOR[entry.status as OrderStatus] ?? 'bg-gray-100 text-gray-500'}`}>
                          {STATUS_LABEL[entry.status as OrderStatus] ?? entry.status}
                        </span>
                        {entry.note && <p className="mt-0.5 text-xs text-gray-500">{entry.note}</p>}
                        <p className="mt-0.5 text-xs text-gray-400">{formatDateTime(entry.timestamp)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        </div>

        {/* Right col: customer, shipping, status update */}
        <div className="space-y-5">
          {/* Customer */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-1">
            <h2 className="font-outfit text-sm font-semibold text-gray-700 mb-3">Customer</h2>
            <p className="text-sm text-gray-700">{order.guestInfo?.name ?? order.customerEmail}</p>
            <p className="text-xs text-gray-400">{order.customerEmail}</p>
            {order.guestInfo?.phone && (
              <p className="text-xs text-gray-400">{order.guestInfo.phone}</p>
            )}
          </section>

          {/* Shipping address */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={14} className="text-[#3b5844]" />
              <h2 className="font-outfit text-sm font-semibold text-gray-700">Shipping Address</h2>
            </div>
            <address className="not-italic text-sm text-gray-600 space-y-0.5">
              <p className="font-medium text-gray-800">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.line1}</p>
              {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
              <p>{order.shippingAddress.country}</p>
              <p className="text-xs text-gray-400 pt-1">{order.shippingAddress.phone}</p>
            </address>
          </section>

          {/* Tracking */}
          {order.trackingInfo && (order.trackingInfo.courier || order.trackingInfo.trackingId) && (
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Truck size={14} className="text-[#3b5844]" />
                <h2 className="font-outfit text-sm font-semibold text-gray-700">Tracking</h2>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                {order.trackingInfo.courier && <p>Courier: {order.trackingInfo.courier}</p>}
                {order.trackingInfo.trackingId && <p>ID: {order.trackingInfo.trackingId}</p>}
                {order.trackingInfo.trackingUrl && (
                  <a
                    href={order.trackingInfo.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#3b5844] underline"
                  >
                    Track shipment →
                  </a>
                )}
              </div>
            </section>
          )}

          {/* Status update */}
          {nextStatuses.length > 0 && (
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="font-outfit text-sm font-semibold text-gray-700 mb-4">Update Status</h2>
              <form onSubmit={handleSubmit(handleStatusUpdate)} className="space-y-3">
                <div>
                  <select
                    {...register('status', { required: 'Select a status' })}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#3b5844]"
                    defaultValue=""
                  >
                    <option value="" disabled>Select next status…</option>
                    {nextStatuses.map((s) => (
                      <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                    ))}
                  </select>
                  {formErrors.status && (
                    <p className="mt-1 text-xs text-red-500">{formErrors.status.message}</p>
                  )}
                </div>

                <textarea
                  {...register('note')}
                  rows={2}
                  placeholder="Optional note…"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#3b5844] resize-none"
                />

                {/* Tracking fields — shown only when moving to "shipped" */}
                {selectedStatus === 'shipped' && (
                  <div className="space-y-2 rounded-xl bg-gray-50 p-3">
                    <p className="text-xs font-medium text-gray-500">Tracking info (optional)</p>
                    <input
                      {...register('courier')}
                      placeholder="Courier (e.g. Delhivery)"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#3b5844]"
                    />
                    <input
                      {...register('trackingId')}
                      placeholder="Tracking ID"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#3b5844]"
                    />
                    <input
                      {...register('trackingUrl')}
                      placeholder="Tracking URL"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#3b5844]"
                    />
                  </div>
                )}

                {updateError && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{updateError}</p>
                )}

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full rounded-lg bg-[#1b3829] py-2.5 text-sm font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
                >
                  {updating ? 'Updating…' : 'Update Status'}
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  valueClass = 'text-gray-700',
  labelClass = 'text-gray-500',
}: {
  label: string
  value: string
  valueClass?: string
  labelClass?: string
}) {
  return (
    <div className="flex justify-between">
      <span className={labelClass}>{label}</span>
      <span className={valueClass}>{value}</span>
    </div>
  )
}
