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
      id: "songdo-gonggu",
      name: "송도국제도시",
      district: "인천 연수구",
      summary: "1~8공구별 생활권이 나뉘는 대표 신도시. 직주근접과 신축 선호층 수요가 강함",
      score: 95,
      tags: ["학원셔틀", "공원", "소아과", "어린이집"],
      daycareCount: 16,
      shuttleLines: 12,
      parks: 7,
      hasKidsHospital: true,
    },
    {
      id: "mokdong",
      name: "목동",
      district: "서울 양천구",
      summary: "학군/인프라가 안정적인 서울 대표 주거지. 목동 생활권 선호가 지속됨",
      score: 94,
      tags: ["학원셔틀", "공원", "소아과", "어린이집"],
      daycareCount: 15,
      shuttleLines: 11,
      parks: 6,
      hasKidsHospital: true,
    },
    {
      id: "magok-balsan",
      name: "마곡 생활권",
      district: "서울 강서구",
      summary: "마곡동/발산동 중심의 신축·업무지 복합 생활권. 2030 실수요 유입이 활발함",
      score: 93,
      tags: ["학원셔틀", "공원", "소아과", "어린이집"],
      daycareCount: 13,
      shuttleLines: 10,
      parks: 6,
      hasKidsHospital: true,
    },
    {
      id: "seongsu",
      name: "성수 생활권",
      district: "서울 성동구",
      summary: "성수동1가/2가 중심의 트렌디 주거·업무 복합지. 젊은층 선호가 높은 지역",
      score: 92,
      tags: ["공원", "소아과"],
      daycareCount: 9,
      shuttleLines: 8,
      parks: 5,
      hasKidsHospital: true,
    },
    {
      id: "pangyo",
      name: "판교 생활권",
      district: "경기 성남시 분당구",
      summary: "삼평동/백현동/운중동 중심. 테크 직군 중심의 안정적 수요가 강한 지역",
      score: 91,
      tags: ["학원셔틀", "공원", "소아과", "어린이집"],
      daycareCount: 12,
      shuttleLines: 9,
      parks: 5,
      hasKidsHospital: true,
    },
    {
      id: "gwanggyo",
      name: "광교신도시",
      district: "경기 수원시 영통구",
      summary: "이의동/원천동 중심의 계획도시. 공원·교육 인프라 밸런스가 좋은 생활권",
      score: 90,
      tags: ["학원셔틀", "공원", "소아과", "어린이집"],
      daycareCount: 11,
      shuttleLines: 9,
      parks: 6,
      hasKidsHospital: true,
    },
    {
      id: "dongtan2",
      name: "동탄2신도시",
      district: "경기 화성시",
      summary: "청계동/영천동/오산동/산척동 중심으로 확장된 대규모 신도시 생활권",
      score: 89,
      tags: ["학원셔틀", "공원", "어린이집"],
      daycareCount: 12,
      shuttleLines: 10,
      parks: 6,
      hasKidsHospital: false,
    },
    {
      id: "misa",
      name: "미사강변도시",
      district: "경기 하남시",
      summary: "망월동/풍산동 중심의 강변 생활권. 신혼·영유아 가구 유입이 많은 지역",
      score: 88,
      tags: ["학원셔틀", "공원", "어린이집"],
      daycareCount: 10,
      shuttleLines: 8,
      parks: 4,
      hasKidsHospital: false,
    },
    {
      id: "dasan",
      name: "다산신도시",
      district: "경기 남양주시",
      summary: "다산동 중심의 신규 주거벨트. 서울 접근성과 신축 선호 수요가 공존함",
      score: 87,
      tags: ["공원", "어린이집"],
      daycareCount: 9,
      shuttleLines: 7,
      parks: 4,
      hasKidsHospital: false,
    },
    {
      id: "geomdan",
      name: "검단신도시",
      district: "인천 서구",
      summary: "아라동/원당동 중심의 확장 신도시. 가격 접근성과 신축 선호가 결합된 생활권",
      score: 86,
      tags: ["공원", "어린이집"],
      daycareCount: 9,
      shuttleLines: 7,
      parks: 4,
      hasKidsHospital: false,
    },
  ],
  localSpots: [
    {
      id: "fallback-spot-1",
      neighborhoodId: "songdo-gonggu",
      category: "academy" as const,
      name: "송도 글로벌 키즈아카데미",
      walkMinutes: 9,
      note: "1~5공구 통합 셔틀 운영",
    },
    {
      id: "fallback-spot-2",
      neighborhoodId: "mokdong",
      category: "hospital" as const,
      name: "목동 아이사랑소아과",
      walkMinutes: 7,
      note: "주중 야간 진료",
    },
    {
      id: "fallback-spot-3",
      neighborhoodId: "magok-balsan",
      category: "park" as const,
      name: "서울식물원 가족산책로",
      walkMinutes: 11,
      note: "유모차 동선 우수",
    },
    {
      id: "fallback-spot-4",
      neighborhoodId: "pangyo",
      category: "kids" as const,
      name: "판교 키즈체육센터",
      walkMinutes: 10,
      note: "주말 가족 프로그램 운영",
    },
    {
      id: "fallback-spot-5",
      neighborhoodId: "dongtan2",
      category: "park" as const,
      name: "동탄 호수공원",
      walkMinutes: 12,
      note: "놀이시설 밀집 구간",
    },
  ],
  communityPosts: [
    {
      id: "fallback-post-1",
      neighborhoodId: "songdo-gonggu",
      title: "송도 3공구 통학 동선 후기",
      author: "로컬 사용자",
      authorType: "resident" as const,
      createdAt: "2026. 2. 17.",
      content: "출근 시간대는 7:50~8:20 혼잡, 보조 출입구 이용 시 체감 대기 감소.",
      likes: 36,
    },
    {
      id: "fallback-post-2",
      neighborhoodId: "mokdong",
      title: "목동 학원 셔틀 시간표 공유",
      author: "로컬 사용자",
      authorType: "resident" as const,
      createdAt: "2026. 2. 17.",
      content: "초등 저학년 기준 16~18시 셔틀 배차가 가장 안정적이었어요.",
      likes: 29,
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
          authorType: "visitor" as const,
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
