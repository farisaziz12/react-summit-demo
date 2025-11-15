import { NextResponse } from "next/server";
import {
  RandomUserResponse,
  BirthdayApiResponse,
} from "@/lib/types";
import {
  mapRandomUsersToUserBirthdays,
  aggregateIntoBuckets,
  calculatePayloadSize,
} from "@/lib/mappers";

/**
 * BFF (Backend For Frontend) endpoint for birthday data
 *
 * This endpoint:
 * 1. Calls the external randomuser.me API 5 times in parallel
 * 2. Maps the bloated responses to our minimal domain model
 * 3. Aggregates data into chart-ready buckets
 * 4. Returns a shaped, compressed payload (~99% smaller)
 *
 * Teaching points:
 * - Server does the heavy lifting
 * - Client receives only what it needs
 * - Massive payload reduction (from ~5MB to ~5KB)
 */
export async function GET() {
  try {
    const startTime = performance.now();

    // Fetch from external API 5 times in parallel
    // In production, you'd want rate limiting, caching, etc.
    const promises = Array.from({ length: 5 }, () =>
      fetch("https://randomuser.me/api/?results=1000")
        .then((res) => {
          if (!res.ok) {
            throw new Error(`API returned status ${res.status}`);
          }
          return res.json();
        })
        .catch((error) => {
          console.error("[BFF] Error fetching from randomuser.me:", error);
          // Return empty response structure so we can continue with other requests
          return { results: [], info: { seed: "", results: 0, page: 0, version: "" } };
        })
    );

    const responses: RandomUserResponse[] = await Promise.all(promises);

    // Calculate the size of raw external payloads (for comparison)
    const externalPayloadSize = responses.reduce(
      (sum, response) => sum + calculatePayloadSize(response),
      0
    );

    // Map to our minimal domain model
    const userBirthdays = mapRandomUsersToUserBirthdays(responses);

    // Aggregate into monthly buckets
    const buckets = aggregateIntoBuckets(userBirthdays);

    const endTime = performance.now();
    const serverProcessingTime = endTime - startTime;

    // Prepare the shaped response
    const responseData: BirthdayApiResponse = {
      buckets,
      totalUsers: userBirthdays.length,
      payloadSize: externalPayloadSize, // External API payload size for comparison
      serverProcessingTime, // Track server processing time
    };

    console.log(`[BFF] Processed ${userBirthdays.length} users in ${serverProcessingTime.toFixed(0)}ms`);
    console.log(`[BFF] External payload: ${(externalPayloadSize / 1024 / 1024).toFixed(2)}MB`);
    console.log(`[BFF] Shaped payload: ${(calculatePayloadSize(responseData) / 1024).toFixed(2)}KB`);

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("[BFF] Error fetching birthday data:", error);
    return NextResponse.json(
      { error: "Failed to fetch birthday data" },
      { status: 500 }
    );
  }
}
