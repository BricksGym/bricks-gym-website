import type { NextConfig } from "next";
import { clubSystems } from "./src/config/gym";

const isProd = process.env.NODE_ENV === "production";
const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? " https://plausible.io" : "";
const clubOrigins = clubSystems.allowedOrigins.join(" ");

/**
 * Content Security Policy: the list of outside websites our pages may load
 * things from. Club Systems' domains are added from src/config/gym.ts.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${plausible}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' https://challenges.cloudflare.com${plausible}`,
  `frame-src 'self' https://www.google.com https://challenges.cloudflare.com ${clubOrigins}`.trim(),
  `form-action 'self' ${clubOrigins}`.trim(),
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

/**
 * The Club Systems widget pages under /widgets (see src/lib/club-widgets.ts).
 * They load Club Systems' scripts and icon fonts, and only our own pages may frame them.
 */
const widgetIcons = "https://cdn.materialdesignicons.com https://cdn.jsdelivr.net https://use.fontawesome.com";
const widgetCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://storage.googleapis.com/hcs_cdn_prod/",
  `style-src 'self' 'unsafe-inline' ${widgetIcons}`,
  "img-src 'self' data: https:",
  `font-src 'self' data: ${widgetIcons}`,
  "connect-src https://clubs.healthclubsystems.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const headersFor = (policy: string, frameOptions: string) => [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: frameOptions },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  ...(isProd
    ? [
        { key: "Content-Security-Policy", value: policy },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      ]
    : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/((?!widgets/).*)", headers: headersFor(csp, "DENY") },
      { source: "/widgets/:path*", headers: headersFor(widgetCsp, "SAMEORIGIN") },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
