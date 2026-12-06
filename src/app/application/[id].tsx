import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import type { Answer, BulletMatch } from "@/lib/engine";
import { buildApplication, formatPacket } from "@/lib/engine";
import { getApplication, saveApplication, saveResume, type StoredApplication } from "@/lib/storage";
import { theme } from "@/lib/theme";
import { Field } from "@/components/ui";

type Tab = "letter" | "bullets" | "answers" | "gaps" | "source";

export default function ApplicationScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const [application, setApplication] = useState<StoredApplication | null>(null);
  const [missing, setMissing] = useState(false);
  const [tab, setTab] = useState<Tab>("letter");
  const [copied, setCopied] = useState<string | null>(null);
  const [letter, setLetter] = useState("");
  const [responses, setResponses] = useState<string[]>([]);
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const [questionText, setQuestionText] = useState("");
  const applicationRef = useRef<StoredApplication | null>(null);
  applicationRef.current = application;

  useEffect(() => {
    let active = true;
    if (!id) return;
    getApplication(id).then((item) => {
      if (!active) return;
      if (!item) setMissing(true);
      else {
        setApplication(item);
        setLetter(item.draft.coverLetter);
        setResponses(item.draft.answers.map((answer) => answer.response));
        setResumeText(item.resume);
        setJobText(item.jobPosting);
        setQuestionText(item.questions);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const current = applicationRef.current;
    if (!current || letter === current.draft.coverLetter) return;
    const updated = {
      ...current,
      draft: { ...current.draft, coverLetter: letter },
    };
    applicationRef.current = updated;
    setApplication(updated);
    void saveApplication(updated);
  }, [letter]);

  useEffect(() => {
    const current = applicationRef.current;
    if (!current || responses.length !== current.draft.answers.length) return;
    const changed = responses.some((response, index) => response !== current.draft.answers[index]?.response);
    if (!changed) return;
    const updated = {
      ...current,
      draft: {
        ...current.draft,
        answers: current.draft.answers.map((answer, index) => ({
          ...answer,
          response: responses[index] ?? answer.response,
        })),
      },
    };
    applicationRef.current = updated;
    setApplication(updated);
    void saveApplication(updated);
  }, [responses]);

  useEffect(() => {
    const current = applicationRef.current;
    if (!current) return;
    if (resumeText === current.resume && jobText === current.jobPosting && questionText === current.questions) return;
    const updated = { ...current, resume: resumeText, jobPosting: jobText, questions: questionText };
    applicationRef.current = updated;
    setApplication(updated);
    void saveApplication(updated);
    if (resumeText !== current.resume) void saveResume(resumeText);
  }, [resumeText, jobText, questionText]);

  function rebuild() {
    const current = applicationRef.current;
    if (!current) return;
    Alert.alert("Build this again?", "Edits to the letter and answers are replaced.", [
      { text: "Keep", style: "cancel" },
      {
        text: "Build again",
        onPress: () => {
          const latest = applicationRef.current;
          if (!latest) return;
          try {
            const draft = buildApplication({
              resume: resumeText,
              jobPosting: jobText,
              questions: questionText,
            });
            const updated = {
              ...latest,
              resume: resumeText,
              jobPosting: jobText,
              questions: questionText,
              jobTitle: draft.jobTitle,
              draft,
            };
            void saveResume(resumeText);
            applicationRef.current = updated;
            setApplication(updated);
            setLetter(draft.coverLetter);
            setResponses(draft.answers.map((answer) => answer.response));
            void saveApplication(updated);
          } catch (caught) {
            Alert.alert(
              "Could not build",
              caught instanceof Error ? caught.message : "The application could not be built.",
            );
          }
        },
      },
    ]);
  }

  function packet(): string {
    return formatPacket(draftFromScreen());
  }

  function draftFromScreen() {
    const current = applicationRef.current;
    const base = current?.draft ?? application?.draft;
    if (!base) {
      return {
        jobTitle: "",
        employer: null,
        name: "",
        bullets: [],
        related: [],
        coverLetter: letter,
        sources: [],
        answers: [],
        gaps: [],
        otherLines: [],
      };
    }
    return {
      ...base,
      coverLetter: letter,
      answers: base.answers.map((answer, index) => ({
        ...answer,
        response: responses[index] ?? answer.response,
      })),
    };
  }

  async function shareText(message: string) {
    if (!message.trim()) return;
    try {
      await Share.share({ message });
    } catch {
      // The share sheet can close without sending. There is nothing else to do.
    }
  }

  async function copy(key: string, value: string) {
    await Clipboard.setStringAsync(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  }

  if (missing) {
    return (
      <View style={styles.empty}>
        <Text style={styles.body}>This application is not on this iPhone.</Text>
      </View>
    );
  }

  if (!application) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator color={theme.ink} />
      </View>
    );
  }

  const { draft } = application;
  const yearNotes = [
    ...new Set(
      [...draft.bullets, ...draft.related]
        .filter((item) => item.yearsStatus === "short" || item.yearsStatus === "unknown")
        .map((item) => item.yearsNote)
        .filter((note): note is string => Boolean(note)),
    ),
  ];

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={88}
    >
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: draft.jobTitle }} />
      <Text style={styles.summary}>
        {[
          draft.employer,
          `${draft.bullets.length} quotes`,
          `${draft.related.length} related`,
          `${draft.gaps.length} gaps`,
        ]
          .filter(Boolean)
          .join(" · ")}
      </Text>

      <View style={styles.tabs}>
        <TabButton label="Letter" active={tab === "letter"} onPress={() => setTab("letter")} />
        <TabButton label="Bullets" active={tab === "bullets"} onPress={() => setTab("bullets")} />
        <TabButton label="Answers" active={tab === "answers"} onPress={() => setTab("answers")} />
        <TabButton label="Gaps" active={tab === "gaps"} onPress={() => setTab("gaps")} />
        <TabButton label="Source" active={tab === "source"} onPress={() => setTab("source")} />
      </View>

      {tab === "letter" ? (
        <View style={styles.block}>
          <TextInput
            multiline
            value={letter}
            onChangeText={setLetter}
            style={styles.letterInput}
          />
          <Text style={styles.note}>
            Edits are saved on this iPhone. The lines underneath are the facts the draft started from.
          </Text>
          {yearNotes.map((note) => (
            <Text key={note} style={styles.years}>
              {note}
            </Text>
          ))}
          {(draft.sources ?? []).length > 0 ? (
            <View style={styles.sourceList}>
              <Text style={styles.sectionLabel}>Lines used</Text>
              {draft.sources.map((line) => (
                <Text key={line} selectable style={styles.other}>
                  “{line}”
                </Text>
              ))}
            </View>
          ) : null}
          <View style={styles.actions}>
            <CopyButton
              label={copied === "letter" ? "Copied" : "Copy letter"}
              onPress={() => copy("letter", letter)}
            />
            <CopyButton label="Share letter" onPress={() => void shareText(letter)} />
          </View>
        </View>
      ) : null}

      {tab === "bullets" ? (
        <View style={styles.block}>
          <Text style={styles.sectionLabel}>You can quote these</Text>
          {draft.bullets.length === 0 ? <Text style={styles.body}>No requirement uses the same wording as the resume.</Text> : null}
          {draft.bullets.map((item, index) => (
            <MatchCard
              key={`exact-${item.requirement}`}
              item={item}
              tone="exact"
              copied={copied === `exact-${index}`}
              onCopy={() => copy(`exact-${index}`, item.bullet)}
            />
          ))}
          <Text style={styles.sectionLabel}>Related wording</Text>
          <Text style={styles.note}>Do not describe these with the posting’s words. The resume line is the closest evidence.</Text>
          {draft.related.length === 0 ? <Text style={styles.body}>No related lines.</Text> : null}
          {draft.related.map((item, index) => (
            <MatchCard
              key={`related-${item.requirement}`}
              item={item}
              tone="related"
              copied={copied === `related-${index}`}
              onCopy={() => copy(`related-${index}`, item.bullet)}
            />
          ))}
          {draft.otherLines.length > 0 ? (
            <>
              <Text style={styles.sectionLabel}>Other resume lines</Text>
              {draft.otherLines.map((line, index) => (
                <View key={line} style={styles.otherRow}>
                  <Text selectable style={styles.other}>
                    {line}
                  </Text>
                  <CopyButton
                    label={copied === `other-${index}` ? "Copied" : "Copy line"}
                    onPress={() => copy(`other-${index}`, line)}
                  />
                </View>
              ))}
            </>
          ) : null}
        </View>
      ) : null}

      {tab === "answers" ? (
        <View style={styles.block}>
          {draft.answers.length === 0 ? <Text style={styles.body}>No application questions on this draft.</Text> : null}
          {draft.answers.map((answer, index) => (
            <AnswerCard
              key={answer.question}
              answer={answer}
              response={responses[index] ?? answer.response}
              copied={copied === `answer-${index}`}
              onChange={(response) =>
                setResponses((current) => current.map((item, itemIndex) => (itemIndex === index ? response : item)))
              }
              onCopy={() => copy(`answer-${index}`, responses[index] ?? answer.response)}
            />
          ))}
          <Text style={styles.note}>Edits are saved on this iPhone.</Text>
          <CopyButton
            label={copied === "answers" ? "Copied" : "Copy answers"}
            onPress={() =>
              copy(
                "answers",
                draft.answers
                  .map((answer, index) => `${answer.question}\n${responses[index] ?? answer.response}`)
                  .join("\n\n"),
              )
            }
          />
        </View>
      ) : null}

      {tab === "gaps" ? (
        <View style={styles.block}>
          {draft.gaps.length === 0 ? (
            <Text style={styles.body}>Every requirement in the post has some support on the resume.</Text>
          ) : (
            draft.gaps.map((gap) => (
              <View key={gap.requirement} style={styles.gapCard}>
                <Text style={styles.gapLabel}>Not on the resume</Text>
                <Text selectable style={styles.body}>
                  {gap.requirement}
                </Text>
              </View>
            ))
          )}
          {draft.gaps.length > 0 ? (
            <CopyButton
              label={copied === "gaps" ? "Copied" : "Copy the gaps"}
              onPress={() => copy("gaps", draft.gaps.map((gap) => gap.requirement).join("\n"))}
            />
          ) : null}
        </View>
      ) : null}

      {tab === "source" ? (
        <View style={styles.block}>
          <Text style={styles.note}>
            This is the resume and job post stored with this draft. Change them, then build this again.
          </Text>
          <Field
            label="Resume"
            hint="Saved on this iPhone."
            value={resumeText}
            onChangeText={setResumeText}
            placeholder="Name, jobs, education, skills"
          />
          <Field
            label="Job post"
            hint="Title, employer, and requirements."
            value={jobText}
            onChangeText={setJobText}
            placeholder="Job title and qualifications"
          />
          <Field
            label="Application questions"
            hint="Optional. One question per line."
            value={questionText}
            onChangeText={setQuestionText}
            placeholder="Have you used this tool?"
          />
        </View>
      ) : null}

      <View style={styles.actions}>
        <CopyButton label="Build this again" onPress={rebuild} />
        <CopyButton
          label={copied === "all" ? "Copied" : "Copy the full draft"}
          onPress={() => copy("all", packet())}
        />
        <CopyButton label="Share the full draft" onPress={() => void shareText(packet())} />
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function CopyButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.copyButton}>
      <Text style={styles.copyButtonText}>{label}</Text>
    </Pressable>
  );
}

