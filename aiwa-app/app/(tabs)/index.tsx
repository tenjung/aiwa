import { useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/components/SectionCard";
import { TagRow } from "@/components/TagRow";
import { useNeighborhoodFeed } from "@/features/neighborhood/queries";
import { useAppStore } from "@/store/app";
import { colors } from "@/styles/theme";

export default function HomeScreen() {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch, isFetching } = useNeighborhoodFeed();
  const appName = useAppStore((s) => s.appName);
  const selectedNeighborhoodId = useAppStore((s) => s.selectedNeighborhoodId);
  const verifiedNeighborhoodId = useAppStore((s) => s.verifiedNeighborhoodId);
  const setSelectedNeighborhoodId = useAppStore((s) => s.setSelectedNeighborhoodId);

  if (isLoading || (isFetching && !data)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>데이터를 불러오지 못했어요</Text>
        <Text style={styles.errorText}>{error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다."}</Text>
        <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]} onPress={() => refetch()}>
          <Text style={styles.primaryButtonText}>다시 시도</Text>
        </Pressable>
      </View>
    );
  }

  if (!data || data.neighborhoods.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>표시할 동네 데이터가 없어요</Text>
        <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]} onPress={() => refetch()}>
          <Text style={styles.primaryButtonText}>새로고침</Text>
        </Pressable>
      </View>
    );
  }

  const selected = data.neighborhoods.find((n) => n.id === selectedNeighborhoodId) ?? data.neighborhoods[0];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.logo}>{appName}</Text>
      <Text style={styles.subtitle}>아이와 살기 좋은 우리동네를 먼저 찾는 로컬 생활 부동산 앱</Text>

      <SectionCard title="추천 동네" subtitle="3040 육아가구 기준 생활권 추천">
        {data.neighborhoods.map((n) => (
          <Pressable
            key={n.id}
            style={[styles.neighborhoodItem, selectedNeighborhoodId === n.id && styles.neighborhoodItemActive]}
            onPress={() => setSelectedNeighborhoodId(n.id)}
          >
            <View>
              <Text style={styles.neighborhoodName}>{n.name}</Text>
              <Text style={styles.neighborhoodSummary}>{n.summary}</Text>
            </View>
            <Text style={styles.score}>점수 {n.score}</Text>
          </Pressable>
        ))}
      </SectionCard>

      <SectionCard title="선택된 동네 핵심 태그">
        <Text style={styles.verificationStatus}>
          {verifiedNeighborhoodId === selected.id ? "우리동네 인증 완료" : "아직 우리동네 미인증"}
        </Text>
        <TagRow tags={selected.tags} />
        <View style={styles.metrics}>
          <Text style={styles.metric}>어린이집 {selected.daycareCount}</Text>
          <Text style={styles.metric}>셔틀 노선 {selected.shuttleLines}</Text>
          <Text style={styles.metric}>공원 {selected.parks}</Text>
        </View>
      </SectionCard>

      <SectionCard title="빠른 이동">
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
          onPress={() => router.push({ pathname: "/neighborhood/[id]" as any, params: { id: selected.id } })}
        >
          <Text style={styles.primaryButtonText}>동네 상세 보기</Text>
        </Pressable>
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.textStrong,
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 14,
    color: colors.text,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textStrong,
    marginBottom: 8,
  },
  errorText: {
    color: colors.text,
    marginBottom: 14,
    textAlign: "center",
    paddingHorizontal: 24,
  },
  neighborhoodItem: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  neighborhoodItemActive: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceAlt,
  },
  neighborhoodName: {
    fontSize: 15,
    fontWeight: "700",
  },
  neighborhoodSummary: {
    marginTop: 2,
    color: colors.text,
    maxWidth: 220,
  },
  score: {
    color: colors.primaryPressed,
    fontWeight: "700",
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  verificationStatus: {
    color: colors.primaryPressed,
    fontWeight: "700",
    marginBottom: 8,
  },
  metric: {
    backgroundColor: colors.secondary,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    color: colors.textStrong,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 12,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
