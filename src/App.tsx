import React, { useEffect, useMemo, useRef, useState } from "react";

const GOOGLE_SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbwh6fUDQ8QARTAc4uC37-hYQzo3lfGc-xb6PHKeqpQEB_Q3oPWhwCSPL6QAlNZV9gvGTw/exec";
const TEACHER_REVIEW_CODE = "HCASC-ADMIN";
const QUESTION_TIME_LIMIT_SECONDS = 12;

type MatchReason = "exact" | "token-sort" | "contained" | "expanded" | "fuzzy" | "blank" | "no-match" | "passed" | "timed-out";
type Question = { id: number; category: string; prompt: string; answers: string[] };
type ResponseRecord = {
  id: number;
  category: string;
  prompt: string;
  accepted: string;
  acceptedAlternates: string[];
  response: string;
  passed: boolean;
  autoAdvanced: boolean;
  timedOut: boolean;
  correct: boolean;
  matchReason: MatchReason;
  matchedAnswer: string | null;
  secondsRemaining: number;
};
type CategoryStats = { total: number; correct: number; passed: number };

const QUESTION_DATA = String.raw`
1|History — People|Ben Winters' novel "Underground Airlines" tells what might have happened if who was killed before his 1861 inauguration?|ABRAHAM LINCOLN
2|History — People|The presidential runner-up became Vice President until 1800, when which candidate tied with his running mate, Aaron Burr?|THOMAS JEFFERSON
3|History — People|Which California-born Republican became the 37th President of the United States 8 years after he served 2 terms as Vice President?|RICHARD NIXON
4|History — People|Which President, a former military governor of Florida and a Senator from Tennessee, is buried at his home near Nashville?|ANDREW JACKSON
5|History — People|Before his presidency, which Republican was California's governor just after Pat Brown and just before a young Jerry Brown?|RONALD REAGAN
6|History — Events|Capitalizing on their wedding publicity, the Beatles' John Lennon and Yoko Ono hosted 2 week-long "bed-ins" protesting what war?|VIETNAMESE WAR|VIETNAM WAR
7|History — Events|Ginsburg co-wrote the brief in Reed v Reed in which the Supreme Court first extended what amendment's Equal Protection Clause to women?|14TH AMENDMENT|FOURTEENTH AMENDMENT
8|History — Events|"All persons held as slaves... shall be... forever free" asserts what presidential order that took effect January 1, 1863?|EMANCIPATION PROCLAMATION
9|History — Events|Named for the year it began, what war included the Battle of the Thames in Canada, and the Battle of Plattsburgh in the US?|WAR OF 1812
10|History — Events|1962's Engel v Vitale was the 1st in a series of cases upholding the separation of church and state delineated in which Amendment?|1ST AMENDMENT|FIRST AMENDMENT
11|Literature|The daughter of 2 former slaves, who spent years collecting folklore before publishing her findings in "Mules and Men"?|ZORA NEALE HURSTON|HURSTON
12|Literature|Premiering in 1961, "Black Nativity" was written by which famed Harlem Renaissance poet, author of "The Weary Blues"?|LANGSTON HUGHES|HUGHES
13|Literature|Which horror master's 1990s works include "Needful Things," "Bag of Bones," and installments in his "Dark Tower" series?|STEPHEN KING|KING
14|Literature|The world's five 7-letter countries that begin with "A" include Albania, Armenia, and what North African country?|ALGERIA
15|Literature|Which African American author tackled bisexuality and interracial marriage in his 1962 novel "Another Country"?|JAMES BALDWIN|BALDWIN
16|Literature|Robert Jordan's mission is to blow up a bridge during the assault on Segovia in "For Whom the Bell Tolls," by which author?|ERNEST HEMINGWAY|HEMINGWAY
17|Literature|Which Black poet and memoirist narrated several of her books, including a collection of poetry titled "And Still I Rise"?|MAYA ANGELOU|ANGELOU
18|Literature|Which Ohio native, an African American Nobel laureate in literature, penned the 2015 novel "God Help the Child"?|TONI MORRISON|MORRISON
19|Literature|Sethe and Paul D's past enslavement continues to affect their romance as free people in what Toni Morrison novel?|BELOVED
20|Literature|A storm threatens in the background of Giorgione's Renaissance work sharing what title with Shakespeare's tale of Prospero?|THE TEMPEST|TEMPEST
21|Music|Which hearing-impaired composer's name completes the title of 1986 inductee Chuck Berry's song, "Roll Over, ___"?|LUDWIG VAN BEETHOVEN|BEETHOVEN
22|Music|Who incorporated a dozen of her hits, including "If I Ain't Got You" and "Fallin," into the 2024 jukebox musical "Hell's Kitchen"?|ALICIA KEYS|KEYS
23|Music|"Replacement Girl" jumpstarted his music career in 2007, after his TV career on "DeGrassi: The Next Generation." Who is he?|DRAKE
24|Music|Which Saginaw-born superstar has sold over 100 million records, including "Innervisions" and "Songs in the Key of Life"?|STEVIE WONDER|WONDER
25|Music|Whose Piano Concerto #21 is called "Elvira Madigan" from its use in a film, while his own life is dramatized in "Amadeus"?|WOLFGANG AMADEUS MOZART|MOZART
26|Music|Black performers at the 1893 Fair included violinist Joseph Douglass, soprano Sissieretta Jones, and which "Maple Leaf Rag" composer?|SCOTT JOPLIN|JOPLIN
27|Music|A four-bar drum solo from the 1960s funk song "Amen, Brother" is in what title track from NWA's 1988 album?|STRAIGHT OUTTA COMPTON
28|Music|Model Karlie Kloss met which bestie, the singer who released "1989" in 2014, at a Victoria's Secret fashion show?|TAYLOR SWIFT|SWIFT
29|Music|Famed jazz singer Tony Bennett drew the trumpet tattoo seen on the arm of which pop diva and "Fame Monster"?|LADY GAGA|GAGA
30|Music|"Symphony of Psalms" is a later composition by which Russian composer of the paganistic "Rite of Spring"?|IGOR STRAVINSKY|STRAVINSKY
31|Science|Transition metals have high melting points, with 1 big exception. What transition metal melts at -39 degrees Celsius?|MERCURY
32|Science|Larger than Earth and spinning at speeds of up to 268 mph, the storm called the Great Red Spot is on what planet?|JUPITER
33|Science|Gustav Holst's "The Planets" ventures into the as-loud-as-possible range in what section subtitled "The Bringer of War"?|MARS
34|Science|Voyager I's fly-by of Titan in 1980 found that its atmosphere is mainly composed of what most common element in our own air?|NITROGEN
35|Science|"Intellectuals solve problems; geniuses prevent them," said which Nobel laureate genius who believed God does not play dice?|ALBERT EINSTEIN|EINSTEIN
36|Science|Copper and aluminum in salt water can make a battery, but beware - such a battery emits what combustible gaseous element?|HYDROGEN
37|Science|A 1925 act of Congress banned the export of what noble gas, forcing foreign blimps and Zeppelins to rely on hydrogen to fly?|HELIUM
38|Science|In Spanish, the word for "coal" and for "charcoal" is the same as the word for what chemical element?|CARBON
39|Science|In the 1920s, Dr. David Murray Cowie pioneered the use of adding what chemical element to salt as a way to prevent goiter?|IODINE
40|Science|Selling for over $3.00 per pound in 2017, what metal is widely stolen from water pipes and electrical wiring throughout the US?|COPPER
41|Geography|Half of all US homes outfitted with rooftop solar panels are in what state whose cities include Brentwood and Burbank?|CALIFORNIA
42|Geography|The early Middle Ages saw mass migrations of peoples. The Burgundians, for instance, settled in what modern day nation?|FRANCE
43|Geography|In what nation do the estimates of the number of Buddhists vary dramatically, from 100 million to 10 times that number?|CHINA
44|Geography|July highs of around 64 degrees don't make up for February average lows of 3 degrees in what country's Murmansk Oblast?|RUSSIA
45|Geography|What country has experienced a growing independence movement in its autonomous community of Catalonia, bordering France?|SPAIN
46|Geography|Because its islands lie on either side of the 180th meridian, what state is both the western- and easternmost in the US?|ALASKA
47|Geography|More than 7,000 hand-carved pumpkins light up The Great Jack O' Lantern Blaze in the historic Hudson Valley in what state?|NEW YORK
48|Geography|Despite stars Thomas Muller and Mats Hummels, what nation, the 2014 champs, finished dead last in their 2024 World Cup group?|GERMANY
49|Geography|Minnesota is "the land of 10,000 lakes," but what state's 10,000 Islands National Wildlife Refuge borders Tamiami Trail?|FLORIDA
50|Geography|The fastest-growing and largest US wind power producer is what state whose annexation triggered the Mexican-American War?|TEXAS
51|Sports|Despite 142 yards of penalties, what team won the roughest game of the 2016 NFL playoffs against the Bengals, their divisional rivals?|PITTSBURGH|PITTSBURGH STEELERS|STEELERS
52|Sports|The NFL went almost 2 decades without a team winning back-to-back Super Bowls, until what franchise won in '23 and '24?|KANSAS CITY|KANSAS CITY CHIEFS|CHIEFS
53|Sports|The highest altitude Summer Olympics were held at 7,400 feet in what North American city, now home to 9 million people?|MEXICO CITY
54|Sports|The helmet of what NFL team has a logo with a smaller football helmet, branded with an "M" and worn by an aquatic mammal?|DOLPHINS|MIAMI DOLPHINS|MIAMI
55|Sports|With a 19-17 defeat of the New England Patriots in 2021, who became just the 4th quarterback to defeat all 32 NFL teams?|TOM BRADY|BRADY
56|Movies/TV|Lose a letter from the onion relative that's a symbol of Wales to get what last name of the director of "Bamboozled" and "Jungle Fever"?|SPIKE LEE|LEE
57|Movies/TV|An internship at Nashville's WLAC-TV started the TV career of which woman, later the world's most successful talk show host?|OPRAH WINFREY|OPRAH
58|Movies/TV|Sort of a female Jackie Chan, which actress was injured filming "The Call," "Cloud Atlas", "Gothika", and "Die Another Day"?|HALLE BERRY|BERRY
59|Movies/TV|Whose film career has gone from playing Leeds in 1988's "School Daze" to Mace Windu in the "Star Wars" franchise?|SAMUEL L. JACKSON|SAMUEL JACKSON|JACKSON
60|Movies/TV|Bruce was the nickname of the mechanical great white shark that changed summer films forever in what 1975 Steven Spielberg classic?|JAWS
61|More Geography|What nation is headquarters of SoftBank and Sony?|JAPAN
62|More Geography|What nation is headquarters of Novartis and Nestle?|SWITZERLAND
63|More Geography|What nation is headquarters of ING Group and Philips?|THE NETHERLANDS|NETHERLANDS
64|More Geography|What nation is headquarters of GlaxoSmithKline and Harrod's?|UNITED KINGDOM|UK|GREAT BRITAIN|BRITAIN
65|More Geography|What nation is headquarters of ANZ Bank and Commonwealth Bank?|AUSTRALIA
66|More Geography|What nation is headquarters of Banco Bradesco and Petrobras?|BRAZIL
67|More Geography|What nation is the primary setting for films "Dudley Do-Right" and "Scott Pilgrim vs. the World"?|CANADA
68|More Geography|What nation is the primary setting for the films "The Tourist" and "Cinema Paradiso"?|ITALY
69|More Geography|What nation is the primary setting for these films "The Jungle Book" and "Slumdog Millionaire"?|INDIA
70|More Geography|Kona coffee tastings and tours of coffee mills draw tourists in what only US state where coffee is grown commercially?|HAWAII
71|Organizations|What commercial organization founded at the 1960 Baghdad Conference has been based in Vienna since 1965?|OPEC
72|Organizations|With Nairobi, Geneva, and New York City, Vienna is 1 of 4 official headquarter cities of what global organization chartered in 1945?|UNITED NATIONS|UN
73|Organizations|What organization that reports to the UN is abbreviated IAEA and focused on the peaceful use of nuclear power?|INTERNATIONAL ATOMIC ENERGY AGENCY|IAEA
74|Organizations|London's Marlborough House is the HQ of what 54-nation association that encompasses much of the former British Empire?|COMMONWEALTH OF NATIONS|COMMONWEALTH
75|Organizations|What now global group, founded in 1865 as the East London Christian Mission, has as its motto "Blood and Fire"?|SALVATION ARMY
76|Organizations|London is home to what human rights group, abbreviated AI, that won the 1977 Nobel Peace Prize for its campaign against torture?|AMNESTY INTERNATIONAL|AMNESTY
77|Organizations|Before representing Georgia in the House, John Lewis was Chairman of which organization that led sit-ins?|SNCC|STUDENT NONVIOLENT COORDINATING COMMITTEE|STUDENT NON-VIOLENT COORDINATING COMMITTEE
78|Organizations|John Mercer Langston was the dean of the law school at what HBCU that graduated Kamala Harris?|HOWARD UNIVERSITY|HOWARD
79|Organizations|What Wesleyan denomination with a 3-word name is by far the largest in the US?|UNITED METHODIST CHURCH
80|Organizations|In 2020 Marian Wright Edelman stepped down as head of what social justice organization she founded in 1973, the CDF?|CHILDRENS DEFENSE FUND|CHILDREN'S DEFENSE FUND|CDF
`;

