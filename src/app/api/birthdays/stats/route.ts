import { NextResponse } from "next/server";
import { BirthdayStatsResponse, RandomUserResponse } from "@/lib/types";

/**
 * Optional stats endpoint for Demo 3
 *
 * This endpoint demonstrates:
 * 1. Optional queries that can fail without breaking the page
 * 2. Graceful degradation when extra features are unavailable
 * 3. Timeout handling with the createPrefetch helper
 *
 * Teaching points:
 * - Not all data is critical
 * - Apps should work even when optional features fail
 * - Use Sentry to track failures without breaking UX
 *
 * Intentionally made slow to demonstrate timeout behavior (~3 seconds)
 */
export async function GET() {
  try {
    // Simulate processing delay (but still within 5s timeout)
    // In a real app, this might be a slower database query or external API
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Fetch a smaller sample for stats calculation
    const response = await fetch("https://randomuser.me/api/?results=100");

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const data: RandomUserResponse = await response.json();

    // Validate that we have results to iterate over
    if (!data.results || !Array.isArray(data.results)) {
      console.error("[Stats API] Invalid response structure:", data);
      throw new Error("Invalid response structure from randomuser.me API");
    }

    // Calculate stats
    let maleCount = 0;
    let femaleCount = 0;
    let otherCount = 0;
    let totalAge = 0;
    const monthCounts = new Map<number, number>();

    for (const user of data.results) {
      // Gender distribution
      if (user.gender === "male") maleCount++;
      else if (user.gender === "female") femaleCount++;
      else otherCount++;

      // Age
      totalAge += user.dob.age;

      // Month distribution
      const month = new Date(user.dob.date).getMonth();
      monthCounts.set(month, (monthCounts.get(month) || 0) + 1);
    }

    // Find most common month
    let mostCommonMonth = 0;
    let maxCount = 0;
    for (const [month, count] of monthCounts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        mostCommonMonth = month;
      }
    }

    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const stats: BirthdayStatsResponse = {
      averageAge: Math.round(totalAge / data.results.length),
      genderDistribution: {
        male: maleCount,
        female: femaleCount,
        other: otherCount,
      },
      mostCommonMonth: monthNames[mostCommonMonth],
    };

    console.log("[Stats API] Successfully calculated stats");

    return NextResponse.json(stats);
  } catch (error) {
    console.error("[Stats API] Error:", error);
    return NextResponse.json(
      { error: "Failed to calculate stats" },
      { status: 500 }
    );
  }
}
