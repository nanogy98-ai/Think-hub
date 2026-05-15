import rawTrainingData from "../data/training-data.json";

export const skillOrder = [
  "factDiscipline",
  "assumptionControl",
  "elimination",
  "patternGrouping",
  "testSelection",
] as const;

export type Skill = (typeof skillOrder)[number];

export const skillLabels: Record<Skill, string> = {
  factDiscipline: "Fact discipline",
  assumptionControl: "Assumption control",
  elimination: "Elimination",
  patternGrouping: "Pattern grouping",
  testSelection: "Test selection",
};

export type Option = {
  id: string;
  text: string;
  feedback: string;
};

export type Question = {
  id: string;
  scenario?: string;
  question: string;
  options: Option[];
  correctOptionId: string;
  reasoning: string;
  habit: string;
  skills: Skill[];
};

export type ScoreBand = {
  min: number;
  max: number;
  label: string;
};

export type MockTest = {
  id: string;
  title: string;
  purpose: string;
  instructions: string;
  scenario?: string;
  questions: Question[];
  scoreBands: ScoreBand[];
};

export type Lesson = {
  id: string;
  title: string;
  letter: string;
  skill: Skill;
  summary: string;
  principle: string;
  key_questions: string[];
  practice_prompt: string;
};

export type Module = {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
};

export type ExerciseBankItem = Question & {
  difficulty: "beginner" | "intermediate" | "advanced";
  category: string;
  title: string;
  scenario: string;
};

export type DrillLabel =
  | "fact"
  | "assumedTrue"
  | "testablePossibility"
  | "irrelevant";

export type SortingDrill = {
  id: string;
  title: string;
  scenario: string;
  statements: Array<{
    id: string;
    text: string;
    label: DrillLabel;
    why?: string;
  }>;
};

export type TrainingData = {
  modules: Module[];
  mockTests: MockTest[];
  exerciseBank: ExerciseBankItem[];
  sortingDrills: SortingDrill[];
};

export type AnswerRecord = {
  questionId: string;
  selectedOptionId: string;
  correctOptionId: string;
  confidence: number;
  skills: Skill[];
};

export type SkillResult = {
  skill: Skill;
  label: string;
  correct: number;
  attempted: number;
  percent: number;
};

export type PerformanceBand = {
  label: string;
  meaning: string;
};

export type GuidedFlowStep = {
  id: "orient" | "sort" | "solve" | "review" | "test";
  title: string;
  summary: string;
};

export type Results = {
  totalQuestions: number;
  correctAnswers: number;
  percent: number;
  band: PerformanceBand;
  skillBreakdown: SkillResult[];
  strongestSkill: SkillResult | null;
  weakestSkill: SkillResult | null;
  confidentWrong: number;
  recommendedLesson: Lesson;
};

export type ThinkingNoteStatus = "missing" | "recognized" | "needsReview";

export type ThinkingNoteFeedback = {
  status: ThinkingNoteStatus;
  title: string;
  detail: string;
};

export type ThinkingFeedback = {
  fact: ThinkingNoteFeedback;
  assumption: ThinkingNoteFeedback;
};

export const trainingData = rawTrainingData as TrainingData;

export const guidedFlowSteps: GuidedFlowStep[] = [
  {
    id: "orient",
    title: "Understand the method",
    summary: "Learn the CLEAR loop before trying to solve anything.",
  },
  {
    id: "sort",
    title: "Sort the evidence",
    summary: "Separate facts, assumed-true claims, testable possibilities and noise.",
  },
  {
    id: "solve",
    title: "Solve one scenario",
    summary: "Use notes, elimination and confidence before submitting an answer.",
  },
  {
    id: "review",
    title: "Review the reasoning",
    summary: "Compare your answer with the evidence-led explanation and habit.",
  },
  {
    id: "test",
    title: "Take a mock test",
    summary: "Apply the same flow across a complete assessment.",
  },
];

