import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SectionCard } from "@/components/SectionCard";
import { useNeighborhoodFeed } from "@/features/neighborhood/queries";
import { useAppStore } from "@/store/app";

export default function SavedScreen() {
  const router = useRouter();
  const { data } = useNeighborhoodFeed();
  const savedNeighborhoodIds = useAppStore((s) => s.savedNeighborhoodIds);
  const toggleSavedNeighborhood = useAppStore((s) => s.toggleSavedNeighborhood);

  if (!data) {
    return null;
  }

  const saved = data.neighborhoods.filter((n) => savedNeighborhoodIds.includes(n.id));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionCard title="관심 동네">
        {saved.length === 0 ? <Text style={styles.empty}>저장된 동네가 없습니다.</Text> : null}

        {saved.map((n) => (
          <View key={n.id} style={styles.row}>
            <View>
              <Text style={styles.name}>{n.name}</Text>
              <Text style={styles.summary}>{n.summary}</Text>
            </View>
            <View style={styles.actions}>
              <Pressable
                style={styles.linkButton}
                onPress={() => router.push({ pathname: "/neighborhood/[id]" as any, params: { id: n.id } })}
              >
                <Text style={styles.linkText}>상세</Text>
              </Pressable>
              <Pressable style={styles.removeButton} onPress={() => toggleSavedNeighborhood(n.id)}>
                <Text style={styles.removeText}>해제</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f3f4f6" },
  content: { padding: 16, paddingBottom: 24 },
  empty: { color: "#64748b" },
  row: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  name: { fontSize: 15, fontWeight: "700", color: "#111827" },
  summary: { marginTop: 3, color: "#64748b", maxWidth: 180 },
  actions: { flexDirection: "row", gap: 8, alignItems: "center" },
  linkButton: {
    backgroundColor: "#0f766e",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  linkText: { color: "#ffffff", fontWeight: "700" },
  removeButton: {
    backgroundColor: "#e2e8f0",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  removeText: { color: "#334155", fontWeight: "700" },
});
