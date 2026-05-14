'use client'

interface Props {
  from: string
  to: string
  onChange: (from: string, to: string) => void
}

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

const today = () => new Date().toISOString().split('T')[0]

const PRESETS = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
]

export default function DateRangePicker({ from, to, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PRESETS.map(({ label, days }) => (
        <button
          key={label}
          onClick={() => onChange(daysAgo(days), today())}
          className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          {label}
        </button>
      ))}
      <input
        type="date"
        value={from}
        max={to || today()}
        onChange={(e) => onChange(e.target.value, to)}
        className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#3b5844]"
      />
      <span className="text-xs text-gray-400">–</span>
      <input
        type="date"
        value={to}
        min={from}
        max={today()}
        onChange={(e) => onChange(from, e.target.value)}
        className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#3b5844]"
      />
    </div>
  )
}
