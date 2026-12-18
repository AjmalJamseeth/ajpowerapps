import type { Metadata } from "next";
import { FEATURES } from "@/lib/features";
import { calcJsonLd, calcMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { CalcPageExtras } from "@/components/CalcPageExtras";

const HREF = "/calculators/arc-flash-protection-settings";

// If the studio is withdrawn (see src/lib/features.ts) the page stays reachable by its URL but is kept out of search results.
export const metadata: Metadata = FEATURES.studio ? calcMetadata(HREF) : { title: "Protection & Arc-Flash Studio", robots: { index: false, follow: false } };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  if (!FEATURES.studio) return children;
  return (
    <>
      <JsonLd data={calcJsonLd(HREF)} />
      {children}
      <CalcPageExtras href={HREF} />
    </>
  );
}
