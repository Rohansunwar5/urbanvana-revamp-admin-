import adminApi from '@/lib/admin-api'

export interface LoginPayload {
  email: string
  password: string
}

export interface RevenueStats {
  totalRevenue: number
  orderCount: number
  avgOrderValue: number
}

export interface TopProduct {
  _id: string
  productName: string
  totalQtySold: number
  totalRevenue: number
}

export interface OrdersByStatus {
  status: string
  count: number
}

export interface SignupPayload {
  firstName: string
  lastName?: string
  email: string
  password: string
}

export const adminAuthApi = {
  login: (payload: LoginPayload) =>
    adminApi.post('/api/admin/auth/login', payload),
  signup: (payload: SignupPayload) =>
    adminApi.post('/api/admin/auth/signup', payload),
  profile: () =>
    adminApi.get('/api/admin/auth/profile'),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    adminApi.patch('/api/admin/auth/change-password', payload),
}

export const adminAnalyticsApi = {
  revenue: (dateFrom: string, dateTo: string) =>
    adminApi.get<{ data: RevenueStats }>('/api/admin/analytics/revenue', {
      params: { dateFrom, dateTo },
    }),
  topProducts: (limit = 5) =>
    adminApi.get<{ data: TopProduct[] }>('/api/admin/analytics/top-products', {
      params: { limit },
    }),
  ordersByStatus: () =>
    adminApi.get<{ data: OrdersByStatus[] }>('/api/admin/analytics/orders-by-status'),
}
