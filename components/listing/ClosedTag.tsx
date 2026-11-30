import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

/**
 * Status chip on listing photos. Dark (ink, paper square) marks a closed deal,
 * SOLD / LEASED; light (paper, ink square) marks a home still on offer, such as
 * FOR LEASE, so the two read apart at a glance. `live` pulses the square to
 * show a listing is active right now (the pulse is skipped for visitors who
 * prefer reduced motion).
 */
export function ClosedTag({
  label,
  tone = "dark",
  live = false,
  className,
}: {
  label: string
  tone?: "dark" | "light"
  live?: boolean
  className?: string
}) {
  return (
    <Badge
      className={cn(
        "h-auto gap-2 rounded-none px-2.5 py-1 text-sm font-medium tracking-[0.18em] uppercase",
        tone === "dark"
          ? "bg-ink text-paper"
          : "bg-paper/90 text-ink backdrop-blur",
        className
      )}
    >
      <span aria-hidden className="relative flex size-1.5">
        {live && (
          <span
            className={cn(
              "absolute inset-0 opacity-75 motion-safe:animate-ping",
              tone === "dark" ? "bg-paper" : "bg-ink"
            )}
          />
        )}
        <span
          className={cn(
            "relative size-1.5",
            tone === "dark" ? "bg-paper" : "bg-ink"
          )}
        />
      </span>
      {label}
    </Badge>
  )
}
