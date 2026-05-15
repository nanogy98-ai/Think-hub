"use client";

import { ArrowRight, CheckCircle2, ClipboardList, TimerReset, XCircle } from "lucide-react";
import { cx, NoteFeedback } from "./ui";
import { FlowStepper } from "./guided-flow";
import { skillLabels, trainingData, type MockTest, type Question, type ThinkingFeedback } from "@/lib/training";

type FeedbackState = "idle" | "submitted";

/* ── Mock test selector ── */
export function MockTestSelector({ selectedTest, onStartTest }: { selectedTest: MockTest; onStartTest: (id: string) => void }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Choose Mock Test</h2>
          <p className="mt-1 text-base text-muted">Current: {selectedTest.title}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {trainingData.mockTests.map((test, i) => (
            <button key={test.id} type="button" onClick={() => onStartTest(test.id)}
              className={cx(
                "inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition",
                selectedTest.id === test.id
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-surface-raised text-muted hover:text-foreground hover:border-accent/30",
              )}>
              <ClipboardList size={15} /> Test {i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Exercise runner (questions + thinking panel) ── */
export function ExerciseRunner({
  title, subtitle, queue, question, questionIndex,
  selectedOptionId, eliminated, confidence,
  factNote, assumptionNote, thinkingFeedback,
  feedbackState, warning, selectedOption, correctOption, isCorrect,
  onSelectOption, onToggleEliminated, onConfidence,
  onFactNote, onAssumptionNote, onSubmit, onNext, showFlow = false,
}: {
  title: string;
  subtitle: string;
  queue: Question[];
  question: Question | undefined;
  questionIndex: number;
  selectedOptionId: string | null;
  eliminated: string[];
  confidence: number;
  factNote: string;
  assumptionNote: string;
  thinkingFeedback: ThinkingFeedback | null;
  feedbackState: FeedbackState;
  warning: string;
  selectedOption: { id: string; text: string; feedback: string } | undefined;
  correctOption: { id: string; text: string; feedback: string } | undefined;
  isCorrect: boolean;
  onSelectOption: (id: string) => void;
  onToggleEliminated: (id: string) => void;
  onConfidence: (v: number) => void;
  onFactNote: (v: string) => void;
  onAssumptionNote: (v: string) => void;
  onSubmit: () => void;
  onNext: () => void;
  showFlow?: boolean;
}) {
  if (!question) return null;
  const completion = Math.round(((questionIndex + 1) / queue.length) * 100);

  return (
    <section className="rounded-2xl border border-border bg-surface overflow-hidden">
      {showFlow && (
        <FlowStepper
          activeId={feedbackState === "submitted" ? "review" : "solve"}
          className="p-5 pb-0"
        />
      )}

      {/* Header bar */}
      <div className="border-b border-border px-6 py-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-muted">
              <span>{title}</span>
              <span className="h-1 w-1 rounded-full bg-border" />
              <span>Question {questionIndex + 1} of {queue.length}</span>
            </div>
            <h2 className="mt-1.5 text-xl font-semibold text-foreground">{subtitle}</h2>
          </div>
          <div className="w-full max-w-[220px]">
            <div className="mb-1.5 flex justify-between text-xs font-medium uppercase tracking-wide text-muted">
              <span>Progress</span><span>{completion}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${completion}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Content: question left, tools right */}
      <div className="grid gap-0 lg:grid-cols-[1fr_320px]">
        <div className="p-6">
          {question.scenario && (
            <div className="mb-5 rounded-xl border border-border bg-background p-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Scenario</div>
              <p className="text-base leading-7 text-foreground">{question.scenario}</p>
            </div>
          )}

          <h3 className="text-xl font-semibold leading-8 text-foreground">{question.question}</h3>

          <div className="mt-5 space-y-3">
            {question.options.map((opt) => {
              const sel = selectedOptionId === opt.id;
              const elim = eliminated.includes(opt.id);
              const correct = feedbackState === "submitted" && opt.id === question.correctOptionId;
              const wrongSel = feedbackState === "submitted" && sel && opt.id !== question.correctOptionId;

              return (
                <div key={opt.id} className={cx(
                  "rounded-xl border p-4 transition",
                  correct ? "border-emerald-700/60 bg-emerald-950/25"
                    : wrongSel ? "border-rose-700/60 bg-rose-950/25"
                    : sel ? "border-accent/50 bg-accent/5"
                    : elim ? "border-border bg-background opacity-50"
                    : "border-border bg-background hover:border-accent/30",
                )}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                    <button type="button" disabled={feedbackState === "submitted"}
                      onClick={() => onSelectOption(opt.id)}
                      className="flex flex-1 items-start gap-3 text-left disabled:cursor-default">
                      <span className={cx(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-sm font-bold",
                        sel ? "border-accent bg-accent text-white" : "border-border bg-surface text-muted",
                      )}>{opt.id}</span>
                      <span className={cx("text-base leading-7 text-foreground", elim && "line-through text-muted")}>{opt.text}</span>
                    </button>
                    <button type="button" disabled={feedbackState === "submitted"}
                      onClick={() => onToggleEliminated(opt.id)}
                      className={cx(
                        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition",
                        elim ? "border-rose-700/50 bg-rose-950/30 text-rose-300"
                             : "border-border bg-surface text-muted hover:border-accent/30 hover:text-foreground",
                      )}>
                      <XCircle size={15} /> {elim ? "Undo" : "Eliminate"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Feedback after submit */}
          {feedbackState === "submitted" && (
            <div className={cx(
              "mt-5 rounded-xl border p-6",
              isCorrect ? "border-emerald-700/50 bg-emerald-950/20" : "border-rose-700/50 bg-rose-950/20",
            )}>
              <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
                {isCorrect ? <CheckCircle2 size={20} className="text-emerald-400" /> : <XCircle size={20} className="text-rose-400" />}
                {isCorrect ? "Correct reasoning" : "Review the weak link"}
              </div>
              <p className="mt-3 text-base leading-7 text-muted">{question.reasoning}</p>
              {!isCorrect && selectedOption && (
                <p className="mt-3 text-base leading-7 text-rose-300/80">Your answer: {selectedOption.feedback}</p>
              )}
              {correctOption && (
                <p className="mt-3 text-base leading-7 text-emerald-300/80">Correct: {correctOption.text}</p>
              )}
              <div className="mt-4 rounded-lg border border-border bg-surface p-4">
                <div className="text-sm font-semibold text-foreground">Better thinking habit</div>
                <p className="mt-1.5 text-sm leading-6 text-muted">{question.habit}</p>
              </div>
            </div>
          )}
        </div>

        {/* Thinking sidebar */}
        <aside className="border-t border-border bg-background p-6 lg:border-l lg:border-t-0">
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-accent">
                <TimerReset size={16} /> Thinking pause
              </div>
              <p className="mt-2 text-sm leading-6 text-muted">
                Name one fact and one assumption so the first idea does not run the whole room.
              </p>
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-foreground">One fact from the scenario</span>
              <textarea value={factNote} onChange={(e) => onFactNote(e.target.value)}
                disabled={feedbackState === "submitted"} rows={2}
                className="mt-2 w-full resize-none rounded-lg border border-border bg-surface p-3 text-base leading-7 text-foreground placeholder:text-muted/50 focus:border-accent/50 transition"
                placeholder="e.g. mobile checkout dropped" />
              {thinkingFeedback && factNote.trim().length > 0 && <NoteFeedback feedback={thinkingFeedback.fact} />}
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-foreground">Assumption to avoid</span>
              <textarea value={assumptionNote} onChange={(e) => onAssumptionNote(e.target.value)}
                disabled={feedbackState === "submitted"} rows={2}
                className="mt-2 w-full resize-none rounded-lg border border-border bg-surface p-3 text-base leading-7 text-foreground placeholder:text-muted/50 focus:border-accent/50 transition"
                placeholder="e.g. the market is dead" />
              {thinkingFeedback && assumptionNote.trim().length > 0 && <NoteFeedback feedback={thinkingFeedback.assumption} />}
            </label>

            {/* Eliminated counter */}
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-semibold text-foreground">Eliminated</span>
                <span className="text-muted">{eliminated.length} marked</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-border">
                <div className="h-full rounded-full bg-rose-500 transition-all" style={{ width: `${Math.min(100, eliminated.length * 25)}%` }} />
              </div>
            </div>

            {/* Confidence */}
            <div>
              <div className="mb-2.5 text-sm font-semibold text-foreground">Confidence</div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button key={v} type="button" disabled={feedbackState === "submitted"}
                    onClick={() => onConfidence(v)}
                    className={cx(
                      "h-10 rounded-lg border text-base font-semibold transition",
                      confidence === v
                        ? "border-accent bg-accent text-white"
                        : "border-border bg-surface text-muted hover:text-foreground hover:border-accent/30",
                    )}>{v}</button>
                ))}
              </div>
            </div>

            {/* Skills tested */}
            {question.skills.length > 0 && (
              <div>
                <div className="mb-2 text-sm font-semibold text-foreground">Skills tested</div>
                <div className="flex flex-wrap gap-2">
                  {question.skills.map((s) => (
                    <span key={s} className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted">
                      {skillLabels[s]}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {warning && (
              <div className="rounded-lg border border-amber-700/50 bg-amber-950/30 p-3.5 text-sm font-medium text-amber-300">{warning}</div>
            )}

            {feedbackState === "submitted" ? (
              <button type="button" onClick={onNext}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-base font-semibold text-white hover:bg-emerald-600 transition">
                {questionIndex >= queue.length - 1 ? "View results" : "Next question"} <ArrowRight size={17} />
              </button>
            ) : (
              <button type="button" onClick={onSubmit}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-base font-semibold text-white hover:bg-emerald-600 transition">
                <CheckCircle2 size={17} /> Submit answer
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
