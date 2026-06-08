'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { TopProduct } from '@/services/admin.api'

interface Props { data: TopProduct[] }

export default function TopProductsChart({ data }: Props) {
  const formatted = data.map((p) => ({
    name: p.productName.length > 18 ? p.productName.slice(0, 16) + '…' : p.productName,
    revenue: p.totalRevenue,
    units: p.totalQtySold,
  }))

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="font-outfit text-sm font-semibold text-gray-700 mb-4">Top Products - Revenue</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={formatted} layout="vertical" margin={{ left: 8, right: 16 }}>
          <XAxis
            type="number"
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            dataKey="name"
            type="category"
            width={110}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
            contentStyle={{ borderRadius: 8, border: '1px solid #f0f0f0', fontSize: 12 }}
          />
          <Bar dataKey="revenue" radius={[0, 4, 4, 0]} maxBarSize={20}>
            {formatted.map((_, i) => (
              <Cell key={i} fill={i === 0 ? '#1b3829' : '#3b5844'} fillOpacity={1 - i * 0.12} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
