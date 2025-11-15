import { QueryClient } from "@tanstack/react-query";
import { DemoHeader } from "@/components/DemoHeader";
import { Demo3Client } from "./client";
import { createPrefetch } from "@/lib/prefetch";
import { BirthdayApiResponse, BirthdayStatsResponse } from "@/lib/types";

/**
 * Demo 3: BFF + TanStack Query with Server Prefetch
 *
 * This demo shows the ultimate pattern:
 * 1. Server prefetches critical data (must succeed)
 * 2. Server prefetches optional data (can fail gracefully)
 * 3. Client hydrates from prefetched cache (instant render)
 * 4. TanStack Query manages caching, deduplication, and errors
 * 5. Sentry tracks failures without breaking UX
 *
 * Teaching points:
 * - Critical queries throw if they fail (page won't render without essential data)
 * - Optional queries return null if they fail (page still works, feature degrades)
 * - Server prefetch eliminates the "loading" state on first paint
 * - Timeout prevents slow queries from hanging the page (5 second default)
 * - All failures are logged to Sentry for monitoring
 */
export default async function Demo3Page() {
  // Create a new QueryClient for this request
  // IMPORTANT: Each request gets its own client to avoid cross-request pollution
  const queryClient = new QueryClient();

  // Create the prefetch helper with timeout (5 seconds default)
  const prefetch = createPrefetch(queryClient, 5000);

  // Determine the base URL for server-side fetching
  // In production, use NEXT_PUBLIC_BASE_URL or construct from headers
  // In development, use localhost with the current port
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const host = process.env.NEXT_PUBLIC_BASE_URL?.replace(/^https?:\/\//, "") || "localhost:3000";
  const baseUrl = `${protocol}://${host}`;

  try {
    // Critical query: Must succeed or page will error
    // This will be instant on the client because it's prefetched
    await prefetch.criticalQuery(
      ["birthdays"],
      async (): Promise<BirthdayApiResponse> => {
        const response = await fetch(`${baseUrl}/api/birthdays`, {
          cache: "no-store", // Don't cache during development
        });

        if (!response.ok) {
          throw new Error("Failed to fetch birthdays from BFF");
        }

        return response.json();
      }
    );

    // Optional query: If this fails, page still works but stats won't show
    // The client will gracefully degrade and show a message instead
    await prefetch.optionalQuery(
      ["birthdays", "stats"],
      async (): Promise<BirthdayStatsResponse> => {
        const response = await fetch(`${baseUrl}/api/birthdays/stats`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch stats from BFF");
        }

        return response.json();
      }
    );

    // Dehydrate the query cache to send to the client
    const dehydratedState = prefetch.dehydrate();

    return (
      <div className="min-h-screen bg-slate-900">
        <DemoHeader
          stage={3}
          title="Demo 3: BFF + TanStack Query with Prefetch"
          description="The ultimate pattern: Server prefetches critical and optional queries. Critical data must succeed (instant render). Optional features degrade gracefully if they fail. All errors are tracked in Sentry."
          badgeText="BEST PRACTICE"
          badgeColor="green"
        />

        <Demo3Client dehydratedState={dehydratedState} />
      </div>
    );
  } catch (error) {
    // If a critical query fails, we'll hit this error boundary
    // In production, you'd want a proper error page/boundary component
    console.error("[Demo 3] Critical query failed:", error);

    return (
      <div className="min-h-screen bg-slate-900">
        <DemoHeader
          stage={3}
          title="Demo 3: BFF + TanStack Query with Prefetch"
          description="Critical query failure demonstration"
          badgeText="ERROR"
          badgeColor="red"
        />

        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg">
            <h2 className="text-xl font-bold mb-2">Critical Query Failed</h2>
            <p className="mb-2">
              A critical query failed during server prefetch. The page cannot render without
              this essential data.
            </p>
            <p className="text-sm bg-red-200 p-3 rounded font-mono mt-3">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
            <p className="text-sm mt-3">
              This error has been logged to Sentry for investigation. In a production app,
              you would show a proper error page here.
            </p>
          </div>
        </main>
      </div>
    );
  }
}
