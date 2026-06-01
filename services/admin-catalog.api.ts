import adminApi from '@/lib/admin-api'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AttributeValue {
  _id: string
  label: string
  slug: string
  displayOrder: number
  isActive: boolean
}

export interface Attribute {
  _id: string
  name: string
  slug: string
  unit?: string
  values: AttributeValue[]
}

export interface CategoryAttribute {
  attributeId: string
  displayOrder: number
}

export interface Category {
  _id: string
  name: string
  slug: string
  description: string
  displayOrder: number
  isActive: boolean
  image?: string
  attributes: CategoryAttribute[]
}

export interface ProductBadge {
  label: string
  variant: 'primary' | 'accent'
}

export interface ProductListItem {
  _id: string
  name: string
  slug: string
  category: string
  images: string[]
  minPrice: number
  rating: number
  totalReviews: number
  isFeatured: boolean
  isActive: boolean
  badge?: ProductBadge | null
}

export interface ProductDetail {
  _id: string
  name: string
  slug: string
  category: string
  description: string
  details?: string
  materials?: string
  shipping?: string
  images: string[]
  videos?: string[]
  badge?: ProductBadge | null
  isFeatured: boolean
  isActive: boolean
  rating: number
  totalReviews: number
  totalPurchases: number
}

export interface ProductVariant {
  _id: string
  sku: string
  price: number
  originalPrice: number
  stock: number
  isActive: boolean
  images: string[]
  videos?: string[]
  attributes: { attributeId: string; valueId: string; attributeName: string; valueLabel: string }[]
  flashSalePrice: number | null
  flashSaleEndsAt: string | null
}

export interface LowStockVariant {
  _id: string
  sku: string
  stock: number
  product: { name: string; slug: string } | string
  attributes: { attributeId: string; attributeName: string; valueLabel: string }[]
}

export interface Pagination {
  total: number
  page: number
  pages: number
  limit: number
}

// ── API ───────────────────────────────────────────────────────────────────────

export const adminAttributesApi = {
  list: () => adminApi.get<{ data: Attribute[] }>('/api/admin/attributes'),
  create: (payload: { name: string; slug?: string; unit?: string }) =>
    adminApi.post<{ data: Attribute }>('/api/admin/attributes', payload),
  delete: (id: string) => adminApi.delete(`/api/admin/attributes/${id}`),
  addValue: (
    id: string,
    payload: { label: string; slug?: string; displayOrder?: number },
  ) => adminApi.post<{ data: Attribute }>(`/api/admin/attributes/${id}/values`, payload),
  deleteValue: (id: string, valueId: string) =>
    adminApi.delete<{ data: Attribute }>(`/api/admin/attributes/${id}/values/${valueId}`),
}

export const adminCategoriesApi = {
  list: () => adminApi.get<{ data: Category[] }>('/api/admin/categories'),
  create: (payload: {
    name: string; slug?: string; description?: string
    displayOrder?: number; image?: string
    attributes?: { attributeId: string; displayOrder: number }[]
  }) => adminApi.post<{ data: Category }>('/api/admin/categories', payload),
  update: (id: string, payload: Partial<{
    name: string; description: string; displayOrder: number
    isActive: boolean; image: string
    attributes: { attributeId: string; displayOrder: number }[]
  }>) => adminApi.patch<{ data: Category }>(`/api/admin/categories/${id}`, payload),
  delete: (id: string) => adminApi.delete(`/api/admin/categories/${id}`),
}

export const adminProductsApi = {
  list: (params: { page?: number; limit?: number; search?: string }) =>
    adminApi.get<{ data: { products: ProductListItem[]; pagination: Pagination } }>(
      '/api/admin/products',
      { params },
    ),
  get: (slug: string) =>
    adminApi.get<{ data: { product: ProductDetail; variants: ProductVariant[] } }>(
      `/api/admin/products/${slug}`,
    ),
  create: (payload: {
    name: string; slug?: string; categoryId: string; description: string
    details?: string; materials?: string; shipping?: string
    isFeatured?: boolean; images?: string[]; videos?: string[]; badge?: ProductBadge | null
    rating?: number; totalReviews?: number; totalPurchases?: number
  }) => adminApi.post<{ data: ProductDetail }>('/api/admin/products', payload),
  update: (id: string, payload: Partial<{
    name: string; description: string; details: string; materials: string
    shipping: string; isFeatured: boolean; isActive: boolean; images: string[]
    videos: string[]
    badge: ProductBadge | null
    rating: number; totalReviews: number; totalPurchases: number
  }>) => adminApi.patch<{ data: ProductDetail }>(`/api/admin/products/${id}`, payload),
  delete: (id: string) => adminApi.delete(`/api/admin/products/${id}`),
}

export const adminVariantsApi = {
  create: (productId: string, payload: {
    sku?: string; price: number; originalPrice?: number; stock: number
    attributes: { attributeId: string; valueId: string }[]
  }) => adminApi.post<{ data: ProductVariant }>(`/api/admin/products/${productId}/variants`, payload),
  bulkCreate: (productId: string, payload: {
    attributes: { attributeId: string; valueIds: string[] }[]
    defaultPrice: number; defaultOriginalPrice: number; defaultStock: number
  }) => adminApi.post<{ data: { created: number; skipped: number; variants: ProductVariant[] } }>(
    `/api/admin/products/${productId}/variants/bulk`,
    payload,
  ),
  update: (id: string, payload: Partial<{
    sku: string; price: number; originalPrice: number; stock: number; isActive: boolean; images: string[]; videos: string[]
  }>) => adminApi.patch<{ data: ProductVariant }>(`/api/admin/variants/${id}`, payload),
  delete: (id: string) => adminApi.delete(`/api/admin/variants/${id}`),
  adjustStock: (id: string, delta: number) =>
    adminApi.patch<{ data: ProductVariant }>(`/api/admin/variants/${id}/stock`, { delta }),
  setFlashSale: (id: string, payload: { discountedPrice: number; endsAt: string } | null) =>
    adminApi.patch<{ data: ProductVariant }>(`/api/admin/variants/${id}/flash-sale`, payload),
}

export const adminInventoryApi = {
  lowStock: () => adminApi.get<{ data: LowStockVariant[] }>('/api/admin/inventory/low-stock'),
}
