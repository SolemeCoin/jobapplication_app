export type MatchKind = "exact" | "related" | "none";

export type YearsStatus = "none" | "met" | "short" | "unknown";

export type BulletMatch = {
  requirement: string;
  kind: "exact" | "related";
  bullet: string;
  yearsStatus: YearsStatus;
  yearsNote: string | null;
};

export type Gap = {
  requirement: string;
};

export type Answer = {
  question: string;
  kind: MatchKind;
  response: string;
};

export type ApplicationDraft = {
  jobTitle: string;
  employer: string | null;
  name: string;
  bullets: BulletMatch[];
  related: BulletMatch[];
  coverLetter: string;
  sources: string[];
  answers: Answer[];
  gaps: Gap[];
  otherLines: string[];
};

export type BuildInput = {
  resume: string;
  jobPosting: string;
  questions?: string;
  nowYear?: number;
};

type Span = {
  start: number;
  end: number;
  label: string;
};

type ResumeBullet = {
  text: string;
  section: string;
  span: Span | null;
};

const GENERIC = new Set([
  "ability",
  "able",
  "accurate",
  "accurately",
  "about",
  "above",
  "across",
  "after",
  "again",
  "against",
  "all",
  "also",
  "and",
  "another",
  "any",
  "are",
  "attitude",
  "based",
  "because",
  "been",
  "before",
  "being",
  "below",
  "between",
  "both",
  "but",
  "candidate",
  "can",
  "class",
  "company",
  "day",
  "description",
  "detail",
  "driven",
  "during",
  "duty",
  "dynamic",
  "each",
  "environment",
  "equivalent",
  "every",
  "excellent",
  "experience",
  "experienced",
  "fast",
  "field",
  "flexibility",
  "flexible",
  "for",
  "from",
  "full",
  "further",
  "good",
  "great",
  "growing",
  "growth",
  "has",
  "have",
  "her",
  "here",
  "high",
  "highly",
  "him",
  "his",
  "how",
  "ideal",
  "include",
  "including",
  "into",
  "its",
  "job",
  "join",
  "just",
  "knowledge",
  "level",
  "looking",
  "minimum",
  "more",
  "most",
  "motivated",
  "motivation",
  "multiple",
  "must",
  "new",
  "not",
  "once",
  "only",
  "opportunity",
  "oriented",
  "other",
  "our",
  "over",
  "own",
  "paced",
  "part",
  "passion",
  "passionate",
  "per",
  "player",
  "please",
  "plus",
  "position",
  "positive",
  "prefer",
  "preferred",
  "proficient",
  "qualification",
  "quality",
  "related",
  "requirement",
  "responsibility",
  "result",
  "role",
  "seek",
  "seeking",
  "self",
  "she",
  "skill",
  "some",
  "starter",
  "strong",
  "successful",
  "such",
  "team",
  "than",
  "that",
  "the",
  "their",
  "them",
  "there",
  "these",
  "they",
  "this",
  "those",
  "through",
  "time",
  "today",
  "too",
  "under",
  "until",
  "using",
  "various",
  "very",
  "was",
  "week",
  "well",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "within",
  "work",
  "working",
  "world",
  "year",
  "you",
  "your",
]);

const SHORT_OK = new Set(["ai", "api", "aws", "css", "hr", "html", "ios", "js", "qa", "sql", "ts", "ui", "ux"]);

const PHRASES = [
  "customer service",
  "point of sale",
  "food safety",
  "fast food",
  "cash handling",
  "data entry",
  "social media",
  "public speaking",
  "time management",
  "microsoft office",
  "microsoft excel",
];

const SYNONYM_GROUPS = [
  ["javascript", "js"],
  ["typescript", "ts"],
  ["espresso", "barista", "coffee", "cafe", "restaurant", "food", "fast_food"],
  ["pos", "point_of_sale", "register", "till", "cashier"],
  ["excel", "spreadsheet", "microsoft_excel", "microsoft_office"],
  ["customer", "guest", "client"],
  ["inventory", "stock", "stockroom", "restock", "warehouse", "warehousing", "picker", "pick", "order", "pull", "fulfill", "pack", "package", "shipping"],
];

