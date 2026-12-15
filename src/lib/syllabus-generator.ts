import {
  GeneratePlanRequest,
  MaxVideoLengthPref,
  StudyModule,
  StudyPlan,
  StudyTopic,
} from "@/types/study";
import { INITIAL_DBMS_PLAN } from "./dbms-sample";
import { isReadableSyllabusLine } from "./pdf-extract";

interface PresetCatalogEntry {
  keywords: RegExp;
  youtubeId: string;
  channelName: string;
  durationMinutes: number;
  videoDurationSeconds: number;
  isOneShot: boolean;
  keyFormula: string;
  keyDefinition: string;
}

const VERIFIED_CS_CATALOG: PresetCatalogEntry[] = [
  {
    keywords: /normal|1nf|2nf|3nf|anomal/i,
    youtubeId: "EGEwkad_llA",
    channelName: "Gate Smashers",
    durationMinutes: 11,
    videoDurationSeconds: 675,
    isOneShot: true,
    keyFormula: "BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF",
    keyDefinition:
      "2NF eliminates partial dependencies; 3NF eliminates transitive dependencies on non-prime attributes.",
  },
  {
    keywords: /bcnf|boyce|lossless|decomp/i,
    youtubeId: "mf_PbWPo7VM",
    channelName: "Gate Smashers",
    durationMinutes: 7,
    videoDurationSeconds: 408,
    isOneShot: false,
    keyFormula: "∀ (X → Y) ∈ F, X is Superkey",
    keyDefinition:
      "BCNF strengthens 3NF by requiring every non-trivial determinant to be a superkey.",
  },
  {
    keywords: /acid|transaction|atomicity|durability/i,
    youtubeId: "-GS0OxFJsYQ",
    channelName: "Gate Smashers",
    durationMinutes: 14,
    videoDurationSeconds: 838,
    isOneShot: false,
    keyFormula: "WAL: Undo (Atomicity) + Redo (Durability)",
    keyDefinition:
      "ACID guarantees all-or-nothing execution, valid state transitions, serializable isolation, and crash-safe commits.",
  },
  {
    keywords: /serializ|precedence|conflict|concurren/i,
    youtubeId: "zv0ba0Iok1Y",
    channelName: "Gate Smashers",
    durationMinutes: 12,
    videoDurationSeconds: 738,
    isOneShot: false,
    keyFormula: "Conflict Serializable ⟺ Precedence Graph is Acyclic",
    keyDefinition:
      "Two operations conflict when they come from different transactions on the same item with at least one Write.",
  },
  {
    keywords: /2pl|locking|strict|two-phase/i,
    youtubeId: "1pUaEDNLWi4",
    channelName: "Gate Smashers",
    durationMinutes: 15,
    videoDurationSeconds: 890,
    isOneShot: false,
    keyFormula: "Lock Point Order = Equivalent Serial Order",
    keyDefinition:
      "Two-Phase Locking splits execution into a lock-acquiring Growing phase and lock-releasing Shrinking phase.",
  },
  {
    keywords: /deadlock|coffman|rag|resource allocation/i,
    youtubeId: "rWFH6PLOIEI",
    channelName: "Gate Smashers",
    durationMinutes: 12,
    videoDurationSeconds: 720,
    isOneShot: false,
    keyFormula: "Mutual Exclusion ∧ Hold & Wait ∧ No Preemption ∧ Circular Wait",
    keyDefinition:
      "All four Coffman conditions must hold simultaneously for a system deadlock to occur.",
  },
  {
    keywords: /banker|avoidance|safe state/i,
    youtubeId: "7gMLNiEz3nw",
    channelName: "Gate Smashers",
    durationMinutes: 16,
    videoDurationSeconds: 960,
    isOneShot: false,
    keyFormula: "Need[i] = Max[i] − Allocation[i] ≤ Available",
    keyDefinition:
      "Banker's Algorithm simulates resource allocation to verify a safe execution sequence exists before granting requests.",
  },
  {
    keywords: /osi|layer|network model/i,
    youtubeId: "4D55Cmj2t-A",
    channelName: "Gate Smashers",
    durationMinutes: 11,
    videoDurationSeconds: 660,
    isOneShot: false,
    keyFormula: "PDUs: Data → Segment → Packet → Frame → Bits",
    keyDefinition:
      "The 7-layer OSI model decouples physical transmission, framing, routing, transport reliability, and application protocols.",
  },
  {
    keywords: /tcp|ip|protocol suite|udp|socket/i,
    youtubeId: "GfaHdjApnhU",
    channelName: "Gate Smashers",
    durationMinutes: 13,
    videoDurationSeconds: 780,
    isOneShot: true,
    keyFormula: "TCP 3-Way Handshake: SYN → SYN-ACK → ACK",
    keyDefinition:
      "TCP provides reliable, ordered, congestion-controlled byte streams across IP packet-switched networks.",
  },
];

