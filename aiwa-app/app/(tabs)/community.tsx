import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/components/SectionCard";
import { useNeighborhoodFeed } from "@/features/neighborhood/queries";
import { useAppStore } from "@/store/app";

export default function CommunityScreen() {
  const { data } = useNeighborhoodFeed();
  const selectedNeighborhoodId = useAppStore((s) => s.selectedNeighborhoodId);

  if (!data) {
    return null;
  }

  const posts = data.communityPosts.filter((post) => post.neighborhoodId === selectedNeighborhoodId);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionCard title="우리동네 실거주 체감">
        {posts.map((post) => (
          <View key={post.id} style={styles.post}>
            <Text style={styles.title}>{post.title}</Text>
            <Text style={styles.meta}>{post.author} · {post.createdAt} · 좋아요 {post.likes}</Text>
            <Text style={styles.contentText}>{post.content}</Text>
          </View>
        ))}
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f3f4f6" },
  content: { padding: 16, paddingBottom: 24 },
  post: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  title: { fontSize: 15, fontWeight: "700", color: "#0f172a" },
  meta: { marginTop: 4, fontSize: 12, color: "#64748b" },
  contentText: { marginTop: 8, color: "#334155", lineHeight: 20 },
});