const RESUME_SECTIONS: Record<string, string> = {
  experience: "experience",
  "work experience": "experience",
  "professional experience": "experience",
  employment: "experience",
  "work history": "experience",
  education: "education",
  skills: "skills",
  "technical skills": "skills",
  "core skills": "skills",
  projects: "projects",
  summary: "summary",
  profile: "summary",
  "professional summary": "summary",
  objective: "summary",
  certifications: "certifications",
  certificates: "certifications",
  licenses: "certifications",
  awards: "awards",
  volunteer: "volunteer",
  "volunteer experience": "volunteer",
};

const REQUIREMENT_HEADINGS = new Set([
  "requirements",
  "requirement",
  "qualifications",
  "qualification",
  "responsibilities",
  "responsibility",
  "what you will do",
  "what youll do",
  "what you bring",
  "what youll bring",
  "what you will bring",
  "what were looking for",
  "what we are looking for",
  "must have",
  "must haves",
  "nice to have",
  "nice to haves",
  "required",
  "required skills",
  "preferred",
  "preferred skills",
  "about you",
  "the role",
  "who you are",
  "your experience",
  "skills",
  "basic qualifications",
  "preferred qualifications",
  "required qualifications",
  "what youll be doing",
  "essential duties",
  "essential duties and responsibilities",
  "physical requirements",
  "position responsibilities",
  "position summary",
  "minimum qualifications",
  "preferred qualifications",
]);

const STOP_HEADINGS = new Set([
  "benefits",
  "perks",
  "about us",
  "about the company",
  "who we are",
  "compensation",
  "pay",
  "pay range",
  "salary",
  "how to apply",
  "equal opportunity",
  "our company",
  "about the team",
]);

const MONTH =
  "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";

const RANGE = new RegExp(
  String.raw`(?:(?:${MONTH})\.?\s+)?((?:19|20)\d{2})\s*(?:–|—|-|to|through)\s*(?:(?:${MONTH})\.?\s+)?((?:19|20)\d{2}|present|current|now)`,
  "i",
);

const ROLE_DATES = String.raw`(?:(?:${MONTH})\.?\s+)?(?:19|20)\d{2}\s*(?:to|through|–|—|-)\s*(?:(?:${MONTH})\.?\s+)?(?:(?:19|20)\d{2}|present|current|now)`;
const ROLE_DASH = new RegExp(String.raw`^(.+?),\s+(.+?)\s+[—–-]\s+(${ROLE_DATES})$`, "i");
const ROLE_PAREN = new RegExp(String.raw`^(.+?),\s+(.+?)\s+\((${ROLE_DATES})\)$`, "i");

const SYNONYMS = new Map<string, number>();
SYNONYM_GROUPS.forEach((group, index) => {
  for (const word of group) {
    SYNONYMS.set(canon(word), index);
  }
});

