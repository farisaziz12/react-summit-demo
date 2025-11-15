import { QueryClient } from "@tanstack/react-query";
import { DemoHeader } from "@/components/DemoHeader";
import { Demo4Client } from "./client";
import { createPrefetch } from "@/lib/prefetch";
import { BirthdayApiResponse, BirthdayStatsResponse } from "@/lib/types";

export default async function Demo4Page() {
  const queryClient = new QueryClient();

  const prefetch = createPrefetch(queryClient, 500);

  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const host = process.env.NEXT_PUBLIC_BASE_URL?.replace(/^https?:\/\//, "") || "localhost:3000";
  const baseUrl = `${protocol}://${host}`;

  try {
    await prefetch.criticalQuery(
      ["birthdays"],
      async (): Promise<BirthdayApiResponse> => {
        const response = await fetch(`${baseUrl}/api/birthdays`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch birthdays from BFF");
        }

        return response.json();
      }
    );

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

    const dehydratedState = prefetch.dehydrate();

    return (
      <div className="min-h-screen bg-slate-900">
        <DemoHeader
          stage={4}
          title="Demo 4: BFF + TanStack Query with Short Prefetch Timeout"
          description=""
        />

        <Demo4Client dehydratedState={dehydratedState} />
      </div>
    );
  } catch (error) {
    console.error("[Demo 4] Critical query failed:", error);

    return (
      <div className="min-h-screen bg-slate-900">
        <DemoHeader
          stage={4}
          title="Demo 4: BFF + TanStack Query with Short Prefetch Timeout"
          description=""
        />

        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg">
            <h2 className="text-xl font-bold mb-2">Critical Query Failed</h2>
            <p className="text-sm bg-red-200 p-3 rounded font-mono mt-3">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
          </div>
        </main>
      </div>
    );
  }
}
