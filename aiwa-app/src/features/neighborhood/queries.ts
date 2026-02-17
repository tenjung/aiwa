import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

type NeighborhoodRow = {
  id: string;
  slug: string;
  name: string;
  district: string;
  summary: string;
  family_score: number;
};

type MetricRow = {
  neighborhood_id: string;
  daycare_count: number;
  shuttle_lines: number;
  parks_count: number;
  has_kids_hospital: boolean;
};

type SpotRow = {
  id: string;
  neighborhood_id: string;
  category: "academy" | "hospital" | "park" | "mart" | "kids" | "community";
  name: string;
  walk_minutes: number | null;
  note: string | null;
};

type PostRow = {
  id: string;
  neighborhood_id: string;
  title: string;
  content: string;
  likes_count: number;
  created_at: string;
};

const FALLBACK_FEED = {
  neighborhoods: [
    {
      id: "janghyeon",
      name: "장현지구",
      district: "시흥시",
      summary: "초등 도보권 + 셔틀 밀집 + 신축 비율이 높은 육아 생활권",
      score: 92,
      tags: ["학원셔틀", "공원", "소아과", "어린이집"],
      daycareCount: 14,
      shuttleLines: 11,
      parks: 5,
      hasKidsHospital: true,
    },
    {
      id: "eungye",
      name: "은계지구",
      district: "시흥시",
      summary: "병원 접근성과 도보 생활권 밸런스가 좋은 지역",
      score: 87,
      tags: ["학원셔틀", "공원", "소아과", "어린이집"],
      daycareCount: 11,
      shuttleLines: 8,
      parks: 4,
      hasKidsHospital: true,
    },
    {
      id: "okgil",
      name: "옥길지구",
      district: "부천시",
      summary: "학원가 성장 중, 주거 밀집형 육아 커뮤니티 활성화",
      score: 84,
      tags: ["공원"],
      daycareCount: 9,
      shuttleLines: 7,
      parks: 4,
      hasKidsHospital: false,
    },
  ],
  localSpots: [
    {
      id: "fallback-spot-1",
      neighborhoodId: "janghyeon",
      category: "academy" as const,
      name: "에이블 영어학원",
      walkMinutes: 8,
      note: "초등 저학년 셔틀 3개 노선 운영",
    },
    {
      id: "fallback-spot-2",
      neighborhoodId: "janghyeon",
      category: "hospital" as const,
      name: "튼튼소아청소년과",
      walkMinutes: 6,
      note: "야간 진료 주 3회",
    },
    {
      id: "fallback-spot-3",
      neighborhoodId: "eungye",
      category: "park" as const,
      name: "은계호수공원",
      walkMinutes: 10,
      note: "유모차 산책 동선 양호",
    },
  ],
  communityPosts: [
    {
      id: "fallback-post-1",
      neighborhoodId: "janghyeon",
      title: "장현 초등 앞 횡단보도 아침 혼잡도",
      author: "로컬 사용자",
      createdAt: "2026. 2. 17.",
      content: "8시 10분~25분 혼잡. 유모차 이동은 남쪽 출입구 동선 권장.",
      likes: 31,
    },
  ],
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("ko-KR");
}

function makeTags(metric?: MetricRow) {
  if (!metric) {
    return ["생활권데이터"];
  }

  const tags: string[] = [];
  if (metric.shuttle_lines >= 8) tags.push("학원셔틀");
  if (metric.parks_count >= 4) tags.push("공원");
  if (metric.has_kids_hospital) tags.push("소아과");
  if (metric.daycare_count >= 10) tags.push("어린이집");
  return tags.length > 0 ? tags : ["생활권데이터"];
}

const FEED_TIMEOUT_MS = 15_000;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("홈 피드 요청 시간이 초과되었습니다. 네트워크 상태를 확인하고 다시 시도해 주세요."));
    }, timeoutMs);

    promise
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) {
    const record = error as Record<string, unknown>;
    const code = typeof record.code === "string" ? `(${record.code}) ` : "";
    const message = typeof record.message === "string" ? record.message : "알 수 없는 오류가 발생했습니다.";
    return `${code}${message}`;
  }
  return "알 수 없는 오류가 발생했습니다.";
}