export function buildApplication(input: BuildInput): ApplicationDraft {
  const resume = cleanText(input.resume);
  const jobPosting = cleanText(input.jobPosting);
  const nowYear = input.nowYear ?? new Date().getFullYear();

  if (resume.length < 20) {
    throw new Error("Paste more of the resume. A name and a few lines are enough.");
  }
  if (jobPosting.length < 20) {
    throw new Error("Paste more of the job post.");
  }

  const parsedResume = parseResume(resume, nowYear);
  if (parsedResume.bullets.length === 0) {
    throw new Error("No resume lines found. Paste the experience, education, or skills.");
  }

  const postingLines = splitLines(jobPosting);
  const jobTitle = extractJobTitle(postingLines);
  const employer = extractEmployer(postingLines, jobTitle);
  const requirements = extractRequirements(jobPosting);
  if (requirements.length === 0) {
    throw new Error("No requirements found in that job post. Paste the responsibilities or qualifications.");
  }

  const judged = requirements.map((requirement) => ({
    requirement,
    match: bestMatch(requirement, parsedResume.bullets, nowYear),
  }));
  const matches = judged.flatMap((item) => (item.match ? [item.match] : []));
  const bullets = matches.filter((match) => match.kind === "exact");
  const related = matches.filter((match) => match.kind === "related");
  const gaps = judged
    .filter((item) => item.match === null)
    .map((item) => ({ requirement: item.requirement }));

  const usedLines = matches.map((match) => match.bullet);
  const otherLines = unique(
    parsedResume.bullets
      .map((bullet) => bullet.text)
      .filter((text) => !isCovered(text, usedLines)),
  ).slice(0, 6);

  const questions = splitQuestions(input.questions ?? "");
  const answers =
    questions.length > 0
      ? questions.map((question) => answerQuestion(question, parsedResume.bullets, nowYear))
      : requirements.slice(0, 6).map((requirement) => ({
          ...answerQuestion(requirement, parsedResume.bullets, nowYear),
          question: `What on your resume supports this: ${requirement}`,
        }));

  const material = letterMaterial(bullets, related, experienceLines(parsedResume.bullets));

  return {
    jobTitle,
    employer,
    name: parsedResume.name,
    bullets,
    related,
    coverLetter: buildCoverLetter(parsedResume.name, parsedResume.contact, jobTitle, employer, material),
    sources: material.quotes,
    answers,
    gaps,
    otherLines,
  };
}

export function formatPacket(draft: ApplicationDraft): string {
  const quoteBlock = (items: BulletMatch[]) =>
    items.length === 0
      ? "None."
      : items
          .map((item) => {
            const note = item.yearsNote ? `\n${item.yearsNote}` : "";
            return `Posting: ${item.requirement}\nResume: "${item.bullet}"${note}`;
          })
          .join("\n\n");

  const answerBlock =
    draft.answers.length === 0
      ? "None."
      : draft.answers.map((answer) => `${answer.question}\n${answer.response}`).join("\n\n");

  const gapBlock =
    draft.gaps.length === 0
      ? "None."
      : draft.gaps.map((gap) => gap.requirement).join("\n");

  return [
    draft.employer ? `${draft.jobTitle} at ${draft.employer}` : draft.jobTitle,
    "",
    "LETTER",
    draft.coverLetter,
    "",
    "BULLETS YOU CAN QUOTE",
    quoteBlock(draft.bullets),
    "",
    "RELATED WORDING",
    "Do not describe these with the posting's words.",
    quoteBlock(draft.related),
    "",
    "ANSWERS",
    answerBlock,
    "",
    "GAPS",
    "These requirements are not supported by the resume.",
    gapBlock,
  ].join("\n");
}

function experienceLines(bullets: ResumeBullet[]): string[] {
  const experience = bullets.filter((bullet) => bullet.section === "experience");
  const chosen = experience.length > 0 ? experience : bullets;
  return unique(chosen.map((bullet) => bullet.text).filter((text) => text.length > 8)).slice(0, 4);
}

function quoteList(matches: BulletMatch[]): string[] {
  const quotes: string[] = [];
  for (const match of matches) {
    if (quotes.includes(match.bullet)) continue;
    quotes.push(match.bullet);
    if (quotes.length === 4) break;
  }
  return quotes;
}

function letterMaterial(
  exact: BulletMatch[],
  related: BulletMatch[],
  fallback: string[],
): { intro: string; quotes: string[] } {
  const exactQuotes = quoteList(exact);
  const relatedQuotes = quoteList(related).filter((quote) => !exactQuotes.includes(quote));
  const quotes = [...exactQuotes, ...relatedQuotes].slice(0, 4);
  if (quotes.length > 0) {
    const intro =
      exactQuotes.length > 0
        ? "These lines are copied from my resume:"
        : "These lines are copied from my resume. They are the closest experience I can show, and they do not use the posting's exact words:";
    return { intro, quotes };
  }
  return {
    intro:
      "The posting does not use the same wording as my resume, so I am not claiming those requirements. These lines are copied from my resume:",
    quotes: fallback.slice(0, 4),
  };
}

