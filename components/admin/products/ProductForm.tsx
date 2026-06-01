'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Category, ProductDetail } from '@/services/admin-catalog.api'
import ImageUploader from '@/components/admin/ImageUploader'
import VideoUploader from '@/components/admin/VideoUploader'

export interface ProductFormValues {
  name: string
  slug: string
  categoryId: string
  description: string
  details: string
  materials: string
  shipping: string
  isFeatured: boolean
  isActive: boolean
  badgeType: 'none' | 'Bestseller' | 'New' | 'Sale' | 'Low Stock'
  rating: number
  totalReviews: number
  totalPurchases: number
}

const BADGE_VARIANTS: Record<string, 'primary' | 'accent'> = {
  Bestseller: 'primary',
  New: 'accent',
  Sale: 'accent',
  'Low Stock': 'primary',
}

export function productFormToBadge(
  values: ProductFormValues,
): { label: string; variant: 'primary' | 'accent' } | null {
  if (values.badgeType === 'none') return null
  return { label: values.badgeType, variant: BADGE_VARIANTS[values.badgeType] ?? 'primary' }
}

const field = 'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/15'
const label = 'block mb-1.5 text-xs font-medium text-gray-600'
const err = 'mt-1 text-xs text-red-500'

interface Props {
  product?: ProductDetail
  categories: Category[]
  submitting: boolean
  images: string[]
  onImagesChange: (imgs: string[]) => void
  videos: string[]
  onVideosChange: (vids: string[]) => void
  onSubmit: (values: ProductFormValues) => void
  submitLabel?: string
  defaultValues?: Partial<ProductFormValues>
}

export default function ProductForm({
  product,
  categories,
  submitting,
  images,
  onImagesChange,
  videos,
  onVideosChange,
  onSubmit,
  submitLabel = 'Save',
  defaultValues,
}: Props) {
  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<ProductFormValues>({
      defaultValues: {
        name: '', slug: '', categoryId: '', description: '',
        details: '', materials: '', shipping: '',
        isFeatured: false, isActive: true, badgeType: 'none',
        rating: 0, totalReviews: 0, totalPurchases: 0,
        ...defaultValues,
      },
    })

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        slug: product.slug,
        categoryId: product.category,
        description: product.description,
        details: product.details ?? '',
        materials: product.materials ?? '',
        shipping: product.shipping ?? '',
        isFeatured: product.isFeatured,
        isActive: product.isActive,
        badgeType: (
          product.badge && typeof product.badge === 'object'
            ? (product.badge as { label: string }).label
            : product.badge ?? 'none'
        ) as ProductFormValues['badgeType'],
        rating: product.rating ?? 0,
        totalReviews: product.totalReviews ?? 0,
        totalPurchases: product.totalPurchases ?? 0,
      })
    }
  }, [product, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Images */}
      <ImageUploader
        images={images}
        onChange={onImagesChange}
        folder="products"
        maxImages={8}
        label="Product Images"
      />

      {/* Videos */}
      <VideoUploader
        videos={videos}
        onChange={onVideosChange}
        folder="products-videos"
        maxVideos={2}
        label="Product Videos"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={label}>Name *</label>
          <input
            {...register('name', { required: 'Name is required' })}
            className={field}
            placeholder="Product name"
          />
          {errors.name && <p className={err}>{errors.name.message}</p>}
        </div>

        <div>
          <label className={label}>Slug</label>
          <input
            {...register('slug')}
            className={field}
            placeholder="auto-generated if blank"
            disabled={!!product}
          />
          {product && <p className="mt-1 text-xs text-gray-400">Slug cannot be changed after creation.</p>}
        </div>
      </div>

      <div>
        <label className={label}>Category *</label>
        <select
          {...register('categoryId', { required: 'Category is required' })}
          className={field}
          disabled={!!product}
        >
          <option value="">Select category…</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        {errors.categoryId && <p className={err}>{errors.categoryId.message}</p>}
      </div>

      <div>
        <label className={label}>Description *</label>
        <textarea
          {...register('description', { required: 'Description is required' })}
          rows={3}
          className={field}
          placeholder="Short product description…"
        />
        {errors.description && <p className={err}>{errors.description.message}</p>}
      </div>

      <div>
        <label className={label}>Details</label>
        <textarea {...register('details')} rows={3} className={field} placeholder="Detailed specifications…" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={label}>Materials</label>
          <textarea {...register('materials')} rows={2} className={field} placeholder="Material composition…" />
        </div>
        <div>
          <label className={label}>Shipping info</label>
          <textarea {...register('shipping')} rows={2} className={field} placeholder="Shipping & delivery notes…" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={label}>Badge</label>
          <select {...register('badgeType')} className={field}>
            <option value="none">None</option>
            <option value="Bestseller">Bestseller</option>
            <option value="New">New</option>
            <option value="Sale">Sale</option>
            <option value="Low Stock">Low Stock</option>
          </select>
        </div>

        <div className="flex flex-col justify-end gap-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" {...register('isFeatured')} className="h-4 w-4 rounded accent-[#3b5844]" />
            <span className="text-sm font-medium text-gray-700">Featured</span>
          </label>
          {product && (
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" {...register('isActive')} className="h-4 w-4 rounded accent-[#3b5844]" />
              <span className="text-sm font-medium text-gray-700">Active</span>
            </label>
          )}
        </div>
      </div>

      {/* Trust Signals */}
      <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Trust Signals</p>
        <p className="text-xs text-gray-400 -mt-1">
          Seed social proof before real reviews accumulate. These values are shown on the storefront.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={label}>Rating (0–5)</label>
            <input
              {...register('rating', {
                valueAsNumber: true,
                min: { value: 0, message: 'Min 0' },
                max: { value: 5, message: 'Max 5' },
              })}
              type="number"
              step="0.1"
              min="0"
              max="5"
              className={field}
              placeholder="0.0"
            />
            {errors.rating && <p className={err}>{errors.rating.message}</p>}
          </div>
          <div>
            <label className={label}>Reviews shown</label>
            <input
              {...register('totalReviews', { valueAsNumber: true, min: { value: 0, message: 'Min 0' } })}
              type="number"
              min="0"
              className={field}
              placeholder="0"
            />
            {errors.totalReviews && <p className={err}>{errors.totalReviews.message}</p>}
          </div>
          <div>
            <label className={label}>Purchases shown</label>
            <input
              {...register('totalPurchases', { valueAsNumber: true, min: { value: 0, message: 'Min 0' } })}
              type="number"
              min="0"
              className={field}
              placeholder="0"
            />
            {errors.totalPurchases && <p className={err}>{errors.totalPurchases.message}</p>}
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-[#1b3829] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3b5844] disabled:opacity-60"
        >
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