const performanceBands: Array<PerformanceBand & { min: number; max: number }> = [
  {
    min: 0,
    max: 39,
    label: "Reactive thinker",
    meaning: "Jumps to conclusions and needs a slower evidence routine.",
  },
  {
    min: 40,
    max: 59,
    label: "Developing thinker",
    meaning: "Spots some evidence but needs a steadier method.",
  },
  {
    min: 60,
    max: 74,
    label: "Structured thinker",
    meaning: "Uses elimination but still misses some links.",
  },
  {
    min: 75,
    max: 89,
    label: "Strong problem solver",
    meaning: "Thinks clearly and tests options well.",
  },
  {
    min: 90,
    max: 100,
    label: "Investigator level",
    meaning: "Systematic, calm and evidence-led.",
  },
];

const lessonBySkill: Record<Skill, string> = {
  factDiscipline: "clarify",
  assumptionControl: "list",
  elimination: "eliminate",
  patternGrouping: "arrange",
  testSelection: "reverse",
};

export function getBandForPercent(percent: number): PerformanceBand {
  return (
    performanceBands.find((band) => percent >= band.min && percent <= band.max) ??
    performanceBands[0]
  );
}

export function getRecommendedLesson(skill?: Skill | null): Lesson {
  const lessonId = skill ? lessonBySkill[skill] : "clarify";
  return (
    trainingData.modules
      .flatMap((module) => module.lessons)
      .find((lesson) => lesson.id === lessonId) ??
    trainingData.modules[0].lessons[0]
  );
}

export function calculateResults(records: AnswerRecord[]): Results {
  const correctAnswers = records.filter(isCorrectAnswer).length;
  const percent =
    records.length === 0 ? 0 : Math.round((correctAnswers / records.length) * 100);

  const skillBreakdown = skillOrder.map((skill) => {
    const skillRecords = records.filter((record) => record.skills.includes(skill));
    const correct = skillRecords.filter(isCorrectAnswer).length;

    return {
      skill,
      label: skillLabels[skill],
      correct,
      attempted: skillRecords.length,
      percent:
        skillRecords.length === 0
          ? 0
          : Math.round((correct / skillRecords.length) * 100),
    };
  });

  const attemptedSkills = skillBreakdown.filter((skill) => skill.attempted > 0);
  const strongestSkill = rankSkills(attemptedSkills, "desc");
  const weakestSkill = rankSkills(attemptedSkills, "asc");
  const confidentWrong = records.filter(
    (record) => record.confidence >= 4 && !isCorrectAnswer(record),
  ).length;

  return {
    totalQuestions: records.length,
    correctAnswers,
    percent,
    band: getBandForPercent(percent),
    skillBreakdown,
    strongestSkill,
    weakestSkill,
    confidentWrong,
    recommendedLesson: getRecommendedLesson(weakestSkill?.skill),
  };
}

export function getAllQuestions(): Question[] {
  return [
    ...trainingData.mockTests.flatMap((test) =>
      test.questions.map((question) => ({
        ...question,
        scenario: question.scenario ?? test.scenario,
      })),
    ),
    ...trainingData.exerciseBank,
  ];
}

export function getQuestionById(questionId: string): Question | undefined {
  return getAllQuestions().find((question) => question.id === questionId);
}

export function evaluateThinkingNotes(
  question: Question,
  factNote: string,
  assumptionNote: string,
): ThinkingFeedback {
  const scenarioTokens = tokenize(question.scenario ?? "");
  const assumptionCandidates = question.options
    .filter((option) => option.id !== question.correctOptionId)
    .filter((option) => !isScenarioSupported(option.text, scenarioTokens))
    .map((option) => tokenize(option.text));

  return {
    fact: evaluateFactNote(factNote, scenarioTokens),
    assumption: evaluateAssumptionNote(
      assumptionNote,
      scenarioTokens,
      assumptionCandidates,
    ),
  };
}

function isCorrectAnswer(record: AnswerRecord): boolean {
  return record.selectedOptionId === record.correctOptionId;
}

