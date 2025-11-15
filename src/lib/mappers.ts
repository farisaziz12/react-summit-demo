import {
  RandomUserResponse,
  UserBirthday,
  BirthdayDistributionBucket,
} from "./types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Maps bloated randomuser.me API response to minimal UserBirthday objects
 * This is the key transformation that reduces payload size
 */
export function mapRandomUsersToUserBirthdays(
  responses: RandomUserResponse[]
): UserBirthday[] {
  const userBirthdays: UserBirthday[] = [];

  for (const response of responses) {
    // Validate that response has results and it's an array
    if (!response.results || !Array.isArray(response.results)) {
      console.warn("[Mapper] Invalid response structure, skipping:", response);
      continue;
    }

    for (const user of response.results) {
      const date = new Date(user.dob.date);
      const monthIndex = date.getMonth();

      userBirthdays.push({
        date: user.dob.date,
        month: MONTHS[monthIndex],
        monthIndex,
        gender:
          user.gender === "male" || user.gender === "female"
            ? user.gender
            : "other",
      });
    }
  }

  return userBirthdays;
}

/**
 * Aggregates UserBirthday objects into monthly buckets for charting
 * Groups by month and gender for visualization
 */
export function aggregateIntoBuckets(
  userBirthdays: UserBirthday[]
): BirthdayDistributionBucket[] {
  const bucketMap = new Map<number, BirthdayDistributionBucket>();

  // Initialize all months
  for (let i = 0; i < 12; i++) {
    bucketMap.set(i, {
      label: MONTHS[i],
      total: 0,
      male: 0,
      female: 0,
      other: 0,
    });
  }

  // Aggregate counts
  for (const birthday of userBirthdays) {
    const bucket = bucketMap.get(birthday.monthIndex)!;
    bucket.total++;
    bucket[birthday.gender]++;
  }

  // Convert to array and sort by month
  return Array.from(bucketMap.values()).sort(
    (a, b) => MONTHS.indexOf(a.label) - MONTHS.indexOf(b.label)
  );
}

/**
 * Calculate the size of a JSON payload in bytes
 */
export function calculatePayloadSize(data: unknown): number {
  return new Blob([JSON.stringify(data)]).size;
}

/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}
