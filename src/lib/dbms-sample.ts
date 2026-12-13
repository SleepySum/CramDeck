import { StudyPlan } from "@/types/study";

export const INITIAL_DBMS_PLAN: StudyPlan = {
  id: "plan-dbms-2026",
  subject: "Database Management Systems",
  examTitle: "Database Management Systems — Normalization & Transactions",
  createdAt: "2026-12-06T02:00:00.000Z",
  budgetMinutes: 120,
  maxVideoLength: "10_to_20",
  modules: [
    {
      id: "mod-keys-fd",
      title: "Module 1: Functional Dependencies & Keys",
      subtitle: "Candidate keys, attribute closure & anomalies",
      topics: [
        {
          id: "topic-anomalies",
          moduleId: "mod-keys-fd",
          title: "Normalization & Update Anomalies",
          durationMinutes: 13,
          videoDurationSeconds: 771,
          isHighYield: true,
          completed: false,
          youtubeId: "5GDTIUVlHB8",
          videoTitle:
            "Lec-24: Introduction to Normalization | Insertion, Deletion & Updation Anomaly",
          channelName: "Gate Smashers",
          isOneShot: false,
          summaryLine:
            "Why unnormalized tables fail in production and how redundancy triggers insertion, deletion, and update anomalies.",
          chapters: [
            {
              id: "ch-anom-1",
              label: "Skip Intro: Redundancy Root Cause",
              timestampSeconds: 65,
              timestampFormatted: "01:05",
              isSkipFluff: true,
            },
            {
              id: "ch-anom-2",
              label: "Insertion Anomaly",
              timestampSeconds: 245,
              timestampFormatted: "04:05",
            },
            {
              id: "ch-anom-3",
              label: "Deletion & Update Anomalies",
              timestampSeconds: 460,
              timestampFormatted: "07:40",
            },
            {
              id: "ch-anom-4",
              label: "Lossless Decomposition Goal",
              timestampSeconds: 635,
              timestampFormatted: "10:35",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. Core Purpose of Normalization",
              timestamp: "01:05",
            },
            {
              type: "bullet",
              term: "Data Redundancy",
              definition:
                "Storing the same fact multiple times across rows wastes disk space and forces multi-row updates when a single entity attribute changes.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "01:30",
            },
            {
              type: "bullet",
              term: "Insertion Anomaly",
              definition:
                "Inability to insert a valid entity (e.g., a new Department) because the primary key of a dependent entity (e.g., Student_ID) is still NULL.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "04:05",
            },
            {
              type: "bullet",
              term: "Deletion Anomaly",
              definition:
                "Deleting the last tuple of a minor entity unintentionally wipes out independent parent data (e.g., deleting the only student in CSE deletes CSE's HOD).",
              isCoreDefinition: true,
              timestamp: "07:40",
            },
            {
              type: "bullet",
              term: "Update (Modification) Anomaly",
              definition:
                "Updating one copy of repeated data without updating every matching row creates an inconsistent database state.",
              isCoreDefinition: true,
              timestamp: "09:10",
            },
            {
              type: "formula",
              label: "Decomposition Invariant (Lossless Join)",
              latex: "R = R₁ ∪ R₂   and   (R₁ ∩ R₂) → R₁  or  (R₁ ∩ R₂) → R₂",
              explanation:
                "Natural join of decomposed tables must reconstruct exact original tuples with zero spurious rows.",
              timestamp: "10:35",
            },
            {
              type: "callout",
              variant: "exam-trap",
              title: "2 AM Exam Trap",
              text: "Normalization eliminates redundancy and update anomalies, NOT query latency—higher normal forms actually increase JOIN overhead.",
              timestamp: "11:20",
            },
          ],
          quiz: [
            {
              id: "q-anom-1",
              question:
                "Deleting the only employee assigned to 'Project Omega' erases the project's budget and deadline from the table. Which anomaly is this?",
              options: [
                "Insertion Anomaly",
                "Deletion Anomaly",
                "Phantom Read",
                "Dirty Update",
              ],
              correctIndex: 1,
              explanation:
                "A deletion anomaly occurs when removing one entity inadvertently destroys unrelated facts stored in the same composite row.",
            },
            {
              id: "q-anom-2",
              question:
                "Which condition guarantees that decomposing R into R1 and R2 is a lossless-join decomposition?",
              options: [
                "R1 ∩ R2 = ∅",
                "(R1 ∩ R2) is a superkey of either R1 or R2",
                "R1 and R2 have identical column counts",
                "No foreign keys exist between R1 and R2",
              ],
              correctIndex: 1,
              explanation:
                "By Heath's theorem, the common attributes (R1 ∩ R2) must functionally determine all attributes of at least one decomposed relation.",
            },
            {
              id: "q-anom-3",
              question:
                "What is the main performance trade-off when normalizing a schema from 1NF all the way to BCNF?",
              options: [
                "Increased storage duplication",
                "More JOIN operations required during read queries",
                "Loss of ACID atomicity",
                "Inability to define primary keys",
              ],
              correctIndex: 1,
              explanation:
                "Splitting relations removes redundancy for writes, but read queries must reconstruct views using multi-table JOINs.",
            },
          ],
        },
        {
          id: "topic-fd-closure",
          moduleId: "mod-keys-fd",
          title: "Attribute Closure & Candidate Keys",
          durationMinutes: 18,
          videoDurationSeconds: 1066,
          isHighYield: true,
          completed: false,
          youtubeId: "bSdvM_0hzgc",
          videoTitle:
            "Lec-26: Finding Closure of Functional dependency in DBMS | Easiest & Simplest way",
          channelName: "Gate Smashers",
          isOneShot: false,
          summaryLine:
            "Algorithmic shortcut to compute X⁺ and find every candidate key in under 60 seconds during an exam.",
          chapters: [
            {
              id: "ch-fd-1",
              label: "Skip Intro: Closure Definition",
              timestampSeconds: 58,
              timestampFormatted: "00:58",
              isSkipFluff: true,
            },
            {
              id: "ch-fd-2",
              label: "Computing X⁺ Step-by-Step",
              timestampSeconds: 290,
              timestampFormatted: "04:50",
            },
            {
              id: "ch-fd-3",
              label: "Essential vs Non-Essential Attributes",
              timestampSeconds: 615,
              timestampFormatted: "10:15",
            },
            {
              id: "ch-fd-4",
              label: "Prime vs Non-Prime Attributes",
              timestampSeconds: 880,
              timestampFormatted: "14:40",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. Functional Dependency & Closure (X⁺)",
              timestamp: "00:58",
            },
            {
              type: "bullet",
              term: "Functional Dependency (X → Y)",
              definition:
                "For any two tuples t₁ and t₂ in relation R, if t₁[X] = t₂[X] then t₁[Y] = t₂[Y]. X is the determinant; Y is the dependent.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "01:25",
            },
            {
              type: "bullet",
              term: "Attribute Closure (X⁺)",
              definition:
                "The maximal set of attributes functionally determined by X under a given FD set F. If X⁺ = R, then X is a Superkey.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "04:50",
            },
            {
              type: "formula",
              label: "Candidate Key & Superkey Test",
              latex: "K is Candidate Key ⟺ (K⁺ = R) ∧ (∀ A ∈ K, (K − {A})⁺ ≠ R)",
              explanation:
                "A candidate key is a minimal superkey: no proper subset of K can determine the entire relation R.",
              timestamp: "07:30",
            },
            {
              type: "heading",
              text: "2. 10-Second Exam Shortcut for All Candidate Keys",
              timestamp: "10:15",
            },
            {
              type: "bullet",
              term: "Essential (Core) Attributes",
              definition:
                "Any attribute in R that NEVER appears on the right-hand side (RHS) of any FD MUST belong to every candidate key.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "10:45",
            },
            {
              type: "bullet",
              term: "Prime vs Non-Prime Attribute",
              definition:
                "An attribute is Prime if it belongs to at least ONE candidate key (not just the chosen primary key). All other attributes are Non-Prime.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "14:40",
            },
            {
              type: "callout",
              variant: "tip",
              title: "Armstrong's Axioms Check",
              text: "Remember Reflexivity (Y ⊆ X ⇒ X → Y), Augmentation (X → Y ⇒ XZ → YZ), and Transitivity (X → Y, Y → Z ⇒ X → Z).",
              timestamp: "15:50",
            },
          ],
          quiz: [
            {
              id: "q-fd-1",
              question:
                "Given R(A, B, C, D) and FDs {A → B, B → C, C → D}, which attributes MUST be present in every candidate key?",
              options: ["A only", "A and D", "B and C", "A, B, and C"],
              correctIndex: 0,
              explanation:
                "A never appears on the RHS of any functional dependency, so no combination of B, C, D can derive A. Moreover, A⁺ = {A,B,C,D} = R.",
            },
            {
              id: "q-fd-2",
              question:
                "Suppose R(A,B,C,D) has candidate keys {AB} and {BC}. Which attributes are Prime?",
              options: [
                "Only B",
                "A and B only",
                "A, B, and C",
                "All four: A, B, C, D",
              ],
              correctIndex: 2,
              explanation:
                "An attribute is prime if it appears in ANY candidate key. A, B, and C appear in {AB} or {BC}, while D appears in neither.",
            },
            {
              id: "q-fd-3",
              question:
                "If X⁺ = {A, B, C, D} for relation R(A, B, C, D), what can we conclude with certainty about X?",
              options: [
                "X is definitely a Candidate Key",
                "X is at least a Superkey",
                "X is a Non-Prime attribute set",
                "R is in BCNF",
              ],
              correctIndex: 1,
              explanation:
                "X⁺ = R proves X uniquely identifies all tuples (Superkey). Minimality must still be checked to confirm it is a Candidate Key.",
            },
          ],
        },
      ],
    },
    {
      id: "mod-normal-forms",
      title: "Module 2: Normal Forms (1NF → BCNF)",
      subtitle: "Partial, transitive & BCNF violations",
      topics: [
        {
          id: "topic-1nf-3nf-oneshot",
          moduleId: "mod-normal-forms",
          title: "1NF, 2NF & 3NF One-Shot Synthesis",
          durationMinutes: 11,
          videoDurationSeconds: 675,
          isHighYield: true,
          completed: false,
          youtubeId: "EGEwkad_llA",
          videoTitle:
            "Lec-33: All Normal Forms with Real life examples | 1NF 2NF 3NF BCNF 4NF 5NF | All in One",
          channelName: "Gate Smashers",
          isOneShot: true,
          summaryLine:
            "Rapid decision tree to classify any schema into 1NF, 2NF, or 3NF using partial and transitive dependency checks.",
          chapters: [
            {
              id: "ch-nf-1",
              label: "Skip Intro: 1NF Atomic Rule",
              timestampSeconds: 48,
              timestampFormatted: "00:48",
              isSkipFluff: true,
            },
            {
              id: "ch-nf-2",
              label: "2NF: Partial Dependency Test",
              timestampSeconds: 215,
              timestampFormatted: "03:35",
            },
            {
              id: "ch-nf-3",
              label: "3NF: Transitive Dependency Rule",
              timestampSeconds: 390,
              timestampFormatted: "06:30",
            },
            {
              id: "ch-nf-4",
              label: "BCNF vs 3NF Preview",
              timestampSeconds: 530,
              timestampFormatted: "08:50",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. First Normal Form (1NF)",
              timestamp: "00:48",
            },
            {
              type: "bullet",
              term: "1NF Requirement",
              definition:
                "Every attribute domain must contain only atomic (indivisible) single values—no multi-valued lists, nested arrays, or repeating groups.",
              isCoreDefinition: true,
              timestamp: "01:10",
            },
            {
              type: "heading",
              text: "2. Second Normal Form (2NF)",
              timestamp: "03:35",
            },
            {
              type: "bullet",
              term: "Partial Dependency",
              definition:
                "An FD X → A where X is a PROPER SUBSET of some candidate key and A is a non-prime attribute. 2NF forbids all partial dependencies.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "03:55",
            },
            {
              type: "formula",
              label: "2NF Shortcut Rule",
              latex: "If every Candidate Key has size 1 (single attribute)  ⇒  R is automatically in 2NF",
              explanation:
                "A single-attribute key has no proper non-empty subset, making partial dependency impossible.",
              timestamp: "05:10",
            },
            {
              type: "heading",
              text: "3. Third Normal Form (3NF)",
              timestamp: "06:30",
            },
            {
              type: "bullet",
              term: "3NF Formal Condition",
              definition:
                "For every non-trivial FD X → A in R, EITHER (1) X is a Superkey OR (2) A is a Prime attribute. Eliminates transitive dependencies (Non-Prime → Non-Prime).",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "07:00",
            },
            {
              type: "callout",
              variant: "exam-trap",
              title: "Prime Attribute Exception in 3NF",
              text: "Students often mark X → A as a 3NF violation whenever X is not a superkey. Always check if A is PRIME first—if A is part of ANY candidate key, 3NF allows it!",
              timestamp: "08:05",
            },
          ],
          quiz: [
            {
              id: "q-nf-1",
              question:
                "Given R(A, B, C, D) with Candidate Key {AB} and FD {B → D}. What is the highest normal form of R?",
              options: ["1NF", "2NF", "3NF", "BCNF"],
              correctIndex: 0,
              explanation:
                "B is a proper subset of candidate key {AB} and D is non-prime, so B → D is a partial dependency, violating 2NF. Thus R is only in 1NF.",
            },
            {
              id: "q-nf-2",
              question:
                "Which statement about a relation where every candidate key consists of a single attribute is ALWAYS true?",
              options: [
                "It is automatically in BCNF",
                "It is automatically in 3NF",
                "It is automatically in 2NF",
                "It has no transitive dependencies",
              ],
              correctIndex: 2,
              explanation:
                "Single-attribute keys cannot have proper subsets, so partial dependencies cannot exist—guaranteeing at least 2NF (provided 1NF holds).",
            },
            {
              id: "q-nf-3",
              question:
                "In 3NF, an FD X → A is permitted even when X is NOT a superkey if:",
              options: [
                "X is a non-prime attribute",
                "A is a prime attribute",
                "X → A is transitive",
                "A has atomic values only",
              ],
              correctIndex: 1,
              explanation:
                "3NF requires that for every non-trivial X → A, either X is a superkey OR A is a prime attribute.",
            },
          ],
        },
        {
          id: "topic-bcnf",
          moduleId: "mod-normal-forms",
          title: "BCNF & Dependency Preservation",
          durationMinutes: 7,
          videoDurationSeconds: 408,
          isHighYield: true,
          completed: false,
          youtubeId: "mf_PbWPo7VM",
          videoTitle:
            "Lec-30: Boyce Codd Normal Form #BCNF #DBMS #Normalization with best examples",
          channelName: "Gate Smashers",
          isOneShot: false,
          summaryLine:
            "The strict superkey rule of BCNF and why 3NF sometimes wins when dependency preservation is mandatory.",
          chapters: [
            {
              id: "ch-bcnf-1",
              label: "Skip Intro: BCNF Strict Rule",
              timestampSeconds: 42,
              timestampFormatted: "00:42",
              isSkipFluff: true,
            },
            {
              id: "ch-bcnf-2",
              label: "Overlapping Candidate Keys Example",
              timestampSeconds: 165,
              timestampFormatted: "02:45",
            },
            {
              id: "ch-bcnf-3",
              label: "3NF vs BCNF Trade-off",
              timestampSeconds: 310,
              timestampFormatted: "05:10",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. Boyce-Codd Normal Form (BCNF)",
              timestamp: "00:42",
            },
            {
              type: "bullet",
              term: "BCNF Condition",
              definition:
                "A relation R is in BCNF if and only if for EVERY non-trivial functional dependency X → Y, X is a Superkey of R. No prime-attribute exception exists.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "01:05",
            },
            {
              type: "formula",
              label: "Normal Form Hierarchy & Guarantees",
              latex: "BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF",
              explanation:
                "3NF guarantees BOTH Lossless Join AND Dependency Preservation. BCNF guarantees Lossless Join, but NOT always Dependency Preservation.",
              timestamp: "05:10",
            },
            {
              type: "bullet",
              term: "Binary Relation Theorem",
              definition:
                "Every relation with at most 2 attributes R(A, B) is ALWAYS in BCNF.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "05:55",
            },
            {
              type: "callout",
              variant: "exam-trap",
              title: "Classic GATE/Exam Question",
              text: "If a relation is in 3NF and all candidate keys are disjoint (or there is only 1 candidate key), it is automatically in BCNF.",
              timestamp: "06:15",
            },
          ],
          quiz: [
            {
              id: "q-bcnf-1",
              question:
                "Given R(A, B, C) with FDs {AB → C, C → B}. Candidate keys are {AB} and {AC}. Why does R fail BCNF?",
              options: [
                "AB is not a superkey",
                "C is not a superkey in C → B",
                "R is not in 2NF",
                "C → B is a trivial dependency",
              ],
              correctIndex: 1,
              explanation:
                "R is in 3NF because B is prime, but C → B violates BCNF since C alone is not a superkey.",
            },
            {
              id: "q-bcnf-2",
              question:
                "Which property is guaranteed by 3NF decomposition but may be sacrificed by BCNF decomposition?",
              options: [
                "Lossless join",
                "Atomic attribute domains",
                "Dependency preservation",
                "Elimination of partial dependencies",
              ],
              correctIndex: 2,
              explanation:
                "Every schema has a lossless, dependency-preserving 3NF decomposition, whereas BCNF can force splitting an FD across two tables.",
            },
            {
              id: "q-bcnf-3",
              question:
                "A relation schema R(X, Y) with exactly two attributes is ALWAYS in:",
              options: [
                "1NF only",
                "2NF only",
                "3NF but not BCNF",
                "BCNF",
              ],
              correctIndex: 3,
              explanation:
                "Any non-trivial FD in R(X,Y) is either X → Y or Y → X, making the LHS a superkey in every possible case.",
            },
          ],
        },
        {
          id: "topic-lossless-decomp",
          moduleId: "mod-normal-forms",
          title: "Lossless Join & Dependency Preservation",
          durationMinutes: 22,
          videoDurationSeconds: 1337,
          isHighYield: false,
          completed: false,
          youtubeId: "Sabwow_e2-M",
          videoTitle:
            "Lec-32: Lossless and Lossy Decomposition | Fifth (5th) Normal Form | DBMS",
          channelName: "Gate Smashers",
          isOneShot: false,
          summaryLine:
            "How to verify lossless decomposition via chase/common-key rules and preserve FDs across decomposed schemas.",
          chapters: [
            {
              id: "ch-ld-1",
              label: "Skip Intro: Lossy vs Lossless",
              timestampSeconds: 80,
              timestampFormatted: "01:20",
              isSkipFluff: true,
            },
            {
              id: "ch-ld-2",
              label: "3 Conditions for Lossless Join",
              timestampSeconds: 340,
              timestampFormatted: "05:40",
            },
            {
              id: "ch-ld-3",
              label: "Dependency Preservation Test",
              timestampSeconds: 780,
              timestampFormatted: "13:00",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. Lossless Join Checklist",
              timestamp: "05:40",
            },
            {
              type: "formula",
              label: "Lossless Decomposition (R → R₁, R₂)",
              latex: "(1) R₁ ∪ R₂ = R    (2) R₁ ∩ R₂ ≠ ∅    (3) (R₁ ∩ R₂)⁺ ⊇ R₁  ∨  (R₁ ∩ R₂)⁺ ⊇ R₂",
              explanation:
                "All attributes must be covered and the intersection must be a superkey of at least one fragment.",
              timestamp: "06:15",
            },
            {
              type: "bullet",
              term: "Dependency Preservation",
              definition:
                "Decomposition D = {R₁, R₂} preserves F if (F₁ ∪ F₂)⁺ = F⁺, where Fᵢ is the projection of F onto Rᵢ. Prevents expensive cross-table joins on every INSERT/UPDATE.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "13:00",
            },
          ],
          quiz: [
            {
              id: "q-ld-1",
              question:
                "If R(A,B,C) is split into R1(A,B) and R2(B,C) and natural join produces extra rows not in R, the decomposition is:",
              options: ["Lossless", "Lossy", "Dependency preserving", "In BCNF"],
              correctIndex: 1,
              explanation:
                "Spurious tuples generated on natural join indicate a lossy decomposition (you lose certainty about which rows were actually true).",
            },
            {
              id: "q-ld-2",
              question:
                "Why do DBAs care about Dependency Preservation?",
              options: [
                "It eliminates primary keys",
                "It allows integrity constraints to be checked within single tables without JOINs",
                "It reduces B-tree height",
                "It enforces 1NF atomicity",
              ],
              correctIndex: 1,
              explanation:
                "Checking an FD that spans multiple tables requires an expensive JOIN on every write operation.",
            },
            {
              id: "q-ld-3",
              question:
                "For R(A,B,C) with F = {A → B}, decomposing into R1(A,B) and R2(A,C) is:",
              options: [
                "Lossy because B is missing from R2",
                "Lossless because R1 ∩ R2 = {A} and A → B covers R1",
                "Lossy because C → A does not hold",
                "Invalid because A is in both tables",
              ],
              correctIndex: 1,
              explanation:
                "R1 ∩ R2 = {A}, and A⁺ = {A,B} = R1, so the intersection is a superkey of R1.",
            },
          ],
        },
      ],
    },
    {
      id: "mod-transactions",
      title: "Module 3: Transactions, Serializability & 2PL",
      subtitle: "ACID, concurrency anomalies, precedence graphs & locking",
      topics: [
        {
          id: "topic-acid",
          moduleId: "mod-transactions",
          title: "ACID Properties & Transaction States",
          durationMinutes: 14,
          videoDurationSeconds: 838,
          isHighYield: true,
          completed: false,
          youtubeId: "-GS0OxFJsYQ",
          videoTitle:
            "Lec-88: ACID Properties of a Transaction | Database Management System",
          channelName: "Gate Smashers",
          isOneShot: false,
          summaryLine:
            "Atomicity, Consistency, Isolation, and Durability mapped directly to DBMS recovery and concurrency subsystems.",
          chapters: [
            {
              id: "ch-acid-1",
              label: "Skip Intro: Bank Transfer Model",
              timestampSeconds: 55,
              timestampFormatted: "00:55",
              isSkipFluff: true,
            },
            {
              id: "ch-acid-2",
              label: "Atomicity (All or Nothing)",
              timestampSeconds: 185,
              timestampFormatted: "03:05",
            },
            {
              id: "ch-acid-3",
              label: "Consistency & Isolation",
              timestampSeconds: 410,
              timestampFormatted: "06:50",
            },
            {
              id: "ch-acid-4",
              label: "Durability & Recovery Log",
              timestampSeconds: 675,
              timestampFormatted: "11:15",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. The Four ACID Guarantees",
              timestamp: "00:55",
            },
            {
              type: "bullet",
              term: "Atomicity (All-or-Nothing)",
              definition:
                "Either all operations of a transaction commit, or none take effect (via UNDO/REDO logs). Managed by the Transaction Recovery Manager.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "03:05",
            },
            {
              type: "bullet",
              term: "Consistency",
              definition:
                "A transaction must transform the database from one valid state (satisfying all integrity constraints) to another valid state.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "06:50",
            },
            {
              type: "bullet",
              term: "Isolation",
              definition:
                "Concurrent execution produces the same final state as some serial execution. Managed by the Concurrency Control Subsystem (Locks / MVCC).",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "08:30",
            },
            {
              type: "bullet",
              term: "Durability",
              definition:
                "Once a transaction commits, its updates survive power loss or crashes via Write-Ahead Logging (WAL) on non-volatile storage.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "11:15",
            },
            {
              type: "callout",
              variant: "exam-trap",
              title: "Who Guarantees What?",
              text: "Atomicity & Durability → Recovery Manager. Isolation → Concurrency Control Manager. Consistency → Application Programmer + Integrity Constraints.",
              timestamp: "12:20",
            },
          ],
          quiz: [
            {
              id: "q-acid-1",
              question:
                "A power failure occurs right after T1 debits ₹500 from Account A, before crediting Account B. Which ACID property rolls back the debit?",
              options: ["Consistency", "Atomicity", "Isolation", "Durability"],
              correctIndex: 1,
              explanation:
                "Atomicity enforces the all-or-nothing rule, using undo logs to revert partial uncommitted changes after a crash.",
            },
            {
              id: "q-acid-2",
              question:
                "Which DBMS component is primarily responsible for enforcing Isolation?",
              options: [
                "Query Optimizer",
                "Buffer Pool Evictor",
                "Concurrency Control Manager",
                "DDL Compiler",
              ],
              correctIndex: 2,
              explanation:
                "The Concurrency Control Manager uses locking protocols (like 2PL), timestamps, or MVCC to isolate concurrent transactions.",
            },
            {
              id: "q-acid-3",
              question:
                "Write-Ahead Logging (WAL) directly guarantees which pair of ACID properties?",
              options: [
                "Consistency and Isolation",
                "Atomicity and Durability",
                "Isolation and Atomicity",
                "Consistency only",
              ],
              correctIndex: 1,
              explanation:
                "WAL records before-images (UNDO for Atomicity) and after-images (REDO for Durability) before pages are modified.",
            },
          ],
        },
        {
          id: "topic-serializability",
          moduleId: "mod-transactions",
          title: "Conflict Serializability & Precedence Graphs",
          durationMinutes: 12,
          videoDurationSeconds: 738,
          isHighYield: true,
          completed: false,
          youtubeId: "zv0ba0Iok1Y",
          videoTitle:
            "Lec-98: Conflict Serializability | Precedence Graph | Transaction | DBMS",
          channelName: "Gate Smashers",
          isOneShot: false,
          summaryLine:
            "How to build a precedence graph in 30 seconds and determine conflict serializability + exact equivalent serial order.",
          chapters: [
            {
              id: "ch-ser-1",
              label: "Skip Intro: Conflicting Operations",
              timestampSeconds: 60,
              timestampFormatted: "01:00",
              isSkipFluff: true,
            },
            {
              id: "ch-ser-2",
              label: "Drawing the Precedence Graph",
              timestampSeconds: 260,
              timestampFormatted: "04:20",
            },
            {
              id: "ch-ser-3",
              label: "Cycle Detection & Topological Order",
              timestampSeconds: 515,
              timestampFormatted: "08:35",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. Conflicting Operations Rule",
              timestamp: "01:00",
            },
            {
              type: "bullet",
              term: "Conflict Pair",
              definition:
                "Two operations conflict iff: (1) they belong to DIFFERENT transactions, (2) they access the SAME data item X, and (3) AT LEAST ONE is a Write(X). (R-W, W-R, W-W conflict; R-R never conflicts).",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "01:35",
            },
            {
              type: "formula",
              label: "Precedence (Serialization) Graph Criterion",
              latex: "Edge Tᵢ → Tⱼ  iff  op(Tᵢ) conflicts with later op(Tⱼ).   Conflict Serializable ⟺ Graph is Acyclic (DAG)",
              explanation:
                "Topological sort of the acyclic graph gives all valid equivalent serial schedules.",
              timestamp: "04:20",
            },
            {
              type: "callout",
              variant: "exam-trap",
              title: "Conflict vs View Serializability",
              text: "Every Conflict Serializable schedule is View Serializable, NOT vice versa. A schedule with a cycle can still be View Serializable ONLY if it contains a Blind Write (Write without prior Read).",
              timestamp: "09:50",
            },
          ],
          quiz: [
            {
              id: "q-ser-1",
              question:
                "Which pair of operations on the same data item X between T1 and T2 does NOT constitute a conflict?",
              options: [
                "R1(X) and W2(X)",
                "W1(X) and R2(X)",
                "R1(X) and R2(X)",
                "W1(X) and W2(X)",
              ],
              correctIndex: 2,
              explanation:
                "Read operations never interfere with each other; at least one operation must be a Write to form a conflict.",
            },
            {
              id: "q-ser-2",
              question:
                "If a Precedence Graph for schedule S contains a directed cycle T1 → T2 → T1, then schedule S is:",
              options: [
                "Conflict Serializable",
                "NOT Conflict Serializable",
                "Always recoverable",
                "Equivalent to T1 followed by T2",
              ],
              correctIndex: 1,
              explanation:
                "A cycle means T1 must precede T2 and T2 must precede T1 simultaneously, which is impossible in any serial schedule.",
            },
            {
              id: "q-ser-3",
              question:
                "When can a non-conflict-serializable schedule still be View Serializable?",
              options: [
                "Never",
                "Only when it contains at least one blind write",
                "Whenever all reads happen before writes",
                "Only in Strict 2PL",
              ],
              correctIndex: 1,
              explanation:
                "Without blind writes, View Serializability reduces identically to Conflict Serializability.",
            },
          ],
        },
        {
          id: "topic-2pl",
          moduleId: "mod-transactions",
          title: "Two-Phase Locking (2PL) & Strict 2PL",
          durationMinutes: 15,
          videoDurationSeconds: 890,
          isHighYield: true,
          completed: false,
          youtubeId: "1pUaEDNLWi4",
          videoTitle:
            "Lec-102: 2 Phase Locking(2PL) Protocol in Transaction Concurrency Control | DBMS",
          channelName: "Gate Smashers",
          isOneShot: false,
          summaryLine:
            "Growing vs Shrinking phases, why Basic 2PL guarantees conflict serializability, and how Strict 2PL stops cascading aborts.",
          chapters: [
            {
              id: "ch-2pl-1",
              label: "Skip Intro: Shared vs Exclusive Locks",
              timestampSeconds: 50,
              timestampFormatted: "00:50",
              isSkipFluff: true,
            },
            {
              id: "ch-2pl-2",
              label: "Growing & Shrinking Phases",
              timestampSeconds: 210,
              timestampFormatted: "03:30",
            },
            {
              id: "ch-2pl-3",
              label: "Lock Point & Serial Order",
              timestampSeconds: 470,
              timestampFormatted: "07:50",
            },
            {
              id: "ch-2pl-4",
              label: "Deadlocks & Cascading Rollback",
              timestampSeconds: 680,
              timestampFormatted: "11:20",
            },
          ],
          notes: [
            {
              type: "heading",
              text: "1. Two-Phase Locking Protocol",
              timestamp: "03:30",
            },
            {
              type: "bullet",
              term: "Growing Phase",
              definition:
                "Transaction may acquire new Shared (S) or Exclusive (X) locks, and upgrade S → X, but CANNOT release any lock.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "03:45",
            },
            {
              type: "bullet",
              term: "Shrinking Phase",
              definition:
                "Transaction may release locks, and downgrade X → S, but CANNOT acquire any new lock.",
              isCoreDefinition: true,
              highYield: true,
              timestamp: "05:10",
            },
            {
              type: "formula",
              label: "2PL Guarantees & Variants",
              latex: "Basic 2PL ⇒ Conflict Serializable (Order = Lock Points)   |   Strict 2PL (Hold X-locks until COMMIT) ⇒ Cascadeless",
              explanation:
                "Rigorous 2PL holds BOTH S and X locks until commit; Conservative 2PL pre-acquires all locks to prevent deadlock.",
              timestamp: "07:50",
            },
            {
              type: "callout",
              variant: "exam-trap",
              title: "Does 2PL Prevent Deadlocks?",
              text: "NO! Basic 2PL and Strict 2PL guarantee Conflict Serializability, but are STILL vulnerable to Deadlocks and Starvation. Only Conservative (Static) 2PL is deadlock-free.",
              timestamp: "11:20",
            },
          ],
          quiz: [
            {
              id: "q-2pl-1",
              question:
                "In Two-Phase Locking, what defines the 'Lock Point' of a transaction?",
              options: [
                "The moment it acquires its first lock",
                "The moment it acquires its final lock before releasing any lock",
                "The moment it releases all locks",
                "The moment a deadlock occurs",
              ],
              correctIndex: 1,
              explanation:
                "The Lock Point is the transition from Growing to Shrinking phase; ordering transactions by their lock points produces an equivalent serial schedule.",
            },
            {
              id: "q-2pl-2",
              question:
                "Which 2PL variant eliminates Cascading Rollbacks while still allowing shared reads early?",
              options: [
                "Basic 2PL",
                "Strict 2PL",
                "Conservative 2PL",
                "Timestamp Ordering",
              ],
              correctIndex: 1,
              explanation:
                "Strict 2PL holds all Exclusive (X) locks until commit/abort, ensuring no other transaction can read uncommitted writes.",
            },
            {
              id: "q-2pl-3",
              question:
                "Which statement about Strict 2PL is FALSE?",
              options: [
                "All schedules are conflict serializable",
                "All schedules are recoverable and cascadeless",
                "Deadlocks are completely impossible",
                "Exclusive locks are held until transaction termination",
              ],
              correctIndex: 2,
              explanation:
                "Strict 2PL can still deadlock (e.g., T1 holds S(A) waiting for X(B) while T2 holds S(B) waiting for X(A)).",
            },
          ],
        },
      ],
    },
  ],
};
