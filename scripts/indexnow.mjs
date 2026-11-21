// IndexNow: tells Bing, Yandex, Seznam, Naver and other IndexNow search
// engines which pages are new or changed (https://www.indexnow.org).
//
//   node scripts/indexnow.mjs --all       send every URL in the live sitemap (one-time, from your PC)
//   node scripts/indexnow.mjs --changed   send the pages changed in this release (runs after
//                                         "next build" on Vercel production deploys only)
//   add --dry-run to print the URLs without sending them
//
// The key file public/<KEY>.txt proves ownership of the site. Google does not
// use IndexNow; it reads the sitemap. This script never fails the build: any
// network or API error is only logged.
import { readFileSync, existsSync } from "fs";

const KEY = "9770b1ba43439bf31d49fa86fca22864";
const HOST = "www.ajpowerapps.com"; // canonical host: the bare domain redirects here
const BASE = `https://${HOST}`;
const args = new Set(process.argv.slice(2));
const dry = args.has("--dry-run");

const parse = (xml) => [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: (m[1].match(/<loc>([^<]+)<\/loc>/) ?? [])[1],
  lastmod: ((m[1].match(/<lastmod>([^<]+)<\/lastmod>/) ?? [])[1] ?? "").slice(0, 10),
})).filter((u) => u.loc && u.loc.startsWith(BASE));

async function urlsAll() {
  const r = await fetch(`${BASE}/sitemap.xml`);
  if (!r.ok) throw new Error(`sitemap.xml returned ${r.status}`);
  return parse(await r.text()).map((u) => u.loc);
}

function urlsChanged() {
  // the sitemap this build produced; pages changed most recently share the newest lastmod date
  const f = ".next/server/app/sitemap.xml.body";
  if (!existsSync(f)) throw new Error("built sitemap not found (run after next build)");
  const all = parse(readFileSync(f, "utf8"));
  const newest = all.reduce((m, u) => (u.lastmod > m ? u.lastmod : m), "");
  return all.filter((u) => u.lastmod && u.lastmod === newest).map((u) => u.loc);
}

async function main() {
  if (args.has("--changed") && process.env.VERCEL && process.env.VERCEL_ENV !== "production") {
    console.log(`IndexNow: skipped (${process.env.VERCEL_ENV} deployment)`);
    return;
  }
  if (args.has("--changed") && !process.env.VERCEL && !dry) {
    console.log("IndexNow: skipped (local build; runs on Vercel production deploys)");
    return;
  }
  const urls = args.has("--all") ? await urlsAll() : urlsChanged();
  if (!urls.length) { console.log("IndexNow: no URLs to send"); return; }
  if (dry) { console.log(`IndexNow (dry run): ${urls.length} URLs\n` + urls.join("\n")); return; }
  const body = { host: HOST, key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList: urls.slice(0, 10000) };
  const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify(body) });
  const meaning = { 200: "accepted", 202: "accepted (key check pending)", 400: "bad request", 403: "key not valid (is the key file live?)", 422: "URLs do not match the host or key", 429: "too many requests" }[r.status] ?? "";
  console.log(`IndexNow: sent ${urls.length} URLs → HTTP ${r.status} ${meaning}`);
}

main().catch((e) => console.log(`IndexNow: not sent (${e.message})`));
