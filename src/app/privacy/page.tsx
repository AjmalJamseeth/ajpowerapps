import Link from "@/components/AppLink";
import NavBar from "@/components/NavBar";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/privacy",
  "Privacy Notice",
  "What AJapps does with your data: calculations run in your browser, projects stay on your device, feedback goes through Web3Forms, and page statistics are counted without cookies."
);

const UPDATED = "November 2026";

const SECTIONS: { h: string; p: string[] }[] = [
  {
    h: "In short",
    p: [
      "AJapps has no user accounts, no advertising and no tracking cookies. Calculations run in your own browser, and what you type into a calculator is not sent to a server unless you choose to send it with a feedback message.",
    ],
  },
  {
    h: "Calculations and projects",
    p: [
      "Every calculator, analyser and suite runs on your device. Files you open (captures, SCL files, CSV exports, collector reports) are read by your browser and are not uploaded.",
      "Some tools save your projects in your browser's local storage so they are still there next time. This data stays on your device; you can delete it with the tool's own clear or delete button, or by clearing the site data in your browser.",
    ],
  },
  {
    h: "Feedback",
    p: [
      "When you press Send in the feedback form, your message, the page address, a snapshot of the inputs and results shown on the page (so the problem can be reproduced) and, only if you enter it, your email address are sent through Web3Forms (web3forms.com), which forwards them by email to the site owner. They are used only to answer you and to fix the reported problem, and are not shared with anyone else.",
      "You can read the full text before sending with Copy or Download in the same form, and send it by any other route if you prefer.",
    ],
  },
  {
    h: "Page statistics",
    p: [
      "The site uses Vercel Web Analytics to count page views, referring sites, country and device type. It does not use cookies and does not identify individual visitors; the figures are only seen in aggregate.",
    ],
  },
  {
    h: "Hosting",
    p: [
      "The site is hosted by Vercel. Like any web host, Vercel processes technical request data (such as IP address and browser type) to deliver the pages and protect the service. See Vercel's own privacy policy for details.",
    ],
  },
  {
    h: "Downloads",
    p: [
      "Downloadable tools (for example the AJ Collector script or the AJ Field Companion) run on your own computer and do not send data back to AJapps. Their output files stay with you unless you choose to share them.",
    ],
  },
  {
    h: "Questions and changes",
    p: [
      "For any question about this notice, or to ask for a feedback message to be deleted, use the feedback form on any page. This notice may be updated; the date below shows the latest revision.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col">
      <NavBar />
      <div className="mx-auto w-full max-w-3xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Privacy notice</h1>
        <p className="mt-3 text-sm text-muted">Last updated {UPDATED}</p>
        {SECTIONS.map((s) => (
          <section key={s.h}>
            <h2 className="mt-10 text-xl font-semibold text-foreground">{s.h}</h2>
            {s.p.map((t) => (
              <p key={t} className="mt-3 text-muted">
                {t}
              </p>
            ))}
          </section>
        ))}
        <p className="mt-10 text-muted">
          See also{" "}
          <Link href="/terms" className="text-accent-2 hover:underline">
            Terms of use &amp; disclaimer
          </Link>{" "}
          and{" "}
          <Link href="/about" className="text-accent-2 hover:underline">
            About
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
