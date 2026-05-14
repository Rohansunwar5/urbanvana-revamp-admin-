import adminApi from '@/lib/admin-api'

export interface Coupon {
  _id: string
  code: string
  type: 'percent' | 'flat'
  value: number
  minOrderValue: number
  maxDiscountAmount: number
  usageLimit: number
  usedCount: number
  perUserLimit: number
  startsAt: string
  expiresAt?: string
  isActive: boolean
  description?: string
}

export interface CouponUsageEntry {
  user?: { firstName: string; lastName?: string; email: string }
  guestEmail?: string
  orderId: string
  discountAmount: number
  usedAt: string
}

export interface CreateCouponPayload {
  code: string
  type: 'percent' | 'flat'
  value: number
  minOrderValue?: number
  maxDiscountAmount?: number
  usageLimit?: number
  perUserLimit?: number
  startsAt: string
  expiresAt?: string
  description?: string
}

export type UpdateCouponPayload = Partial<CreateCouponPayload>

export const adminCouponsApi = {
  list: () => adminApi.get<{ data: Coupon[] }>('/api/admin/coupons'),
  create: (payload: CreateCouponPayload) =>
    adminApi.post<{ data: Coupon }>('/api/admin/coupons', payload),
  update: (id: string, payload: UpdateCouponPayload) =>
    adminApi.patch<{ data: Coupon }>(`/api/admin/coupons/${id}`, payload),
  deactivate: (id: string) =>
    adminApi.patch(`/api/admin/coupons/${id}`, { isActive: false }),
  usage: (id: string) =>
    adminApi.get<{ data: CouponUsageEntry[] }>(`/api/admin/coupons/${id}/usage`),
}
