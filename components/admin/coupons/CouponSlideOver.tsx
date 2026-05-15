'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X } from 'lucide-react'
import { Coupon, CreateCouponPayload, UpdateCouponPayload } from '@/services/admin-coupons.api'

interface FormValues {
  code: string
  type: 'percent' | 'flat'
  value: number
  minOrderValue: number
  maxDiscountAmount: number
  usageLimit: number
  perUserLimit: number
  startsAt: string
  expiresAt: string
  description: string
}

interface Props {
  open: boolean
  coupon: Coupon | null
  submitting: boolean
  onClose: () => void
  onSubmit: (payload: CreateCouponPayload | UpdateCouponPayload, isEdit: boolean) => Promise<void>
}

const field = 'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#3b5844] focus:ring-2 focus:ring-[#3b5844]/15'
const label = 'block mb-1.5 text-xs font-medium text-gray-600'
const err = 'mt-1 text-xs text-red-500'

export default function CouponSlideOver({ open, coupon, submitting, onClose, onSubmit }: Props) {
  const isEdit = !!coupon

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      type: 'percent', value: 0, minOrderValue: 0, maxDiscountAmount: 0,
      usageLimit: 0, perUserLimit: 1,
      startsAt: new Date().toISOString().split('T')[0],
      expiresAt: '', description: '',
    },
  })

  const type = watch('type')

  useEffect(() => {
    if (coupon) {
      reset({
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minOrderValue: coupon.minOrderValue,
        maxDiscountAmount: coupon.maxDiscountAmount,
        usageLimit: coupon.usageLimit,
        perUserLimit: coupon.perUserLimit,
        startsAt: coupon.startsAt.split('T')[0],
        expiresAt: coupon.expiresAt?.split('T')[0] ?? '',
        description: coupon.description ?? '',
      })
    } else {
      reset({
        code: '', type: 'percent', value: 0, minOrderValue: 0, maxDiscountAmount: 0,
        usageLimit: 0, perUserLimit: 1,
        startsAt: new Date().toISOString().split('T')[0],
        expiresAt: '', description: '',
      })
    }
  }, [coupon, reset, open])

  const submit = (values: FormValues) => {
    const payload = {
      ...(isEdit ? {} : { code: values.code }),
      type: values.type,
      value: Number(values.value),
      minOrderValue: Number(values.minOrderValue),
      maxDiscountAmount: Number(values.maxDiscountAmount),
      usageLimit: Number(values.usageLimit),
      perUserLimit: Number(values.perUserLimit),
      startsAt: new Date(values.startsAt).toISOString(),
      ...(values.expiresAt ? { expiresAt: new Date(values.expiresAt).toISOString() } : {}),
      ...(values.description ? { description: values.description } : {}),
    }
    onSubmit(payload, isEdit)
  }

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="font-outfit text-lg font-semibold text-[#1b3829]">
            {isEdit ? `Edit — ${coupon!.code}` : 'New Coupon'}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submit)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {!isEdit && (
              <div>
                <label className={label}>Code *</label>
                <input
                  {...register('code', { required: 'Code is required' })}
                  className={`${field} uppercase`}
                  placeholder="SAVE20"
                />
                {errors.code && <p className={err}>{errors.code.message}</p>}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Type</label>
                <select {...register('type')} className={field}>
                  <option value="percent">Percent (%)</option>
                  <option value="flat">Flat (₹)</option>
                </select>
              </div>
              <div>
                <label className={label}>Value *</label>
                <input
                  {...register('value', { required: true, min: 0 })}
                  type="number"
                  step="0.01"
                  className={field}
                  placeholder={type === 'percent' ? '20' : '200'}
                />
                {errors.value && <p className={err}>Required</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Min order (₹)</label>
                <input {...register('minOrderValue')} type="number" className={field} placeholder="0" />
              </div>
              {type === 'percent' && (
                <div>
                  <label className={label}>Max discount (₹)</label>
                  <input {...register('maxDiscountAmount')} type="number" className={field} placeholder="0" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Usage limit (0 = ∞)</label>
                <input {...register('usageLimit')} type="number" className={field} placeholder="0" />
              </div>
              <div>
                <label className={label}>Per-user limit</label>
                <input {...register('perUserLimit')} type="number" className={field} placeholder="1" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Starts at *</label>
                <input {...register('startsAt', { required: true })} type="date" className={field} />
                {errors.startsAt && <p className={err}>Required</p>}
              </div>
              <div>
                <label className={label}>Expires at</label>
                <input {...register('expiresAt')} type="date" className={field} />
              </div>
            </div>

            <div>
              <label className={label}>Description</label>
              <input {...register('description')} className={field} placeholder="Optional internal note" />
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
              {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Coupon'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