export const SYLLABUS_PRESETS: Array<{
  id: string;
  label: string;
  subject: string;
  text: string;
}> = [
  {
    id: "dbms",
    label: "DBMS: Normalization & Transactions",
    subject: "Database Management Systems",
    text: `Subject: Database Management Systems (CS-302)
Module 1: Functional Dependencies & Keys
- Normalization & Update Anomalies (Insertion, Deletion, Update) [HIGH YIELD]
- Attribute Closure & Candidate Keys [HIGH YIELD]

Module 2: Normal Forms (1NF to BCNF)
- 1NF, 2NF & 3NF One-Shot Synthesis [HIGH YIELD]
- BCNF & Dependency Preservation [HIGH YIELD]
- Lossless Join & Decomposition

Module 3: Transactions & Concurrency Control
- ACID Properties & Transaction States [HIGH YIELD]
- Conflict Serializability & Precedence Graphs [HIGH YIELD]
- Two-Phase Locking (2PL) & Strict 2PL [HIGH YIELD]`,
  },
  {
    id: "os",
    label: "Operating Systems: Deadlocks & Scheduling",
    subject: "Operating Systems",
    text: `Subject: Operating Systems (CS-304)
Module 1: Deadlock Foundations
- Deadlock Coffman Necessary Conditions [HIGH YIELD]
- Resource Allocation Graph (RAG) Cycle Detection

Module 2: Avoidance & Prevention
- Banker's Algorithm & Safe State Sequence [HIGH YIELD]
- Deadlock Prevention & Recovery Strategies`,
  },
  {
    id: "cn",
    label: "Computer Networks: OSI & TCP/IP",
    subject: "Computer Networks",
    text: `Subject: Computer Networks (CS-306)
Module 1: Layered Architecture
- OSI 7-Layer Model & Encapsulation PDUs [HIGH YIELD]
- TCP/IP Protocol Suite & Port Addressing [HIGH YIELD]`,
  },
];

function capDuration(
  rawMinutes: number,
  pref: MaxVideoLengthPref
): number {
  if (pref === "under_10") return Math.min(rawMinutes, 9);
  if (pref === "10_to_20") return Math.min(rawMinutes, 18);
  return rawMinutes;
}

function pickCatalogEntry(title: string, index: number): PresetCatalogEntry {
  const matched = VERIFIED_CS_CATALOG.find((entry) =>
    entry.keywords.test(title)
  );
  if (matched) return matched;
  return VERIFIED_CS_CATALOG[index % VERIFIED_CS_CATALOG.length];
}

