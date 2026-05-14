import adminApi from '@/lib/admin-api'

export type OrderStatus =
  | 'pending' | 'confirmed' | 'processing'
  | 'shipped' | 'delivered' | 'cancelled' | 'refunded'

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending:    'Pending',
  confirmed:  'Confirmed',
  processing: 'Processing',
  shipped:    'Shipped',
  delivered:  'Delivered',
  cancelled:  'Cancelled',
  refunded:   'Refunded',
}

export const STATUS_COLOR: Record<OrderStatus, string> = {
  pending:    'bg-amber-50 text-amber-700',
  confirmed:  'bg-blue-50 text-blue-700',
  processing: 'bg-purple-50 text-purple-700',
  shipped:    'bg-indigo-50 text-indigo-700',
  delivered:  'bg-[#f0f5f1] text-[#3b5844]',
  cancelled:  'bg-red-50 text-red-500',
  refunded:   'bg-gray-100 text-gray-500',
}

export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending:    ['confirmed', 'cancelled'],
  confirmed:  ['processing', 'cancelled'],
  processing: ['shipped'],
  shipped:    ['delivered'],
  delivered:  ['refunded'],
  cancelled:  [],
  refunded:   [],
}

export interface OrderItem {
  productName: string
  sku: string
  qty: number
  priceAtPurchase: number
  image?: string
  attributeLabels: string[]
}

export interface Order {
  _id: string
  orderId: string
  customerEmail: string
  status: OrderStatus
  items: OrderItem[]
  billing: {
    subtotal: number
    couponCode?: string
    couponDiscount: number
    shippingCharge: number
    shippingTax: number
    total: number
  }
  payment: {
    gateway: string
    status: string
    razorpayOrderId: string
    razorpayPaymentId?: string
    paidAt?: string
    method?: string
  }
  shippingAddress: {
    fullName: string
    line1: string
    line2?: string
    city: string
    state: string
    pincode: string
    country: string
    phone: string
  }
  guestInfo?: { name?: string; phone?: string }
  trackingInfo?: { courier?: string | null; trackingId?: string | null; trackingUrl?: string | null }
  timeline: { status: string; note?: string; timestamp: string }[]
  createdAt: string
}

export interface OrderPagination {
  total: number
  page: number
  pages: number
  limit: number
}

export const adminOrdersApi = {
  list: (params: {
    page?: number; limit?: number; status?: OrderStatus
    dateFrom?: string; dateTo?: string
  }) => adminApi.get<{ data: { orders: Order[]; pagination: OrderPagination } }>('/api/admin/orders', { params }),

  get: (orderId: string) =>
    adminApi.get<{ data: Order }>(`/api/admin/orders/${orderId}`),

  updateStatus: (
    orderId: string,
    body: {
      status: OrderStatus
      note?: string
      trackingInfo?: { courier?: string; trackingId?: string; trackingUrl?: string }
    },
  ) => adminApi.patch<{ data: Order }>(`/api/admin/orders/${orderId}/status`, body),

  initiateRefund: (orderId: string) =>
    adminApi.post<{ data: Order }>(`/api/admin/orders/${orderId}/refund`),
}
