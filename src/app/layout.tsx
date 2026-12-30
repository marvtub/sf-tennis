import type { Metadata } from "next";
import { GITHUB_URL, SITE_URL } from "@/lib/agent-readiness";
import "./globals.css";

const title = "Court Finder | Tennis, Padel, Ping Pong & Pickleball";
const description = "Find ping pong tables and book tennis and padel courts in Berlin, Germany. Find live tennis and pickleball times in San Francisco and Mountain View.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Court Finder",
  title: { default: title, template: "%s | Court Finder" },
  description,
  keywords: [
    "San Francisco tennis courts",
    "pickleball courts",
    "court availability",
    "Berlin padel courts",
    "Berlin tennis courts",
    "Berlin ping pong tables",
    "Tischtennisplatten Berlin",
  ],
  authors: [{ name: "Marvin Aziz", url: "https://marvinaziz.de" }],
  creator: "Marvin Aziz",
  publisher: "Marvin Aziz",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Court Finder",
    title,
    description,
    images: [
      {
        url: "/screenshots/court-details.webp",
        width: 1280,
        height: 720,
        alt: "Court Finder showing a California venue",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/screenshots/court-details.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Court Finder",
  applicationCategory: "SportsApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  codeRepository: GITHUB_URL,
  author: {
    "@type": "Person",
    name: "Marvin Aziz",
    url: "https://marvinaziz.de",
  },
  description,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect to hot APIs to save ~100ms on TLS handshake */}
        <link rel="preconnect" href="https://api.mapbox.com" crossOrigin="" />
        <link rel="preconnect" href="https://api.rec.us" crossOrigin="" />
        <link rel="dns-prefetch" href="https://www.google.com" />
        <link rel="help" href="/docs" />
        <link
          rel="service-desc"
          type="application/vnd.oai.openapi+json"
          href="/openapi.json"
        />
        <link
          rel="api-catalog"
          type="application/linkset+json"
          href="/.well-known/api-catalog"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
