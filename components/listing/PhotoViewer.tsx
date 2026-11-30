"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import Image, { type StaticImageData } from "next/image"
import { AnimatePresence } from "motion/react"
import * as m from "motion/react-m"
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  X,
} from "lucide-react"

import { AnimatedButton } from "@/components/motion/AnimatedButton"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { QUALITY } from "@/lib/image-sizes"
import { brand, textHref } from "@/lib/site-data"
import { cn } from "@/lib/utils"

/** Opens the viewer at a photo's index, and warms (preloads) the photos. */
const OpenPhoto = createContext<{
  open: (index: number) => void
  warm: () => void
} | null>(null)

/** Gentle ease-in-out: eases off the start and settles softly, no jump. */
const SLIDE_EASE = [0.4, 0, 0.2, 1] as const
const SLIDE_DURATION = 0.8

/**
 * Horizontal slide between photos. `dir` is +1 (next: new photo enters from
 * the right, old one leaves left), -1 (previous: the reverse) or 0 (just
 * opened: fade in, no slide).
 */
const slide = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : dir < 0 ? "-100%" : 0,
    opacity: dir === 0 ? 0 : 1,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({
    x: dir > 0 ? "-100%" : dir < 0 ? "100%" : 0,
    opacity: dir === 0 ? 0 : 1,
  }),
}

const controlClass =
  "grid size-11 place-items-center bg-paper/10 text-paper transition-colors hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink focus-visible:outline-none md:size-12"

/**
 * Full-screen photo viewer for a listing. Wrap the page in it, then wrap each
 * photo in <PhotoTrigger index={n}>. Shows the whole photo (never cropped) on
 * ink, with previous/next buttons, arrow keys, swipe, clickable page markers
 * and a "3 / 6" counter at the bottom, and Call / Text Sara beside the close.
 */
