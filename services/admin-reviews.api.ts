import adminApi from '@/lib/admin-api'

export interface Review {
  _id: string
  rating: number
  title: string
  body?: string
  isVisible: boolean
  createdAt: string
  userId: { firstName: string; lastName?: string; email: string }
  productId: { name: string; slug: string }
}

export interface ReviewPagination {
  total: number
  page: number
  pages: number
  limit: number
}

export const adminReviewsApi = {
  list: (params: { page?: number; limit?: number }) =>
    adminApi.get<{ data: { reviews: Review[]; pagination: ReviewPagination } }>(
      '/api/admin/reviews',
      { params },
    ),
  delete: (id: string) => adminApi.delete(`/api/admin/reviews/${id}`),
}
