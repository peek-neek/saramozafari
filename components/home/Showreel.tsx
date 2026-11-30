"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"
import Image from "next/image"
import {
  useInView,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"
import * as m from "motion/react-m"
import { Play } from "lucide-react"

import { InstagramLogo } from "@/components/globals/InstagramLogo"
import { QUALITY, SIZES } from "@/lib/image-sizes"
import { brand, reel } from "@/lib/site-data"
import { cn } from "@/lib/utils"

// Desktop: the 5 tiles on a 12-column × 3-row grid — full-height columns
// either side, three stacked in the middle. Phones: just that middle column,
// three full-width tiles stacked (the side columns are hidden and never load).
// Tile 2 sits dead centre either way, so scaling the whole grid from its
// centre starts "zoomed in" on that tile. Literal classes so Tailwind sees them.
const TILE_CLASSES = [
  "hidden md:block md:[grid-area:1/1/4/5]",
  "md:[grid-area:1/5/2/9]",
  "md:[grid-area:2/5/3/9]",
  "md:[grid-area:3/5/4/9]",
  "hidden md:block md:[grid-area:1/9/4/13]",
]
/** Tiles shown (and loaded) on phones: the middle column. */
const PHONE_TILES = new Set([1, 2, 3])

/** Start zoom: enough for the centre tile to fill the screen. On desktop it is
 *  a third of the width; on phones it's full width but ~40% of the height. */
const START_SCALE = { desktop: 3.25, phone: 2.6 }

const DESKTOP = "(min-width: 768px)"
function useIsDesktop() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(DESKTOP)
      mq.addEventListener("change", onChange)
      return () => mq.removeEventListener("change", onChange)
    },
    () => window.matchMedia(DESKTOP).matches,
    // Phone-first on the server: the side tiles' posters aren't in the HTML,
    // so phones never fetch them. Desktop adds them on hydration, long before
    // the section is reached.
    () => false
  )
}

const ZOOM_END = 0.69
const TITLE_OUT = [0.69, 0.9] as const

function Char({
  char,
  index,
  count,
  progress,
}: {
  char: string
  index: number
  count: number
  progress: MotionValue<number>
}) {
  // Each letter rises in during the first quarter, then leaves upward,
  // staggered left to right.
  const step = 0.1 / count
  const inStart = index * step
  const outStart = TITLE_OUT[0] + index * step
  const y = useTransform(
    progress,
    [inStart, inStart + 0.15, outStart, outStart + 0.12],
    ["100%", "0%", "0%", "-100%"]
  )
  return (
    <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
      <m.span className="inline-block" style={{ y }}>
        {char === " " ? " " : char}
      </m.span>
    </span>
  )
}

function ReelVideo({
  src,
  poster,
  play,
  shown,
}: {
  src: string
  poster: string
  /** Section is near: start buffering and play. */
  play: boolean
  /** Tile is part of this layout (phones hide the side columns). */
  shown: boolean
}) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (play && shown) video.play().catch(() => {})
    else video.pause()
  }, [play, shown])

  return (
    <video
      ref={ref}
      src={src}
      // The still frame shows instantly, so the tile is never blank while the
      // clip buffers. Hidden tiles get no poster and fetch nothing.
      poster={shown ? poster : undefined}
      muted
      loop
      playsInline
      preload={play && shown ? "auto" : "none"}
      className="absolute inset-0 size-full object-cover"
    />
  )
}

export function Showreel() {
  const ref = useRef<HTMLElement>(null)
  // Start buffering well before the section arrives (1.5 screens ahead), so
  // clips are ready by the time they're on screen; pause them once far away.
  const near = useInView(ref, { margin: "150% 0px" })
  const isDesktop = useIsDesktop()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  })
  // A touch of lag, like a scrubbed timeline.
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
  })

  const startScale = isDesktop ? START_SCALE.desktop : START_SCALE.phone
  const gridScale = useTransform(progress, (v) => {
    const t = Math.min(Math.max(v / ZOOM_END, 0), 1)
    return startScale + (1 - startScale) * t
  })
  const shade = useTransform(progress, [0, ZOOM_END, 0.8], [0.35, 0.35, 0])
  const playOpacity = useTransform(progress, [0.92, 1], [0, 1])
  const playScale = useTransform(progress, [0.92, 1], [0.7, 1])

  const chars = Array.from(reel.title)
  const subChars = Array.from(reel.subtitle)
  const allChars = chars.length + subChars.length

  return (
    <section
      ref={ref}
      aria-label="Showreel"
      className="relative z-[1] h-[400vh] bg-paper"
    >
      <div className="sticky top-0 flex h-svh items-center justify-center overflow-clip">
        <m.div
          style={{ scale: gridScale }}
          className="grid size-full origin-center grid-cols-1 grid-rows-[1fr_1.4fr_1fr] gap-1.5 p-[0.65rem] will-change-transform md:grid-cols-12 md:gap-[0.5vw]"
        >
          {reel.tiles.map((tile, i) => (
            <div
              key={i}
              className={cn(
                "relative overflow-hidden bg-sand-deep",
                TILE_CLASSES[i]
              )}
            >
              {"video" in tile ? (
                <ReelVideo
                  src={tile.video}
                  poster={tile.poster}
                  play={near}
                  shown={isDesktop || PHONE_TILES.has(i)}
                />
              ) : (
                <Image
                  src={tile}
                  alt=""
                  fill
                  sizes={SIZES.reelCenter}
                  quality={QUALITY}
                  placeholder="blur"
                  className="object-cover"
                />
              )}
            </div>
          ))}
        </m.div>

        <m.div
          aria-hidden
          style={{ opacity: shade }}
          className="pointer-events-none absolute inset-0 bg-black"
        />

        <h2
          aria-label={`${reel.title} ${reel.subtitle}`}
          className="pointer-events-none absolute flex flex-col items-center px-4 text-center leading-none font-medium tracking-[-0.04em] text-paper"
        >
          {/* Subtitle letters continue the title's stagger, so it follows on. */}
          <span aria-hidden className="text-[clamp(3rem,10vw,9rem)]">
            {chars.map((c, i) => (
              <Char
                key={i}
                char={c}
                index={i}
                count={allChars}
                progress={progress}
              />
            ))}
          </span>
          <span
            aria-hidden
            className="mt-[0.4em] text-[clamp(1.75rem,5vw,4.5rem)]"
          >
            {subChars.map((c, i) => (
              <Char
                key={i}
                char={c}
                index={chars.length + i}
                count={allChars}
                progress={progress}
              />
            ))}
          </span>
        </h2>

        {/* Play button and its label share one link to Sara's Instagram. */}
        <m.a
          href={brand.instagram}
          target="_blank"
          rel="noreferrer"
          aria-label="Follow me on Instagram"
          style={{ opacity: playOpacity, scale: playScale }}
          className="group absolute flex justify-center"
        >
          <span className="grid size-24 place-items-center rounded-full bg-paper text-ink shadow-xl transition-colors group-hover:bg-ink group-hover:text-paper">
            <Play className="size-7 translate-x-0.5 fill-current" />
          </span>
          {/* Hangs below so the button itself stays dead centre */}
          <span className="absolute top-full mt-4 flex items-center gap-2 rounded-full bg-black/55 py-1.5 pr-1.5 pl-4 text-sm font-medium tracking-wide whitespace-nowrap text-paper">
            Follow me on
            <InstagramLogo className="size-6" />
          </span>
        </m.a>
      </div>
    </section>
  )
}
