// Writes src/lib/lastModified.json: the date each page's own source last changed (from git),
// so the sitemap gives search engines real "last modified" dates instead of the build time.
// Run before committing: npm run seo:dates
import { execFileSync } from "child_process";
import { readdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
const today = new Date().toISOString().slice(0, 10);
const changed = new Set(execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).split("\n").filter(Boolean).map((l) => l.slice(3).trim()));
const dateOf = (paths) => {
  let best = "";
  for (const p of paths) {
    if (!existsSync(p)) continue;
    if ([...changed].some((c) => c === p || c.startsWith(p.replace(/\/$/, "") + "/"))) return today;
    const d = execFileSync("git", ["log", "-1", "--format=%cs", "--", p], { encoding: "utf8" }).trim();
    if (d > best) best = d;
  }
  return best || today;
};
const out = {};
const pages = ["", "electrical", "scada", "calculators", "suites", "examples", "guides", "resources", "samples", "about", "verification", "validation", "terms", "privacy", "standards"];
for (const p of pages) out[`/${p}`.replace(/\/$/, "") || "/"] = dateOf([p ? `src/app/${p}/page.tsx` : "src/app/page.tsx"]);
for (const d of readdirSync("src/app/calculators", { withFileTypes: true })) if (d.isDirectory() && !d.name.startsWith("[")) out[`/calculators/${d.name}`] = dateOf([`src/app/calculators/${d.name}/`]);
const findIn = (dir, slug) => readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => join(dir, f)).find((f) => readFileSync(f, "utf8").includes(`"${slug}"`));
for (const [dir, base] of [["src/lib/workedExamples", "/examples"], ["src/lib/guides", "/guides"]]) {
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".ts"))) for (const m of readFileSync(join(dir, f), "utf8").matchAll(/slug:\s*"([^"]+)"/g)) {
    const file = findIn(dir, m[1]);
    out[`${base}/${m[1]}`] = dateOf(file ? [file] : []);
  }
}
const catDate = dateOf(["src/lib/calculatorCatalog.ts", "src/app/calculators/[category]/page.tsx"]);
out["__category__"] = catDate;
writeFileSync("src/lib/lastModified.json", JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1) + "\n");
console.log(`lastModified.json: ${Object.keys(out).length} routes`);
