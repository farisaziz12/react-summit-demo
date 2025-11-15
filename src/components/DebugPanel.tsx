"use client";

export interface DebugMetrics {
  requestCount: number;
  timeToData?: number;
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

        {metrics.timeToData !== undefined && (
          <MetricRow
            label="Time to Data"
            value={`${metrics.timeToData.toFixed(0)}ms`}
            color="text-green-400"
          />
        )}
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex justify-between items-center gap-2">
      <span className="text-gray-400 text-xs sm:text-sm">{label}:</span>
      <span className={`font-mono font-semibold text-xs sm:text-sm ${color}`}>{value}</span>
    </div>
  );
}
