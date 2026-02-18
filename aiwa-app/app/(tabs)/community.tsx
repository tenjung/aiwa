import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/components/SectionCard";
import { useNeighborhoodFeed } from "@/features/neighborhood/queries";
import { useAppStore } from "@/store/app";
import { colors } from "@/styles/theme";

export default function CommunityScreen() {
  const { data } = useNeighborhoodFeed();
  const selectedNeighborhoodId = useAppStore((s) => s.selectedNeighborhoodId);
  const verifiedNeighborhoodId = useAppStore((s) => s.verifiedNeighborhoodId);

  if (!data) {
    return null;
  }

  const posts = data.communityPosts.filter((post) => post.neighborhoodId === selectedNeighborhoodId);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionCard title="커뮤니티 참여 상태">
        {verifiedNeighborhoodId === selectedNeighborhoodId ? (
          <Text style={styles.statusVerified}>우리동네 인증 완료 · 주민 표시로 활동 중</Text>
        ) : (
          <Text style={styles.statusVisitor}>외부참여 모드 · 동네상세에서 우리동네 인증 가능</Text>
        )}
      </SectionCard>

      <SectionCard title="우리동네 실거주 체감">
        {posts.map((post) => (
          <View key={post.id} style={styles.post}>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, post.authorType === "resident" ? styles.badgeResident : styles.badgeVisitor]}>
                <Text style={[styles.badgeText, post.authorType === "resident" ? styles.badgeResidentText : styles.badgeVisitorText]}>
                  {post.authorType === "resident" ? "동네인증" : "외부참여"}
                </Text>
              </View>
            </View>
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
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 24 },
  statusVerified: { color: colors.primaryPressed, fontWeight: "700" },
  statusVisitor: { color: colors.text, fontWeight: "600" },
  post: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  badgeRow: {
    marginBottom: 8,
    flexDirection: "row",
  },
  badge: {
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  badgeResident: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.primary,
  },
  badgeVisitor: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  badgeResidentText: {
    color: colors.primaryPressed,
  },
  badgeVisitorText: {
    color: colors.textSoft,
  },
  title: { fontSize: 15, fontWeight: "700", color: colors.textStrong },
  meta: { marginTop: 4, fontSize: 12, color: colors.textSoft },
  contentText: { marginTop: 8, color: colors.text, lineHeight: 20 },
});