function buildGeneratedTopic(
  rawTitle: string,
  moduleId: string,
  topicIndex: number,
  maxVideoLength: MaxVideoLengthPref
): StudyTopic {
  const isHighYield =
    /high yield|important|core|acid|normal|deadlock|tcp|osi|banker|2pl|serializ|key/i.test(
      rawTitle
    ) || topicIndex % 2 === 0;

  const cleanTitle = rawTitle
    .replace(/^[-*•\d.)\s]+/, "")
    .replace(/\[high yield\]/gi, "")
    .replace(/\[[^\]]*\]/g, "")
    .trim();

  const entry = pickCatalogEntry(cleanTitle, topicIndex);
  const durationMinutes = capDuration(entry.durationMinutes, maxVideoLength);
  const videoDurationSeconds = durationMinutes * 60;

  return {
    id: `gen-topic-${moduleId}-${topicIndex}`,
    moduleId,
    title: cleanTitle || `High-Yield Concept ${topicIndex + 1}`,
    durationMinutes,
    videoDurationSeconds,
    isHighYield,
    completed: false,
    youtubeId: entry.youtubeId,
    videoTitle: `${cleanTitle} — Rapid Exam Walkthrough`,
    channelName: entry.channelName,
    isOneShot: entry.isOneShot || maxVideoLength === "under_10",
    summaryLine: `Time-boxed exam breakdown of ${cleanTitle} focused on definitions, scoring formulas, and common pitfalls.`,
    chapters: [
      {
        id: `ch-${topicIndex}-1`,
        label: "Skip Fluff: Core Concept",
        timestampSeconds: 45,
        timestampFormatted: "00:45",
        isSkipFluff: true,
      },
      {
        id: `ch-${topicIndex}-2`,
        label: "Worked Exam Example",
        timestampSeconds: Math.floor(videoDurationSeconds * 0.38),
        timestampFormatted: `${String(Math.floor((videoDurationSeconds * 0.38) / 60)).padStart(2, "0")}:${String(Math.floor(videoDurationSeconds * 0.38) % 60).padStart(2, "0")}`,
      },
      {
        id: `ch-${topicIndex}-3`,
        label: "Edge Cases & Scoring Rules",
        timestampSeconds: Math.floor(videoDurationSeconds * 0.72),
        timestampFormatted: `${String(Math.floor((videoDurationSeconds * 0.72) / 60)).padStart(2, "0")}:${String(Math.floor(videoDurationSeconds * 0.72) % 60).padStart(2, "0")}`,
      },
    ],
    notes: [
      {
        type: "heading",
        text: `1. ${cleanTitle} — Core Essentials`,
        timestamp: "00:45",
      },
      {
        type: "bullet",
        term: cleanTitle,
        definition: entry.keyDefinition,
        isCoreDefinition: true,
        highYield: true,
        timestamp: "01:15",
      },
      {
        type: "bullet",
        term: "Exam Strategy",
        definition:
          "Identify the invariant or boundary condition first before tracing concrete step-by-step values in numerical questions.",
        isCoreDefinition: true,
        timestamp: "03:20",
      },
      {
        type: "formula",
        label: "Must-Memorize Rule",
        latex: entry.keyFormula,
        explanation: `Anchor equation / rule for ${cleanTitle}. Write this at the top of your scratch sheet.`,
        timestamp: "05:10",
      },
      {
        type: "callout",
        variant: "exam-trap",
        title: "2 AM Exam Trap",
        text: `Don't confuse ${cleanTitle} prerequisites with its sufficient conditions—always verify edge cases and empty/boundary inputs.`,
        timestamp: "07:05",
      },
    ],
    quiz: [
      {
        id: `q-gen-${topicIndex}-1`,
        question: `Which core principle best summarizes ${cleanTitle} under exam conditions?`,
        options: [
          entry.keyDefinition,
          "It eliminates the need for any constraints or invariants",
          "It applies exclusively to single-threaded hardware registers",
          "It prioritizes memory fragmentation over correctness",
        ],
        correctIndex: 0,
        explanation: `Correct—${entry.keyDefinition}`,
      },
      {
        id: `q-gen-${topicIndex}-2`,
        question: `Which formula or invariant directly anchors ${cleanTitle}?`,
        options: [
          "O(n!) brute-force scan",
          entry.keyFormula,
          "P(A ∩ B) = P(A) + P(B)",
          "V - E + F = 0",
        ],
        correctIndex: 1,
        explanation: `The key relation for ${cleanTitle} is: ${entry.keyFormula}.`,
      },
      {
        id: `q-gen-${topicIndex}-3`,
        question: `When cramming ${cleanTitle} with limited time left, what should you verify first in an exam question?`,
        options: [
          "Historical naming conventions",
          "The necessary preconditions and boundary edge cases",
          "Compiler flag versions",
          "UI styling rules",
        ],
        correctIndex: 1,
        explanation:
          "Most last-minute mistakes come from skipping preconditions before applying the standard formula.",
      },
    ],
  };
}

