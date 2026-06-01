'use client'

import { useState, useRef } from 'react'
import { Upload, X, Video } from 'lucide-react'
import adminApi from '@/lib/admin-api'

const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB
const ACCEPTED = 'video/mp4,video/webm,video/quicktime,video/av1'

interface Props {
  videos: string[]
  onChange: (videos: string[]) => void
  folder?: string
  maxVideos?: number
  label?: string
}

export default function VideoUploader({
  videos,
  onChange,
  folder = 'admin-uploads',
  maxVideos = 2,
  label = 'Videos',
}: Props) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = async (file: File) => {
    if (file.size > MAX_SIZE_BYTES) {
      setError('File exceeds 10 MB limit.')
      return
    }
    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)
      const res = await adminApi.post<{ data: { url: string } }>(
        '/api/admin/upload/video',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      onChange([...videos, res.data.data.url])
    } catch {
      setError('Upload failed. Check file type and size.')
    } finally {
      setUploading(false)
    }
  }

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    const remaining = maxVideos - videos.length
    Array.from(files).slice(0, remaining).forEach((f) => upload(f))
  }

  const remove = (idx: number) => {
    onChange(videos.filter((_, i) => i !== idx))
  }

  return (
    <div>
      {label && <p className="mb-2 text-xs font-medium text-gray-600">{label}</p>}

      <div className="flex flex-wrap gap-2">
        {videos.map((src, i) => (
          <div
            key={i}
            className="relative h-20 w-20 rounded-lg overflow-hidden border border-gray-200 group bg-gray-50"
          >
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <video
              src={src}
              muted
              preload="metadata"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X size={10} />
            </button>
          </div>
        ))}

        {videos.length < maxVideos && (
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

        {videos.length === 0 && !uploading && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Video size={14} />
            No videos yet
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        multiple={maxVideos > 1}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
