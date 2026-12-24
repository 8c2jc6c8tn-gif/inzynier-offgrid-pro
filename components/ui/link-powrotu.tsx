import Link from "next/link"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * „← Pulpit” / „← Perspektywy” — the one back link of the pages that have no breadcrumb bar (module list,
 * projects, settings, outlook). Five screens used to copy the same class string; a touch screen now gets a
 * 44 px tall tap area (Apple HIG) without changing how the link looks.
 */
export function LinkPowrotu({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center rounded-md text-small text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none pointer-coarse:min-h-11 pointer-coarse:pr-4",
        className,
      )}
    >
      {children}
    </Link>
  )
}
