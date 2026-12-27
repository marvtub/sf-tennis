import type { Metadata } from "next";
import { Suspense } from "react";
import HomePage from "@/components/HomePage";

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
    <Suspense fallback={<main className="p-4"><h1>Court Finder</h1>Loading courts…</main>}>
      <HomePage />
    </Suspense>
  );
}
