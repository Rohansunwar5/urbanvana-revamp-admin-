'use client'

import { useEffect, useState, useCallback } from 'react'
import { Star, Trash2, AlertTriangle, MessageSquare } from 'lucide-react'
import { adminReviewsApi, Review, ReviewPagination } from '@/services/admin-reviews.api'

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={12}
          className={i < rating ? 'fill-[#c8b056] text-[#c8b056]' : 'text-gray-200 fill-gray-200'}
        />
      ))}
    </div>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [pagination, setPagination] = useState<ReviewPagination | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Review | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = useCallback(async (p: number) => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminReviewsApi.list({ page: p, limit: 20 })
      setReviews(res.data.data.reviews)
      setPagination(res.data.data.pagination)
    } catch {
      setError('Failed to load reviews.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load(page) }, [load, page])

  const handleDelete = async (review: Review) => {
    setDeletingId(review._id)
    try {
      await adminReviewsApi.delete(review._id)
      setReviews((prev) => prev.filter((r) => r._id !== review._id))
      setPagination((prev) => prev ? { ...prev, total: prev.total - 1 } : prev)
      setConfirmDelete(null)
    } catch {
      alert('Failed to delete review.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <div className="space-y-5">
        {/* Header */}
        <div>
          <h1 className="font-outfit text-2xl font-semibold text-[#1b3829]">Reviews</h1>
          <p className="mt-0.5 text-sm text-gray-400">
            {pagination ? `${pagination.total} total` : ''}
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
        )}

        {/* Table */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="divide-y divide-gray-50">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-start gap-4 px-5 py-4">
                  <div className="h-8 w-8 animate-pulse rounded-full bg-gray-100 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-40 animate-pulse rounded bg-gray-100" />
                    <div className="h-2.5 w-64 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <MessageSquare size={32} className="text-gray-200" />
              <p className="text-sm text-gray-400">No reviews yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {reviews.map((review) => (
                <div
                  key={review._id}
                  className={`flex items-start gap-4 px-5 py-4 transition-colors hover:bg-gray-50/50 ${
                    !review.isVisible ? 'opacity-50' : ''
                  }`}
                >
                  {/* Avatar */}
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f0f5f1] text-sm font-semibold text-[#3b5844]">
                    {review.userId.firstName[0].toUpperCase()}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <StarRating rating={review.rating} />
                      <span className="text-xs font-semibold text-gray-700">{review.title}</span>
                      {!review.isVisible && (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-400">
                          Hidden
                        </span>
                      )}
                    </div>

                    {review.body && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">{review.body}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                      <span>
                        {review.userId.firstName} {review.userId.lastName ?? ''} · {review.userId.email}
                      </span>
                      <span>·</span>
                      <a
                        href={`/mattresses/${review.productId.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#3b5844] hover:underline font-medium"
                      >
                        {review.productId.name}
                      </a>
                      <span>·</span>
                      <span>{formatDate(review.createdAt)}</span>
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => setConfirmDelete(review)}
                    className="shrink-0 rounded-lg p-1.5 text-gray-300 hover:bg-red-50 hover:text-red-500 transition-colors"
                    title="Delete review"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between text-sm">
            <p className="text-gray-400">
              Page {pagination.page} of {pagination.pages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Delete review?</p>
                <p className="text-sm text-gray-500">
                  This hides the review and recalculates the product rating.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-gray-50 px-4 py-3 space-y-1">
              <div className="flex items-center gap-2">
                <StarRating rating={confirmDelete.rating} />
                <span className="text-sm font-medium text-gray-700">{confirmDelete.title}</span>
              </div>
              <p className="text-xs text-gray-400">
                by {confirmDelete.userId.firstName} · {confirmDelete.productId.name}
              </p>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                disabled={deletingId === confirmDelete._id}
                className="flex-1 rounded-lg bg-red-500 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
              >
                {deletingId === confirmDelete._id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
