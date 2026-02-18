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
