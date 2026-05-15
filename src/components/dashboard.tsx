"use client";

import { ArrowRight, BookOpen, Play, Route } from "lucide-react";
import { cx, Insight, Metric } from "./ui";
import { trainingData, type Lesson, type Results } from "@/lib/training";
import { Gauge, CheckCircle2, ShieldCheck, Target } from "lucide-react";

/* ── Compact lesson card ── */
function LessonCard({ lesson, compact }: { lesson: Lesson; compact?: boolean }) {
  return (
    <div className={cx(
      "flex h-full flex-col rounded-xl border border-border bg-surface",
      compact ? "p-4" : "p-5",
    )}>
      <div className="flex items-start gap-3">
        <span className={cx(
          "grid shrink-0 place-items-center rounded-lg bg-accent/10 font-bold text-accent",
          compact ? "h-8 w-8 text-sm" : "h-9 w-9 text-base",
        )}>
          {lesson.letter}
        </span>
        <h3 className={cx("font-semibold text-foreground leading-snug", compact ? "text-base" : "text-lg")}>
          {lesson.title}
        </h3>
      </div>
      <p className={cx("mt-3 text-muted", compact ? "text-sm leading-6" : "text-base leading-7")}>
        {lesson.summary}
      </p>
    </div>
  );
}

export function Dashboard({
  lessons,
  progress,
  onStartPractice,
  onStartTest,
  onOpenLessons,
}: {
  lessons: Lesson[];
  progress: Results;
  onStartPractice: () => void;
  onStartTest: (testId: string) => void;
  onOpenLessons: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Welcome + CTA */}
      <section className="rounded-2xl border border-border bg-surface p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-accent/10 px-3.5 py-2 text-sm font-semibold text-accent">
              <Route size={16} />
              Start here
            </div>
            <h2 className="text-3xl font-semibold text-foreground">
              This is a reasoning workout, not a quiz.
            </h2>
            <p className="mt-3 text-base leading-7 text-muted">
              Work through realistic scenarios in a fixed order: define the problem, sort the
              evidence, eliminate weak answers, then review. The point is to practise the
              process that prevents jumping to conclusions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={onStartPractice}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-white hover:bg-emerald-600 transition">
              <Play size={17} /> Start guided flow
            </button>
            <button type="button" onClick={onOpenLessons}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-surface-raised px-5 text-base font-semibold text-foreground hover:bg-border transition">
              <BookOpen size={17} /> Learn CLEAR first
            </button>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Metric label="Score" value={`${progress.percent}%`} icon={Gauge} />
          <Metric label="Answered" value={String(progress.totalQuestions)} icon={CheckCircle2} />
          <Metric label="Band" value={progress.band.label} icon={ShieldCheck} />
          <Metric label="Confident misses" value={String(progress.confidentWrong)} icon={Target} />
        </div>

        {/* Insights row */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Insight label="Current band" value={progress.band.label} detail={progress.band.meaning} />
          <Insight label="Strongest" value={progress.strongestSkill?.label ?? "Not measured"} detail={
            progress.strongestSkill
              ? `${progress.strongestSkill.percent}% across ${progress.strongestSkill.attempted} attempts`
              : "Answer a few scenarios first."
          } />
          <Insight label="Weakest" value={progress.weakestSkill?.label ?? "Not measured"} detail={
            progress.weakestSkill
              ? `${progress.weakestSkill.percent}%. Review the recommended lesson.`
              : "No weak point yet."
          } />
          <Insight label="Next lesson" value={progress.recommendedLesson.title} detail={progress.recommendedLesson.summary} />
        </div>
      </section>

      {/* CLEAR method cards */}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {lessons.map((l) => <LessonCard key={l.id} lesson={l} compact />)}
      </section>

      {/* Mock tests */}
      <section className="rounded-2xl border border-border bg-surface p-7">
        <h2 className="text-xl font-semibold text-foreground">Mock Tests</h2>
        <p className="mt-1.5 text-base text-muted">Use these after the guided flow feels familiar.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {trainingData.mockTests.map((test) => (
            <button key={test.id} type="button" onClick={() => onStartTest(test.id)}
              className="group rounded-xl border border-border bg-surface-raised p-5 text-left transition hover:border-accent/40">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">{test.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{test.purpose}</p>
                </div>
                <ArrowRight size={18} className="mt-0.5 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
