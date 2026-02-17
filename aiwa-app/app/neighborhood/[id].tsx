import { useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/components/SectionCard";
import { TagRow } from "@/components/TagRow";
import { useNeighborhoodFeed } from "@/features/neighborhood/queries";
import { useAppStore } from "@/store/app";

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
        <Pressable style={styles.button} onPress={() => toggleSavedNeighborhood(neighborhood.id)}>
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
  screen: { flex: 1, backgroundColor: "#f3f4f6" },
  content: { padding: 16, paddingBottom: 24 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  metric: {
    backgroundColor: "#f1f5f9",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    color: "#0f172a",
  },
  button: {
    marginTop: 12,
    backgroundColor: "#0f766e",
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 10,
  },
  buttonText: { color: "#ffffff", fontWeight: "700" },
  row: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  name: { fontSize: 15, fontWeight: "700", color: "#111827" },
  meta: { marginTop: 2, color: "#475569" },
});
