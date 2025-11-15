import { NextResponse } from "next/server";
import {
  RandomUserResponse,
  BirthdayApiResponse,
} from "@/lib/types";
import {
  mapRandomUsersToUserBirthdays,
  aggregateIntoBuckets,
} from "@/lib/mappers";

/**
 * BFF (Backend For Frontend) endpoint for birthday data
 *
 * This endpoint:
 * 1. Calls the external randomuser.me API 5 times in parallel
 * 2. Maps the responses to our minimal domain model
 * 3. Aggregates data into chart-ready buckets
 * 4. Returns a shaped payload
 *
 * Teaching points:
 * - Server does the heavy lifting
 * - Client receives only what it needs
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
    };

    console.log(`[BFF] Processed ${userBirthdays.length} users in ${serverProcessingTime.toFixed(0)}ms`);

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("[BFF] Error fetching birthday data:", error);
    return NextResponse.json(
      { error: "Failed to fetch birthday data" },
      { status: 500 }
    );
  }
}
