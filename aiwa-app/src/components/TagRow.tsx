import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/styles/theme";

type TagRowProps = {
  tags: string[];
};

export function TagRow({ tags }: TagRowProps) {
  return (
    <View style={styles.row}>
      {tags.map((tag) => (
        <View key={tag} style={styles.tag}>
          <Text style={styles.text}>#{tag}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: {
    color: colors.primaryPressed,
    fontSize: 12,
    fontWeight: "600",
  },
});
