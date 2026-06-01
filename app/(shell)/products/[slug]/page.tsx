'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ExternalLink } from 'lucide-react'
import ProductForm, { ProductFormValues, productFormToBadge } from '@/components/admin/products/ProductForm'
import VariantsPanel from '@/components/admin/products/VariantsPanel'
import {
  adminProductsApi,
  adminCategoriesApi,
  ProductDetail,
  ProductVariant,
  Category,
} from '@/services/admin-catalog.api'

type Tab = 'info' | 'variants'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()

  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [variants, setVariants] = useState<ProductVariant[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [images, setImages] = useState<string[]>([])
  const [videos, setVideos] = useState<string[]>([])
  const [tab, setTab] = useState<Tab>('info')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    Promise.all([
      adminProductsApi.get(slug),
      adminCategoriesApi.list(),
    ])
      .then(([productRes, catRes]) => {
        const p = productRes.data.data.product
        setProduct(p)
        setImages((p.images ?? []).filter(Boolean))
        setVideos((p.videos ?? []).filter(Boolean))
        setVariants(productRes.data.data.variants)
        setCategories(catRes.data.data)
      })
      .catch(() => setError('Failed to load product.'))
      .finally(() => setLoading(false))
  }, [slug])

  const handleSave = async (values: ProductFormValues) => {
    if (!product) return
    setSubmitting(true)
    setError(null)
    setSaved(false)
    try {
      const res = await adminProductsApi.update(product._id, {
        name: values.name,
        description: values.description,
        details: values.details,
        materials: values.materials,
        shipping: values.shipping,
        isFeatured: values.isFeatured,
        isActive: values.isActive,
        images,
        videos,
        badge: productFormToBadge(values),
        rating: values.rating,
        totalReviews: values.totalReviews,
        totalPurchases: values.totalPurchases,
      })
      setProduct(res.data.data)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to save.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 animate-pulse rounded bg-gray-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="rounded-xl bg-red-50 px-4 py-6 text-center text-sm text-red-500">
        {error ?? 'Product not found.'}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link
          href="/products"
          className="flex items-center gap-1 text-sm text-gray-400 hover:text-[#1b3829]"
        >
          <ChevronLeft size={16} />
          Products
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm text-gray-600 truncate max-w-48">{product.name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">{product.name}</h1>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-sm text-gray-400">{product.slug}</span>
            {product.isActive ? (
              <span className="rounded-full bg-[#f0f5f1] px-2 py-0.5 text-xs font-medium text-[#3b5844]">
                Active
              </span>
            ) : (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-400">
                Inactive
              </span>
            )}
          </div>
        </div>
        <a
          href={`${process.env.NEXT_PUBLIC_STOREFRONT_URL ?? 'http://localhost:3000'}/shop/${product.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-500 hover:bg-gray-50"
        >
          <ExternalLink size={14} />
          View on site
        </a>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {(['info', 'variants'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors ${
              tab === t
                ? 'border-b-2 border-[#1b3829] text-[#1b3829]'
                : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            {t}
            {t === 'variants' && (
              <span className="ml-1.5 rounded-full bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                {variants.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}
      {saved && (
        <div className="rounded-xl bg-[#f0f5f1] px-4 py-3 text-sm font-medium text-[#3b5844]">
          Changes saved.
        </div>
      )}

      {tab === 'info' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <ProductForm
            product={product}
            categories={categories}
            submitting={submitting}
            images={images}
            onImagesChange={setImages}
            videos={videos}
            onVideosChange={setVideos}
            onSubmit={handleSave}
            submitLabel="Save Changes"
          />
        </div>
      )}

      {tab === 'variants' && (
        <VariantsPanel
          productId={product._id}
          variants={variants}
          onChange={setVariants}
        />
      )}
    </div>
  )
}
