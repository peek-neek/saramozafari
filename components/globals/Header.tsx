"use client"

import React, { useEffect, useId, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence } from "motion/react"
import * as m from "motion/react-m"

import { BrokerageLink } from "@/components/globals/BrokerageLink"
import { InstagramLogo } from "@/components/globals/InstagramLogo"
import { AnimatedButton } from "@/components/motion/AnimatedButton"
import { brand, images, navLinks, services } from "@/lib/site-data"
import { LOW_QUALITY, SIZES } from "@/lib/image-sizes"
import { cn } from "@/lib/utils"

const EASE = [0.16, 1, 0.3, 1] as const
/** Collapsed bar width (px) — matches max-w-[65rem]. */
const CLOSED_WIDTH = 1040
/** The nav's inner padding (px) — matches p-2. */
const NAV_PADDING = 8
/** Within this many px of the top the header always shows. */
const SHOW_NEAR_TOP = 120
/** Ignore scroll jitter smaller than this (px) when deciding direction. */
const SCROLL_SLOP = 6
/** Header hide/show: a gentle ease-in-out both ways, so it glides off and back
 *  instead of snapping (same curve as the photo viewer's slide). */
const HEADER_SLIDE = { duration: 0.6, ease: [0.4, 0, 0.2, 1] } as const

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/#top"
      aria-label={`${brand.name} — home`}
      className={cn(
        "text-xl font-bold tracking-tight text-paper md:text-2xl",
        className
      )}
    >
      {brand.wordmark}
    </Link>
  )
}

/** Two left-aligned lines (long + short) that merge into one inside a grey tile. */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <m.span
      aria-hidden
      className="relative grid h-11 w-16 place-items-center md:w-20"
      initial={false}
      animate={{ backgroundColor: open ? "#262626" : "rgba(38,38,38,0)" }}
      transition={{ duration: 0.4 }}
    >
      <span className="relative block h-3 w-10 md:w-12">
        <m.span
          className="absolute top-0 left-0 h-0.5 w-full bg-paper"
          initial={false}
          animate={{ y: open ? 5 : 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        />
        <m.span
          className="absolute top-2.5 left-0 h-0.5 bg-paper"
          initial={false}
          animate={{ y: open ? -5 : 0, width: open ? "100%" : "60%" }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      </span>
    </m.span>
  )
}

function Card({
  index,
  className,
  children,
}: {
  index: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <m.div
      className={cn("bg-paper p-6 md:p-10", className)}
      // Fade and rise only: scaling the card resized its text and made it
      // snap sharp when the animation finished.
      initial={{ opacity: 0, y: 32 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { delay: 0.55 + index * 0.08, duration: 0.7, ease: EASE },
      }}
      exit={{ opacity: 0, y: 16, transition: { duration: 0.25 } }}
    >
      {children}
    </m.div>
  )
}

function CardTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-5 text-2xl font-medium tracking-tight text-ink md:text-3xl">
      {children}
    </p>
  )
}

const linkClass =
  "text-lg text-neutral-500 transition-colors hover:text-ink md:text-xl"

