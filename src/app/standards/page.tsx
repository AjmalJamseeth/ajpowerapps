import Link from "@/components/AppLink";
import NavBar from "@/components/NavBar";
import { JsonLd } from "@/components/JsonLd";
import { collectionJsonLd, pageMeta } from "@/lib/seo";
import { STANDARD_FAMILIES, familyCount } from "@/lib/standards";

const DESC = "Find electrical and SCADA engineering calculators by the standard they follow: IEC, IEEE, NEC, BS and EN, and NFPA.";
export const metadata = pageMeta("/standards", "Engineering Calculators by Standard – IEC, IEEE, NEC, BS", DESC);

export default function StandardsIndex() {
  return (
    <div className="flex flex-1 flex-col">
      <JsonLd data={[collectionJsonLd("/standards", "Calculators by standard", DESC, STANDARD_FAMILIES.map((f) => ({ name: f.name, path: `/standards/${f.id}` })))]} />
      <NavBar />
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Browse tools by standard</h1>
        <p className="mt-3 max-w-3xl text-muted">
          The same tools as in the <Link href="/calculators" className="text-accent-2 hover:underline">category list</Link>, arranged by the family of standards they are built on. A tool that uses several standards appears under each.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {STANDARD_FAMILIES.map((f) => (
            <Link key={f.id} href={`/standards/${f.id}`} className="rounded-xl border border-border bg-surface p-6">
              <span className="block text-lg font-semibold text-foreground">{f.name} <span className="text-sm font-normal text-muted">· {familyCount(f)} tools</span></span>
              <span className="mt-2 block text-sm text-muted">{f.intro}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
