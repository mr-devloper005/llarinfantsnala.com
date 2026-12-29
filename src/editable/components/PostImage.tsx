'use client'

import { useCallback, useState } from 'react'
import { BrandMark } from '@/editable/components/BrandMark'

/* Backend image with a branded panel when a post has no image or the remote file is gone. */
export function PostImage({ src, alt, className = '', eager = false }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  // An image can fail before hydration attaches onError, so check once on mount.
  const check = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth === 0) setFailedSrc(node.getAttribute('src') || undefined)
  }, [])

  if (!src || failedSrc === src) {
    return (
      <span role="img" aria-label={alt} className={`flex items-center justify-center bg-[var(--slot4-media-bg)] ${className}`}>
        <BrandMark className="h-12 w-12 opacity-50" />
      </span>
    )
  }
  return (
    <img
      ref={check}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  )
}
