import type { ReactNode } from "react"
import Image, { type StaticImageData } from "next/image"

import { cn } from "@/lib/utils"

/**
 * Fills its frame without cropping the photo: the whole image sits centred
 * (`object-contain`), and any leftover space shows a soft, blurred copy of the
 * same photo. The backdrop is the tiny blur placeholder Next.js already inlines
 * for static imports, so it costs no extra request.
 *
 * Give the frame its shape through `className` (e.g. "aspect-4/5").
 * `children` render on top, for tags and hover layers.
 */
export function FittedImage({
  src,
  alt,
  sizes,
  quality,
  preload,
  className,
  children,
}: {
  src: StaticImageData
  alt: string
  sizes: string
  quality?: number
  preload?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <span className={cn("relative block overflow-hidden", className)}>
      {src.blurDataURL && (
        <span
          aria-hidden
          className="absolute inset-0 scale-125 bg-cover bg-center blur-2xl"
          style={{ backgroundImage: `url("${src.blurDataURL}")` }}
        />
      )}
      <Image
        src={src}
        alt={alt}
        fill
        preload={preload}
        sizes={sizes}
        quality={quality}
        placeholder="blur"
        className="object-contain"
      />
      {children}
    </span>
  )
}
