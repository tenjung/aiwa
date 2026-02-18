import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/store/app";
import { colors } from "@/styles/theme";

const options: Array<{ key: "all" | "owner" | "non_owner"; label: string }> = [
  { key: "all", label: "전체" },
  { key: "owner", label: "유주택" },
  { key: "non_owner", label: "무주택" },
];

export default function ProfileScreen() {
  const housingType = useAppStore((s) => s.housingType);
  const setHousingType = useAppStore((s) => s.setHousingType);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionCard title="가구 정보" subtitle="추천 로직 개인화에 반영됩니다.">
        <Text style={styles.label}>주택 보유 상태</Text>
        <View style={styles.row}>
          {options.map((option) => (
            <Pressable
              key={option.key}
              style={[styles.chip, housingType === option.key && styles.chipActive]}
              onPress={() => setHousingType(option.key)}
            >
              <Text style={[styles.chipText, housingType === option.key && styles.chipTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="알림 설정" subtitle="MVP에서는 구조만 제공합니다.">
        <Text style={styles.bullet}>- 관심 동네 신규 셔틀 정보</Text>
        <Text style={styles.bullet}>- 병원/키즈시설 오픈/폐점 정보</Text>
        <Text style={styles.bullet}>- 커뮤니티 인기 후기 요약</Text>
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 24 },
  label: { fontSize: 14, color: colors.textStrong, marginBottom: 10 },
  row: { flexDirection: "row", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceAlt,
  },
  chipText: { color: colors.text, fontWeight: "600" },
  chipTextActive: { color: colors.primaryPressed },
  bullet: { color: colors.textStrong, marginBottom: 6 },
});