function shouldUseFallback(error: unknown) {
  if (typeof error !== "object" || error === null) return false;
  const record = error as Record<string, unknown>;
  const code = typeof record.code === "string" ? record.code : "";
  return code === "PGRST106" || code === "PGRST205";
}

async function getNeighborhoodFeed() {
  try {
    const [neighborhoodRes, metricRes, spotRes, postRes] = await withTimeout(
      Promise.all([
        supabase
          .from("neighborhoods")
          .select("id, slug, name, district, summary, family_score")
          .order("family_score", { ascending: false }),
        supabase.from("neighborhood_metrics").select(
          "neighborhood_id, daycare_count, shuttle_lines, parks_count, has_kids_hospital",
        ),
        supabase
          .from("local_spots")
          .select("id, neighborhood_id, category, name, walk_minutes, note")
          .order("created_at", { ascending: false }),
        supabase
          .from("community_posts")
          .select("id, neighborhood_id, title, content, likes_count, created_at")
          .order("created_at", { ascending: false }),
      ]),
      FEED_TIMEOUT_MS,
    );

    if (neighborhoodRes.error) throw neighborhoodRes.error;
    if (metricRes.error) throw metricRes.error;
    if (spotRes.error) throw spotRes.error;
    if (postRes.error) throw postRes.error;

    const neighborhoodsData = (neighborhoodRes.data ?? []) as NeighborhoodRow[];
    const metricsData = (metricRes.data ?? []) as MetricRow[];
    const spotsData = (spotRes.data ?? []) as SpotRow[];
    const postsData = (postRes.data ?? []) as PostRow[];

    const metricByNeighborhoodId = new Map(metricsData.map((m) => [m.neighborhood_id, m]));
    const slugByNeighborhoodId = new Map(neighborhoodsData.map((n) => [n.id, n.slug]));

    const neighborhoods = neighborhoodsData.map((n) => {
      const metric = metricByNeighborhoodId.get(n.id);
      return {
        id: n.slug,
        name: n.name,
        district: n.district,
        summary: n.summary,
        score: n.family_score,
        tags: makeTags(metric),
        daycareCount: metric?.daycare_count ?? 0,
        shuttleLines: metric?.shuttle_lines ?? 0,
        parks: metric?.parks_count ?? 0,
        hasKidsHospital: metric?.has_kids_hospital ?? false,
      };
    });

    const localSpots = spotsData
      .map((spot) => {
        const neighborhoodSlug = slugByNeighborhoodId.get(spot.neighborhood_id);
        if (!neighborhoodSlug) return null;
        return {
          id: spot.id,
          neighborhoodId: neighborhoodSlug,
          category: spot.category,
          name: spot.name,
          walkMinutes: spot.walk_minutes ?? 0,
          note: spot.note ?? "",
        };
      })
      .filter((spot): spot is NonNullable<typeof spot> => Boolean(spot));

    const communityPosts = postsData
      .map((post) => {
        const neighborhoodSlug = slugByNeighborhoodId.get(post.neighborhood_id);
        if (!neighborhoodSlug) return null;
        return {
          id: post.id,
          neighborhoodId: neighborhoodSlug,
          title: post.title,
          author: "로컬 사용자",
          createdAt: formatDate(post.created_at),
          content: post.content,
          likes: post.likes_count,
        };
      })
      .filter((post): post is NonNullable<typeof post> => Boolean(post));

    return { neighborhoods, localSpots, communityPosts };
  } catch (error) {
    if (shouldUseFallback(error)) {
      return FALLBACK_FEED;
    }
    throw new Error(getErrorMessage(error));
  }
}

export function useNeighborhoodFeed() {
  return useQuery({
    queryKey: ["neighborhood-feed"],
    queryFn: getNeighborhoodFeed,
    retry: 1,
  });
}
