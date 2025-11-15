"use client";

import { useQuery, HydrationBoundary } from "@tanstack/react-query";
import { BirthdayChart } from "@/components/BirthdayChart";
import { DebugPanel, DebugMetrics } from "@/components/DebugPanel";
import { BirthdayApiResponse, BirthdayStatsResponse } from "@/lib/types";
import { calculatePayloadSize } from "@/lib/mappers";
import { useState, useEffect } from "react";

/**
 * Client component for Demo 3
 * Uses TanStack Query to consume server-prefetched data
 */
export function Demo3Client({ dehydratedState }: { dehydratedState: any }) {
  const [startTime] = useState(() => performance.now());
  const [metrics, setMetrics] = useState<DebugMetrics>({
    requestCount: 1,
    payloadSize: 0,
    timeToData: 0,
  });

  // Critical query - already prefetched on server
  const birthdaysQuery = useQuery({
    queryKey: ["birthdays"],
    queryFn: async (): Promise<BirthdayApiResponse> => {
      const response = await fetch("/api/birthdays");
      if (!response.ok) throw new Error("Failed to fetch birthdays");
      return response.json();
    },
  });

  // Optional query - may have been prefetched, or may be null
  const statsQuery = useQuery({
    queryKey: ["birthdays", "stats"],
    queryFn: async (): Promise<BirthdayStatsResponse> => {
      const response = await fetch("/api/birthdays/stats");
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
    retry: 1, // Only retry once for optional queries
  });

  // Update metrics when data is available
  useEffect(() => {
    if (birthdaysQuery.data) {
      const endTime = performance.now();
      const clientPayloadSize = calculatePayloadSize(birthdaysQuery.data);
      const clientHydrationTime = endTime - startTime;

      setMetrics({
        requestCount: 1,
        payloadSize: clientPayloadSize,
        externalPayloadSize: birthdaysQuery.data.payloadSize,
        serverProcessingTime: birthdaysQuery.data.serverProcessingTime,
        timeToData: clientHydrationTime,
        notes: [
          "Critical data prefetched on server (instant)",
          "Optional queries degrade gracefully if they fail",
          "TanStack Query provides caching and deduplication",
          statsQuery.isError ? "Stats query failed (gracefully handled)" : "Stats loaded successfully",
        ],
      });
    }
  }, [birthdaysQuery.data, startTime, statsQuery.isError]);

  return (
    <HydrationBoundary state={dehydratedState}>
      <main className="container mx-auto px-4 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Critical Data Section */}
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-green-500/20 text-green-300 text-xs font-semibold rounded-full border border-green-500/50">
                  CRITICAL QUERY
                </span>
                <span className="text-gray-400 text-xs sm:text-sm">
                  Must succeed for page to work
                </span>
              </div>

              {birthdaysQuery.isLoading && (
                <div className="bg-white rounded-lg p-8 sm:p-12 shadow-lg">
                  <div className="flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                    <p className="text-gray-600 text-center text-sm sm:text-base">Loading critical data...</p>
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

            {/* Optional Data Section */}
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-blue-500/20 text-blue-300 text-xs font-semibold rounded-full border border-blue-500/50">
                  OPTIONAL QUERY
                </span>
                <span className="text-gray-400 text-xs sm:text-sm">
                  Page works even if this fails
                </span>
              </div>

              {statsQuery.isLoading && (
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mr-3"></div>
                    <p className="text-gray-600 text-sm sm:text-base">Loading additional stats...</p>
                  </div>
                </div>
              )}

              {statsQuery.isError && (
                <div className="bg-yellow-50 border border-yellow-400 text-yellow-800 px-4 py-3 rounded">
                  <div className="flex items-start gap-3">
                    <span className="text-xl sm:text-2xl">⚠️</span>
                    <div className="flex-1">
                      <strong className="text-sm sm:text-base">Optional feature unavailable</strong>
                      <p className="text-xs sm:text-sm mt-1">
                        Extra statistics couldn't be loaded, but the main chart still works fine.
                        This error was logged to Sentry for investigation.
                      </p>
                    </div>
                  </div>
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
                    <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg col-span-2">
                      <div className="text-sm text-pink-600 font-semibold mb-2">
                        Gender Distribution (Sample)
                      </div>
                      <div className="flex gap-4 text-sm">
                        <div>
                          <span className="text-blue-600 font-semibold">Male:</span>{" "}
                          {statsQuery.data.genderDistribution.male}
                        </div>
                        <div>
                          <span className="text-pink-600 font-semibold">Female:</span>{" "}
                          {statsQuery.data.genderDistribution.female}
                        </div>
                        {statsQuery.data.genderDistribution.other > 0 && (
                          <div>
                            <span className="text-purple-600 font-semibold">Other:</span>{" "}
                            {statsQuery.data.genderDistribution.other}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 sm:space-y-6">
            <DebugPanel metrics={metrics} demoStage={3} />

            <div className="bg-slate-800 rounded-lg p-4 sm:p-6 shadow-lg border border-slate-700">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-3">
                Benefits of this approach:
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Server prefetch = instant first paint</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Critical queries must succeed</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Optional queries degrade gracefully</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Errors logged to Sentry automatically</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>TanStack Query handles caching</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>5 second timeout prevents hanging</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border border-green-700/50 rounded-lg p-4 sm:p-6 shadow-lg">
              <h3 className="text-base sm:text-lg font-semibold text-green-300 mb-3">
                Query Status:
              </h3>
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Birthdays (Critical):</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      birthdaysQuery.isSuccess
                        ? "bg-green-500/20 text-green-300"
                        : birthdaysQuery.isError
                          ? "bg-red-500/20 text-red-300"
                          : "bg-yellow-500/20 text-yellow-300"
                    }`}
                  >
                    {birthdaysQuery.isSuccess
                      ? "✓ Success"
                      : birthdaysQuery.isError
                        ? "✗ Failed"
                        : "⟳ Loading"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Stats (Optional):</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      statsQuery.isSuccess
                        ? "bg-green-500/20 text-green-300"
                        : statsQuery.isError
                          ? "bg-yellow-500/20 text-yellow-300"
                          : "bg-blue-500/20 text-blue-300"
                    }`}
                  >
                    {statsQuery.isSuccess
                      ? "✓ Success"
                      : statsQuery.isError
                        ? "⚠ Degraded"
                        : "⟳ Loading"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </HydrationBoundary>
  );
}
