import type { Metadata } from "next";
import { Suspense } from "react";
import HomePage from "@/components/HomePage";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "text/markdown": "/llms.txt",
    },
  },
};

export default function Page() {
  return (
    <Suspense fallback={<main className="relative h-dvh"><h1 className="sr-only">Court Finder</h1><LoadingSkeleton /></main>}>
      <HomePage />
    </Suspense>
  );
}
