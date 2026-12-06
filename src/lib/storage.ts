import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ApplicationDraft } from "@/lib/engine";

const RESUME_KEY = "stated.resume.v1";
const APPS_KEY = "stated.applications.v1";

export type StoredApplication = {
  id: string;
  createdAt: string;
  jobTitle: string;
  jobPosting: string;
  questions: string;
  resume: string;
  draft: ApplicationDraft;
};

export async function loadResume(): Promise<string> {
  return (await AsyncStorage.getItem(RESUME_KEY)) ?? "";
}

export async function saveResume(resume: string): Promise<void> {
  await AsyncStorage.setItem(RESUME_KEY, resume);
}

export async function loadApplications(): Promise<StoredApplication[]> {
  const raw = await AsyncStorage.getItem(APPS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredApplication[]) : [];
  } catch {
    return [];
  }
}

export async function saveApplication(application: StoredApplication): Promise<void> {
  const all = await loadApplications();
  const next = [application, ...all.filter((item) => item.id !== application.id)].slice(0, 40);
  await AsyncStorage.setItem(APPS_KEY, JSON.stringify(next));
}

export async function getApplication(id: string): Promise<StoredApplication | null> {
  const all = await loadApplications();
  return all.find((item) => item.id === id) ?? null;
}

export async function deleteApplication(id: string): Promise<void> {
  const all = await loadApplications();
  await AsyncStorage.setItem(APPS_KEY, JSON.stringify(all.filter((item) => item.id !== id)));
}

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
