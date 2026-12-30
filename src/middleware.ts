import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import {
  DISCOVERY_CACHE_CONTROL,
  DISCOVERY_LINK_HEADER,
  DOCS_MARKDOWN,
  HOME_MARKDOWN,
} from "./lib/agent-readiness";

const RATE_LIMIT_MAX_REQUESTS = 60; // 60 req/min for API routes
const MAP_LOAD_LIMIT = 100; // 100 page loads per minute (very generous)
const DISCOVERY_LIMIT = 40; // 40 discovery docs/min — full agent walk + retries

interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface RateLimitEnv extends CloudflareEnv {
  API_RATE_LIMITER: RateLimitBinding;
  PAGE_RATE_LIMITER: RateLimitBinding;
  DISCOVERY_RATE_LIMITER: RateLimitBinding;
}

// ── Security headers ──
//
// CSP allows 'unsafe-inline' for script/style because Next App Router inlines
// hydration scripts and Mapbox GL inlines styles; tightening that would
// require a nonce pipeline. The other headers are unambiguous wins.
//
// Mapbox connects to api.mapbox.com (tiles + Directions) and events.mapbox.com
// (telemetry). Tile/sprite/glyph assets live under *.tiles.mapbox.com.
// Browsers also fetch live court availability from api.rec.us and forecasts
// from api.open-meteo.com directly (rec.us blocks server runtimes), so both
// hosts must stay in connect-src or the app silently shows zero slots.

export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline'",
  // Only the two booking providers’ public venue image hosts.
  "img-src 'self' data: blob: https://*.mapbox.com https://*.tiles.mapbox.com https://prod-rec-tech-img-bucket-8656aa2.s3.us-west-1.amazonaws.com https://cdn.playtomic.io/tenants/",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "connect-src 'self' https://api.mapbox.com https://events.mapbox.com https://*.tiles.mapbox.com https://api.rec.us https://api.open-meteo.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("Content-Security-Policy", CSP);
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "geolocation=(self), camera=(), microphone=(), payment=(), usb=()"
  );
  res.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  return res;
}

function applyDiscoveryHeaders(res: NextResponse): NextResponse {
  res.headers.set("Link", DISCOVERY_LINK_HEADER);
  return res;
}

function splitHeaderValue(value: string, delimiter: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let inQuotes = false;
  let escaped = false;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];

    if (escaped) {
      escaped = false;
    } else if (inQuotes && character === "\\") {
      escaped = true;
    } else if (character === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && character === delimiter) {
      parts.push(value.slice(start, index));
      start = index + 1;
    }
  }

  parts.push(value.slice(start));
  return parts;
}

function acceptsMarkdown(request: NextRequest): boolean {
  const accept = request.headers.get("accept");
  if (!accept) return false;

  return splitHeaderValue(accept, ",").some((mediaRange) => {
    const [type, ...parameters] = splitHeaderValue(mediaRange, ";");
    if (type.trim().toLowerCase() !== "text/markdown") return false;

    const qualityParameter = parameters.find((parameter) => {
      const separator = parameter.indexOf("=");
      return separator !== -1 &&
        parameter.slice(0, separator).trim().toLowerCase() === "q";
    });

    if (!qualityParameter) return true;

    const separator = qualityParameter.indexOf("=");
    const quality = Number(qualityParameter.slice(separator + 1).trim());
    return Number.isFinite(quality) && quality > 0;
  });
}

function markdownResponse(markdown: string): NextResponse {
  return applySecurityHeaders(
    applyDiscoveryHeaders(
      new NextResponse(markdown, {
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Cache-Control": DISCOVERY_CACHE_CONTROL,
        },
      })
    )
  );
}

function isDiscoveryPath(pathname: string): boolean {
  return (
    pathname === "/docs.md" ||
    pathname === "/llms.txt" ||
    pathname === "/llm.txt" ||
    pathname === "/openapi.json" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname.startsWith("/.well-known/")
  );
}

export async function middleware(request: NextRequest) {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  const pathname = request.nextUrl.pathname;
  const isApi = pathname.startsWith("/api/");
  const isPage = pathname === "/";
  const isDocs = pathname === "/docs";
  const isDiscovery = isDiscoveryPath(pathname);
  const limit = isApi
    ? RATE_LIMIT_MAX_REQUESTS
    : isDiscovery
      ? DISCOVERY_LIMIT
      : MAP_LOAD_LIMIT;
  const env = getCloudflareContext().env as RateLimitEnv;
  const rateLimiter = isApi
    ? env.API_RATE_LIMITER
    : isDiscovery
      ? env.DISCOVERY_RATE_LIMITER
      : env.PAGE_RATE_LIMITER;
  const { success } = await rateLimiter.limit({ key: ip });

  if (!success) {
    return applySecurityHeaders(
      NextResponse.json(
        { error: "Too many requests. Please slow down." },
        {
          status: 429,
          headers: {
            "Retry-After": "60",
            "X-RateLimit-Limit": String(limit),
            "Cache-Control": "private, no-store",
          },
        }
      )
    );
  }

  if (acceptsMarkdown(request)) {
    if (isPage) return markdownResponse(HOME_MARKDOWN);
    if (isDocs) return markdownResponse(DOCS_MARKDOWN);
  }

  const response = applySecurityHeaders(NextResponse.next());
  return isPage || isDocs ? applyDiscoveryHeaders(response) : response;
}

export const config = {
  matcher: [
    "/",
    "/docs",
    "/docs.md",
    "/llms.txt",
    "/llm.txt",
    "/openapi.json",
    "/robots.txt",
    "/sitemap.xml",
    "/.well-known/:path*",
    "/api/:path*",
  ],
};
