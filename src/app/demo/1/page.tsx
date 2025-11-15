"use client";

import { useEffect, useState } from "react";
import { DemoHeader } from "@/components/DemoHeader";
import { BirthdayChart } from "@/components/BirthdayChart";
import { DebugPanel, DebugMetrics } from "@/components/DebugPanel";
import {
  RandomUserResponse,
  BirthdayDistributionBucket,
} from "@/lib/types";
import {
  mapRandomUsersToUserBirthdays,
  aggregateIntoBuckets,
  calculatePayloadSize,
} from "@/lib/mappers";

/**
 * Demo 1: Naive Client-Side Fetching (Anti-Pattern)
 *
 * This demo intentionally shows what NOT to do:
 * 1. Fetching bloated external API payloads directly on the client
 * 2. Multiple parallel requests to get enough data (5 x 1000 users)
 * 3. Fragile useEffect that can accidentally refetch on unrelated state changes
 * 4. No caching, deduplication, or optimization
 *
 * Teaching points:
 * - Massive payload size (~5MB) for data we don't need
 * - Client does all the heavy lifting
 * - Easy to introduce bugs with dependency arrays
 */
export default function Demo1Page() {
  const [data, setData] = useState<BirthdayDistributionBucket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<DebugMetrics>({
    requestCount: 0,
    payloadSize: 0,
    timeToData: 0,
  });

  // This state is used to demonstrate accidental refetches
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  // ANTI-PATTERN: This effect will run on every render if not careful with dependencies
  // Intentionally showing a fragile pattern that's easy to break
  useEffect(() => {
    let cancelled = false;
    const startTime = performance.now();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch from external API 5 times in parallel (bloated payloads!)
        const promises = Array.from({ length: 5 }, () =>
          fetch("https://randomuser.me/api/?results=1000").then((res) =>
            res.json()
          )
        );

        const responses: RandomUserResponse[] = await Promise.all(promises);

        if (cancelled) return;

        // Calculate total payload size (this is HUGE)
        const totalPayloadSize = responses.reduce(
          (sum, response) => sum + calculatePayloadSize(response),
          0
        );

        // Map and aggregate on the client (CPU intensive!)
        const userBirthdays = mapRandomUsersToUserBirthdays(responses);
        const buckets = aggregateIntoBuckets(userBirthdays);

        const endTime = performance.now();

        setData(buckets);
        setMetrics({
          requestCount: 5,
          payloadSize: totalPayloadSize,
          timeToData: endTime - startTime,
          notes: [
            "All processing happens on the client",
            "Bloated payload contains unused fields",
            "No caching - refetches on every mount",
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
  }, [isDarkTheme]); // ANTI-PATTERN: Adding isDarkTheme causes unnecessary refetches!

  return (
    <div className="min-h-screen bg-slate-900">
      <DemoHeader
        stage={1}
        title="Demo 1: Naive Client-Side Fetching"
        description="This anti-pattern shows the pain of bloated payloads, multiple client requests, and fragile useEffect patterns. Notice the massive payload size and client-side processing overhead."
        badgeText="ANTI-PATTERN"
        badgeColor="red"
      />

      <main className="container mx-auto px-4 py-6 sm:py-8">
        {/* UI control that DOES cause problems because it's in the useEffect deps */}
        <div className="mb-6 bg-red-900/20 border border-red-700/50 rounded-lg p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-red-200 font-semibold mb-2 text-sm sm:text-base">
                ⚠️ Fragile Pattern Demo - ACTIVE BUG
              </h3>
              <p className="text-xs sm:text-sm text-red-300/80 leading-relaxed">
                This toggle causes the entire dataset to refetch because isDarkTheme is in
                the useEffect dependency array! Try toggling it and watch the loading state.
                This is a common mistake that wastes bandwidth and slows down your app.
              </p>
            </div>
            <button
              onClick={() => setIsDarkTheme(!isDarkTheme)}
              className={`px-4 py-2 rounded transition-colors whitespace-nowrap text-sm ${
                isDarkTheme
                  ? "bg-gray-700 text-white"
                  : "bg-white text-gray-900"
              }`}
            >
              {isDarkTheme ? "🌙 Dark" : "☀️ Light"}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2">
            {loading && (
              <div className="bg-white rounded-lg p-8 sm:p-12 shadow-lg">
                <div className="flex flex-col items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                  <p className="text-gray-600 text-center text-sm sm:text-base">
                    Fetching 5,000 users from external API...
                  </p>
                  <p className="text-xs sm:text-sm text-gray-400 mt-2 text-center">
                    (Downloading ~5MB of data you don't need)
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                <strong>Error:</strong> {error}
              </div>
            )}

            {!loading && !error && data.length > 0 && (
              <BirthdayChart
                data={data}
                title="Birthday Distribution (5,000 Users)"
              />
            )}
          </div>

          <div className="space-y-4 sm:space-y-6">
            <DebugPanel metrics={metrics} demoStage={1} />

            <div className="bg-slate-800 rounded-lg p-4 sm:p-6 shadow-lg border border-slate-700">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-3">
                Problems with this approach:
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
                <li className="flex items-start">
                  <span className="text-red-400 mr-2">✗</span>
                  <span>Huge payloads (~5MB) with mostly unused data</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-400 mr-2">✗</span>
                  <span>Client does all the processing (slow on mobile)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-400 mr-2">✗</span>
                  <span>No caching - refetches on every mount</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-400 mr-2">✗</span>
                  <span>Fragile useEffect dependency management</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-400 mr-2">✗</span>
                  <span>5 parallel requests from the browser</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
