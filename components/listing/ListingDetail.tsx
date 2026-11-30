import type { ReactNode } from "react"
import type { StaticImageData } from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowUpRight,
  Bath,
  BedDouble,
  Car,
  DoorOpen,
  House,
  LandPlot,
  MapPin,
  MessageCircle,
  Ruler,
  type LucideIcon,
} from "lucide-react"

import { BrokerageLink } from "@/components/globals/BrokerageLink"
import { ClosedTag } from "@/components/listing/ClosedTag"
import { FittedImage } from "@/components/listing/FittedImage"
import { PhotoTrigger, PhotoViewer } from "@/components/listing/PhotoViewer"
import { AnimatedButton } from "@/components/motion/AnimatedButton"
import { Reveal, Stagger } from "@/components/motion/Reveal"
import { SplitText } from "@/components/motion/SplitText"
import { QUALITY, SIZES } from "@/lib/image-sizes"
import {
  brand,
  closedLabel,
  isLease,
  listingAnchor,
  listingTextMessage,
  mapsHref,
  textHref,
  type Property,
} from "@/lib/site-data"
import { cn } from "@/lib/utils"

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-neutral-300 pb-3">
      <span className="flex items-center gap-2.5 text-neutral-500">
        <Icon aria-hidden className="size-4.5 shrink-0 stroke-[1.5]" />[ {label}{" "}
        ]
      </span>
      <span className="text-right font-medium">{value}</span>
    </div>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Reveal>
      <h2 className="mb-6 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-medium tracking-tight">
        {title}
      </h2>
      {children}
    </Reveal>
  )
}

function BulletList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-3 text-lg text-neutral-600 sm:grid-cols-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 bg-ink" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** Pairs of photos, a narrow portrait beside a wide one, alternating sides. */
function Gallery({
  title,
  photos,
}: {
  title: string
  photos: StaticImageData[]
}) {
  const rows: StaticImageData[][] = []
  for (let i = 0; i < photos.length; i += 2) rows.push(photos.slice(i, i + 2))

  return (
    <section className="mt-[clamp(4.5rem,9vw,7.5rem)]">
      <Reveal y={24}>
        <h2 className="mb-8 text-[clamp(1.5rem,2.4vw,2rem)] font-medium tracking-tight md:mb-12">
          Gallery
        </h2>
      </Reveal>
      {/* Pairs of photos, a narrow frame beside a wide one, alternating sides.
          Frames are filled without cropping (see FittedImage). */}
      <div className="flex flex-col gap-4 md:gap-6">
        {rows.map((row, r) => {
          const flip = r % 2 === 1
          return (
            <div
              key={r}
              className={cn(
                "grid items-end gap-4 md:gap-6",
                row.length === 2 &&
                  (flip
                    ? "md:grid-cols-[1fr_0.71fr]"
                    : "md:grid-cols-[0.71fr_1fr]")
              )}
            >
              {row.map((src, i) => {
                const narrow = row.length === 2 && (i === 0) !== flip
                return (
                  <Reveal key={i} delay={i * 0.15}>
                    <PhotoTrigger
                      index={r * 2 + i + 1}
                      label={`View photo ${r * 2 + i + 2} of ${title} larger`}
                    >
                      <FittedImage
                        src={src}
                        alt={`${title} — photo ${r * 2 + i + 2}`}
                        sizes={SIZES.listingGallery}
                        quality={QUALITY}
                        className={cn(
                          "bg-neutral-200",
                          row.length === 1
                            ? "aspect-video"
                            : narrow
                              ? "aspect-4/5"
                              : "aspect-5/4"
                        )}
                      />
                    </PhotoTrigger>
                  </Reveal>
                )
              })}
            </div>
          )
        })}
      </div>
    </section>
  )
}

