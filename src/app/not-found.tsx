import Link from "next/link";
import NavBar from "@/components/NavBar";
import SiteSearch from "@/components/SiteSearch";
import { buildSearchIndex } from "@/lib/searchIndex";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  const items = buildSearchIndex();
  return (
    <div className="flex flex-1 flex-col">
      <NavBar />
      <main id="content" className="mx-auto w-full max-w-3xl px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent-2">404</p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">This page does not exist</h1>
        <p className="mt-3 text-muted">
          The address may be mistyped, or the tool has moved. Search for it below or open one of the two sections.
        </p>
        <div className="mt-6"><SiteSearch items={items} /></div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link href="/electrical" className="rounded-xl border border-border bg-surface p-5 hover:border-accent/60">
            <div className="text-xs text-muted">Power · protection · cables · earthing</div>
            <div className="mt-1 font-semibold text-foreground">Electrical Power Engineering →</div>
          </Link>
          <Link href="/scada" className="rounded-xl border border-border bg-surface p-5 hover:border-accent-2/60">
            <div className="text-xs text-muted">IEC 61850 · networks · protocols · commissioning</div>
            <div className="mt-1 font-semibold text-foreground">SCADA, IEC 61850 &amp; Automation →</div>
          </Link>
        </div>
        <p className="mt-8 text-sm text-muted">
          <Link href="/calculators" className="text-accent-2 hover:underline">All tools</Link> ·{" "}
          <Link href="/guides" className="text-accent-2 hover:underline">Guides</Link> ·{" "}
          <Link href="/examples" className="text-accent-2 hover:underline">Worked examples</Link> ·{" "}
          <Link href="/" className="text-accent-2 hover:underline">Home</Link>
        </p>
      </main>
    </div>
  );
}
