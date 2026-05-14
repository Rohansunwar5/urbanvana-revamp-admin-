'use client'

import { useEffect, useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, ChevronDown, ChevronRight, X, Trash2, AlertTriangle, Layers } from 'lucide-react'
import { adminAttributesApi, Attribute } from '@/services/admin-catalog.api'

const field =
  'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/15'
const label = 'block mb-1.5 text-xs font-medium text-gray-600'
const err = 'mt-1 text-xs text-red-500'

// ── New Attribute slide-over ──────────────────────────────────────────────────

interface AttributeFormValues {
  name: string
  slug: string
  unit: string
}

function AttributeSlideOver({
  open,
  submitting,
  onClose,
  onSubmit,
}: {
  open: boolean
  submitting: boolean
  onClose: () => void
  onSubmit: (values: AttributeFormValues) => Promise<void>
}) {
  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<AttributeFormValues>({ defaultValues: { name: '', slug: '', unit: '' } })

  useEffect(() => { if (open) reset({ name: '', slug: '', unit: '' }) }, [open, reset])

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="font-outfit text-lg font-semibold text-[#1b3829]">New Attribute</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <p className="text-xs text-gray-400">
              An attribute groups related options — e.g. <strong>Size</strong>, <strong>Thickness</strong>.
              Add individual values after creating it.
            </p>
            <div>
              <label className={label}>Name *</label>
              <input
                {...register('name', { required: 'Name is required' })}
                className={field}
                placeholder="e.g. Size"
              />
              {errors.name && <p className={err}>{errors.name.message}</p>}
            </div>
            <div>
              <label className={label}>Slug</label>
              <input {...register('slug')} className={field} placeholder="auto-generated if blank" />
            </div>
            <div>
              <label className={label}>Unit</label>
              <input {...register('unit')} className={field} placeholder="e.g. inch, cm (optional)" />
            </div>
          </div>
          <div className="border-t border-gray-100 px-6 py-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-lg bg-[#1b3829] py-2.5 text-sm font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Create Attribute'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

// ── Add Value inline form ─────────────────────────────────────────────────────

interface ValueFormValues {
  label: string
  slug: string
  displayOrder: number
}

function AddValueForm({
  attributeId,
  onAdded,
}: {
  attributeId: string
  onAdded: (attr: Attribute) => void
}) {
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formErr, setFormErr] = useState<string | null>(null)
  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<ValueFormValues>({ defaultValues: { label: '', slug: '', displayOrder: 0 } })

  const submit = async (values: ValueFormValues) => {
    setSubmitting(true)
    setFormErr(null)
    try {
      const res = await adminAttributesApi.addValue(attributeId, {
        label: values.label,
        slug: values.slug || undefined,
        displayOrder: Number(values.displayOrder),
      })
      onAdded(res.data.data)
      reset()
      setOpen(false)
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to add value.'
      setFormErr(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 px-3 py-1.5 text-xs text-gray-400 hover:border-[#3b5844] hover:text-[#3b5844] transition-colors"
      >
        <Plus size={12} />
        Add value
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="mt-3 rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3"
    >
      {formErr && <p className="text-xs text-red-500">{formErr}</p>}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={label}>Label *</label>
          <input
            {...register('label', { required: true })}
            className={field}
            placeholder="e.g. King"
          />
          {errors.label && <p className={err}>Required</p>}
        </div>
        <div>
          <label className={label}>Slug</label>
          <input {...register('slug')} className={field} placeholder="auto" />
        </div>
        <div>
          <label className={label}>Order</label>
          <input {...register('displayOrder')} type="number" className={field} placeholder="0" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-[#1b3829] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
        >
          {submitting ? 'Saving…' : 'Save Value'}
        </button>
        <button
          type="button"
          onClick={() => { setOpen(false); setFormErr(null); reset() }}
          className="rounded-lg border border-gray-200 px-4 py-1.5 text-xs text-gray-500 hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

// ── Attribute row (expandable) ────────────────────────────────────────────────

function AttributeRow({
  attribute,
  onUpdated,
  onDeleted,
}: {
  attribute: Attribute
  onUpdated: (attr: Attribute) => void
  onDeleted: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [deletingValueId, setDeletingValueId] = useState<string | null>(null)
  const [deletingAttr, setDeletingAttr] = useState(false)
  const [confirmDeleteAttr, setConfirmDeleteAttr] = useState(false)

  const handleDeleteValue = async (valueId: string) => {
    if (!confirm('Remove this value? Variants using it will keep their existing data.')) return
    setDeletingValueId(valueId)
    try {
      const res = await adminAttributesApi.deleteValue(attribute._id, valueId)
      const updated = res.data?.data ?? res.data
      onUpdated(updated)
    } catch {
      alert('Failed to delete value.')
    } finally {
      setDeletingValueId(null)
    }
  }

  const handleDeleteAttribute = async () => {
    setDeletingAttr(true)
    try {
      await adminAttributesApi.delete(attribute._id)
      onDeleted(attribute._id)
    } catch {
      alert('Failed to delete attribute. It may be in use by existing variants.')
    } finally {
      setDeletingAttr(false)
      setConfirmDeleteAttr(false)
    }
  }

  return (
    <>
      <div className="border-b border-gray-50 last:border-0">
        <div className="flex items-center gap-2 px-5 py-4 hover:bg-gray-50/60 transition-colors">
          <button
            onClick={() => setExpanded((e) => !e)}
            className="flex flex-1 items-center gap-3 text-left min-w-0"
          >
            <span className="text-gray-300">
              {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </span>
            <div className="flex-1 min-w-0">
              <span className="font-medium text-gray-900">{attribute.name}</span>
              {attribute.unit && (
                <span className="ml-2 text-xs text-gray-400">({attribute.unit})</span>
              )}
              <span className="ml-2 font-mono text-xs text-gray-400">{attribute.slug}</span>
            </div>
            <span className="text-xs text-gray-400 mr-2">
              {attribute.values.length} {attribute.values.length === 1 ? 'value' : 'values'}
            </span>
          </button>
          <button
            onClick={() => setConfirmDeleteAttr(true)}
            className="shrink-0 rounded-lg p-1.5 text-gray-300 hover:bg-red-50 hover:text-red-500 transition-colors"
            title="Delete attribute"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {expanded && (
          <div className="border-t border-gray-50 px-5 pb-4 pt-3 bg-gray-50/30">
            <div className="flex flex-wrap gap-2 mb-3">
              {attribute.values.length === 0 ? (
                <span className="text-xs text-gray-400">No values yet.</span>
              ) : (
                attribute.values
                  .slice()
                  .sort((a, b) => a.displayOrder - b.displayOrder)
                  .map((v) => (
                    <span
                      key={v._id}
                      className={`inline-flex items-center gap-1.5 rounded-full border pl-3 pr-1.5 py-1 text-xs font-medium ${
                        v.isActive
                          ? 'border-[#3b5844]/20 bg-[#f0f5f1] text-[#3b5844]'
                          : 'border-gray-200 bg-gray-100 text-gray-400'
                      }`}
                    >
                      {v.label}
                      <button
                        onClick={() => handleDeleteValue(v._id)}
                        disabled={deletingValueId === v._id}
                        className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-red-100 hover:text-red-500 disabled:opacity-40 transition-colors"
                        title="Remove value"
                      >
                        {deletingValueId === v._id ? (
                          <span className="text-[10px]">…</span>
                        ) : (
                          <X size={10} />
                        )}
                      </button>
                    </span>
                  ))
              )}
            </div>
            <AddValueForm attributeId={attribute._id} onAdded={onUpdated} />
          </div>
        )}
      </div>

      {/* Delete attribute confirm */}
      {confirmDeleteAttr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Delete attribute?</p>
                <p className="text-sm text-gray-500">All values will be removed. Existing variants won&apos;t be affected.</p>
              </div>
            </div>
            <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
              {attribute.name}
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmDeleteAttr(false)}
                className="flex-1 rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAttribute}
                disabled={deletingAttr}
                className="flex-1 rounded-lg bg-red-500 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
              >
                {deletingAttr ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AttributesPage() {
  const [attributes, setAttributes] = useState<Attribute[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [slideOpen, setSlideOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminAttributesApi.list()
      setAttributes(res.data.data)
    } catch {
      setError('Failed to load attributes.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (values: AttributeFormValues) => {
    setSubmitting(true)
    setFormError(null)
    try {
      const res = await adminAttributesApi.create({
        name: values.name,
        slug: values.slug || undefined,
        unit: values.unit || undefined,
      })
      setAttributes((prev) => [...prev, res.data.data])
      setSlideOpen(false)
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to create attribute.'
      setFormError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleValueAdded = (updated: Attribute) => {
    setAttributes((prev) => prev.map((a) => (a._id === updated._id ? updated : a)))
  }

  const handleAttributeDeleted = (id: string) => {
    setAttributes((prev) => prev.filter((a) => a._id !== id))
  }

  return (
    <>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Attributes</h1>
            <p className="mt-0.5 text-sm text-gray-400">
              Define variant options like Size, Thickness, Color — then add values to each.
            </p>
          </div>
          <button
            onClick={() => { setFormError(null); setSlideOpen(true) }}
            className="flex items-center gap-2 rounded-lg bg-[#1b3829] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3b5844]"
          >
            <Plus size={16} />
            New Attribute
          </button>
        </div>

        {formError && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{formError}</div>
        )}
        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
        )}

        <div className="rounded-xl border border-[#3b5844]/15 bg-[#f0f5f1] px-4 py-3 text-xs text-[#3b5844]">
          <strong>How it works:</strong> Create an attribute (e.g. <em>Size</em>), expand it and click
          &ldquo;Add value&rdquo; to add options like <em>Single</em>, <em>Double</em>, <em>King</em>.
          To remove a value, click the × on the chip. To delete an entire attribute, click the trash icon.
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="divide-y divide-gray-50">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-4 w-4 animate-pulse rounded bg-gray-100" />
                  <div className="h-3 w-32 animate-pulse rounded bg-gray-100" />
                  <div className="ml-auto h-3 w-16 animate-pulse rounded bg-gray-100" />
                </div>
              ))}
            </div>
          ) : attributes.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <Layers size={32} className="text-gray-200" />
              <p className="text-sm text-gray-400">No attributes yet.</p>
              <button
                onClick={() => setSlideOpen(true)}
                className="text-sm font-medium text-[#3b5844] hover:underline"
              >
                Create your first attribute →
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {attributes.map((attr) => (
                <AttributeRow
                  key={attr._id}
                  attribute={attr}
                  onUpdated={handleValueAdded}
                  onDeleted={handleAttributeDeleted}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <AttributeSlideOver
        open={slideOpen}
        submitting={submitting}
        onClose={() => setSlideOpen(false)}
        onSubmit={handleCreate}
      />
    </>
  )
}