const QUESTIONS = QUESTION_DATA.trim().split("\n").map((line) => {
  const [id, category, prompt, ...answers] = line.split("|");
  return { id: Number(id), category, prompt, answers } as Question;
});

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalize(text: string): string {
  return (text || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " AND ")
    .replace(/[’'`]/g, "")
    .replace(/[^A-Z0-9 ]/g, " ")
    .replace(/\bTHE\b/g, " ")
    .replace(/\bA\b/g, " ")
    .replace(/\bAN\b/g, " ")
    .replace(/\bJR\b/g, "JUNIOR")
    .replace(/\bST\b/g, "SAINT")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function tokenSort(text: string): string {
  return normalize(text).split(" ").filter(Boolean).sort().join(" ");
}

function buildAliasAnswers(acceptedAnswers: string[], prompt?: string): string[] {
  const aliasSet = new Set(acceptedAnswers);
  const normalizedPrompt = normalize(prompt || "");

  const explicitAliases: Record<string, string[]> = {
    "UNITED KINGDOM": ["ENGLAND"],
    "UK": ["ENGLAND"],
    "GREAT BRITAIN": ["ENGLAND"],
    "BRITAIN": ["ENGLAND"],
  };

  for (const answer of acceptedAnswers) {
    const norm = normalize(answer);
    const aliases = explicitAliases[norm] || [];
    for (const alias of aliases) aliasSet.add(alias);
  }

  if (normalizedPrompt.includes("AMENDMENT")) {
    for (const answer of acceptedAnswers) {
      const norm = normalize(answer);
      if (norm.endsWith(" AMENDMENT")) {
        aliasSet.add(norm.replace(/ AMENDMENT$/, ""));
      }
    }
  }

  if (normalizedPrompt.includes("WAR")) {
    for (const answer of acceptedAnswers) {
      const norm = normalize(answer);
      if (norm.endsWith(" WAR")) {
        aliasSet.add(norm.replace(/ WAR$/, ""));
      }
    }
  }

  return Array.from(aliasSet);
}

function acceptableAnswer(userInput: string, acceptedAnswers: string[], prompt?: string) {
  const raw = normalize(userInput);
  if (!raw) return { correct: false, matched: null as string | null, reason: "blank" as MatchReason };

  const expandedAnswers = buildAliasAnswers(acceptedAnswers, prompt);

  for (const ans of expandedAnswers) {
    const normAns = normalize(ans);
    if (raw === normAns) return { correct: true, matched: ans, reason: "exact" as MatchReason };
    if (tokenSort(raw) === tokenSort(normAns)) return { correct: true, matched: ans, reason: "token-sort" as MatchReason };
    if (normAns.includes(raw) && raw.length >= 3) return { correct: true, matched: ans, reason: "contained" as MatchReason };
    if (raw.includes(normAns) && normAns.length >= 3) return { correct: true, matched: ans, reason: "expanded" as MatchReason };

    const distance = levenshtein(raw, normAns);
    const maxLen = Math.max(raw.length, normAns.length);
    const ratio = distance / Math.max(maxLen, 1);
    const allow = maxLen <= 5 ? 0 : maxLen <= 8 ? 1 : maxLen <= 14 ? 2 : 3;
    if (distance <= allow || ratio <= 0.12) {
      return { correct: true, matched: ans, reason: "fuzzy" as MatchReason };
    }
  }

  return { correct: false, matched: null as string | null, reason: "no-match" as MatchReason };
}
function groupByCategory(results: ResponseRecord[]): Record<string, CategoryStats> {
  const grouped: Record<string, CategoryStats> = {};
  for (const item of results) {
    if (!grouped[item.category]) grouped[item.category] = { total: 0, correct: 0, passed: 0 };
    grouped[item.category].total += 1;
    if (item.correct) grouped[item.category].correct += 1;
    if (item.passed) grouped[item.category].passed += 1;
  }
  return grouped;
}

async function sendResultsToGoogleSheets(payload: unknown) {
  if (!GOOGLE_SHEETS_WEBHOOK_URL || GOOGLE_SHEETS_WEBHOOK_URL.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE")) return { ok: false, skipped: true };
  try {
   const response = await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
  method: "POST",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify(payload),
});
    return { ok: response.ok, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  }
}

const MATCH_TEST_CASES = [
  { input: "japan", accepted: ["JAPAN"], expect: true },
  { input: "The Netherlands", accepted: ["NETHERLANDS"], expect: true },
  { input: "student nonviolent coordinating committee", accepted: ["SNCC", "STUDENT NONVIOLENT COORDINATING COMMITTEE"], expect: true },
  { input: "Alicia Keys", accepted: ["ALICIA KEYS"], expect: true },
  { input: "Taylor Swift", accepted: ["SWIFT"], expect: true },
  { input: "The United Nations", accepted: ["UNITED NATIONS", "UN"], expect: true },
  { input: "childrens defense fund", accepted: ["CHILDREN'S DEFENSE FUND", "CDF"], expect: true },
  { input: "hawaii ", accepted: ["HAWAII"], expect: true },
  { input: "Pittsburgh Steelers", accepted: ["PITTSBURGH", "PITTSBURGH STEELERS", "STEELERS"], expect: true },
  { input: "KANSAS CITY CHIEFS", accepted: ["KANSAS CITY", "KANSAS CITY CHIEFS", "CHIEFS"], expect: true },
  { input: "mozart ", accepted: ["MOZART"], expect: true },
  { input: "", accepted: ["MOZART"], expect: false },
  { input: "Mozrt", accepted: ["MOZART"], expect: false },
  { input: "", accepted: ["JAPAN"], expect: false },
  { input: "1st", accepted: ["1ST AMENDMENT", "FIRST AMENDMENT"], prompt: "1962's Engel v Vitale was the 1st in a series of cases upholding the separation of church and state delineated in which Amendment?", expect: true },
{ input: "England", accepted: ["UNITED KINGDOM", "UK", "GREAT BRITAIN", "BRITAIN"], prompt: "What nation is headquarters of GlaxoSmithKline and Harrod's?", expect: true },
];

function runMatchSanityChecks() {
  return MATCH_TEST_CASES.map((t) => ({ ...t, actual: acceptableAnswer(t.input, t.accepted, (t as { prompt?: string }).prompt).correct}));
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
    padding: "24px",
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    color: "#0f172a",
  } as React.CSSProperties,
  shell: {
    maxWidth: "980px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  } as React.CSSProperties,
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: "16px",
    flexWrap: "wrap",
  } as React.CSSProperties,
  card: {
    background: "rgba(255,255,255,0.9)",
    border: "1px solid rgba(148,163,184,0.25)",
    borderRadius: "24px",
    boxShadow: "0 14px 40px rgba(15,23,42,0.08)",
    overflow: "hidden",
    backdropFilter: "blur(8px)",
  } as React.CSSProperties,
  cardHeader: {
    padding: "24px 24px 0",
  } as React.CSSProperties,
  cardBody: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  } as React.CSSProperties,
  title: {
    margin: 0,
    fontSize: "2rem",
    lineHeight: 1.1,
    fontWeight: 800,
    letterSpacing: "-0.03em",
  } as React.CSSProperties,
  subtitle: {
    margin: "6px 0 0",
    fontSize: "0.98rem",
    color: "#475569",
  } as React.CSSProperties,
  sectionTitle: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 700,
  } as React.CSSProperties,
  sectionText: {
    margin: "6px 0 0",
    color: "#64748b",
    lineHeight: 1.5,
  } as React.CSSProperties,
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  } as React.CSSProperties,
  smallGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "12px",
  } as React.CSSProperties,
  statBox: {
    border: "1px solid #e2e8f0",
    background: "#fff",
    borderRadius: "20px",
    padding: "16px",
  } as React.CSSProperties,
  label: {
    display: "block",
    fontSize: "0.92rem",
    fontWeight: 600,
    marginBottom: "8px",
    color: "#334155",
  } as React.CSSProperties,
  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "18px",
    padding: "14px 16px",
    fontSize: "1rem",
    outline: "none",
    background: "#fff",
  } as React.CSSProperties,
  buttonRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  } as React.CSSProperties,
  primaryButton: {
    border: "none",
    borderRadius: "18px",
    padding: "13px 18px",
    fontSize: "0.98rem",
    fontWeight: 700,
    background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
    color: "#fff",
    cursor: "pointer",
    boxShadow: "0 10px 24px rgba(37,99,235,0.25)",
  } as React.CSSProperties,
  secondaryButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "18px",
    padding: "13px 18px",
    fontSize: "0.98rem",
    fontWeight: 700,
    background: "#fff",
    color: "#0f172a",
    cursor: "pointer",
  } as React.CSSProperties,
  badge: {
    display: "inline-block",
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "0.84rem",
    fontWeight: 700,
    background: "#e0e7ff",
    color: "#3730a3",
  } as React.CSSProperties,
  timerBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    border: "1px solid #fde68a",
    background: "#fffbeb",
    color: "#92400e",
    borderRadius: "18px",
    padding: "12px 16px",
    fontWeight: 700,
  } as React.CSSProperties,
  promptBox: {
    border: "1px solid #e2e8f0",
    background: "#fff",
    borderRadius: "22px",
    padding: "22px",
    fontSize: "1.2rem",
    lineHeight: 1.6,
  } as React.CSSProperties,
  progressTrack: {
    width: "100%",
    height: "10px",
    borderRadius: "999px",
    background: "#e2e8f0",
    overflow: "hidden",
  } as React.CSSProperties,
  progressFill: {
    height: "100%",
    borderRadius: "999px",
    background: "linear-gradient(90deg, #2563eb 0%, #4f46e5 100%)",
  } as React.CSSProperties,
  reviewCard: {
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    padding: "16px",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  } as React.CSSProperties,
  statusPill: {
    display: "inline-block",
    borderRadius: "999px",
    padding: "6px 10px",
    fontSize: "0.82rem",
    fontWeight: 700,
    background: "#f1f5f9",
    color: "#334155",
  } as React.CSSProperties,
};

