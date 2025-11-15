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
} from "@/lib/mappers";

export default function Demo1Page() {
  const [data, setData] = useState<BirthdayDistributionBucket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<DebugMetrics>({
    requestCount: 0,
    timeToData: 0,
  });

  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const startTime = performance.now();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const promises = Array.from({ length: 5 }, () =>
          fetch("https://randomuser.me/api/?results=1000").then((res) =>
            res.json()
          )
        );

        const responses: RandomUserResponse[] = await Promise.all(promises);

        if (cancelled) return;

        const userBirthdays = mapRandomUsersToUserBirthdays(responses);
        const buckets = aggregateIntoBuckets(userBirthdays);

        const endTime = performance.now();

        setData(buckets);
        setMetrics({
          requestCount: 5,
          timeToData: endTime - startTime,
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
  }, [isDarkTheme]);

  return (
    <div className={`min-h-screen ${isDarkTheme ? 'bg-slate-900' : 'bg-gray-100'}`}>
      <DemoHeader
        stage={1}
        title="Demo 1: Naive Client-Side Fetching"
        description=""
      />

      <main className="container mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6 flex justify-end">
          <button
            onClick={() => setIsDarkTheme(!isDarkTheme)}
            className={`px-4 py-2 rounded transition-colors whitespace-nowrap text-sm cursor-pointer ${
              isDarkTheme
                ? "bg-gray-700 text-white hover:bg-gray-600"
                : "bg-white text-gray-900 hover:bg-gray-200"
            }`}
          >
            {isDarkTheme ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2">
            {loading && (
              <div className="bg-white rounded-lg p-8 sm:p-12 shadow-lg">
                <div className="flex flex-col items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                  <p className="text-gray-600 text-center text-sm sm:text-base">
                    Loading...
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
          </div>
        </div>
      </main>
    </div>
  );
}
