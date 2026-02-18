export type Neighborhood = {
  id: string;
  name: string;
  district: string;
  summary: string;
  score: number;
  tags: string[];
  daycareCount: number;
  shuttleLines: number;
  parks: number;
  hasKidsHospital: boolean;
};

export type LocalSpot = {
  id: string;
  neighborhoodId: string;
  category: "academy" | "hospital" | "park" | "mart" | "kids" | "community";
  name: string;
  walkMinutes: number;
  note: string;
};

export type CommunityPost = {
  id: string;
  neighborhoodId: string;
  title: string;
  author: string;
  authorType: "resident" | "visitor";
  createdAt: string;
  content: string;
  likes: number;
};