function rankSkills(
  skills: SkillResult[],
  direction: "asc" | "desc",
): SkillResult | null {
  if (skills.length === 0) {
    return null;
  }

  const multiplier = direction === "asc" ? 1 : -1;
  return [...skills].sort((first, second) => {
    const byScore = (first.percent - second.percent) * multiplier;

    if (byScore !== 0) {
      return byScore;
    }

  return skillOrder.indexOf(first.skill) - skillOrder.indexOf(second.skill);
  })[0];
}

const stopWords = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "because",
  "but",
  "by",
  "did",
  "do",
  "does",
  "for",
  "from",
  "had",
  "has",
  "have",
  "he",
  "her",
  "his",
  "i",
  "in",
  "is",
  "it",
  "its",
  "me",
  "not",
  "of",
  "on",
  "or",
  "our",
  "she",
  "so",
  "than",
  "that",
  "the",
  "their",
  "them",
  "they",
  "this",
  "to",
  "was",
  "were",
  "with",
  "you",
  "your",
]);

const assumptionCueTokens = new Set([
  "annoyed",
  "avoid",
  "blame",
  "broken",
  "care",
  "clearly",
  "dead",
  "definitely",
  "deliberately",
  "failed",
  "fault",
  "hacked",
  "hate",
  "ignoring",
  "lazy",
  "lying",
  "must",
  "penalised",
  "probably",
  "rejected",
  "useless",
  "virus",
  "wrong",
]);

function evaluateFactNote(
  note: string,
  scenarioTokens: Set<string>,
): ThinkingNoteFeedback {
  const noteTokens = tokenize(note);

  if (noteTokens.size === 0) {
    return {
      status: "missing",
      title: "Add a fact",
      detail: "Name one piece of evidence that is directly stated in the scenario.",
    };
  }

  if (hasEvidenceOverlap(noteTokens, scenarioTokens)) {
    return {
      status: "recognized",
      title: "Fact recognised",
      detail: "This matches stated scenario evidence.",
    };
  }

  return {
    status: "needsReview",
    title: "Check the fact",
    detail:
      "I cannot match this to stated evidence. It may be an assumption or possibility.",
  };
}

function evaluateAssumptionNote(
  note: string,
  scenarioTokens: Set<string>,
  assumptionCandidates: Set<string>[],
): ThinkingNoteFeedback {
  const noteTokens = tokenize(note);

  if (noteTokens.size === 0) {
    return {
      status: "missing",
      title: "Add an assumption",
      detail: "Name a conclusion that should not be treated as proven yet.",
    };
  }

  const supportedByScenario = isScenarioSupported(note, scenarioTokens);
  const matchesWeakConclusion = assumptionCandidates.some((candidate) =>
    hasEvidenceOverlap(noteTokens, candidate),
  );
  const hasCue = [...noteTokens].some((token) => assumptionCueTokens.has(token));

  if (!supportedByScenario && (matchesWeakConclusion || hasCue)) {
    return {
      status: "recognized",
      title: "Assumption recognised",
      detail: "This looks like an interpretation or conclusion, not a proven fact.",
    };
  }

  return {
    status: "needsReview",
    title: "Check the assumption",
    detail:
      "This looks closer to stated evidence. Try naming a conclusion the scenario has not proved.",
  };
}

function tokenize(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2 && !stopWords.has(word));

  return new Set(words);
}

function hasEvidenceOverlap(source: Set<string>, target: Set<string>): boolean {
  const sourceTokens = [...source];

  if (sourceTokens.length === 0 || target.size === 0) {
    return false;
  }

  const matches = sourceTokens.filter((token) => target.has(token)).length;
  const requiredMatches = sourceTokens.length === 1 ? 1 : 2;

  return matches >= Math.min(requiredMatches, sourceTokens.length);
}

function isScenarioSupported(text: string, scenarioTokens: Set<string>): boolean {
  const tokens = tokenize(text);
  const tokenList = [...tokens];

  if (tokenList.length === 0) {
    return false;
  }

  const matches = tokenList.filter((token) => scenarioTokens.has(token)).length;

  return matches / tokenList.length >= 0.6;
}
