import { ArrowUpRight } from "lucide-react"

import { brand } from "@/lib/site-data"
import { cn } from "@/lib/utils"

/**
 * The brokerage's name (as registered with RECO), linking to its Google
 * Business Profile in a new tab. The arrow and screen-reader note make it clear
 * the link leaves the site (RECO Bulletin 5.3).
 */
export function BrokerageLink({ className }: { className?: string }) {
  return (
    <a
      href={brand.brokerageUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1 underline-offset-4 transition-colors hover:underline",
        className
      )}
    >
      {brand.brokerage}
      <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
      <span className="sr-only">(opens Google Business Profile)</span>
    </a>
  )
}
