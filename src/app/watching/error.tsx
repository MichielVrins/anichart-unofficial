"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Button } from "~/components/ui/button";

export default function WatchingError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <h1 className="text-2xl font-semibold">Schedule unavailable</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Airing times could not be loaded.
      </p>
      <div className="mt-6 flex items-center gap-4">
        <Button onClick={reset} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" aria-hidden />
          Try again
        </Button>
        <Link href="/" className="text-sm underline underline-offset-4">
          Season chart
        </Link>
      </div>
    </main>
  );
}
