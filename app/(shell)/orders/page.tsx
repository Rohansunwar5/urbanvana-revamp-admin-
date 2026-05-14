'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Search, SlidersHorizontal } from 'lucide-react'
import {
  adminOrdersApi,
  Order,
  OrderStatus,
  OrderPagination,
  STATUS_LABEL,
  STATUS_COLOR,
} from '@/services/admin-orders.api'

const ALL_STATUSES: OrderStatus[] = [
  'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded',
]

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [pagination, setPagination] = useState<OrderPagination | null>(null)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    async (p: number, status: OrderStatus | '', from: string, to: string) => {
      setLoading(true)
      setError(null)
      try {
        const res = await adminOrdersApi.list({
          page: p,
          limit: 20,
          ...(status ? { status } : {}),
          ...(from ? { dateFrom: from } : {}),
          ...(to ? { dateTo: to } : {}),
        })
        setOrders(res.data.data.orders)
        setPagination(res.data.data.pagination)
      } catch {
        setError('Failed to load orders.')
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    load(page, statusFilter, dateFrom, dateTo)
  }, [load, page, statusFilter, dateFrom, dateTo])

  const applyPreset = (days: number) => {
    setDateFrom(daysAgo(days))
    setDateTo(new Date().toISOString().split('T')[0])
    setPage(1)
  }

  const clearFilters = () => {
    setStatusFilter('')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const hasFilters = statusFilter || dateFrom || dateTo

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Orders</h1>
          <p className="mt-0.5 text-sm text-gray-400">
            {pagination ? `${pagination.total} total` : ''}
          </p>
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
            showFilters || hasFilters
              ? 'border-[#1b3829] bg-[#1b3829] text-white'
              : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <SlidersHorizontal size={15} />
          Filters {hasFilters ? '(active)' : ''}
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
          {/* Status chips */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Status</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setStatusFilter(''); setPage(1) }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  statusFilter === ''
                    ? 'bg-[#1b3829] text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              {ALL_STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setPage(1) }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    statusFilter === s
                      ? 'bg-[#1b3829] text-white'
                      : `${STATUS_COLOR[s]} hover:opacity-80`
                  }`}
                >
                  {STATUS_LABEL[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Date range */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Date range</p>
            <div className="flex flex-wrap items-center gap-2">
              {[7, 30, 90].map((d) => (
                <button
                  key={d}
                  onClick={() => applyPreset(d)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                >
                  Last {d}d
                </button>
              ))}
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setPage(1) }}
                className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#3b5844]"
              />
              <span className="text-xs text-gray-400">–</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setPage(1) }}
                className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#3b5844]"
              />
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-gray-400 hover:text-gray-600 underline"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {/* Table */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="h-3 w-32 animate-pulse rounded bg-gray-100" />
                <div className="flex-1 h-3 w-48 animate-pulse rounded bg-gray-100" />
                <div className="h-5 w-20 animate-pulse rounded-full bg-gray-100" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50 bg-gray-50/50">
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Order ID</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Customer</th>
                  <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Items</th>
                  <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-400">Total</th>
                  <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Payment</th>
                  <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Status</th>
                  <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-400">Date</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs font-semibold text-gray-700">
                        #{order.orderId}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 max-w-[180px] truncate">
                      {order.customerEmail}
                    </td>
                    <td className="px-5 py-3.5 text-center text-gray-500">
                      {order.items.reduce((s, i) => s + i.qty, 0)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-gray-800">
                      {formatCurrency(order.billing.total)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <PaymentBadge status={order.payment.status} />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLOR[order.status]}`}>
                        {STATUS_LABEL[order.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-gray-400 whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/orders/${order.orderId}`}
                        className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-400">
            Page {pagination.page} of {pagination.pages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={page === pagination.pages}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function PaymentBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    paid:     'bg-[#f0f5f1] text-[#3b5844]',
    pending:  'bg-amber-50 text-amber-700',
    failed:   'bg-red-50 text-red-500',
    refunded: 'bg-gray-100 text-gray-500',
  }
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-500'}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}
