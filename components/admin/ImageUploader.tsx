'use client'

import { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import adminApi from '@/lib/admin-api'

interface Props {
  images: string[]
  onChange: (images: string[]) => void
  folder?: string
  maxImages?: number
  label?: string
}

export default function ImageUploader({
  images,
  onChange,
  folder = 'admin-uploads',
  maxImages = 5,
  label = 'Images',
}: Props) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = async (file: File) => {
    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await adminApi.post<{ data: { url: string; fileName: string } }>(
        '/api/admin/upload/image',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      const url = res.data.data.url ?? res.data.data.fileName
      onChange([...images, url])
    } catch {
      setError('Upload failed. Check file type and size.')
    } finally {
      setUploading(false)
    }
  }

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    const remaining = maxImages - images.length
    Array.from(files)
      .slice(0, remaining)
      .forEach((f) => upload(f))
  }

  const remove = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx))
  }

  return (
    <div>
      {label && <p className="mb-2 text-xs font-medium text-gray-600">{label}</p>}

      <div className="flex flex-wrap gap-2">
        {images.map((src, i) => (
          <div key={i} className="relative h-20 w-20 rounded-lg overflow-hidden border border-gray-200 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X size={10} />
            </button>
          </div>
        ))}

        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gray-200 text-gray-300 hover:border-[#3b5844] hover:text-[#3b5844] transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#3b5844]" />
            ) : (
              <>
                <Upload size={16} />
                <span className="text-[10px]">Upload</span>
              </>
            )}
          </button>
        )}

        {images.length === 0 && !uploading && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <ImageIcon size={14} />
            No images yet
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={maxImages > 1}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