export function PhotoViewer({
  photos,
  title,
  mapHref,
  textMessage,
  children,
}: {
  photos: StaticImageData[]
  title: string
  /** Google Maps link for the address; makes the viewer's title a link. */
  mapHref?: string
  /** Pre-filled text for the Text Sara button (defaults to a short line). */
  textMessage?: string
  children: ReactNode
}) {
  const [index, setIndex] = useState<number | null>(null)
  const [dir, setDir] = useState(0)
  const open = index !== null
  const count = photos.length
  const touchX = useRef<number | null>(null)

  // Full-size photos start loading on the first hover, focus or touch of any
  // photo (and at the latest on open), so slides never wait on the network.
  const [warmed, setWarmed] = useState(false)
  const warm = useCallback(() => setWarmed(true), [])

  const openAt = useCallback((i: number) => {
    setWarmed(true)
    setDir(0)
    setIndex(i)
  }, [])

  const go = useCallback(
    (step: number) => {
      setDir(step)
      setIndex((i) => (i === null ? i : (i + step + count) % count))
    },
    [count]
  )

  /** Jump straight to a photo, sliding in the direction of travel. */
  const goTo = useCallback(
    (to: number) => {
      setDir((d) => (index === null || to === index ? d : to > index ? 1 : -1))
      setIndex(to)
    },
    [index]
  )

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    // SmoothScroll leaves the page alone while this is set.
    root.setAttribute("data-scroll-locked", "")
    return () => root.removeAttribute("data-scroll-locked")
  }, [open])

  const current = index === null ? null : photos[index]
  const smsHref = textHref(
    textMessage ?? `Hi Sara, I'm interested in ${title}.`
  )

  return (
    <OpenPhoto.Provider value={{ open: openAt, warm }}>
      {children}

      {/* Hidden copies at the viewer's size (same sizes + quality, so the same
          URLs): the browser caches them and the viewer shows them instantly. */}
      {warmed && (
        <div
          aria-hidden
          className="pointer-events-none fixed top-0 left-0 size-px overflow-hidden opacity-0"
        >
          {photos.map((src, i) => (
            <Image
              key={i}
              src={src}
              alt=""
              fill
              loading="eager"
              sizes="100vw"
              quality={QUALITY}
            />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={(next) => !next && setIndex(null)}>
        <DialogContent
          showCloseButton={false}
          // On the dialog itself: focus lives inside it, and arrow keys don't
          // reach a window listener while it's open.
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1)
            if (e.key === "ArrowLeft") go(-1)
          }}
          className="top-0 left-0 grid h-svh w-screen max-w-none translate-x-0 translate-y-0 grid-rows-[auto_1fr_auto] gap-0 rounded-none bg-ink/95 p-0 text-paper ring-0 sm:max-w-none"
        >
          {/* Top bar: title; Call / Text Sara and close on the right */}
          <div className="flex items-center justify-between gap-3 p-3 md:p-5">
            <DialogTitle className="flex min-w-0 text-sm font-normal text-neutral-300 md:text-base">
              {mapHref ? (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 items-center gap-1.5 underline-offset-4 transition-colors hover:text-paper hover:underline"
                >
                  <MapPin aria-hidden className="size-4 shrink-0" />
                  <span className="truncate">{title}</span>
                  <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
                  <span className="sr-only">(opens in Google Maps)</span>
                </a>
              ) : (
                <span className="truncate">{title}</span>
              )}
            </DialogTitle>
            <div className="flex shrink-0 items-center gap-2">
              {/* The site's own buttons: colour wipe from the left + rolling
                  label on hover. Phones get compact icon buttons instead, so
                  the bar still fits beside the title. */}
              <AnimatedButton
                href={brand.phoneHref}
                tone="light"
                icon={<Phone className="size-4" />}
                className="hidden h-12 sm:inline-flex"
              >
                Call Sara
              </AnimatedButton>
              <AnimatedButton
                href={smsHref}
                tone="glass"
                icon={<MessageCircle className="size-4" />}
                className="hidden h-12 sm:inline-flex"
              >
                Text Sara
              </AnimatedButton>
              <a
                href={brand.phoneHref}
                aria-label="Call Sara"
                className={cn(controlClass, "bg-paper text-ink sm:hidden")}
              >
                <Phone className="size-4" />
              </a>
              <a
                href={smsHref}
                aria-label="Text Sara"
                className={cn(controlClass, "sm:hidden")}
              >
                <MessageCircle className="size-4" />
              </a>
              <DialogClose
                className={controlClass}
                aria-label="Close photo viewer"
              >
                <X className="size-5" />
              </DialogClose>
            </div>
          </div>

          {/* The photo, whole, as large as the screen allows; photos slide
              horizontally (clipped here) when you move between them. */}
          <div
            className="relative min-h-0 overflow-hidden"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return
              const dx = e.changedTouches[0].clientX - touchX.current
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
              touchX.current = null
            }}
          >
            <AnimatePresence initial={false} custom={dir}>
              {current && (
                <m.div
                  key={index}
                  custom={dir}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { duration: SLIDE_DURATION, ease: SLIDE_EASE },
                    opacity: { duration: 0.4 },
                  }}
                  className="absolute inset-0"
                >
                  <Image
                    src={current}
                    alt={`${title} — photo ${(index ?? 0) + 1} of ${count}`}
                    fill
                    sizes="100vw"
                    quality={QUALITY}
                    placeholder="blur"
                    loading="eager"
                    fetchPriority="high"
                    className="object-contain px-3 md:px-20"
                  />
                </m.div>
              )}
            </AnimatePresence>
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className={cn(
                    controlClass,
                    "absolute top-1/2 left-3 -translate-y-1/2 md:left-5"
                  )}
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className={cn(
                    controlClass,
                    "absolute top-1/2 right-3 -translate-y-1/2 md:right-5"
                  )}
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom: page markers (click to jump) and the photo number */}
          <div className="flex items-center justify-center gap-4 px-3 pt-3 pb-4 md:pt-4 md:pb-6">
            {count > 1 && (
              <div
                role="group"
                aria-label="Choose a photo"
                className="flex items-center gap-1"
              >
                {photos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Photo ${i + 1} of ${count}`}
                    aria-current={i === index ? "true" : undefined}
                    className="group/dot flex h-6 items-center px-0.5"
                  >
                    <span
                      className={cn(
                        "block h-1.5 transition-all duration-500 ease-out",
                        i === index
                          ? "w-6 bg-paper"
                          : "w-1.5 bg-paper/30 group-hover/dot:bg-paper/70"
                      )}
                    />
                  </button>
                ))}
              </div>
            )}
            <span className="text-sm text-neutral-300 tabular-nums">
              [ {(index ?? 0) + 1} / {count} ]
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </OpenPhoto.Provider>
  )
}

/** Makes a photo open the viewer at `index`; shows an expand hint on hover. */
export function PhotoTrigger({
  index,
  label,
  className,
  children,
}: {
  index: number
  label: string
  className?: string
  children: ReactNode
}) {
  const viewer = useContext(OpenPhoto)
  return (
    <button
      type="button"
      onClick={() => viewer?.open(index)}
      onPointerEnter={viewer?.warm}
      onPointerDown={viewer?.warm}
      onFocus={viewer?.warm}
      aria-label={label}
      className={cn(
        "group/photo relative block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        className
      )}
    >
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute right-3 bottom-3 grid size-9 place-items-center bg-paper/90 text-ink opacity-0 backdrop-blur transition-opacity duration-300 group-hover/photo:opacity-100 group-focus-visible/photo:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <Maximize2 className="size-4" />
      </span>
    </button>
  )
}
