import { useQuery, QueryClient, DehydratedState } from "@tanstack/react-query";
import { BirthdayChart } from "@/components/BirthdayChart";
import { DebugPanel, DebugMetrics } from "@/components/DebugPanel";
import { BirthdayApiResponse, BirthdayStatsResponse } from "@/lib/types";
import { DemoHeader } from "@/components/DemoHeader";
import { useState, useEffect } from "react";
import { createPrefetch } from "@/lib/prefetch";
import { GetServerSideProps } from "next";

interface Demo4Props {
  dehydratedState: DehydratedState;
}

export default function Demo4Page({ dehydratedState }: Demo4Props) {
  const [startTime] = useState(() => performance.now());
  const [metrics, setMetrics] = useState<DebugMetrics>({
    requestCount: 1,
    timeToData: 0,
  });

  const birthdaysQuery = useQuery({
    queryKey: ["birthdays"],
    queryFn: async (): Promise<BirthdayApiResponse> => {
      const response = await fetch("/api/birthdays");
      if (!response.ok) throw new Error("Failed to fetch birthdays");
      return response.json();
    },
  });

  const statsQuery = useQuery({
    queryKey: ["birthdays", "stats"],
    queryFn: async (): Promise<BirthdayStatsResponse> => {
      const response = await fetch("/api/birthdays/stats");
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
    retry: 1,
  });

  useEffect(() => {
    if (birthdaysQuery.data) {
      const endTime = performance.now();
      const clientHydrationTime = endTime - startTime;

      setMetrics({
        requestCount: 1,
        timeToData: clientHydrationTime,
      });
    }
  }, [birthdaysQuery.data, startTime, statsQuery.isError]);

  return (
    <div className="min-h-screen bg-slate-900">
      <DemoHeader
        stage={4}
        title="Demo 4: BFF + TanStack Query with Short Prefetch Timeout"
        description=""
      />

      <main className="container mx-auto px-4 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <div>
              {birthdaysQuery.isLoading && (
                <div className="bg-white rounded-lg p-8 sm:p-12 shadow-lg">
                  <div className="flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                    <p className="text-gray-600 text-center text-sm sm:text-base">Loading...</p>
                  </div>
                </div>
              )}

              {birthdaysQuery.isError && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                  <strong>Critical Error:</strong> {(birthdaysQuery.error as Error).message}
                </div>
              )}

              {birthdaysQuery.data && (
                <BirthdayChart
                  data={birthdaysQuery.data.buckets}
                  title={`Birthday Distribution (${birthdaysQuery.data.totalUsers.toLocaleString()} Users)`}
                />
              )}
            </div>

            <div>
              {statsQuery.isLoading && (
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mr-3"></div>
                    <p className="text-gray-600 text-sm sm:text-base">Loading...</p>
                  </div>
                </div>
              )}

              {statsQuery.isError && (
                <div className="bg-yellow-50 border border-yellow-400 text-yellow-800 px-4 py-3 rounded">
                  <strong className="text-sm sm:text-base">Optional feature unavailable</strong>
                </div>
              )}

              {statsQuery.data && (
                <div className="bg-white rounded-lg p-4 sm:p-6 shadow-lg">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">
                    Additional Statistics
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                      <div className="text-sm text-blue-600 font-semibold mb-1">
                        Average Age
                      </div>
                      <div className="text-3xl font-bold text-blue-900">
                        {statsQuery.data.averageAge}
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
                      <div className="text-sm text-purple-600 font-semibold mb-1">
                        Most Common Birth Month
                      </div>
                      <div className="text-2xl font-bold text-purple-900">
                        {statsQuery.data.mostCommonMonth}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 sm:space-y-6">
            <DebugPanel metrics={metrics} demoStage={4} />
          </div>
        </div>
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const queryClient = new QueryClient();
  const prefetch = createPrefetch(queryClient, 500); // Short timeout for demo 4

  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const host = process.env.NEXT_PUBLIC_BASE_URL?.replace(/^https?:\/\//, "") || "localhost:3000";
  const baseUrl = `${protocol}://${host}`;

  try {
    // Critical prefetch - will throw error if fails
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

    // Optional prefetch - won't throw error if fails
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

    return {
      props: {
        dehydratedState,
      },
    };
  } catch (error) {
    console.error("[Demo 4] Critical query failed:", error);

    // Return empty dehydrated state to allow client-side recovery
    return {
      props: {
        dehydratedState: {},
      },
    };
  }
};
