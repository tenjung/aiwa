import { useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/components/SectionCard";
import { TagRow } from "@/components/TagRow";
import { useNeighborhoodFeed } from "@/features/neighborhood/queries";
import { useAppStore } from "@/store/app";
import { colors } from "@/styles/theme";

export default function NeighborhoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useNeighborhoodFeed();
  const savedNeighborhoodIds = useAppStore((s) => s.savedNeighborhoodIds);
  const verifiedNeighborhoodId = useAppStore((s) => s.verifiedNeighborhoodId);
  const verifyNeighborhood = useAppStore((s) => s.verifyNeighborhood);
  const clearNeighborhoodVerification = useAppStore((s) => s.clearNeighborhoodVerification);
  const toggleSavedNeighborhood = useAppStore((s) => s.toggleSavedNeighborhood);

  if (!data) {
    return null;
  }

  const neighborhood = data.neighborhoods.find((n) => n.id === id);

  if (!neighborhood) {
    return (
      <View style={styles.center}>
        <Text>동네 정보를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const spots = data.localSpots.filter((spot) => spot.neighborhoodId === neighborhood.id);
  const isSaved = savedNeighborhoodIds.includes(neighborhood.id);
  const isVerified = verifiedNeighborhoodId === neighborhood.id;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionCard title={`${neighborhood.name} (${neighborhood.district})`} subtitle={neighborhood.summary}>
        <TagRow tags={neighborhood.tags} />
        <View style={styles.metrics}>
          <Text style={styles.metric}>어린이집 {neighborhood.daycareCount}</Text>
          <Text style={styles.metric}>셔틀 {neighborhood.shuttleLines}</Text>
          <Text style={styles.metric}>공원 {neighborhood.parks}</Text>
          <Text style={styles.metric}>{neighborhood.hasKidsHospital ? "소아과 접근 양호" : "소아과 접근 보통"}</Text>
        </View>
        <View style={[styles.verificationBox, isVerified ? styles.verificationBoxActive : null]}>
          <Text style={[styles.verificationText, isVerified ? styles.verificationTextActive : null]}>
            {isVerified ? "우리동네 인증 완료" : "아직 우리동네 미인증"}
          </Text>
          <Pressable
            style={({ pressed }) => [styles.verifyButton, isVerified ? styles.verifyButtonMuted : null, pressed && styles.verifyButtonPressed]}
            onPress={() => (isVerified ? clearNeighborhoodVerification() : verifyNeighborhood(neighborhood.id))}
          >
            <Text style={styles.verifyButtonText}>{isVerified ? "인증 해제" : "우리동네 인증하기"}</Text>
          </Pressable>
        </View>
        <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]} onPress={() => toggleSavedNeighborhood(neighborhood.id)}>
          <Text style={styles.buttonText}>{isSaved ? "관심 동네 해제" : "관심 동네 저장"}</Text>
        </Pressable>
      </SectionCard>

      <SectionCard title="로컬 스팟">
        {spots.map((spot) => (
          <View key={spot.id} style={styles.row}>
            <Text style={styles.name}>{spot.name}</Text>
            <Text style={styles.meta}>{spot.walkMinutes}분 · {spot.note}</Text>
          </View>
        ))}
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 24 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  metric: {
    backgroundColor: colors.secondary,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    color: colors.textStrong,
  },
  verificationBox: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  verificationBoxActive: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceAlt,
  },
  verificationText: {
    color: colors.text,
    fontWeight: "600",
  },
  verificationTextActive: {
    color: colors.primaryPressed,
  },
  verifyButton: {
    alignSelf: "flex-start",
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  verifyButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  verifyButtonMuted: {
    backgroundColor: colors.primaryDisabled,
  },
  verifyButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  button: {
    marginTop: 12,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 10,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  buttonText: { color: "#ffffff", fontWeight: "700" },
  row: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: { fontSize: 15, fontWeight: "700", color: colors.textStrong },
  meta: { marginTop: 2, color: colors.text },
});
