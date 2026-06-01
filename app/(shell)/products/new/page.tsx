'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import ProductForm, { ProductFormValues, productFormToBadge } from '@/components/admin/products/ProductForm'
import { adminProductsApi, adminCategoriesApi, Category } from '@/services/admin-catalog.api'

export default function NewProductPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [images, setImages] = useState<string[]>([])
  const [videos, setVideos] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    adminCategoriesApi.list().then((r) => setCategories(r.data.data)).catch(() => {})
  }, [])

  const handleSubmit = async (values: ProductFormValues) => {
    setSubmitting(true)
    setError(null)
    try {
      const res = await adminProductsApi.create({
        name: values.name,
        slug: values.slug || undefined,
        categoryId: values.categoryId,
        description: values.description,
        details: values.details,
        materials: values.materials,
        shipping: values.shipping,
        isFeatured: values.isFeatured,
        images,
        videos,
        badge: productFormToBadge(values) ?? undefined,
        rating: values.rating || undefined,
        totalReviews: values.totalReviews || undefined,
        totalPurchases: values.totalPurchases || undefined,
      })
      router.push(`/products/${res.data.data.slug}`)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { errors?: { message: string }[] } } })?.response?.data
          ?.errors?.[0]?.message ?? 'Failed to create product.'
      setError(msg)
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/products"
          className="flex items-center gap-1 text-sm text-gray-400 hover:text-[#1b3829]"
        >
          <ChevronLeft size={16} />
          Products
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm text-gray-600">New product</span>
      </div>

      <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">New Product</h1>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <ProductForm
          defaultValues={{ isActive: true, isFeatured: false }}
          categories={categories}
          submitting={submitting}
          images={images}
          onImagesChange={setImages}
          videos={videos}
          onVideosChange={setVideos}
          onSubmit={handleSubmit}
          submitLabel="Create Product"
        />
      </div>
    </div>
  )
}
