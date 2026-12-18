import Link from "@/components/AppLink";
import { notFound } from "next/navigation";
import NavBar from "@/components/NavBar";
import { JsonLd } from "@/components/JsonLd";
import { collectionJsonLd, pageMeta } from "@/lib/seo";
import { categoryHref } from "@/lib/categories";
import { STANDARD_FAMILIES, toolsOfFamily, familyCount } from "@/lib/standards";

export const dynamicParams = false;
export function generateStaticParams() {
  return STANDARD_FAMILIES.map((f) => ({ family: f.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ family: string }> }) {
  const { family } = await params;
  const f = STANDARD_FAMILIES.find((x) => x.id === family);
  if (!f) return {};
  return pageMeta(`/standards/${f.id}`, f.title, f.intro);
}

export default async function StandardFamilyPage({ params }: { params: Promise<{ family: string }> }) {
  const { family } = await params;
  const f = STANDARD_FAMILIES.find((x) => x.id === family);
  if (!f) notFound();
  const groups = toolsOfFamily(f);
  return (
    <div className="flex flex-1 flex-col">
      <JsonLd data={[collectionJsonLd(`/standards/${f.id}`, `${f.name} calculators and tools`, f.intro, groups.flatMap((g) => g.tools.map((t) => ({ name: t.name, path: t.href }))))]} />
      <NavBar />
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href="/calculators" className="hover:underline">All tools</Link> › <Link href="/standards" className="hover:underline">By standard</Link> › <span className="text-foreground">{f.name}</span>
        </nav>
        <h1 className="mt-3 text-2xl font-semibold text-foreground sm:text-3xl">{f.name} calculators and tools</h1>
        <p className="mt-3 max-w-3xl text-muted">{f.intro}</p>
        <p className="mt-2 text-sm text-muted">{familyCount(f)} tools, grouped by category. Each tool page names the exact standard, edition and clauses it uses.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {STANDARD_FAMILIES.filter((x) => x.id !== f.id).map((x) => (
            <Link key={x.id} href={`/standards/${x.id}`} className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-muted hover:text-accent-2">{x.name}</Link>
          ))}
        </div>
        {groups.map(({ group, tools }) => (
          <section key={group.id} className="mt-10">
            <h2 className="text-lg font-semibold text-foreground"><Link href={categoryHref(group.id)} className="hover:underline">{group.title}</Link></h2>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {tools.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="block h-full rounded-lg border border-border bg-surface p-4">
                    <span className="block font-semibold text-foreground">{t.name}</span>
                    <span className="mt-1 block text-sm text-muted">{t.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