function buildCoverLetter(
  name: string,
  contact: Contact,
  jobTitle: string,
  employer: string | null,
  material: { intro: string; quotes: string[] },
): string {
  const lines = ["Hello,", "", proseBody(jobTitle, employer, material.quotes), "", "Thank you,"];
  if (name) lines.push(name);
  if (contact.city) lines.push(contact.city);
  if (contact.phone) lines.push(contact.phone);
  if (contact.email) lines.push(contact.email);
  return lines.join("\n");
}

const DUTY_STARTS = new Set([
  "assisted",
  "built",
  "cleaned",
  "counted",
  "delivered",
  "handled",
  "helped",
  "loaded",
  "maintained",
  "managed",
  "opened",
  "operated",
  "packed",
  "picked",
  "prepared",
  "pulled",
  "ran",
  "received",
  "scanned",
  "served",
  "staged",
  "stocked",
  "trained",
  "worked",
  "wrapped",
]);

function proseBody(jobTitle: string, employer: string | null, quotes: string[]): string {
  const role = jobTitle === "this role" ? "this role" : `the ${jobTitle} role`;
  const opening = employer ? `I am applying for ${role} at ${employer}.` : `I am applying for ${role}.`;
  if (quotes.length === 0) {
    return `${opening} None of the requirements are supported by wording on my resume, so I am not adding experience here.`;
  }
  const roles: string[] = [];
  const duties: string[] = [];
  const listed: string[] = [];
  for (const quote of quotes) {
    const role = roleSentence(quote);
    if (role) {
      roles.push(role);
      continue;
    }
    if (isEducation(quote) || isCredential(quote) || isSkill(quote)) listed.push(quote.trim());
    else duties.push(dutySentence(quote));
  }
  const parts = [opening];
  parts.push(...roles);
  parts.push(...duties);
  if (listed.length > 0) parts.push(`My resume also lists ${joinAnd(listed)}.`);
  return parts.join(" ");
}

function isCredential(quote: string): boolean {
  if (wordCount(quote) > 10) return false;
  const first = quote.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
  if (DUTY_STARTS.has(first) || first.endsWith("ed")) return false;
  return /\b(?:certified|certification|certificate|license|licensed|permit|card)\b/i.test(quote);
}

function isEducation(quote: string): boolean {
  return (
    /\b(?:ged|diploma|degree|college|university|high school)\b/i.test(quote) ||
    /^(?:a\.?a\.?|a\.?s\.?|b\.?a\.?|b\.?s\.?|m\.?a\.?|m\.?s\.?|ph\.?d\.?)\b/i.test(quote.trim())
  );
}

function roleSentence(quote: string): string | null {
  const match = quote.trim().match(ROLE_DASH) ?? quote.trim().match(ROLE_PAREN);
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const title = match[1].trim();
  const article = /^[aeiou]/i.test(title) ? "an" : "a";
  return `From ${match[3]} I worked as ${article} ${title} at ${match[2].trim()}.`;
}

function dutySentence(quote: string): string {
  const trimmed = quote.trim().replace(/\.$/, "");
  if (/^i\b/i.test(trimmed)) return finishSentence(trimmed);
  const lower = `${trimmed.charAt(0).toLowerCase()}${trimmed.slice(1)}`;
  if (/^responsible\b/i.test(trimmed)) return finishSentence(`I was ${lower}`);
  if (/^(?:duties|responsibilities) included\b/i.test(trimmed)) return finishSentence(`My ${lower}`);
  if (/^(?:tasked|charged) with\b/i.test(trimmed)) return finishSentence(`I was ${lower}`);
  if (/^in charge of\b/i.test(trimmed)) return finishSentence(`I was ${lower}`);
  return finishSentence(`I ${lower}`);
}

function finishSentence(sentence: string): string {
  return sentence.endsWith(".") ? sentence : `${sentence}.`;
}

