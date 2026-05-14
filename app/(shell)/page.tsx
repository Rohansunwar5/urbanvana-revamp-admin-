'use client'

import { useEffect, useState, useCallback } from 'react'
import { IndianRupee, ShoppingBag, TrendingUp, Package } from 'lucide-react'
import { adminAnalyticsApi, RevenueStats, TopProduct, OrdersByStatus } from '@/services/admin.api'
import KpiCard from '@/components/admin/dashboard/KpiCard'
import OrdersDonut from '@/components/admin/dashboard/OrdersDonut'
import TopProductsChart from '@/components/admin/dashboard/TopProductsChart'
import DateRangePicker from '@/components/admin/dashboard/DateRangePicker'

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

function today() {
  return new Date().toISOString().split('T')[0]
}

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

export default function AdminDashboard() {
  const [dateFrom, setDateFrom] = useState(daysAgo(30))
  const [dateTo, setDateTo] = useState(today())

  const [revenue, setRevenue] = useState<RevenueStats | null>(null)
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [ordersByStatus, setOrdersByStatus] = useState<OrdersByStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRevenue = useCallback(async (from: string, to: string) => {
    const res = await adminAnalyticsApi.revenue(from, to)
    setRevenue(res.data.data)
  }, [])

  const fetchAll = useCallback(
    async (from: string, to: string) => {
      setLoading(true)
      setError(null)
      try {
        const [, topRes, statusRes] = await Promise.all([
          fetchRevenue(from, to),
          adminAnalyticsApi.topProducts(5),
          adminAnalyticsApi.ordersByStatus(),
        ])
        setTopProducts(topRes.data.data)
        setOrdersByStatus(statusRes.data.data)
      } catch {
        setError('Failed to load analytics. Make sure the server is running.')
      } finally {
        setLoading(false)
      }
    },
    [fetchRevenue],
  )

  useEffect(() => {
    fetchAll(dateFrom, dateTo)
  }, [fetchAll, dateFrom, dateTo])

  const handleDateChange = (from: string, to: string) => {
    setDateFrom(from)
    setDateTo(to)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Dashboard</h1>
          <p className="mt-0.5 text-sm text-gray-400">Live store overview</p>
        </div>
        <DateRangePicker from={dateFrom} to={dateTo} onChange={handleDateChange} />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Total Revenue"
          value={loading ? '—' : formatCurrency(revenue?.totalRevenue ?? 0)}
          sub={`${dateFrom} → ${dateTo}`}
          icon={IndianRupee}
        />
        <KpiCard
          label="Orders"
          value={loading ? '—' : String(revenue?.orderCount ?? 0)}
          sub="Confirmed + delivered"
          icon={ShoppingBag}
        />
        <KpiCard
          label="Avg Order Value"
          value={loading ? '—' : formatCurrency(revenue?.avgOrderValue ?? 0)}
          icon={TrendingUp}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {loading ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <TopProductsChart data={topProducts} />
            <OrdersDonut data={ordersByStatus} />
          </>
        )}
      </div>

      {/* Top products table */}
      {!loading && topProducts.length > 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-50 px-5 py-4">
            <h3 className="font-outfit text-sm font-semibold text-gray-700">
              Top Products — Detail
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">
                    Product
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-400">
                    Units Sold
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-400">
                    Revenue
                  </th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, i) => (
                  <tr key={p._id} className={i % 2 === 0 ? '' : 'bg-gray-50/50'}>
                    <td className="px-5 py-3 font-medium text-gray-800">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f0f5f1] text-[10px] font-semibold text-[#3b5844]">
                          {i + 1}
                        </span>
                        {p.productName}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-gray-600">{p.totalQtySold}</td>
                    <td className="px-5 py-3 text-right font-medium text-gray-800">
                      {formatCurrency(p.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All-time orders by status quick view */}
      {!loading && ordersByStatus.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {ordersByStatus.map((s) => (
            <div
              key={s.status}
              className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm"
            >
              <p className="text-xs capitalize text-gray-400">{s.status}</p>
              <p className="mt-0.5 font-outfit text-xl font-semibold text-gray-900">
                {s.count}
              </p>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      )}
    </div>
  )
}

function ChartSkeleton() {
  return <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />
}
