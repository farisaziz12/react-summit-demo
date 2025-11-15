"use client";

import { useEffect, useState } from "react";
import { DemoHeader } from "@/components/DemoHeader";
import { BirthdayChart } from "@/components/BirthdayChart";
import { DebugPanel, DebugMetrics } from "@/components/DebugPanel";
import { BirthdayApiResponse } from "@/lib/types";
import { calculatePayloadSize } from "@/lib/mappers";

/**
 * Demo 2: BFF Pattern with Payload Shaping
 *
 * This demo shows the benefits of Backend For Frontend:
 * 1. Server handles all external API calls
 * 2. Server maps and shapes data before sending to client
 * 3. Client receives only what it needs (~99% payload reduction)
 * 4. Simpler client code - no complex mapping logic
 *
 * Teaching points:
 * - Payload reduced from ~5MB to ~5KB
 * - Server is better suited for heavy processing
 * - Client code becomes simpler and more maintainable
 * - Still uses basic React patterns (can be improved with TanStack Query in Demo 3)
 */
export default function Demo2Page() {
  const [data, setData] = useState<BirthdayApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<DebugMetrics>({
    requestCount: 0,
    payloadSize: 0,
    timeToData: 0,
  });

  useEffect(() => {
    let cancelled = false;
    const startTime = performance.now();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // Single request to our BFF endpoint
        const response = await fetch("/api/birthdays");

        if (!response.ok) {
          throw new Error("Failed to fetch from BFF");
        }

        const responseData: BirthdayApiResponse = await response.json();

        if (cancelled) return;

        const endTime = performance.now();

        // Calculate the size of what the client actually received
        const clientPayloadSize = calculatePayloadSize(responseData);

        setData(responseData);
        setMetrics({
          requestCount: 1, // Only 1 request from client perspective
          payloadSize: clientPayloadSize,
          externalPayloadSize: responseData.payloadSize, // Original external size for comparison
          serverProcessingTime: responseData.serverProcessingTime, // Server processing time
          timeToData: endTime - startTime,
          notes: [
            "Server handles all external API calls (5 requests)",
            "Payload shaped on the server before sending",
            `Saved ${(((responseData.payloadSize - clientPayloadSize) / responseData.payloadSize) * 100).toFixed(1)}% bandwidth`,
          ],
        });
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to fetch data");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-900">
      <DemoHeader
        stage={2}
        title="Demo 2: BFF Pattern with Payload Shaping"
        description="The Backend For Frontend pattern moves complexity to the server. The server fetches, processes, and shapes data before sending a lean payload to the client. Notice the dramatic reduction in payload size."
        badgeText="BETTER"
        badgeColor="yellow"
      />

      <main className="container mx-auto px-4 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2">
            {loading && (
              <div className="bg-white rounded-lg p-8 sm:p-12 shadow-lg">
                <div className="flex flex-col items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                  <p className="text-gray-600 text-center text-sm sm:text-base">Fetching from BFF endpoint...</p>
                  <p className="text-xs sm:text-sm text-gray-400 mt-2 text-center">
                    (Server is doing the heavy lifting)
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                <strong>Error:</strong> {error}
              </div>
            )}

            {!loading && !error && data && (
              <BirthdayChart
                data={data.buckets}
                title={`Birthday Distribution (${data.totalUsers.toLocaleString()} Users)`}
              />
            )}
          </div>

          <div className="space-y-4 sm:space-y-6">
            <DebugPanel metrics={metrics} demoStage={2} />

            <div className="bg-slate-800 rounded-lg p-4 sm:p-6 shadow-lg border border-slate-700">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-3">
                Benefits of BFF:
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>99% payload reduction (5MB → 5KB)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Server does heavy processing</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Simpler client code</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Single request from client</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-400 mr-2">✓</span>
                  <span>Better mobile performance</span>
                </li>
              </ul>

              <div className="mt-4 pt-4 border-t border-slate-700">
                <h4 className="text-sm font-semibold text-yellow-300 mb-2">
                  Still could improve:
                </h4>
                <ul className="space-y-1 text-sm text-gray-400">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>No caching (refetches on mount)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>No server prefetch (wait for client JS)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>All queries treated equally</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
