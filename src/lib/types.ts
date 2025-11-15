// External API types (randomuser.me)
export interface RandomUserResponse {
  results: RandomUser[];
  info: {
    seed: string;
    results: number;
    page: number;
    version: string;
  };
}

export interface RandomUser {
  gender: string;
  name: {
    title: string;
    first: string;
    last: string;
  };
  location: {
    street: {
      number: number;
      name: string;
    };
    city: string;
    state: string;
    country: string;
    postcode: string | number;
    coordinates: {
      latitude: string;
      longitude: string;
    };
    timezone: {
      offset: string;
      description: string;
    };
  };
  email: string;
  login: {
    uuid: string;
    username: string;
    password: string;
    salt: string;
    md5: string;
    sha1: string;
    sha256: string;
  };
  dob: {
    date: string;
    age: number;
  };
  registered: {
    date: string;
    age: number;
  };
  phone: string;
  cell: string;
  id: {
    name: string;
    value: string | null;
  };
  picture: {
    large: string;
    medium: string;
    thumbnail: string;
  };
  nat: string;
}

// Our minimal domain model for chart
export interface UserBirthday {
  date: string; // ISO format
  month: string; // e.g., "January"
  monthIndex: number; // 0-11
  gender: "male" | "female" | "other";
}

// Chart bucket type
export interface BirthdayDistributionBucket {
  label: string; // Month name
  total: number;
  male: number;
  female: number;
  other: number;
}

// BFF API response type
export interface BirthdayApiResponse {
  buckets: BirthdayDistributionBucket[];
  totalUsers: number;
  payloadSize: number; // External API payload size in bytes
  serverProcessingTime: number; // Server processing time in milliseconds
}

// Stats API response (for optional query in demo 3)
export interface BirthdayStatsResponse {
  averageAge: number;
  genderDistribution: {
    male: number;
    female: number;
    other: number;
  };
  mostCommonMonth: string;
}
