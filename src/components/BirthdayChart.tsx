"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { BirthdayDistributionBucket } from "@/lib/types";

interface BirthdayChartProps {
  data: BirthdayDistributionBucket[];
  title?: string;
}

export function BirthdayChart({ data, title }: BirthdayChartProps) {
  return (
    <div className="bg-white rounded-lg p-4 sm:p-6 shadow-lg">
      {title && (
        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">{title}</h3>
      )}
      <div className="w-full overflow-x-auto">
        <ResponsiveContainer width="100%" height={350} className="sm:h-[400px]">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 11 }}
              interval={0}
            />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #ddd",
                borderRadius: "8px",
                fontSize: "14px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "14px" }} />
            <Bar dataKey="male" stackId="a" fill="#3b82f6" name="Male" />
            <Bar dataKey="female" stackId="a" fill="#ec4899" name="Female" />
            <Bar dataKey="other" stackId="a" fill="#8b5cf6" name="Other" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