const Header = () => {
  const [open, setOpen] = useState(false)
  const [openWidth, setOpenWidth] = useState(CLOSED_WIDTH)
  const panelId = useId()
  const headerRef = useRef<HTMLElement>(null)

  /** The widest the bar can actually get: the header's content box. */
  const measureOpenWidth = () => {
    const el = headerRef.current
    if (!el) return window.innerWidth
    const cs = getComputedStyle(el)
    return (
      el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    )
  }

  // Hide on scroll down, slide back in on scroll up (always shown near the
  // top and while the menu is open).
  const [hidden, setHidden] = useState(false)
  const [floating, setFloating] = useState(false)
  const shown = open || !hidden

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        const dy = y - lastY
        setFloating(y > SHOW_NEAR_TOP)
        if (y <= SHOW_NEAR_TOP) {
          setHidden(false)
          lastY = y
        } else if (Math.abs(dy) > SCROLL_SLOP) {
          setHidden(dy > 0)
          lastY = y
        }
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  // Lets other pinned bars (the listings filter) drop below the header while
  // it's floating over the page.
  useEffect(() => {
    const root = document.documentElement
    if (floating && shown) root.setAttribute("data-header", "shown")
    else root.removeAttribute("data-header")
    return () => root.removeAttribute("data-header")
  }, [floating, shown])

  const toggle = () => {
    // Measure at click time so the bar grows exactly to its final width.
    setOpenWidth(measureOpenWidth())
    setOpen((v) => !v)
  }
  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    // Lock page scroll (SmoothScroll also checks this attribute).
    root.setAttribute("data-scroll-locked", "")
    root.style.overflow = "hidden"

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const onResize = () => setOpenWidth(measureOpenWidth())
    window.addEventListener("keydown", onKey)
    window.addEventListener("resize", onResize)
    return () => {
      root.removeAttribute("data-scroll-locked")
      root.style.overflow = ""
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", onResize)
    }
  }, [open])

  return (
    <m.header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-4 md:pt-4"
      initial={false}
      animate={{ y: shown ? 0 : "-110%" }}
      transition={HEADER_SLIDE}
      // Tabbing into a hidden header brings it back.
      onFocusCapture={() => setHidden(false)}
    >
      <m.nav
        aria-label="Main"
        className="mx-auto w-full max-w-[65rem] bg-ink p-2"
        initial={{ opacity: 0, y: -24 }}
        animate={{
          opacity: 1,
          y: 0,
          maxWidth: open ? openWidth : CLOSED_WIDTH,
          transition: {
            opacity: { duration: 0.8, ease: EASE },
            y: { duration: 0.8, ease: EASE },
            // Open: widen first. Close: wait for the panel to fold, then narrow.
            maxWidth: { duration: 0.7, ease: EASE, delay: open ? 0 : 0.45 },
          },
        }}
      >
        {/* Bar: menu · logo · contact */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            className="justify-self-start focus-visible:ring-3 focus-visible:ring-white/40 focus-visible:outline-none"
          >
            <MenuIcon open={open} />
          </button>
          <Logo />
          <AnimatedButton
            href="#contact"
            onClick={close}
            tone="ghost"
            icon={false}
            className="justify-self-end px-3 py-2 md:px-5 md:text-lg"
          >
            Contact
          </AnimatedButton>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <m.div
              id={panelId}
              key="panel"
              className="overflow-hidden"
              initial={{ height: 0 }}
              animate={{
                height: "auto",
                transition: { duration: 0.7, ease: EASE, delay: 0.2 },
              }}
              exit={{
                height: 0,
                transition: { duration: 0.55, ease: EASE, delay: 0.15 },
              }}
            >
              {/* Laid out at the bar's final width from the first frame and
                  kept centred, so nothing reflows while the bar widens — the
                  panel's overflow-hidden just clips the edges until it's done. */}
              <div
                data-native-scroll
                style={{ width: openWidth - NAV_PADDING * 2 }}
                className="relative left-1/2 mt-2 grid max-h-[calc(100svh-7rem)] -translate-x-1/2 gap-2 overflow-y-auto overscroll-contain md:h-[calc(100svh-7.5rem)] md:max-h-none md:grid-cols-3"
              >
                <Card index={0}>
                  <CardTitle>Explore</CardTitle>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1">
                    {navLinks.map((l, i) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={close}
                          className={cn(linkClass, i === 0 && "text-ink")}
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card index={1} className="flex flex-col gap-10">
                  <div>
                    <CardTitle>Services</CardTitle>
                    <ul className="space-y-3">
                      {services.map((s) => (
                        <li key={s.name}>
                          <Link
                            href="/#services"
                            onClick={close}
                            className={linkClass}
                          >
                            {s.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <CardTitle>Contact</CardTitle>
                    <ul className="space-y-3">
                      <li>
                        <a href={brand.phoneHref} className={linkClass}>
                          {brand.phone}
                        </a>
                      </li>
                      <li>
                        <a href={`mailto:${brand.email}`} className={linkClass}>
                          {brand.email}
                        </a>
                      </li>
                    </ul>
                  </div>
                </Card>

                <div className="grid gap-2 md:grid-rows-[auto_1fr]">
                  <Card index={2}>
                    <CardTitle>Follow Me</CardTitle>
                    <ul className="space-y-3">
                      <li>
                        <a
                          href={brand.instagram}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Instagram ${brand.instagramHandle}`}
                          className={cn(
                            "inline-flex items-center gap-2",
                            linkClass
                          )}
                        >
                          <InstagramLogo className="size-4" />
                          {brand.instagramHandle}
                        </a>
                      </li>
                      <li className={cn(linkClass, "hover:text-neutral-500")}>
                        {brand.region}
                      </li>
                      <li>
                        <BrokerageLink className={linkClass} />
                      </li>
                    </ul>
                  </Card>

                  <m.div
                    className="relative min-h-64 overflow-hidden"
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      transition: { delay: 0.7, duration: 0.9, ease: EASE },
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  >
                    {/* Only the photo zooms, clipped by the frame; the text and
                        button on top keep their size. */}
                    <m.div
                      className="absolute inset-0"
                      initial={{ scale: 1.08 }}
                      animate={{
                        scale: 1,
                        transition: { delay: 0.7, duration: 0.9, ease: EASE },
                      }}
                    >
                      <Image
                        src={images.sara}
                        alt=""
                        fill
                        sizes={SIZES.menu}
                        quality={LOW_QUALITY}
                        placeholder="blur"
                        className="object-cover object-top"
                      />
                    </m.div>
                    {/* Darkening gradient on its own layer: it eases in after
                        the photo appears, just ahead of the text. */}
                    <m.div
                      aria-hidden
                      className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent"
                      initial={{ opacity: 0 }}
                      animate={{
                        opacity: 1,
                        transition: { delay: 0.85, duration: 0.9, ease: EASE },
                      }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    />
                    {/* Headline then button rise in once the photo has settled,
                        instead of appearing all at once over it. */}
                    <div className="absolute inset-0 flex flex-col justify-end gap-5 p-6 md:p-10">
                      <m.p
                        className="text-2xl leading-tight font-medium text-paper md:text-3xl"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: { delay: 1, duration: 0.8, ease: EASE },
                        }}
                        exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      >
                        Patient guidance.
                        <br />
                        Precise results.
                      </m.p>
                      <m.div
                        className="self-start"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: {
                            delay: 1.15,
                            duration: 0.8,
                            ease: EASE,
                          },
                        }}
                        exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      >
                        <AnimatedButton href="#contact" onClick={close}>
                          Book a Call
                        </AnimatedButton>
                      </m.div>
                    </div>
                  </m.div>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </m.nav>
    </m.header>
  )
}

export default Header