/** The first two optional facts a listing has, e.g. size + lot for a house. */
function extraStats(p: Property) {
  const all: { icon: LucideIcon; label: string; value?: string }[] = [
    { icon: Ruler, label: "Square Footage", value: p.sqft },
    { icon: LandPlot, label: "Lot Size", value: p.lot },
    { icon: Car, label: "Parking", value: p.parking },
    { icon: DoorOpen, label: "Rooms", value: p.rooms },
  ]
  return all
    .flatMap((s) => (s.value ? [{ ...s, value: s.value }] : []))
    .slice(0, 2)
}

function ctaLabel(p: Property) {
  if (!p.closed) return "Book a Viewing"
  const lease = p.closed.status === "leased"
  if (p.closed.side === "buyer")
    return lease ? "Find a Rental" : "Find Your Home"
  return lease ? "List Your Rental" : "Sell Your Home"
}

export function ListingDetail({ p }: { p: Property }) {
  return (
    <article className="bg-paper text-ink">
      <PhotoViewer
        photos={[p.image, ...(p.gallery ?? [])]}
        title={p.title}
        mapHref={mapsHref(p)}
        textMessage={listingTextMessage(p)}
      >
        <div className="container-site pt-[clamp(7.5rem,12vw,10rem)] pb-[clamp(4.5rem,9vw,7.5rem)]">
          <Reveal y={24}>
            <Link
              href={`/#${listingAnchor(p)}`}
              className="inline-flex items-center gap-2 text-neutral-500 transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-4" />
              All Listings
            </Link>
          </Reveal>

          {/* Title block */}
          <div className="mx-auto mt-10 flex max-w-[53rem] flex-col items-center gap-6 text-center md:mt-6">
            <Reveal y={24}>
              <p className="text-neutral-500">
                [ {p.closed && `${closedLabel(p)} · `}
                {p.area} · {p.type} ]
              </p>
            </Reveal>
            {/* The address headline opens Google Maps in a new tab */}
            <a
              href={mapsHref(p)}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-opacity duration-300 hover:opacity-70"
            >
              <SplitText
                as="h1"
                trigger="load"
                delay={0.1}
                lines={[p.title]}
                className="text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] font-medium tracking-[-0.03em]"
              />
              <span className="sr-only">(opens in Google Maps)</span>
            </a>
            <Reveal delay={0.15}>
              <a
                href={mapsHref(p)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-neutral-500 underline-offset-4 transition-colors hover:text-ink hover:underline"
              >
                <MapPin aria-hidden className="size-4" />
                View on Google Maps
                <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            </Reveal>
            <Reveal delay={0.2} className="max-w-xl">
              <p className="text-lg leading-relaxed text-neutral-600">
                {p.summary}
              </p>
            </Reveal>
          </div>

          {/* Banner */}
          <Reveal delay={0.3} className="mt-12 md:mt-16">
            {/* Same frame as before, filled without cropping (see FittedImage).
              Click opens the full-screen viewer. */}
            <PhotoTrigger index={0} label={`View photos of ${p.title} larger`}>
              <FittedImage
                src={p.image}
                alt={`${p.title} in ${p.area}`}
                preload
                sizes={SIZES.listingHero}
                quality={QUALITY}
                className="aspect-4/3 bg-neutral-200 md:aspect-21/9"
              >
                {p.closed ? (
                  <ClosedTag
                    label={closedLabel(p)}
                    className="absolute top-4 left-4"
                  />
                ) : (
                  p.offer === "lease" && (
                    <ClosedTag
                      label="For Lease"
                      tone="light"
                      live
                      className="absolute top-4 left-4"
                    />
                  )
                )}
              </FittedImage>
            </PhotoTrigger>
          </Reveal>

          {/* Price + location, then two columns of facts */}
          <Stagger
            className="mt-10 grid gap-10 md:mt-14 md:grid-cols-[1fr_1.15fr_1fr] md:gap-8 lg:gap-14"
            each={0.12}
          >
            <div className="flex h-full flex-col items-start justify-between gap-6">
              <div>
                <p className="text-neutral-500">
                  [{" "}
                  {p.closed
                    ? `${closedLabel(p)} for`
                    : p.offer === "lease"
                      ? "For lease at"
                      : "Listed at"}{" "}
                  ]
                </p>
                <p className="mt-2 text-[clamp(2rem,3.5vw,3rem)] leading-none font-medium tracking-tight">
                  {p.price}
                  {isLease(p) && (
                    <span className="text-lg font-normal tracking-normal text-neutral-500">
                      /month
                    </span>
                  )}
                </p>
                {p.closed && (
                  <p className="mt-3 text-neutral-500">
                    {p.closed.side === "buyer" && (
                      <>
                        <span className="font-medium text-ink">
                          I represented the{" "}
                          {p.closed.status === "leased" ? "tenant" : "buyer"}
                        </span>{" "}
                        ·{" "}
                      </>
                    )}
                    Listed at{" "}
                    <span
                      className={cn(
                        p.closed.listPrice !== p.price && "line-through"
                      )}
                    >
                      {p.closed.listPrice}
                    </span>
                    {p.closed.side === "seller" && (
                      <>
                        {" "}
                        ·{" "}
                        <span className="font-medium text-ink">
                          {p.closed.percentOfList}% of asking
                        </span>
                      </>
                    )}
                    {p.closed.term && ` · ${p.closed.term}`} ·{" "}
                    {p.closed.daysOnMarket}&nbsp;days on market
                  </p>
                )}
                <p className="mt-4 flex items-center gap-2 font-medium">
                  <MapPin className="size-4" />
                  {p.area}, Ontario
                </p>
                {/* RECO: agent and brokerage identified on every ad. Past deals
                  name the brokerage Sara was with at the time. */}
                <p className="mt-4 border-l border-neutral-300 pl-3 text-sm leading-relaxed text-neutral-500">
                  {brand.agent}, {brand.role}
                  <br />
                  {/* Today's brokerage links to its Google profile; a past
                      deal's earlier brokerage is plain text. */}
                  {!p.closed?.brokerage ||
                  p.closed.brokerage === brand.brokerage ? (
                    <BrokerageLink className="hover:text-ink" />
                  ) : (
                    p.closed.brokerage
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <AnimatedButton href="#contact">{ctaLabel(p)}</AnimatedButton>
                {/* Opens Messages with a starter text about this home */}
                <AnimatedButton
                  href={textHref(listingTextMessage(p))}
                  tone="light"
                  icon={<MessageCircle className="size-4" />}
                  className="border border-ink"
                >
                  Text Sara
                </AnimatedButton>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <Stat icon={House} label="Property Type" value={p.type} />
              <Stat icon={BedDouble} label="Bedrooms" value={p.beds} />
              <Stat icon={Bath} label="Bathrooms" value={p.baths} />
            </div>
            <div className="flex flex-col gap-4">
              {extraStats(p).map((s) => (
                <Stat key={s.label} {...s} />
              ))}
              <Stat icon={MapPin} label="Area" value={p.area} />
            </div>
          </Stagger>

          {/* Write-up, pushed to the right like an editorial column */}
          <div className="mt-[clamp(4.5rem,9vw,7.5rem)] flex flex-col gap-14 md:ml-auto md:max-w-[67.5%] md:gap-20">
            <Block title="Property Overview">
              <div className="flex flex-col gap-4 text-lg leading-relaxed text-neutral-600">
                {p.overview.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </Block>
            <Block title="Key Features">
              <BulletList items={p.features} />
            </Block>
            {p.nearby && p.nearby.length > 0 && (
              <Block title="Location &amp; Neighbourhood">
                <BulletList
                  items={p.nearby.map((n) => (
                    <>
                      <span className="font-medium text-ink">{n.time}</span> to{" "}
                      {n.place}
                    </>
                  ))}
                />
              </Block>
            )}
          </div>

          {p.gallery && p.gallery.length > 0 && (
            <Gallery title={p.title} photos={p.gallery} />
          )}
        </div>
      </PhotoViewer>
    </article>
  )
}
