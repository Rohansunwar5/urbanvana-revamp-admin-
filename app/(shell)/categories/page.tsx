'use client'

import { useEffect, useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Pencil, X, Trash2, AlertTriangle, FolderOpen } from 'lucide-react'
import { adminCategoriesApi, adminAttributesApi, Attribute, Category } from '@/services/admin-catalog.api'
import ImageUploader from '@/components/admin/ImageUploader'

interface CategoryFormValues {
  name: string
  slug: string
  description: string
  displayOrder: number
  isActive: boolean
}

function SlideOver({
  open,
  category,
  submitting,
  onClose,
  onSubmit,
}: {
  open: boolean
  category: Category | null
  submitting: boolean
  onClose: () => void
  onSubmit: (values: CategoryFormValues, image: string, selectedAttrIds: string[], isEdit: boolean) => Promise<void>
}) {
  const isEdit = !!category
  const [image, setImage] = useState<string>('')
  const [allAttributes, setAllAttributes] = useState<Attribute[]>([])
  const [selectedAttrIds, setSelectedAttrIds] = useState<string[]>([])

  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<CategoryFormValues>({
      defaultValues: { name: '', slug: '', description: '', displayOrder: 0, isActive: true },
    })

  // Load all attributes once
  useEffect(() => {
    adminAttributesApi.list().then((res) => {
      setAllAttributes(res.data.data ?? [])
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        slug: category.slug,
        description: category.description,
        displayOrder: category.displayOrder,
        isActive: category.isActive,
      })
      setImage(category.image ?? '')
      setSelectedAttrIds((category.attributes ?? []).map((a) => a.attributeId))
    } else {
      reset({ name: '', slug: '', description: '', displayOrder: 0, isActive: true })
      setImage('')
      setSelectedAttrIds([])
    }
  }, [category, reset])

  function toggleAttr(id: string) {
    setSelectedAttrIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  if (!open) return null

  const field =
    'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/15'
  const label = 'block mb-1.5 text-xs font-medium text-gray-600'
  const err = 'mt-1 text-xs text-red-500'

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="font-outfit text-lg font-semibold text-[#1b3829]">
            {isEdit ? `Edit — ${category!.name}` : 'New Category'}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit((v) => onSubmit(v, image, selectedAttrIds, isEdit))}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {/* Category image */}
            <ImageUploader
              images={image ? [image] : []}
              onChange={(imgs) => setImage(imgs[0] ?? '')}
              folder="categories"
              maxImages={1}
              label="Category Image"
            />

            <div>
              <label className={label}>Name *</label>
              <input
                {...register('name', { required: 'Name is required' })}
                className={field}
                placeholder="e.g. Mattresses"
              />
              {errors.name && <p className={err}>{errors.name.message}</p>}
            </div>

            <div>
              <label className={label}>Slug</label>
              <input
                {...register('slug')}
                className={field}
                placeholder="auto-generated if blank (create only)"
                disabled={isEdit}
              />
              {isEdit && (
                <p className="mt-1 text-xs text-gray-400">Slug cannot be changed after creation.</p>
              )}
            </div>

            <div>
              <label className={label}>Description</label>
              <textarea
                {...register('description')}
                rows={3}
                className={field}
                placeholder="Short description…"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Display order</label>
                <input
                  {...register('displayOrder', { min: 0 })}
                  type="number"
                  className={field}
                  placeholder="0"
                />
              </div>
              <div className="flex flex-col justify-center">
                <label className="flex items-center gap-3 cursor-pointer mt-3">
                  <input
                    type="checkbox"
                    {...register('isActive')}
                    className="h-4 w-4 rounded accent-[#3b5844]"
                  />
                  <span className="text-sm font-medium text-gray-700">Active</span>
                </label>
              </div>
            </div>

            {/* Attribute assignment */}
            <div>
              <p className="block mb-2 text-xs font-medium text-gray-600">
                Filter Attributes
                <span className="ml-1.5 text-gray-400 font-normal">(shown as filters on this category's PLP)</span>
              </p>
              {allAttributes.length === 0 ? (
                <p className="text-xs text-gray-400">No attributes found. Create some in the Attributes page first.</p>
              ) : (
                <div className="rounded-lg border border-gray-200 divide-y divide-gray-100 overflow-hidden">
                  {allAttributes.map((attr) => {
                    const checked = selectedAttrIds.includes(attr._id)
                    return (
                      <label
                        key={attr._id}
                        className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAttr(attr._id)}
                          className="h-4 w-4 rounded accent-[#3b5844] flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-gray-800">{attr.name}</span>
                          {attr.unit && (
                            <span className="ml-1.5 text-xs text-gray-400">({attr.unit})</span>
                          )}
                        </div>
                        {checked && (
                          <span className="text-[10px] font-semibold text-[#3b5844] bg-[#f0f5f1] px-2 py-0.5 rounded-full flex-shrink-0">
                            #{selectedAttrIds.indexOf(attr._id) + 1}
                          </span>
                        )}
                      </label>
                    )
                  })}
                </div>
              )}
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
              {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [slideOpen, setSlideOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminCategoriesApi.list()
      setCategories(res.data.data)
    } catch {
      setError('Failed to load categories.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setFormError(null); setSlideOpen(true) }
  const openEdit = (c: Category) => { setEditing(c); setFormError(null); setSlideOpen(true) }
  const closeSlide = () => { setSlideOpen(false); setEditing(null) }

  const handleDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await adminCategoriesApi.delete(confirmDelete._id)
      setCategories((prev) => prev.filter((c) => c._id !== confirmDelete._id))
      setConfirmDelete(null)
    } catch {
      setError('Failed to delete category. It may have products assigned to it.')
    } finally {
      setDeleting(false)
    }
  }

  const handleSubmit = async (values: CategoryFormValues, image: string, selectedAttrIds: string[], isEdit: boolean) => {
    setSubmitting(true)
    setFormError(null)
    const attributes = selectedAttrIds.map((attributeId, i) => ({ attributeId, displayOrder: i + 1 }))
    try {
      if (isEdit && editing) {
        const res = await adminCategoriesApi.update(editing._id, {
          name: values.name,
          description: values.description,
          displayOrder: Number(values.displayOrder),
          isActive: values.isActive,
          image: image || undefined,
          attributes,
        })
        setCategories((prev) => prev.map((c) => (c._id === editing._id ? res.data.data : c)))
      } else {
        const res = await adminCategoriesApi.create({
          name: values.name,
          slug: values.slug || undefined,
          description: values.description,
          displayOrder: Number(values.displayOrder),
          image: image || undefined,
          attributes,
        })
        setCategories((prev) => [...prev, res.data.data].sort((a, b) => a.displayOrder - b.displayOrder))
      }
      closeSlide()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to save category.'
      setFormError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Categories</h1>
            <p className="mt-0.5 text-sm text-gray-400">{categories.length} total</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-lg bg-[#1b3829] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3b5844]"
          >
            <Plus size={16} />
            New Category
          </button>
        </div>

        {formError && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{formError}</div>
        )}
        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
        )}

        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="divide-y divide-gray-50">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-100" />
                  <div className="flex-1 h-3 w-40 animate-pulse rounded bg-gray-100" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <FolderOpen size={32} className="text-gray-200" />
              <p className="text-sm text-gray-400">No categories yet.</p>
              <button
                onClick={openCreate}
                className="text-sm font-medium text-[#3b5844] hover:underline"
              >
                Create your first category →
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-50 bg-gray-50/50">
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Image</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Name</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Slug</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-400">Description</th>
                    <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Filters</th>
                    <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Order</th>
                    <th className="px-5 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">Status</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {categories.map((c) => (
                    <tr key={c._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        {c.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={c.image}
                            alt={c.name}
                            className="h-9 w-9 rounded-lg object-cover border border-gray-100"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-lg bg-gray-100 flex items-center justify-center">
                            <FolderOpen size={14} className="text-gray-300" />
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-gray-900">{c.name}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{c.slug}</td>
                      <td className="px-5 py-3.5 text-gray-500 max-w-xs truncate">
                        {c.description || <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {(c.attributes?.length ?? 0) > 0 ? (
                          <span className="rounded-full bg-[#f0f5f1] px-2.5 py-1 text-xs font-medium text-[#3b5844]">
                            {c.attributes.length}
                          </span>
                        ) : (
                          <span className="text-gray-300 text-xs">none</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center text-gray-500">{c.displayOrder}</td>
                      <td className="px-5 py-3.5 text-center">
                        {c.isActive ? (
                          <span className="rounded-full bg-[#f0f5f1] px-2.5 py-1 text-xs font-medium text-[#3b5844]">
                            Active
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-400">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(c)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-[#1b3829]"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setConfirmDelete(c)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <SlideOver
        open={slideOpen}
        category={editing}
        submitting={submitting}
        onClose={closeSlide}
        onSubmit={handleSubmit}
      />

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Delete category?</p>
                <p className="text-sm text-gray-500">Products in this category will lose their category.</p>
              </div>
            </div>
            <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
              {confirmDelete.name}
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-lg bg-red-500 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
