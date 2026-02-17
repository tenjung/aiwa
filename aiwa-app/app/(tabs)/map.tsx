import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/components/SectionCard";
import { useNeighborhoodFeed } from "@/features/neighborhood/queries";
import { useAppStore } from "@/store/app";

export default function MapScreen() {
  const { data } = useNeighborhoodFeed();
  const selectedNeighborhoodId = useAppStore((s) => s.selectedNeighborhoodId);

  if (!data) {
    return null;
  }

  const spots = data.localSpots.filter((spot) => spot.neighborhoodId === selectedNeighborhoodId);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionCard title="생활권 지도" subtitle="실제 지도 SDK 연결 전, MVP 데이터 뷰">
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapText}>우리동네 생활권 레이어</Text>
          <Text style={styles.mapSub}>학원/병원/공원/마트/키즈시설</Text>
        </View>
      </SectionCard>

      <SectionCard title="주요 POI 목록">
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
  mapPlaceholder: {
    height: 220,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#99f6e4",
    backgroundColor: "#ecfeff",
    alignItems: "center",
    justifyContent: "center",
  },
  mapText: { fontSize: 20, fontWeight: "700", color: "#115e59" },
  mapSub: { marginTop: 6, color: "#0f766e" },
  row: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  name: { fontSize: 15, fontWeight: "700", color: "#111827" },
  meta: { marginTop: 2, color: "#475569" },
});