function MatchCard({
  item,
  tone,
  copied,
  onCopy,
}: {
  item: BulletMatch;
  tone: "exact" | "related";
  copied: boolean;
  onCopy: () => void;
}) {
  const related = tone === "related";
  return (
    <View style={[styles.match, related ? styles.relatedCard : styles.exactCard]}>
      <Text style={[styles.kicker, related ? styles.relatedText : styles.exactText]}>
        {related ? "Related" : "Same wording"} · {item.requirement}
      </Text>
      <Text selectable style={styles.body}>
        “{item.bullet}”
      </Text>
      {item.yearsNote ? <Text style={styles.years}>{item.yearsNote}</Text> : null}
      <CopyButton label={copied ? "Copied" : "Copy line"} onPress={onCopy} />
    </View>
  );
}

function AnswerCard({
  answer,
  response,
  copied,
  onChange,
  onCopy,
}: {
  answer: Answer;
  response: string;
  copied: boolean;
  onChange: (response: string) => void;
  onCopy: () => void;
}) {
  const tone = answer.kind === "none" ? styles.gapText : answer.kind === "related" ? styles.relatedText : styles.exactText;
  const label = answer.kind === "none" ? "No support" : answer.kind === "related" ? "Closest line" : "On the resume";
  return (
    <View style={styles.match}>
      <Text style={styles.question}>{answer.question}</Text>
      <Text style={[styles.kicker, tone]}>{label}</Text>
      <TextInput multiline value={response} onChangeText={onChange} style={styles.answerInput} />
      <CopyButton label={copied ? "Copied" : "Copy this answer"} onPress={onCopy} />
    </View>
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
  empty: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  summary: {
    color: theme.muted,
    fontSize: 15,
    marginBottom: 16,
    marginTop: 8,
  },
  tabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 16,
  },
  tab: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tabActive: {
    backgroundColor: theme.ink,
  },
  tabText: {
    color: theme.muted,
    fontSize: 14,
    fontWeight: "700",
  },
  tabTextActive: {
    color: theme.paper,
  },
  block: {
    gap: 12,
    marginBottom: 18,
  },
  sourceList: {
    gap: 6,
  },
  copyText: {
    color: theme.ink,
    fontSize: 16,
    lineHeight: 24,
  },
  letterInput: {
    color: theme.ink,
    fontSize: 16,
    lineHeight: 24,
    minHeight: 180,
    padding: 0,
  },
  answerInput: {
    color: theme.ink,
    fontSize: 16,
    lineHeight: 23,
    minHeight: 72,
    padding: 0,
  },
  note: {
    color: theme.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  sectionLabel: {
    color: theme.ink,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: 8,
    textTransform: "uppercase",
  },
  body: {
    color: theme.ink,
    fontSize: 16,
    lineHeight: 23,
  },
  other: {
    color: theme.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  otherRow: {
    gap: 8,
  },
  match: {
    backgroundColor: theme.card,
    borderColor: theme.line,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  exactCard: {
    backgroundColor: theme.greenSoft,
    borderColor: "#C9E4D4",
  },
  relatedCard: {
    backgroundColor: theme.amberSoft,
    borderColor: "#E7D7B0",
  },
  kicker: {
    fontSize: 13,
    fontWeight: "700",
  },
  exactText: {
    color: theme.green,
  },
  relatedText: {
    color: theme.amber,
  },
  gapText: {
    color: theme.gap,
  },
  years: {
    color: theme.amber,
    fontSize: 14,
    lineHeight: 20,
  },
  question: {
    color: theme.ink,
    fontSize: 16,
    fontWeight: "700",
  },
  gapCard: {
    backgroundColor: theme.gapSoft,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  gapLabel: {
    color: theme.gap,
    fontSize: 13,
    fontWeight: "700",
  },
  actions: {
    gap: 10,
  },
  copyButton: {
    alignSelf: "flex-start",
    borderColor: theme.ink,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  copyButtonText: {
    color: theme.ink,
    fontSize: 15,
    fontWeight: "700",
  },
});
