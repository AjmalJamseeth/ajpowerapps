import type { MetadataRoute } from "next";
import { CALCULATOR_GROUPS } from "@/lib/calculatorCatalog";
import { WORKED_EXAMPLES } from "@/lib/workedExamples";
import { GUIDES } from "@/lib/guides";
import { CATEGORY_PAGES } from "@/lib/categories";
import { STANDARD_FAMILIES } from "@/lib/standards";
import LAST_MODIFIED from "@/lib/lastModified.json";

// Auto-generated from the same catalog/example/guide data the pages
// themselves render from, so every live calculator, worked example and
// guide is listed here automatically — new content added to those source
// files shows up in the sitemap on the next deploy with no manual step.
const BASE_URL = "https://www.ajpowerapps.com";

// Real last-change dates per page (scripts/seo-dates.mjs, from git); pages missing there get no date.
const LM = LAST_MODIFIED as Record<string, string>;
const lm = (path: string): Date | undefined => (LM[path] ? new Date(LM[path]) : undefined);

export default function sitemap(): MetadataRoute.Sitemap {

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: lm("/"), changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/electrical`, lastModified: lm("/electrical"), changeFrequency: "weekly", priority: 0.95 },
    { url: `${BASE_URL}/scada`, lastModified: lm("/scada"), changeFrequency: "weekly", priority: 0.95 },
    { url: `${BASE_URL}/calculators`, lastModified: lm("/calculators"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/suites`, lastModified: lm("/suites"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/standards`, lastModified: lm("/standards"), changeFrequency: "monthly", priority: 0.7 },
    ...STANDARD_FAMILIES.map((f) => ({ url: `${BASE_URL}/standards/${f.id}`, lastModified: lm("/standards"), changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${BASE_URL}/examples`, lastModified: lm("/examples"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/guides`, lastModified: lm("/guides"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/resources`, lastModified: lm("/resources"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/samples`, lastModified: lm("/samples"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/about`, lastModified: lm("/about"), changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE_URL}/verification`, lastModified: lm("/verification"), changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/validation`, lastModified: lm("/validation"), changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/terms`, lastModified: lm("/terms"), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/privacy`, lastModified: lm("/privacy"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const calculatorRoutes: MetadataRoute.Sitemap = CALCULATOR_GROUPS.flatMap((group) =>
    group.calculators
      .filter((calc) => calc.status === "live")
      .map((calc) => ({
        url: `${BASE_URL}${calc.href}`,
        lastModified: lm(calc.href),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }))
  );

  const exampleRoutes: MetadataRoute.Sitemap = WORKED_EXAMPLES.map((example) => ({
    url: `${BASE_URL}/examples/${example.slug}`,
    lastModified: lm(`/examples/${example.slug}`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const guideRoutes: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: `${BASE_URL}/guides/${guide.slug}`,
    lastModified: lm(`/guides/${guide.slug}`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = Object.values(CATEGORY_PAGES).map((c) => ({
    url: `${BASE_URL}/calculators/${c.slug}`,
    lastModified: lm("__category__"),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  // a tool listed in two categories appears once
  const seen = new Set<string>();
  return [...staticRoutes, ...categoryRoutes, ...calculatorRoutes, ...exampleRoutes, ...guideRoutes].filter((r) => (seen.has(r.url) ? false : (seen.add(r.url), true)));
}