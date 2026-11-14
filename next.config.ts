import type { NextConfig } from "next";

// Build identifier shown in page footers and PDF reports, so a page or report
// can always be traced to the release that produced it. Vercel provides the
// commit; local builds fall back to "local".
const BUILD_ID = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.BUILD_ID_OVERRIDE || "local").slice(0, 7);
const BUILD_DATE = new Date().toISOString().slice(0, 10);

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_ID: BUILD_ID,
    NEXT_PUBLIC_BUILD_DATE: BUILD_DATE,
  },
  // Hides the dev-mode "N" indicator badge (Route/Bundler/Route Info popup)
  // shown while running `next dev`. Dev-only — it never appears for site
  // visitors or in the production build either way. Compile/runtime errors
  // still surface normally with this off.
  devIndicators: false,

  // Security headers (audit M2). The enforced policy is deliberately small
  // (no framing by other sites, no plugins, no <base> hijack). The full
  // content policy runs in report-only mode first: check the browser console
  // on the suites, PDF export and feedback form, then move it to the
  // enforced header once no violations are reported.
  async headers() {
    const fullPolicy = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://va.vercel-scripts.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "media-src 'self' data: blob:",
      "connect-src 'self' data: blob: https://api.web3forms.com https://vitals.vercel-insights.com",
      "worker-src 'self' blob:",
      "frame-src 'self' blob:",
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
          { key: "Content-Security-Policy-Report-Only", value: fullPolicy },
        ],
      },
    ];
  },

  // One canonical host: the bare domain redirects to www, and the retired
  // Multi-Bus IDMT Grading page redirects to the merged IDMT calculator.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "ajpowerapps.com" }],
        destination: "https://www.ajpowerapps.com/:path*",
        permanent: true,
      },
      {
        source: "/calculators/idmt-grading",
        destination: "/calculators/idmt",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
