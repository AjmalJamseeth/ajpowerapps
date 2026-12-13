import NextLink from "next/link";
import type { ComponentProps } from "react";

// Site-wide link. Next.js prefetches every page a <Link> points to as soon as
// the link is on screen — including the (hidden) menu links — so one visit
// could fetch dozens of pages. On Vercel every such fetch counts against the
// ISR read and origin transfer limits. Prefetch is therefore off by default;
// pages are static and load quickly on click. A link can still opt in with
// prefetch={true}.
export default function Link({ prefetch = false, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />;
}
