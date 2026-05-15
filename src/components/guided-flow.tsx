"use client";

import { ArrowRight, CheckCircle2, ListChecks, Play, Route } from "lucide-react";
import { cx } from "./ui";
import { guidedFlowSteps, type Lesson, type GuidedFlowStep, type DrillLabel, type SortingDrill } from "@/lib/training";

const labelNames: Record<DrillLabel, string> = {
  fact: "Fact",
  assumedTrue: "Assumed true",
  testablePossibility: "Testable possibility",
  irrelevant: "Irrelevant",
};

/* ── Flow stepper (horizontal progress) ── */
export function FlowStepper({ activeId, className }: { activeId: GuidedFlowStep["id"]; className?: string }) {
  const activeIndex = guidedFlowSteps.findIndex((s) => s.id === activeId);

  return (
    <div className={cx("flex gap-1", className)}>
      {guidedFlowSteps.map((step, i) => {
        const active = step.id === activeId;
        const done = i < activeIndex;
        return (
          <div key={step.id} className={cx(
            "flex-1 rounded-lg border p-3.5 transition-colors",
            active ? "border-accent/40 bg-accent/5" : done ? "border-emerald-800/40 bg-emerald-950/20" : "border-border bg-surface",
          )}>
            <div className="flex items-center gap-2">
              <span className={cx(
                "grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold",
                active ? "bg-accent text-white" : done ? "bg-emerald-700 text-white" : "bg-border text-muted",
              )}>{i + 1}</span>
              <span className="text-sm font-semibold text-foreground truncate">{step.title}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted hidden sm:block">{step.summary}</p>
          </div>
        );
      })}
    </div>
  );
}

/* ── Guided practice intro ── */
export function GuidedPracticeIntro({
  lessons,
  onStartSorting,
  onSkipToScenario,
}: {
  lessons: Lesson[];
  onStartSorting: () => void;
  onSkipToScenario: () => void;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-accent/10 px-3.5 py-2 text-sm font-semibold text-accent">
            <Route size={16} /> Guided flow
          </div>
          <h2 className="text-3xl font-semibold text-foreground">
            Work through one complete reasoning loop.
          </h2>
          <p className="mt-3 text-base leading-7 text-muted">
            First learn what CLEAR means, then sort evidence, then solve a scenario and review the explanation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onStartSorting}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-white hover:bg-emerald-600 transition">
            <Play size={17} /> Begin step 2
          </button>
          <button type="button" onClick={onSkipToScenario}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-surface-raised px-5 text-base font-semibold text-foreground hover:bg-border transition">
            <ArrowRight size={17} /> Jump to scenario
          </button>
        </div>
      </div>

      <FlowStepper activeId="orient" className="mt-5" />

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {[
          { t: "What this is for", d: "Training calm problem solving for work decisions, technical faults, customer issues and everyday judgement." },
          { t: "What you do", d: "Read one scenario, sort evidence, note one fact and one unproven claim, eliminate weak options, then answer." },
          { t: "How progress works", d: "Scores build across five skills: fact discipline, assumption control, elimination, pattern grouping and test selection." },
        ].map((c) => (
          <div key={c.t} className="rounded-xl border border-border bg-background p-5">
            <h3 className="text-base font-semibold text-foreground">{c.t}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{c.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
        {lessons.map((l) => (
          <div key={l.id} className="rounded-xl border border-border bg-surface-raised p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/10 text-sm font-bold text-accent">{l.letter}</span>
              <span className="text-sm font-semibold text-foreground truncate">{l.title}</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-muted">{l.summary}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Sorting drill panel ── */
export function SortingDrillPanel({
  drill, drills, answers, submitted,
  onSelectDrill, onAnswer, onSubmit, onContinue,
}: {
  drill: SortingDrill;
  drills: SortingDrill[];
  answers: Record<string, DrillLabel>;
  submitted: boolean;
  onSelectDrill: (id: string) => void;
  onAnswer: (statementId: string, label: DrillLabel) => void;
  onSubmit: () => void;
  onContinue: () => void;
}) {
  const answeredCount = drill.statements.filter((s) => answers[s.id]).length;
  const correctCount = drill.statements.filter((s) => answers[s.id] === s.label).length;

  return (
    <section className="rounded-2xl border border-border bg-surface p-6">
      <FlowStepper activeId="sort" className="mb-5" />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">
            <ListChecks size={14} /> Fact versus assumption sorting
          </div>
          <h2 className="text-xl font-semibold text-foreground">{drill.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">{drill.scenario}</p>
        </div>
        <select value={drill.id} onChange={(e) => onSelectDrill(e.target.value)}
          className="h-9 rounded-lg border border-border bg-surface-raised px-3 text-sm text-foreground">
          {drills.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
      </div>

      <div className="mt-5 space-y-3">
        {drill.statements.map((s) => {
          const answer = answers[s.id];
          const right = submitted && answer === s.label;
          const wrong = submitted && answer && answer !== s.label;
          return (
            <div key={s.id} className={cx(
              "rounded-xl border p-4",
              right ? "border-emerald-700/50 bg-emerald-950/20"
                : wrong ? "border-rose-700/50 bg-rose-950/20"
                : "border-border bg-background",
            )}>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <p className="text-sm leading-7 text-foreground">{s.text}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(labelNames) as DrillLabel[]).map((label) => (
                    <button key={label} type="button" onClick={() => onAnswer(s.id, label)}
                      className={cx(
                        "h-8 rounded-lg border px-2.5 text-xs font-semibold transition",
                        answer === label
                          ? "border-accent bg-accent text-white"
                          : "border-border bg-surface-raised text-muted hover:text-foreground hover:border-accent/30",
                      )}>
                      {labelNames[label]}
                    </button>
                  ))}
                </div>
              </div>
              {submitted && (
                <div className="mt-2 text-xs font-medium text-muted">
                  Best role: <span className="text-foreground">{labelNames[s.label]}</span>
                  {s.why && <span className="ml-1">— {s.why}</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {submitted ? `${correctCount} of ${drill.statements.length} correct` : `${answeredCount} of ${drill.statements.length} labelled`}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={onSubmit} disabled={answeredCount !== drill.statements.length}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface-raised px-4 text-sm font-semibold text-foreground hover:bg-border transition disabled:opacity-40">
            <CheckCircle2 size={15} /> Check sorting
          </button>
          <button type="button" onClick={onContinue}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-emerald-600 transition">
            Continue to scenario <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
