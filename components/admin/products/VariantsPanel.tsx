'use client'

import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Plus, Pencil, Trash2, Zap, X, ChevronDown, ChevronUp,
  AlertTriangle, Image as ImageIcon, Package,
} from 'lucide-react'
import Link from 'next/link'
import {
  adminVariantsApi,
  adminAttributesApi,
  Attribute,
  ProductVariant,
} from '@/services/admin-catalog.api'
import ImageUploader from '@/components/admin/ImageUploader'
import VideoUploader from '@/components/admin/VideoUploader'

// ── shared styles ─────────────────────────────────────────────────────────────
const field = 'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/15'
const lbl = 'block mb-1.5 text-xs font-medium text-gray-600'

function apiErr(e: unknown) {
  return (
    (e as { response?: { data?: { errors?: { message: string }[] } } })
      ?.response?.data?.errors?.[0]?.message ?? 'Something went wrong.'
  )
}

// ── Single-variant creation form ──────────────────────────────────────────────
interface SingleFormValues {
  sku: string
  price: number
  originalPrice: number
  stock: number
}

function SingleVariantForm({
  productId,
  attributes,
  onCreated,
  onCancel,
}: {
  productId: string
  attributes: Attribute[]
  onCreated: (v: ProductVariant) => void
  onCancel: () => void
}) {
  const [selected, setSelected] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<SingleFormValues>({
    defaultValues: { sku: '', price: 0, originalPrice: 0, stock: 0 },
  })

  const toggle = (attrId: string, valueId: string) =>
    setSelected((prev) => ({ ...prev, [attrId]: prev[attrId] === valueId ? '' : valueId }))

  const submit = async (values: SingleFormValues) => {
    setError(null)
    const attrs = Object.entries(selected)
      .filter(([, v]) => v)
      .map(([attributeId, valueId]) => ({ attributeId, valueId }))
    try {
      const res = await adminVariantsApi.create(productId, {
        sku: values.sku || undefined,
        price: Number(values.price),
        originalPrice: Number(values.originalPrice) || undefined,
        stock: Number(values.stock),
        attributes: attrs,
      })
      onCreated(res.data.data)
    } catch (e) {
      setError(apiErr(e))
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-4">
      <p className="text-xs font-semibold text-gray-600">Single Variant</p>

      {/* Attribute selectors */}
      {attributes.length > 0 ? (
        <div className="space-y-3">
          {attributes.map((attr) => (
            <div key={attr._id}>
              <p className="text-xs font-medium text-gray-500 mb-1.5">
                {attr.name}{attr.unit ? ` (${attr.unit})` : ''}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {attr.values.filter((v) => v.isActive).map((v) => (
                  <button
                    key={v._id}
                    type="button"
                    onClick={() => toggle(attr._id, v._id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
                      selected[attr._id] === v._id
                        ? 'border-[#1b3829] bg-[#1b3829] text-white'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-[#3b5844]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
          No attributes set up yet.{' '}
          <Link href="/attributes" className="underline font-medium">Create attributes</Link>{' '}
          to use them here, or create a variant without attributes.
        </p>
      )}

      {/* Pricing + stock */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className={lbl}>SKU</label>
          <input {...register('sku')} className={field} placeholder="Auto" />
        </div>
        <div>
          <label className={lbl}>Sale Price (₹) *</label>
          <input {...register('price', { required: true, min: 1 })} type="number" step="0.01" className={field} placeholder="0" />
        </div>
        <div>
          <label className={lbl}>MRP (₹)</label>
          <input {...register('originalPrice')} type="number" step="0.01" className={field} placeholder="0" />
        </div>
        <div>
          <label className={lbl}>Stock</label>
          <input {...register('stock')} type="number" min="0" className={field} placeholder="0" />
        </div>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-[#1b3829] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
        >
          {isSubmitting ? 'Creating…' : 'Create Variant'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-200 px-4 py-2 text-xs text-gray-500 hover:bg-white"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

// ── Bulk create form ──────────────────────────────────────────────────────────
interface BulkFormValues {
  defaultPrice: number
  defaultOriginalPrice: number
  defaultStock: number
}

function BulkCreateForm({
  productId,
  attributes,
  onCreated,
  onCancel,
}: {
  productId: string
  attributes: Attribute[]
  onCreated: (variants: ProductVariant[], created: number, skipped: number) => void
  onCancel: () => void
}) {
  const [selected, setSelected] = useState<Record<string, Set<string>>>({})
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<BulkFormValues>({
    defaultValues: { defaultPrice: 0, defaultOriginalPrice: 0, defaultStock: 0 },
  })

  const toggle = (attrId: string, valueId: string) => {
    setSelected((prev) => {
      const next = new Set(prev[attrId] ?? [])
      next.has(valueId) ? next.delete(valueId) : next.add(valueId)
      return { ...prev, [attrId]: next }
    })
  }

  const totalCombinations = Object.values(selected).reduce(
    (acc, set) => (set.size > 0 ? acc * set.size : acc),
    Object.values(selected).some((s) => s.size > 0) ? 1 : 0,
  )

  const submit = async (values: BulkFormValues) => {
    setError(null)
    const attrs = Object.entries(selected)
      .filter(([, set]) => set.size > 0)
      .map(([attributeId, set]) => ({ attributeId, valueIds: Array.from(set) }))

    if (!attrs.length) {
      setError('Select at least one attribute value.')
      return
    }

    try {
      const res = await adminVariantsApi.bulkCreate(productId, {
        attributes: attrs,
        defaultPrice: Number(values.defaultPrice),
        defaultOriginalPrice: Number(values.defaultOriginalPrice),
        defaultStock: Number(values.defaultStock),
      })
      onCreated(res.data.data.variants, res.data.data.created, res.data.data.skipped)
    } catch (e) {
      setError(apiErr(e))
    }
  }

  if (!attributes.length) {
    return (
      <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
        <div className="flex items-start gap-2">
          <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="text-xs text-amber-700">
            Bulk create requires attributes.{' '}
            <Link href="/attributes" className="underline font-medium">Set up attributes</Link>{' '}
            first, then come back here.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-4">
      <p className="text-xs font-semibold text-gray-600">Bulk Create</p>

      {/* Attribute checkboxes */}
      <div className="space-y-3">
        {attributes.map((attr) => (
          <div key={attr._id}>
            <p className="text-xs font-medium text-gray-500 mb-1.5">
              {attr.name}{attr.unit ? ` (${attr.unit})` : ''}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {attr.values.filter((v) => v.isActive).map((v) => {
                const checked = selected[attr._id]?.has(v._id) ?? false
                return (
                  <button
                    key={v._id}
                    type="button"
                    onClick={() => toggle(attr._id, v._id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
                      checked
                        ? 'border-[#1b3829] bg-[#1b3829] text-white'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-[#3b5844]'
                    }`}
                  >
                    {v.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {totalCombinations > 0 && (
        <p className="text-xs font-medium text-[#3b5844] bg-[#f0f5f1] rounded-lg px-3 py-2">
          {totalCombinations} variant{totalCombinations !== 1 ? 's' : ''} will be created
        </p>
      )}

      {/* Default pricing */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={lbl}>Default Sale Price (₹) *</label>
          <input {...register('defaultPrice', { required: true, min: 1 })} type="number" step="0.01" className={field} placeholder="0" />
        </div>
        <div>
          <label className={lbl}>Default MRP (₹) *</label>
          <input {...register('defaultOriginalPrice', { required: true, min: 1 })} type="number" step="0.01" className={field} placeholder="0" />
        </div>
        <div>
          <label className={lbl}>Default Stock</label>
          <input {...register('defaultStock')} type="number" min="0" className={field} placeholder="0" />
        </div>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting || totalCombinations === 0}
          className="rounded-lg bg-[#1b3829] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
        >
          {isSubmitting ? 'Creating…' : `Create ${totalCombinations || ''} Variant${totalCombinations !== 1 ? 's' : ''}`}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-200 px-4 py-2 text-xs text-gray-500 hover:bg-white"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

// ── Variant row ───────────────────────────────────────────────────────────────
interface PriceEditValues { sku: string; price: number; originalPrice: number }
interface StockDeltaValues { delta: number }
interface FlashValues { discountedPrice: number; endsAt: string }

function VariantRow({
  variant,
  onUpdate,
  onDelete,
  variantVideos,
  setVariantVideos,
}: {
  variant: ProductVariant
  onUpdate: (v: ProductVariant) => void
  onDelete: (id: string) => void
  variantVideos: Record<string, string[]>
  setVariantVideos: React.Dispatch<React.SetStateAction<Record<string, string[]>>>
}) {
  const [expanded, setExpanded] = useState(false)
  const [editingPrice, setEditingPrice] = useState(false)
  const [variantImages, setVariantImages] = useState<string[]>(variant.images ?? [])
  const [savingImages, setSavingImages] = useState(false)
  const [flashOpen, setFlashOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [togglingActive, setTogglingActive] = useState(false)
  const [stockError, setStockError] = useState<string | null>(null)
  const [priceError, setPriceError] = useState<string | null>(null)
  const [flashError, setFlashError] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)

  const priceForm = useForm<PriceEditValues>({
    defaultValues: { sku: variant.sku, price: variant.price, originalPrice: variant.originalPrice ?? 0 },
  })
  const stockForm = useForm<StockDeltaValues>({ defaultValues: { delta: 0 } })
  const flashForm = useForm<FlashValues>({ defaultValues: { discountedPrice: 0, endsAt: '' } })

  const discount =
    variant.originalPrice && variant.originalPrice > variant.price
      ? Math.round(((variant.originalPrice - variant.price) / variant.originalPrice) * 100)
      : 0

  const flashActive =
    variant.flashSalePrice !== null &&
    variant.flashSaleEndsAt !== null &&
    new Date(variant.flashSaleEndsAt) > new Date()

  const handleToggleActive = async () => {
    setTogglingActive(true)
    try {
      const res = await adminVariantsApi.update(variant._id, { isActive: !variant.isActive })
      onUpdate(res.data.data)
    } catch { /* silent */ }
    finally { setTogglingActive(false) }
  }

  const handleSavePrice = async (values: PriceEditValues) => {
    setPriceError(null)
    try {
      const res = await adminVariantsApi.update(variant._id, {
        sku: values.sku || undefined,
        price: Number(values.price),
        originalPrice: Number(values.originalPrice) || undefined,
      })
      onUpdate(res.data.data)
      setEditingPrice(false)
    } catch (e) { setPriceError(apiErr(e)) }
  }

  const handleAdjustStock = async (values: StockDeltaValues) => {
    setStockError(null)
    const delta = Number(values.delta)
    if (!delta) { setStockError('Enter a non-zero delta.'); return }
    try {
      const res = await adminVariantsApi.adjustStock(variant._id, delta)
      onUpdate(res.data.data)
      stockForm.reset({ delta: 0 })
    } catch (e) { setStockError(apiErr(e)) }
  }

  const handleSaveImages = async () => {
    setSavingImages(true)
    setImageError(null)
    try {
      const res = await adminVariantsApi.update(variant._id, { images: variantImages })
      onUpdate(res.data.data)
    } catch (e) { setImageError(apiErr(e)) }
    finally { setSavingImages(false) }
  }

  const handleSetFlash = async (values: FlashValues) => {
    setFlashError(null)
    try {
      const res = await adminVariantsApi.setFlashSale(variant._id, {
        discountedPrice: Number(values.discountedPrice),
        endsAt: new Date(values.endsAt).toISOString(),
      })
      onUpdate(res.data.data)
      setFlashOpen(false)
      flashForm.reset()
    } catch (e) { setFlashError(apiErr(e)) }
  }

  const handleClearFlash = async () => {
    setFlashError(null)
    try {
      const res = await adminVariantsApi.setFlashSale(variant._id, null)
      onUpdate(res.data.data)
      setFlashOpen(false)
    } catch (e) { setFlashError(apiErr(e)) }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this variant? This cannot be undone.')) return
    setDeleting(true)
    try {
      await adminVariantsApi.delete(variant._id)
      onDelete(variant._id)
    } catch { alert('Failed to delete variant.') }
    finally { setDeleting(false) }
  }

  return (
    <div className="border-b border-gray-50 last:border-0">
      {/* Row header */}
      <div
        className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-gray-50/60 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span className="font-mono text-xs text-gray-400">{variant.sku}</span>
            {flashActive && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                <Zap size={9} /> Flash
              </span>
            )}
            {!variant.isActive && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-400">Inactive</span>
            )}
          </div>
          <div className="flex flex-wrap gap-1 mb-1">
            {variant.attributes.map((a) => (
              <span key={a.attributeId} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                {a.attributeName}: {a.valueLabel}
              </span>
            ))}
          </div>
          <div className="flex items-baseline gap-2 text-sm">
            <span className="font-semibold text-gray-900">₹{variant.price.toLocaleString('en-IN')}</span>
            {variant.originalPrice > variant.price && (
              <span className="text-xs text-gray-400 line-through">₹{variant.originalPrice.toLocaleString('en-IN')}</span>
            )}
            {discount > 0 && (
              <span className="text-xs font-medium text-emerald-600">{discount}% off</span>
            )}
            {flashActive && (
              <span className="text-xs font-bold text-amber-600">
                Flash: ₹{variant.flashSalePrice!.toLocaleString('en-IN')}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-1">· Stock: {variant.stock}</span>
          </div>
        </div>
        <div className="shrink-0 text-gray-300">
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </div>
      </div>

      {/* Expanded sections */}
      {expanded && (
        <div className="px-5 pb-5 space-y-4">

          {/* ── Pricing ─────────────────────────── */}
          <div className="rounded-xl border border-gray-100 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pricing & SKU</p>
              {!editingPrice && (
                <button
                  type="button"
                  onClick={() => {
                    priceForm.reset({ sku: variant.sku, price: variant.price, originalPrice: variant.originalPrice ?? 0 })
                    setEditingPrice(true)
                    setPriceError(null)
                  }}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-[#1b3829]"
                >
                  <Pencil size={11} /> Edit
                </button>
              )}
            </div>

            {editingPrice ? (
              <form onSubmit={priceForm.handleSubmit(handleSavePrice)} className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={lbl}>SKU</label>
                    <input {...priceForm.register('sku')} className={field} />
                  </div>
                  <div>
                    <label className={lbl}>Sale Price (₹) *</label>
                    <input {...priceForm.register('price', { required: true, min: 1 })} type="number" step="0.01" className={field} />
                  </div>
                  <div>
                    <label className={lbl}>MRP (₹)</label>
                    <input {...priceForm.register('originalPrice')} type="number" step="0.01" className={field} />
                  </div>
                </div>
                {priceError && <p className="text-xs text-red-500">{priceError}</p>}
                <div className="flex gap-2">
                  <button type="submit" disabled={priceForm.formState.isSubmitting} className="rounded-lg bg-[#1b3829] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60">
                    {priceForm.formState.isSubmitting ? 'Saving…' : 'Save'}
                  </button>
                  <button type="button" onClick={() => setEditingPrice(false)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50">Cancel</button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Sale Price</p>
                  <p className="font-semibold text-gray-900">₹{variant.price.toLocaleString('en-IN')}</p>
                </div>
                {variant.originalPrice > variant.price && (
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">MRP</p>
                    <p className="text-gray-500 line-through">₹{variant.originalPrice.toLocaleString('en-IN')}</p>
                  </div>
                )}
                {discount > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Discount</p>
                    <p className="font-medium text-emerald-600">{discount}%</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">SKU</p>
                  <p className="font-mono text-xs text-gray-600">{variant.sku}</p>
                </div>
              </div>
            )}
          </div>

          {/* ── Status & Stock ───────────────────── */}
          <div className="rounded-xl border border-gray-100 bg-white p-4 space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status & Stock</p>
            <div className="flex flex-wrap items-start gap-6">
              {/* Toggle */}
              <div>
                <p className="text-xs text-gray-400 mb-2">Visibility</p>
                <button
                  type="button"
                  onClick={handleToggleActive}
                  disabled={togglingActive}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                    variant.isActive
                      ? 'bg-[#f0f5f1] text-[#3b5844] hover:bg-[#e4ede6]'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${variant.isActive ? 'bg-[#3b5844]' : 'bg-gray-400'}`} />
                  {variant.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>

              {/* Stock delta */}
              <div className="flex-1 min-w-[200px]">
                <p className="text-xs text-gray-400 mb-2">Adjust Stock <span className="text-gray-600 font-medium">(current: {variant.stock})</span></p>
                <form onSubmit={stockForm.handleSubmit(handleAdjustStock)} className="flex gap-2">
                  <input
                    {...stockForm.register('delta', { valueAsNumber: true })}
                    type="number"
                    placeholder="+50 or -3"
                    className="w-32 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/15"
                  />
                  <button
                    type="submit"
                    disabled={stockForm.formState.isSubmitting}
                    className="rounded-lg bg-[#1b3829] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
                  >
                    Apply
                  </button>
                </form>
                {stockError && <p className="mt-1 text-xs text-red-500">{stockError}</p>}
              </div>
            </div>
          </div>

          {/* ── Variant Images ───────────────────── */}
          <div className="rounded-xl border border-gray-100 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Variant Images</p>
              <span className="text-xs text-gray-400">Up to 4 · uses product images if empty</span>
            </div>
            <ImageUploader
              images={variantImages}
              onChange={setVariantImages}
              folder="variants"
              maxImages={4}
              label=""
            />
            <VideoUploader
              videos={variantVideos[variant._id] ?? []}
              onChange={async (vids) => {
                setVariantVideos((prev) => ({ ...prev, [variant._id]: vids }))
                try {
                  await adminVariantsApi.update(variant._id, { videos: vids })
                } catch {
                  setVariantVideos((prev) => ({ ...prev, [variant._id]: variant.videos ?? [] }))
                }
              }}
              folder="variants-videos"
              maxVideos={1}
              label="Variant Video"
            />
            {imageError && <p className="text-xs text-red-500">{imageError}</p>}
            <button
              type="button"
              onClick={handleSaveImages}
              disabled={savingImages}
              className="flex items-center gap-1.5 rounded-lg bg-[#1b3829] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
            >
              <ImageIcon size={12} />
              {savingImages ? 'Saving…' : 'Save Images'}
            </button>
          </div>

          {/* ── Flash Sale ───────────────────────── */}
          <div className="rounded-xl border border-gray-100 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Flash Sale</p>
              {!flashOpen && (
                <button
                  type="button"
                  onClick={() => { setFlashOpen(true); setFlashError(null) }}
                  className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700"
                >
                  <Zap size={11} />
                  {flashActive ? 'Edit' : '+ Set flash sale'}
                </button>
              )}
            </div>

            {flashActive && !flashOpen && (
              <div className="flex items-center gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Flash Price</p>
                  <p className="font-bold text-amber-600">₹{variant.flashSalePrice!.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Ends</p>
                  <p className="text-xs text-gray-600">{new Date(variant.flashSaleEndsAt!).toLocaleString()}</p>
                </div>
                <button
                  type="button"
                  onClick={handleClearFlash}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-50"
                >
                  <X size={10} /> Clear
                </button>
              </div>
            )}

            {!flashActive && !flashOpen && (
              <p className="text-xs text-gray-400">No active flash sale.</p>
            )}

            {flashOpen && (
              <form onSubmit={flashForm.handleSubmit(handleSetFlash)} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={lbl}>Flash Price (₹) *</label>
                    <input
                      {...flashForm.register('discountedPrice', { required: true, min: 1 })}
                      type="number"
                      step="0.01"
                      className={field}
                      placeholder="Must be less than sale price"
                    />
                  </div>
                  <div>
                    <label className={lbl}>Ends at *</label>
                    <input
                      {...flashForm.register('endsAt', { required: true })}
                      type="datetime-local"
                      className={field}
                    />
                  </div>
                </div>
                {flashError && <p className="text-xs text-red-500">{flashError}</p>}
                <div className="flex gap-2">
                  <button type="submit" disabled={flashForm.formState.isSubmitting} className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60">
                    {flashForm.formState.isSubmitting ? 'Setting…' : 'Set'}
                  </button>
                  {flashActive && (
                    <button type="button" onClick={handleClearFlash} className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50">
                      <X size={11} /> Clear
                    </button>
                  )}
                  <button type="button" onClick={() => setFlashOpen(false)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* ── Delete ───────────────────────────── */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 disabled:opacity-60"
            >
              <Trash2 size={12} />
              {deleting ? 'Deleting…' : 'Delete variant'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main panel ────────────────────────────────────────────────────────────────
type CreationMode = 'none' | 'single' | 'bulk'

interface Props {
  productId: string
  variants: ProductVariant[]
  onChange: (variants: ProductVariant[]) => void
}

export default function VariantsPanel({ productId, variants, onChange }: Props) {
  const [attributes, setAttributes] = useState<Attribute[]>([])
  const [loadingAttrs, setLoadingAttrs] = useState(true)
  const [mode, setMode] = useState<CreationMode>('none')
  const [bulkMessage, setBulkMessage] = useState<string | null>(null)
  const [variantVideos, setVariantVideos] = useState<Record<string, string[]>>(
    () => Object.fromEntries(variants.map((v) => [v._id, v.videos ?? []]))
  )

  useEffect(() => {
    setVariantVideos(Object.fromEntries(variants.map((v) => [v._id, v.videos ?? []])))
  }, [variants])

  useEffect(() => {
    adminAttributesApi.list()
      .then((r) => setAttributes(r.data.data))
      .catch(() => {})
      .finally(() => setLoadingAttrs(false))
  }, [])

  const handleCreated = (v: ProductVariant) => {
    onChange([...variants, v])
    setMode('none')
  }

  const handleBulkCreated = (newVariants: ProductVariant[], created: number, skipped: number) => {
    onChange([...variants, ...newVariants])
    setMode('none')
    setBulkMessage(
      skipped > 0
        ? `Created ${created} variant${created !== 1 ? 's' : ''}. Skipped ${skipped} duplicate${skipped !== 1 ? 's' : ''}.`
        : `Created ${created} variant${created !== 1 ? 's' : ''}.`,
    )
    setTimeout(() => setBulkMessage(null), 5000)
  }

  const handleUpdate = (updated: ProductVariant) =>
    onChange(variants.map((v) => (v._id === updated._id ? updated : v)))

  const handleDelete = (id: string) =>
    onChange(variants.filter((v) => v._id !== id))

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">
          {variants.length} variant{variants.length !== 1 ? 's' : ''}
        </p>
        {mode === 'none' && (
          <div className="flex gap-2">
            <button
              onClick={() => setMode('bulk')}
              className="flex items-center gap-1.5 rounded-lg border border-[#1b3829] px-3 py-2 text-xs font-semibold text-[#1b3829] hover:bg-[#f0f5f1]"
            >
              <Package size={13} />
              Bulk Create
            </button>
            <button
              onClick={() => setMode('single')}
              className="flex items-center gap-1.5 rounded-lg bg-[#1b3829] px-3 py-2 text-xs font-semibold text-white hover:bg-[#3b5844]"
            >
              <Plus size={13} />
              Single Variant
            </button>
          </div>
        )}
      </div>

      {bulkMessage && (
        <div className="rounded-xl bg-[#f0f5f1] px-4 py-3 text-sm font-medium text-[#3b5844]">
          {bulkMessage}
        </div>
      )}

      {/* Attribute loading skeleton */}
      {loadingAttrs && mode !== 'none' && (
        <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
      )}

      {/* Creation forms */}
      {!loadingAttrs && mode === 'single' && (
        <SingleVariantForm
          productId={productId}
          attributes={attributes}
          onCreated={handleCreated}
          onCancel={() => setMode('none')}
        />
      )}
      {!loadingAttrs && mode === 'bulk' && (
        <BulkCreateForm
          productId={productId}
          attributes={attributes}
          onCreated={handleBulkCreated}
          onCancel={() => setMode('none')}
        />
      )}

      {/* Variant list */}
      {variants.length === 0 && mode === 'none' ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-12 text-center">
          <p className="text-sm text-gray-400">No variants yet.</p>
          <p className="mt-1 text-xs text-gray-300">Use Bulk Create (recommended) or Single Variant above.</p>
        </div>
      ) : variants.length > 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {variants.map((v) => (
            <VariantRow
              key={v._id}
              variant={v}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              variantVideos={variantVideos}
              setVariantVideos={setVariantVideos}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
