import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { buildApplication } from "@/lib/engine";
import { pickerJob, pickerResume, retailJob, retailResume, sampleJob, sampleQuestions, sampleResume } from "@/lib/sample";
import { createId, loadResume, saveApplication, saveResume } from "@/lib/storage";
import { theme } from "@/lib/theme";
import { Field, PrimaryButton, QuietButton } from "@/components/ui";

export default function ComposeScreen() {
  const router = useRouter();
  const [resume, setResume] = useState("");
  const [jobPosting, setJobPosting] = useState("");
  const [questions, setQuestions] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    loadResume().then((saved) => {
      if (active && saved) setResume(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  async function onBuild() {
    setError(null);
    setBusy(true);
    try {
      const draft = buildApplication({ resume, jobPosting, questions });
      const id = createId();
      await saveResume(resume);
      await saveApplication({
        id,
        createdAt: new Date().toISOString(),
        jobTitle: draft.jobTitle,
        jobPosting,
        questions,
        resume,
        draft,
      });
      router.push(`/application/${id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The application could not be built.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={88}
    >
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          Quotes come from the resume. If a requirement is missing, it is listed as a gap and left out of the letter.
        </Text>
        <Field
          label="Resume"
          hint="Paste the resume as plain text. It is saved on this phone when you build an application."
          value={resume}
          onChangeText={setResume}
          placeholder="Name, jobs, education, skills"
        />
        <Field
          label="Job post"
          hint="Paste the title and the requirements."
          value={jobPosting}
          onChangeText={setJobPosting}
          placeholder="Job title and qualifications"
        />
        <Field
          label="Application questions"
          hint="Optional. One question per line. Leave this blank and Stated will ask from the posting."
          value={questions}
          onChangeText={setQuestions}
          placeholder="Have you used this tool?"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton label={busy ? "Building…" : "Build the application"} onPress={onBuild} disabled={busy} />
        <QuietButton
          label="Load the picker sample"
          onPress={() => {
            setResume(pickerResume);
            setJobPosting(pickerJob);
            setQuestions("");
            setError(null);
          }}
        />
        <QuietButton
          label="Load the retail sample"
          onPress={() => {
            setResume(retailResume);
            setJobPosting(retailJob);
            setQuestions("");
            setError(null);
          }}
        />
        <QuietButton
          label="Load the cafe sample"
          onPress={() => {
            setResume(sampleResume);
            setJobPosting(sampleJob);
            setQuestions(sampleQuestions);
            setError(null);
          }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  page: {
    padding: 20,
    paddingBottom: 40,
  },
  intro: {
    color: theme.ink,
    fontSize: 16,
    lineHeight: 23,
    marginBottom: 18,
  },
  error: {
    color: theme.gap,
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 12,
  },
});
