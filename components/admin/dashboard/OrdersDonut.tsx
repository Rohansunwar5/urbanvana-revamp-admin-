'use client'

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { OrdersByStatus } from '@/services/admin.api'

const COLORS = ['#1b3829', '#3b5844', '#6b8f74', '#a3c4ab', '#d4e8d8', '#f0a500', '#e05252']

interface Props { data: OrdersByStatus[] }

export default function OrdersDonut({ data }: Props) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="font-outfit text-sm font-semibold text-gray-700 mb-4">Orders by Status</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={3}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [value, String(name)]}
            contentStyle={{ borderRadius: 8, border: '1px solid #f0f0f0', fontSize: 12 }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => <span className="text-xs capitalize text-gray-600">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
