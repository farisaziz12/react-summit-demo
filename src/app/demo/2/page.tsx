"use client";

import { useEffect, useState } from "react";
import { DemoHeader } from "@/components/DemoHeader";
import { BirthdayChart } from "@/components/BirthdayChart";
import { DebugPanel, DebugMetrics } from "@/components/DebugPanel";
import { BirthdayApiResponse } from "@/lib/types";

export default function Demo2Page() {
  const [data, setData] = useState<BirthdayApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<DebugMetrics>({
    requestCount: 0,
    timeToData: 0,
  });

  useEffect(() => {
    let cancelled = false;
    const startTime = performance.now();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/birthdays");

        if (!response.ok) {
          throw new Error("Failed to fetch from BFF");
        }

        const responseData: BirthdayApiResponse = await response.json();

        if (cancelled) return;

        const endTime = performance.now();

        setData(responseData);
        setMetrics({
          requestCount: 1,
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
  }, []);

  return (
    <div className="min-h-screen bg-slate-900">
      <DemoHeader
        stage={2}
        title="Demo 2: BFF Pattern with Payload Shaping"
        description=""
      />

      <main className="container mx-auto px-4 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2">
            {loading && (
              <div className="bg-white rounded-lg p-8 sm:p-12 shadow-lg">
                <div className="flex flex-col items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                  <p className="text-gray-600 text-center text-sm sm:text-base">Loading...</p>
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
          </div>
        </div>
      </main>
    </div>
  );
}
