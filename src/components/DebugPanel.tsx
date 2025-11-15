"use client";

import { formatBytes } from "@/lib/mappers";

export interface DebugMetrics {
  requestCount: number;
  payloadSize: number;
  timeToData?: number;
  serverProcessingTime?: number;
  externalPayloadSize?: number;
  notes?: string[];
}

interface DebugPanelProps {
  metrics: DebugMetrics;
  demoStage: number;
}

export function DebugPanel({ metrics, demoStage }: DebugPanelProps) {
  return (
    <div className="bg-gray-900 rounded-lg p-4 sm:p-6 shadow-lg border border-gray-700">
      <h3 className="text-base sm:text-lg font-semibold text-white mb-4 flex items-center">
        <span className="mr-2">🔍</span>
        Debug Metrics
      </h3>

      <div className="space-y-3">
        <MetricRow
          label="API Requests"
          value={metrics.requestCount.toString()}
          color="text-blue-400"
        />

        <MetricRow
          label="Client Payload Size"
          value={formatBytes(metrics.payloadSize)}
          color="text-purple-400"
        />

        {metrics.externalPayloadSize && (
          <MetricRow
            label="External API Size"
            value={formatBytes(metrics.externalPayloadSize)}
            color="text-red-400"
          />
        )}

        {metrics.timeToData !== undefined && (
          <MetricRow
            label="Time to Data"
            value={`${metrics.timeToData.toFixed(0)}ms`}
            color="text-green-400"
          />
        )}

        {metrics.serverProcessingTime !== undefined && (
          <MetricRow
            label="Server Processing"
            value={`${metrics.serverProcessingTime.toFixed(0)}ms`}
            color="text-cyan-400"
          />
        )}

        {demoStage === 2 && metrics.externalPayloadSize && (
          <div className="pt-3 mt-3 border-t border-gray-700">
            <MetricRow
              label="Savings"
              value={`${(((metrics.externalPayloadSize - metrics.payloadSize) / metrics.externalPayloadSize) * 100).toFixed(1)}%`}
              color="text-green-400"
              highlight
            />
          </div>
        )}

        {metrics.notes && metrics.notes.length > 0 && (
          <div className="pt-3 mt-3 border-t border-gray-700">
            <div className="text-sm text-gray-400 space-y-1">
              {metrics.notes.map((note, idx) => (
                <div key={idx} className="flex items-start">
                  <span className="text-yellow-400 mr-2">⚠️</span>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
  color,
  highlight = false,
}: {
  label: string;
  value: string;
  color: string;
  highlight?: boolean;
}) {
  return (
    <div className={`flex justify-between items-center gap-2 ${highlight ? "bg-gray-800 -mx-3 px-3 py-2 rounded" : ""}`}>
      <span className="text-gray-400 text-xs sm:text-sm">{label}:</span>
      <span className={`font-mono font-semibold text-xs sm:text-sm ${color}`}>{value}</span>
    </div>
  );
}
