"use client";

import {
  BookOpen, Brain, ClipboardList, Gauge, ListChecks, RefreshCw, Route, ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  calculateResults, evaluateThinkingNotes, skillLabels, trainingData,
  type AnswerRecord, type DrillLabel, type Question,
} from "@/lib/training";

import { cx, HeaderStat, SkillMeter } from "./ui";
import { Dashboard } from "./dashboard";
import { LessonsPanel } from "./lessons-panel";
import { GuidedPracticeIntro, SortingDrillPanel } from "./guided-flow";
import { ExerciseRunner, MockTestSelector } from "./exercise-runner";
import { ResultsPanel } from "./results-panel";

type AppMode = "dashboard" | "lessons" | "practice" | "tests";
type FeedbackState = "idle" | "submitted";
type PracticeStage = "overview" | "sort" | "solve";

const storageKey = "clear-reasoning-progress";

function readStoredRecords(): AnswerRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const s = window.localStorage.getItem(storageKey);
    return s ? (JSON.parse(s) as AnswerRecord[]) : [];
  } catch { return []; }
}

const navItems: Array<{ id: AppMode; label: string; icon: typeof Brain }> = [
  { id: "dashboard", label: "Start here", icon: Route },
  { id: "lessons", label: "CLEAR lessons", icon: BookOpen },
  { id: "practice", label: "Guided flow", icon: ListChecks },
  { id: "tests", label: "Mock tests", icon: ClipboardList },
];