function statusLabel(r: ResponseRecord) {
  if (r.timedOut) return r.correct ? "Correct (Timed Out)" : "Timed Out";
  if (r.passed) return "Passed";
  if (r.correct) return "Correct";
  return "Incorrect";
}

export default function HCASCDiagnosticQuiz() {
  const [seed, setSeed] = useState(1);
  const quiz = useMemo(() => shuffle(QUESTIONS), [seed]);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<ResponseRecord[]>([]);
  const [input, setInput] = useState("");
  const [started, setStarted] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [reviewCodeInput, setReviewCodeInput] = useState("");
  const [teacherModeUnlocked, setTeacherModeUnlocked] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME_LIMIT_SECONDS);
  const [autosaveStatus, setAutosaveStatus] = useState("idle");
  const timerTriggeredRef = useRef(false);

  const current = quiz[index];
  const finished = started && index >= quiz.length;
  const progress = started ? Math.round((responses.length / quiz.length) * 100) : 0;

  useEffect(() => {
    const failed = runMatchSanityChecks().filter((t) => t.actual !== t.expect);
    if (failed.length) console.warn("HCASC answer-matching sanity checks failed", failed);
  }, []);

  const buildPayload = (items: ResponseRecord[]) => {
  const totalCorrect = items.filter((r) => r.correct).length;
  const totalPassed = items.filter((r) => r.passed).length;
  const attemptId = `${studentId || "no-id"}-${Date.now()}`;

  return {
    generatedAt: new Date().toISOString(),
    attemptId,
    studentName,
    studentId,
    totalQuestions: quiz.length,
    totalCorrect,
    totalPassed,
    accuracyPercent: quiz.length ? Math.round((totalCorrect / quiz.length) * 100) : 0,
    categoryBreakdown: groupByCategory(items),
    results: items,
  };
};

  const submitAnswer = (passed = false, autoAdvanced = false) => {
    if (!current) return;
    const hasTypedResponse = input.trim().length > 0;
    const treatAsPass = passed && !hasTypedResponse;
    const evaluation = treatAsPass
      ? { correct: false, matched: null as string | null, reason: (autoAdvanced ? "timed-out" : "passed") as MatchReason }
: acceptableAnswer(input, current.answers, current.prompt);
    const record: ResponseRecord = {
      id: current.id,
      category: current.category,
      prompt: current.prompt,
      accepted: current.answers[0],
      acceptedAlternates: current.answers,
      response: input,
      passed: treatAsPass,
      autoAdvanced,
      timedOut: autoAdvanced,
      correct: evaluation.correct,
      matchReason: evaluation.reason,
      matchedAnswer: evaluation.matched,
      secondsRemaining: secondsLeft,
    };
    timerTriggeredRef.current = false;
    setResponses((prev) => [...prev, record]);
    setInput("");
    setIndex((prev) => prev + 1);
  };

  useEffect(() => {
    if (!started || finished || !current) return;
    timerTriggeredRef.current = false;
    setSecondsLeft(QUESTION_TIME_LIMIT_SECONDS);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (!timerTriggeredRef.current) {
            timerTriggeredRef.current = true;
            window.setTimeout(() => submitAnswer(true, true), 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [started, finished, current]);

  useEffect(() => {
    if (!finished || responses.length !== quiz.length) return;
    let cancelled = false;
    setAutosaveStatus("saving");
    sendResultsToGoogleSheets(buildPayload(responses)).then((result) => {
      if (cancelled) return;
      if (result.ok) setAutosaveStatus("saved");
      else if (result.skipped) setAutosaveStatus("not-configured");
      else setAutosaveStatus("error");
    });
    return () => {
      cancelled = true;
    };
  }, [finished, responses, quiz.length, studentName, studentId]);

  const startQuiz = () => {
    setStarted(true);
    setIndex(0);
    setResponses([]);
    setInput("");
    setShowReview(false);
    setTeacherModeUnlocked(false);
    setReviewCodeInput("");
    setSecondsLeft(QUESTION_TIME_LIMIT_SECONDS);
    setAutosaveStatus("idle");
  };

  const exportResults = () => {
    const blob = new Blob([JSON.stringify(buildPayload(responses), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hcasc-diagnostic-results.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetQuiz = () => {
    setSeed((s) => s + 1);
    setStarted(false);
    setIndex(0);
    setResponses([]);
    setInput("");
    setShowReview(false);
    setTeacherModeUnlocked(false);
    setReviewCodeInput("");
    setSecondsLeft(QUESTION_TIME_LIMIT_SECONDS);
    setAutosaveStatus("idle");
    timerTriggeredRef.current = false;
  };

  const correctCount = responses.filter((r) => r.correct).length;
  const passedCount = responses.filter((r) => r.passed).length;
  const scored = groupByCategory(responses);

  return (
    <div style={styles.page}>
      <div style={styles.shell}>
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.title}>HCASC Beginner Diagnostic</h1>
            <p style={styles.subtitle}>One question at a time. No instant feedback. Results appear only at the end.</p>
          </div>
          <button type="button" onClick={resetQuiz} style={styles.secondaryButton}>↻ New Random Order</button>
        </div>

        {!started && (
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.sectionTitle}>Before you begin</h2>
              <p style={styles.sectionText}>This is a diagnostic test so please attempt to answer each question. You can press the enter key to advance.</p>
            </div>
            <div style={styles.cardBody}>
              <div style={styles.statsGrid}>
                <div style={styles.statBox}><div style={{ color: "#64748b", fontSize: "0.88rem" }}>Questions</div><div style={{ fontSize: "1.8rem", fontWeight: 800 }}>{QUESTIONS.length}</div></div>
                <div style={styles.statBox}><div style={{ color: "#64748b", fontSize: "0.88rem" }}>Categories</div><div style={{ fontSize: "1.8rem", fontWeight: 800 }}>9</div></div>
                <div style={styles.statBox}><div style={{ color: "#64748b", fontSize: "0.88rem" }}>Timer</div><div style={{ fontSize: "1.8rem", fontWeight: 800 }}>12 sec each</div></div>
              </div>
              <div style={styles.smallGrid}>
                <div>
                  <label style={styles.label}>Student name</label>
                  <input style={styles.input} value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Enter full name" />
                </div>
                <div>
                  <label style={styles.label}>Student ID</label>
                  <input style={styles.input} value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="Enter student ID" />
                </div>
              </div>
              <div style={{ ...styles.statBox, color: "#475569", lineHeight: 1.6 }}>
                Each question advances automatically after 12 seconds. Students can also pass early. If time expires, any text already typed into the answer box will still be graded. Results will be exported as JSON and will be auto-sent to Google Sheets.
              </div>
              <div style={styles.buttonRow}>
                <button type="button" onClick={startQuiz} disabled={!studentName.trim() && !studentId.trim()} style={{ ...styles.primaryButton, opacity: !studentName.trim() && !studentId.trim() ? 0.5 : 1, cursor: !studentName.trim() && !studentId.trim() ? "not-allowed" : "pointer" }}>Start Diagnostic</button>
              </div>
            </div>
          </div>
        )}

        {started && !finished && current && (
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
                <div>
                  <span style={styles.badge}>{current.category}</span>
                  <h2 style={{ ...styles.sectionTitle, marginTop: "10px" }}>Question {index + 1} of {quiz.length}</h2>
                </div>
                <div style={{ color: "#64748b", fontSize: "0.92rem", textAlign: "right" }}>
                  <div>{responses.length} completed</div>
                  <div>{quiz.length - responses.length} remaining</div>
                </div>
              </div>
              <div style={{ marginTop: "14px", ...styles.progressTrack }}>
                <div style={{ ...styles.progressFill, width: `${progress}%` }} />
              </div>
            </div>
            <div style={styles.cardBody}>
              <div style={styles.timerBox}><span>Time remaining</span><span style={{ fontSize: "1.5rem" }}>{secondsLeft}</span></div>
              <div style={styles.promptBox}>{current.prompt}</div>
              <div>
                <label style={styles.label}>Your answer</label>
                <input
                  style={styles.input}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submitAnswer(false);
                  }}
                  placeholder="Type your response here"
                  autoFocus
                />
              </div>
              <div style={styles.buttonRow}>
                <button type="button" onClick={() => submitAnswer(false)} style={styles.primaryButton}>Submit Answer</button>
                <button type="button" onClick={() => submitAnswer(true)} style={styles.secondaryButton}>Skip / Next Question</button>
              </div>
            </div>
          </div>
        )}

        {finished && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <h2 style={styles.sectionTitle}>Results</h2>
                <p style={styles.sectionText}>Final score only. No feedback was shown during the test.</p>
              </div>
              <div style={styles.cardBody}>
                <div style={styles.statsGrid}>
                  <div style={styles.statBox}><div style={{ color: "#64748b", fontSize: "0.88rem" }}>Student</div><div style={{ fontSize: "1.2rem", fontWeight: 800 }}>{studentName || "—"}</div><div style={{ marginTop: "6px", color: "#64748b" }}>{studentId || "No ID entered"}</div></div>
                  <div style={styles.statBox}><div style={{ color: "#64748b", fontSize: "0.88rem" }}>Total Correct</div><div style={{ fontSize: "2rem", fontWeight: 800 }}>{correctCount}</div></div>
                  <div style={styles.statBox}><div style={{ color: "#64748b", fontSize: "0.88rem" }}>Accuracy</div><div style={{ fontSize: "2rem", fontWeight: 800 }}>{Math.round((correctCount / quiz.length) * 100)}%</div></div>
                  <div style={styles.statBox}><div style={{ color: "#64748b", fontSize: "0.88rem" }}>Passed</div><div style={{ fontSize: "2rem", fontWeight: 800 }}>{passedCount}</div></div>
                </div>
                <div style={{ ...styles.statBox, color: "#475569" }}>
                  {autosaveStatus === "saving" && "Saving results to Google Sheets..."}
                  {autosaveStatus === "saved" && "Results saved to Google Sheets."}
                  {autosaveStatus === "not-configured" && "Google Sheets autosave is not configured yet. Export JSON still works."}
                  {autosaveStatus === "error" && "Autosave failed. Export the JSON backup below."}
                  {autosaveStatus === "idle" && "Results are ready."}
                </div>
                <div>
                  <h3 style={styles.sectionTitle}>By category</h3>
                  <div style={{ ...styles.smallGrid, marginTop: "12px" }}>
                    {Object.entries(scored).map(([category, stats]) => {
                      const pct = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;
                      return (
                        <div key={category} style={styles.statBox}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "center" }}>
                            <div style={{ fontWeight: 700 }}>{category}</div>
                            <div style={{ color: "#64748b", fontSize: "0.9rem" }}>{stats.correct}/{stats.total}</div>
                          </div>
                          <div style={{ marginTop: "8px", color: "#64748b", fontSize: "0.92rem" }}>Passed: {stats.passed}</div>
                          <div style={{ ...styles.progressTrack, marginTop: "10px" }}>
                            <div style={{ ...styles.progressFill, width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div style={styles.buttonRow}>
                  <button type="button" onClick={exportResults} style={styles.primaryButton}>Download Results JSON</button>
                  <button
                    type="button"
                    onClick={() => {
                      if (teacherModeUnlocked) {
                        setTeacherModeUnlocked(false);
                        setShowReview(false);
                      }
                    }}
                    style={styles.secondaryButton}
                  >
                    {teacherModeUnlocked ? "Lock Teacher Review" : "Teacher Review Locked"}
                  </button>
                  <button type="button" onClick={resetQuiz} style={styles.secondaryButton}>Restart</button>
                </div>
                {teacherModeUnlocked ? (
                  <div style={styles.statBox}>
                    <div style={{ fontWeight: 700, marginBottom: "10px" }}>Teacher review unlocked</div>
                    <button type="button" onClick={() => setShowReview((v) => !v)} style={styles.secondaryButton}>{showReview ? "Hide" : "Show"} Review Log</button>
                  </div>
                ) : (
                  <div style={styles.statBox}>
                    <div style={{ fontWeight: 700, marginBottom: "10px" }}>Teacher-only review</div>
                    <div style={{ color: "#64748b", marginBottom: "10px", lineHeight: 1.5 }}>Enter the teacher code below to unlock the review log for this completed attempt.</div>
                    <div style={styles.smallGrid}>
                      <input style={styles.input} value={reviewCodeInput} onChange={(e) => setReviewCodeInput(e.target.value)} placeholder="Enter teacher review code" />
                      <button
                        type="button"
                        onClick={() => {
                          if (reviewCodeInput === TEACHER_REVIEW_CODE) {
                            setTeacherModeUnlocked(true);
                            setReviewCodeInput("");
                          }
                        }}
                        style={styles.secondaryButton}
                      >
                        Unlock Review
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {teacherModeUnlocked && showReview && (
              <div style={styles.card}>
                <div style={styles.cardHeader}>
                  <h2 style={styles.sectionTitle}>Review log</h2>
                  <p style={styles.sectionText}>This section is intended for teacher/admin review after completion.</p>
                </div>
                <div style={styles.cardBody}>
                  {responses.map((r, i) => (
                    <div key={`${r.id}-${i}`} style={styles.reviewCard}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ color: "#64748b", fontSize: "0.88rem" }}>#{i + 1} • {r.category}</div>
                          <div style={{ marginTop: "6px", fontWeight: 700 }}>{r.prompt}</div>
                        </div>
                        <span style={styles.statusPill}>{statusLabel(r)}</span>
                      </div>
                      <div style={styles.smallGrid}>
                        <div>
                          <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#64748b", marginBottom: "6px" }}>Student response</div>
                          <div style={{ ...styles.statBox, padding: "12px" }}>{r.response || "—"}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#64748b", marginBottom: "6px" }}>Accepted answer</div>
                          <div style={{ ...styles.statBox, padding: "12px" }}>{r.accepted}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

