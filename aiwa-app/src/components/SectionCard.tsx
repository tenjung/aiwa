import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/styles/theme";

type SectionCardProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function SectionCard({ title, subtitle, children }: SectionCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textStrong,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: colors.text,
  },
  body: {
    marginTop: 12,
  },
});
