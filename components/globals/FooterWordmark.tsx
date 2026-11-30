"use client"

import { useRef } from "react"
import { useInView } from "motion/react"

/**
 * Giant wordmark with a photo painted into the letters (background-clip:
 * text). Nothing is drawn outside the letters, so there's no box edge or seam.
 * Sized to its container (cqw), not the screen, so it always fits instead of
 * clipping the final letter.
 *
 * A CSS background would download with the first page load, competing with
 * the images at the top; the photo is attached only once the footer is about
 * two screens away.
 */
export function FooterWordmark({
  text,
  photo,
}: {
  text: string
  photo: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { once: true, margin: "200% 0px" })

  return (
    <div ref={ref} aria-hidden className="@container select-none">
      <p
        className="bg-neutral-700 bg-cover bg-clip-text bg-[position:50%_42%] text-center text-[11.8cqw] leading-[0.85] font-bold tracking-[-0.05em] whitespace-nowrap text-transparent"
        style={near ? { backgroundImage: `url("${photo}")` } : undefined}
      >
        {text}
      </p>
    </div>
  )
}