export function TrainingApp() {
  const lessons = trainingData.modules[0].lessons;
  const [mode, setMode] = useState<AppMode>("dashboard");
  const [records, setRecords] = useState<AnswerRecord[]>(readStoredRecords);
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0].id);
  const [selectedTestId, setSelectedTestId] = useState(trainingData.mockTests[0].id);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(3);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [factNote, setFactNote] = useState("");
  const [assumptionNote, setAssumptionNote] = useState("");
  const [feedbackState, setFeedbackState] = useState<FeedbackState>("idle");
  const [practiceStage, setPracticeStage] = useState<PracticeStage>("overview");
  const [sessionRecords, setSessionRecords] = useState<AnswerRecord[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [warning, setWarning] = useState("");
  const [selectedDrillId, setSelectedDrillId] = useState(trainingData.sortingDrills[0].id);
  const [drillAnswers, setDrillAnswers] = useState<Record<string, DrillLabel>>({});
  const [drillSubmitted, setDrillSubmitted] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, JSON.stringify(records));
    }
  }, [records]);

  const selectedTest = useMemo(
    () => trainingData.mockTests.find((t) => t.id === selectedTestId) ?? trainingData.mockTests[0],
    [selectedTestId],
  );

  const currentQueue = useMemo(
    () => mode === "practice"
      ? trainingData.exerciseBank
      : selectedTest.questions.map((q) => ({ ...q, scenario: q.scenario ?? selectedTest.scenario })),
    [mode, selectedTest],
  );

  const currentQuestion = currentQueue[questionIndex] as Question | undefined;
  const selectedOption = currentQuestion?.options.find((o) => o.id === selectedOptionId);
  const correctOption = currentQuestion?.options.find((o) => o.id === currentQuestion.correctOptionId);
  const thinkingFeedback = currentQuestion ? evaluateThinkingNotes(currentQuestion, factNote, assumptionNote) : null;
  const isCorrect = selectedOptionId === currentQuestion?.correctOptionId;
  const progress = calculateResults(records);
  const sessionResults = calculateResults(sessionRecords);
  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) ?? lessons[0];
  const selectedDrill = trainingData.sortingDrills.find((d) => d.id === selectedDrillId) ?? trainingData.sortingDrills[0];

  const showSidebar = mode === "dashboard" || mode === "lessons";

  function resetQuestionState() {
    setSelectedOptionId(null); setConfidence(3); setEliminated([]); setFactNote(""); setAssumptionNote(""); setFeedbackState("idle"); setWarning("");
  }

  function startTest(testId: string) {
    setSelectedTestId(testId); setQuestionIndex(0); setSessionRecords([]); setShowResults(false); resetQuestionState(); setMode("tests");
  }

  function startPractice() {
    setQuestionIndex(0); setSessionRecords([]); setShowResults(false); setPracticeStage("overview"); resetQuestionState(); setMode("practice");
  }

  function continueToPracticeStage(stage: PracticeStage) {
    setPracticeStage(stage); setShowResults(false); resetQuestionState(); setMode("practice");
  }

  function toggleEliminated(optionId: string) {
    if (feedbackState === "submitted") return;
    setWarning("");
    setEliminated((c) => c.includes(optionId) ? c.filter((id) => id !== optionId) : [...c, optionId]);
    if (selectedOptionId === optionId) setSelectedOptionId(null);
  }

  function submitAnswer() {
    if (!currentQuestion || !selectedOptionId) { setWarning("Choose an answer before submitting."); return; }
    const record: AnswerRecord = { questionId: currentQuestion.id, selectedOptionId, correctOptionId: currentQuestion.correctOptionId, confidence, skills: currentQuestion.skills };
    setSessionRecords((c) => [...c, record]); setRecords((c) => [...c, record]); setFeedbackState("submitted"); setWarning("");
  }

  function goToNextQuestion() {
    if (questionIndex >= currentQueue.length - 1) { setShowResults(true); return; }
    setQuestionIndex((c) => c + 1); resetQuestionState();
  }

  function selectOption(optionId: string) {
    setWarning(""); setSelectedOptionId(optionId); setEliminated((c) => c.filter((id) => id !== optionId));
  }

  return (
    <main className="min-h-screen">
      {/* ─── Compact header ─── */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Brain size={20} className="text-accent" />
              CLEAR Trainer
            </div>
            <nav className="hidden sm:flex gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} type="button" onClick={() => setMode(item.id)}
                    className={cx(
                      "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition",
                      mode === item.id
                        ? "bg-accent/10 text-accent"
                        : "text-muted hover:text-foreground hover:bg-surface",
                    )}>
                    <Icon size={16} /> {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <HeaderStat label="Score" value={`${progress.percent}%`} icon={Gauge} />
            <HeaderStat label="Band" value={progress.band.label} icon={ShieldCheck} />
          </div>
        </div>
        {/* Mobile nav */}
        <div className="flex sm:hidden gap-1 overflow-x-auto px-5 pb-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} type="button" onClick={() => setMode(item.id)}
                className={cx(
                  "inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition",
                  mode === item.id ? "bg-accent/10 text-accent" : "text-muted hover:text-foreground",
                )}>
                <Icon size={16} /> {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* ─── Body ─── */}
      <div className={cx(
        "mx-auto grid w-full gap-6 px-5 py-6 sm:px-6",
        showSidebar ? "max-w-7xl lg:grid-cols-[280px_1fr]" : "max-w-5xl",
      )}>
        {/* Sidebar (dashboard & lessons only) */}
        {showSidebar && (
          <aside className="space-y-5">
            <section className="rounded-xl border border-border bg-surface p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Skill Progress</h2>
                <button type="button" onClick={() => { setRecords([]); setSessionRecords([]); setShowResults(false); resetQuestionState(); }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-semibold text-muted hover:text-foreground hover:bg-surface-raised transition"
                  title="Reset saved progress">
                  <RefreshCw size={14} /> Reset
                </button>
              </div>
              <div className="space-y-4">
                {progress.skillBreakdown.map((s) => <SkillMeter key={s.skill} result={s} />)}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">CLEAR Path</h2>
              <div className="mt-4 space-y-2">
                {lessons.map((l) => (
                  <button key={l.id} type="button"
                    onClick={() => { setSelectedLessonId(l.id); setMode("lessons"); }}
                    className={cx(
                      "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition",
                      selectedLessonId === l.id && mode === "lessons"
                        ? "border-accent/40 bg-accent/5"
                        : "border-border-subtle bg-background hover:border-accent/20",
                    )}>
                    <span className={cx(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold",
                      selectedLessonId === l.id && mode === "lessons"
                        ? "bg-accent text-white"
                        : "bg-surface-raised text-muted",
                    )}>{l.letter}</span>
                    <span>
                      <span className="block text-sm font-semibold text-foreground">{l.title}</span>
                      <span className="block text-xs text-muted mt-0.5">{skillLabels[l.skill]}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        )}

        {/* Main content */}
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.div key={mode + practiceStage + (showResults ? "r" : "")}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15, ease: "easeOut" }}>

              {mode === "dashboard" && (
                <Dashboard lessons={lessons} progress={progress}
                  onStartPractice={startPractice} onStartTest={startTest}
                  onOpenLessons={() => setMode("lessons")} />
              )}

              {mode === "lessons" && (
                <LessonsPanel lessons={lessons} selectedLesson={selectedLesson}
                  onSelectLesson={setSelectedLessonId} onStartPractice={startPractice} />
              )}

              {mode === "practice" && (
                <div className="space-y-6">
                  {showResults ? (
                    <ResultsPanel title="Practice Results" results={sessionResults}
                      onRestart={startPractice} onReviewLessons={() => setMode("lessons")} />
                  ) : practiceStage === "overview" ? (
                    <GuidedPracticeIntro lessons={lessons}
                      onStartSorting={() => continueToPracticeStage("sort")}
                      onSkipToScenario={() => continueToPracticeStage("solve")} />
                  ) : practiceStage === "sort" ? (
                    <SortingDrillPanel drill={selectedDrill} drills={trainingData.sortingDrills}
                      answers={drillAnswers} submitted={drillSubmitted}
                      onSelectDrill={(id) => { setSelectedDrillId(id); setDrillAnswers({}); setDrillSubmitted(false); }}
                      onAnswer={(sid, label) => { setDrillSubmitted(false); setDrillAnswers((c) => ({ ...c, [sid]: label })); }}
                      onSubmit={() => setDrillSubmitted(true)}
                      onContinue={() => continueToPracticeStage("solve")} />
                  ) : (
                    <ExerciseRunner title="Guided flow" subtitle="Step 3: solve one scenario"
                      queue={currentQueue as Question[]} question={currentQuestion}
                      questionIndex={questionIndex} selectedOptionId={selectedOptionId}
                      eliminated={eliminated} confidence={confidence}
                      factNote={factNote} assumptionNote={assumptionNote}
                      thinkingFeedback={thinkingFeedback} feedbackState={feedbackState}
                      warning={warning} selectedOption={selectedOption} correctOption={correctOption}
                      isCorrect={isCorrect} onSelectOption={selectOption}
                      onToggleEliminated={toggleEliminated} onConfidence={setConfidence}
                      onFactNote={setFactNote} onAssumptionNote={setAssumptionNote}
                      onSubmit={submitAnswer} onNext={goToNextQuestion} showFlow />
                  )}
                </div>
              )}

              {mode === "tests" && (
                <div className="space-y-6">
                  <MockTestSelector selectedTest={selectedTest} onStartTest={startTest} />
                  {showResults ? (
                    <ResultsPanel title={`${selectedTest.title} Results`} results={sessionResults}
                      onRestart={() => startTest(selectedTest.id)} onReviewLessons={() => setMode("lessons")} />
                  ) : (
                    <ExerciseRunner title={selectedTest.title} subtitle={selectedTest.purpose}
                      queue={currentQueue as Question[]} question={currentQuestion}
                      questionIndex={questionIndex} selectedOptionId={selectedOptionId}
                      eliminated={eliminated} confidence={confidence}
                      factNote={factNote} assumptionNote={assumptionNote}
                      thinkingFeedback={thinkingFeedback} feedbackState={feedbackState}
                      warning={warning} selectedOption={selectedOption} correctOption={correctOption}
                      isCorrect={isCorrect} onSelectOption={selectOption}
                      onToggleEliminated={toggleEliminated} onConfidence={setConfidence}
                      onFactNote={setFactNote} onAssumptionNote={setAssumptionNote}
                      onSubmit={submitAnswer} onNext={goToNextQuestion} />
                  )}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
