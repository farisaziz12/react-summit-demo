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
 * Groups by month for visualization
 */
export function aggregateIntoBuckets(
  userBirthdays: UserBirthday[]
): BirthdayDistributionBucket[] {
  const bucketMap = new Map<number, BirthdayDistributionBucket>();

  // Initialize all months
  for (let i = 0; i < 12; i++) {
    bucketMap.set(i, {
      label: MONTHS[i],
      count: 0,
    });
  }

  // Aggregate counts
  for (const birthday of userBirthdays) {
    const bucket = bucketMap.get(birthday.monthIndex)!;
    bucket.count++;
  }

  // Convert to array and sort by month
  return Array.from(bucketMap.values()).sort(
    (a, b) => MONTHS.indexOf(a.label) - MONTHS.indexOf(b.label)
  );
}

