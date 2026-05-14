'use client'

import { useEffect, useState, useCallback } from 'react'
import { AlertTriangle, RefreshCw, Plus, Minus, ExternalLink } from 'lucide-react'
import { adminInventoryApi, adminVariantsApi, LowStockVariant } from '@/services/admin-catalog.api'

function productName(v: LowStockVariant): string {
  if (typeof v.product === 'object' && v.product !== null) return v.product.name
  return '—'
}

function productSlug(v: LowStockVariant): string | null {
  if (typeof v.product === 'object' && v.product !== null) return v.product.slug
  return null
}

function StockAdjuster({
  variant,
  onAdjusted,
}: {
  variant: LowStockVariant
  onAdjusted: (id: string, newStock: number) => void
}) {
  const [delta, setDelta] = useState('')
  const [saving, setSaving] = useState(false)

  const apply = async () => {
    const d = parseInt(delta, 10)
    if (!d) return
    setSaving(true)
    try {
      const res = await adminVariantsApi.adjustStock(variant._id, d)
      const updated = res.data?.data ?? res.data
      onAdjusted(variant._id, updated.stock)
      setDelta('')
    } catch {
      alert('Failed to adjust stock.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => setDelta((v) => String((parseInt(v || '0') || 0) - 1))}
        className="rounded border border-gray-200 p-1 text-gray-500 hover:bg-gray-50"
      >
        <Minus size={11} />
      </button>
      <input
        type="number"
        value={delta}
        onChange={(e) => setDelta(e.target.value)}
        className="w-16 rounded border border-gray-200 px-1.5 py-1 text-center text-xs outline-none focus:border-[#3b5844]"
        placeholder="±0"
      />
      <button
        onClick={() => setDelta((v) => String((parseInt(v || '0') || 0) + 1))}
        className="rounded border border-gray-200 p-1 text-gray-500 hover:bg-gray-50"
      >
        <Plus size={11} />
      </button>
      <button
        onClick={apply}
        disabled={!delta || saving}
        className="rounded bg-[#1b3829] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#3b5844] disabled:opacity-50"
      >
        {saving ? '…' : 'Apply'}
      </button>
    </div>
  )
}

export default function InventoryPage() {
  const [variants, setVariants] = useState<LowStockVariant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    setError(null)
    try {
      const res = await adminInventoryApi.lowStock()
      const raw = res.data?.data ?? res.data
      setVariants(Array.isArray(raw) ? raw : [])
    } catch {
      setError('Failed to load low-stock variants.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleAdjusted = (id: string, newStock: number) => {
    setVariants((prev) =>
      prev.map((v) => (v._id === id ? { ...v, stock: newStock } : v)),
    )
  }

  const critical = variants.filter((v) => v.stock === 0)
  const low = variants.filter((v) => v.stock > 0 && v.stock <= 5)
  const moderate = variants.filter((v) => v.stock > 5)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Low Stock</h1>
          <p className="mt-0.5 text-sm text-gray-400">
            {loading ? 'Loading…' : `${variants.length} variant${variants.length !== 1 ? 's' : ''} need attention`}
          </p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {/* Summary strips */}
      {!loading && variants.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center">
            <p className="text-2xl font-bold text-red-600">{critical.length}</p>
            <p className="mt-0.5 text-xs font-medium text-red-500">Out of Stock</p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-center">
            <p className="text-2xl font-bold text-amber-600">{low.length}</p>
            <p className="mt-0.5 text-xs font-medium text-amber-500">Critical (1–5)</p>
          </div>
          <div className="rounded-xl border border-yellow-100 bg-yellow-50 px-4 py-3 text-center">
            <p className="text-2xl font-bold text-yellow-600">{moderate.length}</p>
            <p className="mt-0.5 text-xs font-medium text-yellow-600">Low (6–10)</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="h-3 w-48 animate-pulse rounded bg-gray-100" />
                <div className="ml-auto h-3 w-20 animate-pulse rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : variants.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f5f1]">
              <AlertTriangle size={22} className="text-[#3b5844]" />
            </div>
            <p className="text-sm font-medium text-gray-700">All variants are well stocked</p>
            <p className="text-xs text-gray-400">Variants with stock below 10 will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50 bg-gray-50/50">
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Product</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">SKU</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Variant</th>
                  <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Stock</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Adjust</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {variants.map((v) => {
                  const isOut = v.stock === 0
                  const isCritical = v.stock > 0 && v.stock <= 5
                  const slug = productSlug(v)
                  return (
                    <tr key={v._id} className={`transition-colors ${isOut ? 'bg-red-50/40 hover:bg-red-50/60' : 'hover:bg-gray-50/50'}`}>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-900">{productName(v)}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{v.sku}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {v.attributes.map((a) => (
                            <span
                              key={a.attributeId}
                              className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                            >
                              {a.attributeName}: {a.valueLabel}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`inline-block min-w-[2rem] rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            isOut
                              ? 'bg-red-100 text-red-600'
                              : isCritical
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {v.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <StockAdjuster variant={v} onAdjusted={handleAdjusted} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {slug && (
                          <a
                            href={`/products/${slug}`}
                            className="inline-flex items-center gap-1 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-[#1b3829]"
                            title="Edit product"
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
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
  )
}