function isSkill(quote: string): boolean {
  const words = quote.trim().split(/\s+/);
  if (words.length === 0 || words.length > 6 || quote.length > 48) return false;
  if (/\d/.test(quote)) return false;
  const first = words[0]?.toLowerCase() ?? "";
  if (DUTY_STARTS.has(first) || first.endsWith("ed")) return false;
  return true;
}

function joinAnd(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function answerQuestion(question: string, bullets: ResumeBullet[], nowYear: number): Answer {
  const match = bestMatch(question, bullets, nowYear);
  if (!match) {
    return {
      question,
      kind: "none",
      response: "Nothing on the resume answers this.",
    };
  }
  if (match.kind === "exact") {
    const note =
      match.yearsNote && match.yearsStatus !== "met" && match.yearsStatus !== "none"
        ? ` ${match.yearsNote}`
        : "";
    return {
      question,
      kind: "exact",
      response: `${lineAsSentence(match.bullet)}${note}`,
    };
  }
  const note = match.yearsNote ? ` ${match.yearsNote}` : "";
  return {
    question,
    kind: "related",
    response: `My resume does not use those words. ${lineAsSentence(match.bullet)}${note}`,
  };
}

function lineAsSentence(bullet: string): string {
  const role = roleSentence(bullet);
  if (role) return role;
  if (isSkill(bullet) || isEducation(bullet) || isCredential(bullet)) return `My resume lists ${bullet.trim()}.`;
  return dutySentence(bullet);
}

function bestMatch(requirement: string, bullets: ResumeBullet[], nowYear: number): BulletMatch | null {
  const reqTokens = contentTokens(requirement);
  if (reqTokens.length === 0) return null;
  const asked = yearsAsked(requirement);
  let best: { score: number; bullet: ResumeBullet; exact: string[]; related: string[] } | null = null;

  for (const bullet of bullets) {
    const bulletTokens = contentTokens(bullet.text);
    const exact: string[] = [];
    const related: string[] = [];
    for (const token of reqTokens) {
      const hit = classify(token, bulletTokens);
      if (hit === "exact") exact.push(token);
      if (hit === "related") related.push(token);
    }
    if (!isEnough(reqTokens.length, exact.length, related.length)) continue;
    const score = exact.length * 5 + related.length * 2 + (asked !== null && bullet.span ? 1 : 0);
    if (!best || score > best.score) {
      best = { score, bullet, exact, related };
    }
  }

  if (!best) return null;
  const yearsStatus = yearsStatusFor(asked, best.bullet.span);
  const kind: "exact" | "related" = best.related.length > 0 || best.exact.length === 0 ? "related" : "exact";
  return {
    requirement,
    kind,
    bullet: best.bullet.text,
    yearsStatus,
    yearsNote: describeYears(asked, best.bullet.span, yearsStatus),
  };
}

function isEnough(reqCount: number, exact: number, related: number): boolean {
  const hits = exact + related;
  if (hits === 0) return false;
  if (reqCount <= 2) return hits === reqCount;
  return hits >= 2 && hits / reqCount >= 0.5;
}

function classify(token: string, bulletTokens: string[]): "exact" | "related" | "none" {
  if (bulletTokens.includes(token)) return "exact";
  const group = SYNONYMS.get(token);
  if (group === undefined) return "none";
  for (const bulletToken of bulletTokens) {
    if (SYNONYMS.get(bulletToken) === group) return "related";
  }
  return "none";
}

function yearsAsked(text: string): number | null {
  const match = text.match(/(\d+)\s*\+?\s*(?:years|yrs)\b/i);
  if (!match) return null;
  const years = Number(match[1]);
  return Number.isFinite(years) ? years : null;
}

function yearsStatusFor(asked: number | null, span: Span | null): YearsStatus {
  if (asked === null) return "none";
  if (!span) return "unknown";
  if (span.end - span.start >= asked) return "met";
  return "short";
}

function describeYears(asked: number | null, span: Span | null, status: YearsStatus): string | null {
  if (status === "none" || asked === null) return null;
  if (status === "unknown" || !span) {
    return `The posting names ${asked} years. This line has no dates.`;
  }
  if (status === "met") {
    return `Dates on the resume run ${span.label}. The posting names ${asked} years.`;
  }
  const spanYears = span.end - span.start;
  const length = spanYears <= 0 ? "less than a year" : `about ${spanYears} years`;
  return `The posting names ${asked} years. Dates on the resume run ${span.label}, ${length}.`;
}

type Contact = { city: string | null; phone: string | null; email: string | null };

function parseResume(resume: string, nowYear: number): { name: string; contact: Contact; bullets: ResumeBullet[] } {
  const lines = splitLines(resume);
  const contact = extractContact(resume);
  const hasHeader = lines.some((line) => resumeSection(line) !== null);
  let name = "";
  let section = "other";
  let roleSpan: Span | null = null;
  const bullets: ResumeBullet[] = [];

  lines.forEach((line, index) => {
    const header = resumeSection(line);
    if (header) {
      section = header;
      roleSpan = null;
      return;
    }
    if (!name && index < 3 && looksLikeName(line)) {
      name = line.trim();
      return;
    }
    if (isContactLine(line, contact) || isAside(line)) return;

    const ownSpan = parseSpan(line, nowYear);
    const bulletLine = isBullet(line);
    const skillsList =
      !hasHeader &&
      !bulletLine &&
      countCommas(line) >= 2 &&
      !ownSpan &&
      wordCount(line) <= 24 &&
      !/\b(?:19|20)\d{2}\b/.test(line);

    if (hasHeader && section === "experience" && !bulletLine && looksLikeRole(line, ownSpan)) {
      roleSpan = ownSpan;
      bullets.push({ text: line.trim(), section, span: ownSpan });
      return;
    }
    if (!hasHeader && ownSpan && !bulletLine && looksLikeRole(line, ownSpan)) {
      section = "experience";
      roleSpan = ownSpan;
      bullets.push({ text: line.trim(), section, span: ownSpan });
      return;
    }
    if (skillsList || (hasHeader && section === "skills" && line.includes(","))) {
      for (const part of splitCsv(stripBullet(line))) {
        bullets.push({ text: part, section: "skills", span: null });
      }
      return;
    }
    if (bulletLine || !hasHeader || section !== "other") {
      const text = stripBullet(line);
      if (!text) return;
      const span = ownSpan ?? (section === "experience" ? roleSpan : null);
      bullets.push({ text, section, span });
    }
  });

  return { name, contact, bullets };
}

function extractContact(resume: string): Contact {
  const email = resume.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? null;
  const phone = resume.match(/(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]\d{3}[-.\s]\d{4}/)?.[0] ?? null;
  let city: string | null = null;
  for (const line of splitLines(resume).slice(0, 6)) {
    if (/^[A-Za-z][A-Za-z .'-]*,\s*[A-Z]{2}$/.test(line) && line.length <= 40) {
      city = line;
      break;
    }
  }
  return { city, phone, email };
}

function isAside(line: string): boolean {
  const text = stripBullet(line);
  if (/^references\b/i.test(text)) return true;
  return /^(?:seeking|looking for)\s+(?:a|an|to)\b/i.test(text);
}

function isContactLine(line: string, contact: Contact): boolean {
  const text = line.trim();
  if (contact.city && text === contact.city) return true;
  if (contact.email && text.includes(contact.email) && text.replace(contact.email, "").trim().length === 0) return true;
  if (contact.phone && text.includes(contact.phone) && text.replace(contact.phone, "").trim().length === 0) return true;
  return false;
}

function extractRequirements(posting: string): string[] {
  const lines = splitLines(posting);
  let mode: "seek" | "take" | "stop" = "seek";
  const found: string[] = [];

  for (const line of lines) {
    const heading = jobHeading(line);
    if (heading === "take") {
      mode = "take";
      continue;
    }
    if (heading === "stop") {
      mode = "stop";
      continue;
    }
    if (mode === "stop") continue;
    const bullet = isBullet(line);
    if (!bullet && mode !== "take") continue;
    const text = stripBullet(line);
    if (text.length < 2 || text.length > 400) continue;
    const parts = splitCsv(text);
    const listLike =
      parts.length >= 3 && parts.every((part) => wordCount(part) <= 6 && part.length > 2);
    if (bullet && countCommas(text) >= 2 && listLike) {
      found.push(...parts);
    } else {
      found.push(text);
    }
  }

  const seeded = found.length > 0 ? found : fallbackSentences(posting);
  const uniqueReqs: string[] = [];
  const seen = new Set<string>();
  for (const item of seeded) {
    const tokens = contentTokens(item);
    if (tokens.length === 0) continue;
    const key = tokens.join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueReqs.push(item.trim());
    if (uniqueReqs.length === 16) break;
  }
  return uniqueReqs;
}

function fallbackSentences(posting: string): string[] {
  return posting
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 20 && sentence.length < 220)
    .slice(0, 8);
}

const EMPLOYMENT_TYPES = new Set([
  "full time",
  "fulltime",
  "part time",
  "parttime",
  "contract",
  "contractor",
  "internship",
  "intern",
  "remote",
  "hybrid",
  "on site",
  "onsite",
  "temporary",
  "temp",
]);

function extractEmployer(lines: string[], jobTitle: string): string | null {
  for (const line of lines) {
    const labeled = line.match(/^(?:company|employer|organization)\s*[:\-]\s*(.+)$/i);
    const named = labeled?.[1] ? employerName(labeled[1]) : null;
    if (named) return named;
  }
  for (const line of lines) {
    const hiring = line.match(/^(.{2,60}?)\s+is hiring\b/i);
    const named = hiring?.[1] ? employerName(hiring[1]) : null;
    if (named) return named;
  }
  const titleIndex = lines.findIndex((line) => line.trim() === jobTitle);
  const next = titleIndex >= 0 ? lines[titleIndex + 1] : undefined;
  return next ? employerName(next) : null;
}

function employerName(line: string): string | null {
  const head = line.split(/\s*[·•|]\s*/)[0]?.trim() ?? "";
  if (!head || head.length > 60 || wordCount(head) > 6) return null;
  if (/[.!?]$/.test(head) || isBullet(head) || jobHeading(head)) return null;
  if (/\b(?:19|20)\d{2}\b/.test(head)) return null;
  if (/^[A-Za-z .'-]+,\s*(?:[A-Z]{2}|[A-Z][a-z]+)$/.test(head)) return null;
  const plain = head.toLowerCase().replace(/[-']/g, " ").replace(/\s+/g, " ").trim();
  if (EMPLOYMENT_TYPES.has(plain)) return null;
  if (/^(?:our|the|a|an|this|your)\s+(?:company|team|organization|employer|business)$/.test(plain)) return null;
  if (plain === "company" || plain === "employer") return null;
  return head;
}

function extractJobTitle(lines: string[]): string {
  for (const line of lines) {
    const labeled = line.match(/^(?:job title|position|role)\s*[:\-]\s*(.+)$/i);
    if (labeled?.[1]) return labeled[1].trim();
  }
  const first = lines[0];
  if (first && first.length <= 80 && wordCount(first) <= 10 && !/[.!?]$/.test(first) && !isBullet(first)) {
    return first.trim();
  }
  return "this role";
}

function splitQuestions(value: string): string[] {
  return splitLines(value)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter((line) => line.length > 2)
    .slice(0, 8);
}

function contentTokens(text: string): string[] {
  const lower = text.toLowerCase().replace(/[-/]/g, " ");
  let stripped = lower;
  const tokens: string[] = [];
  for (const phrase of PHRASES) {
    if (stripped.includes(phrase)) {
      tokens.push(phrase.replace(/\s+/g, "_"));
      stripped = stripped.split(phrase).join(" ");
    }
  }
  const words = stripped.replace(/[^a-z0-9+#.]+/g, " ").split(/\s+/);
  for (const word of words) {
    if (!word || /^\d+$/.test(word)) continue;
    const token = canon(word);
    if (!token || GENERIC.has(token) || GENERIC.has(word)) continue;
    if (token.length < 3 && !SHORT_OK.has(token) && !SHORT_OK.has(word)) continue;
    tokens.push(token);
  }
  return unique(tokens);
}

function canon(raw: string): string {
  let token = raw.toLowerCase();
  if (token.includes("_")) return token;
  if (token.length > 4 && token.endsWith("s") && !token.endsWith("ss")) token = token.slice(0, -1);
  if (token.endsWith("ing") && token.length > 6) token = undouble(token.slice(0, -3));
  else if (token.endsWith("ed") && token.length > 5) token = undouble(token.slice(0, -2));
  return token;
}

function undouble(stem: string): string {
  if (stem.length < 3) return stem;
  const last = stem[stem.length - 1] ?? "";
  const prev = stem[stem.length - 2] ?? "";
  if (last === prev && "bdgmnprt".includes(last)) return stem.slice(0, -1);
  return stem;
}

function parseSpan(text: string, nowYear: number): Span | null {
  const match = text.match(RANGE);
  if (!match?.[1] || !match[2]) return null;
  const start = Number(match[1]);
  const endWord = match[2].toLowerCase();
  const ongoing = endWord === "present" || endWord === "current" || endWord === "now";
  const end = ongoing ? nowYear : Number(endWord);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
  return {
    start,
    end,
    label: ongoing ? `${start}–present` : `${start}–${end}`,
  };
}

function resumeSection(line: string): string | null {
  if (line.length > 48) return null;
  return RESUME_SECTIONS[normalizeHeading(line)] ?? null;
}

function jobHeading(line: string): "take" | "stop" | null {
  if (line.length > 90 || wordCount(line) > 12) return null;
  const key = normalizeHeading(line);
  if (!key) return null;
  if (REQUIREMENT_HEADINGS.has(key)) return "take";
  for (const heading of REQUIREMENT_HEADINGS) {
    if (heading.length >= 8 && key.includes(heading)) return "take";
  }
  if (STOP_HEADINGS.has(key) || key.startsWith("benefit") || key.startsWith("equal opportunity")) return "stop";
  return null;
}

function looksLikeName(line: string): boolean {
  if (line.length < 3 || line.length > 40) return false;
  if (/[@\d,:]/.test(line)) return false;
  if (resumeSection(line)) return false;
  const words = line.trim().split(/\s+/);
  if (words.length < 2 || words.length > 4) return false;
  return words.every((word) => /^[A-Za-z][A-Za-z.'-]*$/.test(word));
}

function looksLikeRole(line: string, span: Span | null): boolean {
  if (line.length > 120 || wordCount(line) > 16) return false;
  return Boolean(span) || /[–—-]|,/.test(line);
}

function isCovered(text: string, used: string[]): boolean {
  const lower = text.toLowerCase();
  return used.some((item) => {
    const other = item.toLowerCase();
    return other.includes(lower) || lower.includes(other);
  });
}

function normalizeHeading(line: string): string {
  return line
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isBullet(line: string): boolean {
  return /^\s*(?:[-*•●▪]|\d+[.)])\s+/.test(line);
}

function stripBullet(line: string): string {
  return line.replace(/^\s*(?:[-*•●▪]|\d+[.)])\s+/, "").trim();
}

function splitCsv(line: string): string[] {
  return line
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 1);
}

function countCommas(line: string): number {
  return [...line].filter((char) => char === ",").length;
}

function wordCount(line: string): number {
  return line.trim().split(/\s+/).filter(Boolean).length;
}

function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/\u00a0/g, " ").trim())
    .filter(Boolean);
}

function cleanText(value: string): string {
  return value.replace(/\u00a0/g, " ").trim();
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    if (seen.has(value)) continue;
    seen.add(value);
    result.push(value);
  }
  return result;
}
