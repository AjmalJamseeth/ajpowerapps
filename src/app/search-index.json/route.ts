import { buildSearchIndex } from "@/lib/searchIndex";
import { domainOfHref } from "@/lib/domains";

// The site search list as one static file. The search box fetches it the
// first time it is used, so the list is no longer embedded in every page.
export const dynamic = "force-static";

export function GET() {
  const items = buildSearchIndex().map((s) => (s.kind === "Calculator" ? { ...s, domain: domainOfHref(s.href) } : s));
  return Response.json(items, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=31536000" } });
}