export function generateLocalStudyPlan(req: GeneratePlanRequest): StudyPlan {
  const trimmed = req.syllabusText.trim();

  // If the user submits the exact DBMS preset, return the ultra-rich DBMS dataset with updated budget/prefs
  if (
    /Database Management Systems/i.test(trimmed) &&
    /Attribute Closure/i.test(trimmed) &&
    /Conflict Serializability/i.test(trimmed)
  ) {
    return {
      ...INITIAL_DBMS_PLAN,
      id: `plan-${Date.now()}`,
      createdAt: new Date().toISOString(),
      budgetMinutes: req.budgetMinutes,
      maxVideoLength: req.maxVideoLength,
      modules: INITIAL_DBMS_PLAN.modules.map((m) => ({
        ...m,
        topics: m.topics.map((t) => ({
          ...t,
          completed: false,
          durationMinutes: capDuration(t.durationMinutes, req.maxVideoLength),
        })),
      })),
    };
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let subject = "Custom Exam Prep";
  if (req.fileName) {
    subject = req.fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  }

  const modules: StudyModule[] = [];
  let currentModule: StudyModule | null = null;
  let topicCounter = 0;

  for (const line of lines) {
    if (/^subject\s*:/i.test(line)) {
      subject = line.replace(/^subject\s*:/i, "").trim() || subject;
      continue;
    }

    const isModuleHeader =
      /^(module|unit|chapter|section|part|week)\s*[\dIVX.:]+/i.test(line) ||
      (/^#{1,3}\s+/.test(line) && !line.startsWith("### -"));

    if (isModuleHeader) {
      const cleanMod = line.replace(/^#{1,3}\s+/, "").trim();
      currentModule = {
        id: `gen-mod-${modules.length + 1}`,
        title: cleanMod,
        subtitle: "Extracted from syllabus",
        topics: [],
      };
      modules.push(currentModule);
      continue;
    }

    if (!currentModule) {
      currentModule = {
        id: `gen-mod-1`,
        title: "Module 1: Core Exam Topics",
        subtitle: "Extracted from syllabus",
        topics: [],
      };
      modules.push(currentModule);
    }

    // Split comma-separated lists on a single line only if there are few lines total
    if (!isReadableSyllabusLine(line)) {
      continue;
    }

    if (topicCounter >= 12) {
      break;
    }

    if (lines.length <= 4 && line.includes(",")) {
      for (const chunk of line.split(",")) {
        if (chunk.trim().length > 2 && isReadableSyllabusLine(chunk) && topicCounter < 12) {
          currentModule.topics.push(
            buildGeneratedTopic(
              chunk,
              currentModule.id,
              topicCounter++,
              req.maxVideoLength
            )
          );
        }
      }
    } else {
      currentModule.topics.push(
        buildGeneratedTopic(
          line,
          currentModule.id,
          topicCounter++,
          req.maxVideoLength
        )
      );
    }
  }

  const nonEmptyModules = modules.filter((m) => m.topics.length > 0);
  if (nonEmptyModules.length === 0) {
    return {
      ...INITIAL_DBMS_PLAN,
      budgetMinutes: req.budgetMinutes,
      maxVideoLength: req.maxVideoLength,
    };
  }

  return {
    id: `plan-${Date.now()}`,
    subject,
    examTitle: `${subject} — Last-Minute Survival Plan`,
    createdAt: new Date().toISOString(),
    budgetMinutes: req.budgetMinutes,
    maxVideoLength: req.maxVideoLength,
    modules: nonEmptyModules,
  };
}
