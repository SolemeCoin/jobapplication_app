import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/lib/theme";
import { deleteApplication, loadApplications, loadResume, type StoredApplication } from "@/lib/storage";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [applications, setApplications] = useState<StoredApplication[]>([]);
  const [resumeSaved, setResumeSaved] = useState(false);

  const refresh = useCallback(() => {
    let active = true;
    loadApplications().then((items) => {
      if (active) setApplications(items);
    });
    loadResume().then((resume) => {
      if (active) setResumeSaved(resume.trim().length > 0);
    });
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(refresh);

  return (
    <ScrollView
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 28 }]}
    >
      <Text style={styles.mark}>Stated</Text>
      <Text style={styles.lede}>
        Draft a job application from lines already on your resume. Missing requirements stay out of the letter.
      </Text>

      <Pressable accessibilityRole="button" style={styles.primary} onPress={() => router.push("/compose")}>
        <Text style={styles.primaryText}>New application</Text>
      </Pressable>
      <Text style={styles.note}>
        {resumeSaved ? "Your resume is saved on this iPhone." : "Your resume stays on this iPhone."}
      </Text>

      {applications.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>How it works</Text>
          <Text style={styles.step}>1. Paste the resume you already have.</Text>
          <Text style={styles.step}>2. Paste the job post.</Text>
          <Text style={styles.step}>3. Read the letter, the quotes, and the gaps.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          <Text style={styles.listTitle}>On this iPhone</Text>
          {applications.map((item) => (
            <View key={item.id} style={styles.card}>
              <Pressable accessibilityRole="button" onPress={() => router.push(`/application/${item.id}`)}>
                <Text style={styles.cardTitle}>{item.jobTitle}</Text>
                <Text style={styles.meta}>
                  {[
                    item.draft.employer,
                    formatWhen(item.createdAt),
                    `${item.draft.bullets.length} quotes`,
                    `${item.draft.gaps.length} gaps`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => confirmDelete(item.id, refresh)}
                style={styles.delete}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function confirmDelete(id: string, refresh: () => void) {
  Alert.alert("Delete this application?", "The draft is removed from this iPhone.", [
    { text: "Keep", style: "cancel" },
    {
      text: "Delete",
      style: "destructive",
      onPress: () => {
        deleteApplication(id).then(refresh);
      },
    },
  ]);
}

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
  },
  mark: {
    color: theme.ink,
    fontFamily: "Georgia",
    fontSize: 48,
    lineHeight: 52,
  },
  lede: {
    color: theme.ink,
    fontSize: 18,
    lineHeight: 26,
    marginBottom: 22,
    marginTop: 10,
  },
  primary: {
    alignItems: "center",
    backgroundColor: theme.ink,
    borderRadius: 14,
    paddingVertical: 16,
  },
  primaryText: {
    color: theme.paper,
    fontSize: 17,
    fontWeight: "700",
  },
  note: {
    color: theme.muted,
    fontSize: 14,
    marginBottom: 26,
    marginTop: 10,
  },
  list: {
    gap: 12,
  },
  listTitle: {
    color: theme.muted,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: theme.card,
    borderColor: theme.line,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  cardTitle: {
    color: theme.ink,
    fontSize: 18,
    fontWeight: "700",
  },
  step: {
    color: theme.ink,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 8,
  },
  meta: {
    color: theme.muted,
    fontSize: 14,
    marginTop: 6,
  },
  delete: {
    marginTop: 12,
  },
  deleteText: {
    color: theme.gap,
    fontSize: 15,
    fontWeight: "700",
  },
});
