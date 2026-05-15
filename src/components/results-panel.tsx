"use client";

import { BarChart3, BookOpen, RotateCcw } from "lucide-react";
import { Insight, SkillMeter } from "./ui";
import type { Results } from "@/lib/training";

export function ResultsPanel({
  title, results, onRestart, onReviewLessons,
}: {
  title: string;
  results: Results;
  onRestart: () => void;
  onReviewLessons: () => void;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-accent/10 px-3.5 py-2 text-sm font-semibold text-accent">
            <BarChart3 size={16} /> Final results
          </div>
          <h2 className="text-3xl font-semibold text-foreground">{title}</h2>
          <p className="mt-2 text-base text-muted">
            {results.correctAnswers} correct from {results.totalQuestions} questions.
            Your band is {results.band.label.toLowerCase()}.
          </p>
        </div>
        <div className="text-left lg:text-right">
          <div className="text-5xl font-semibold text-accent">{results.percent}%</div>
          <div className="mt-1.5 text-base text-muted">{results.band.meaning}</div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Insight label="Strongest skill" value={results.strongestSkill?.label ?? "Not measured"} detail={
          results.strongestSkill ? `${results.strongestSkill.percent}% accuracy` : "Answer at least one question."
        } />
        <Insight label="Weakest skill" value={results.weakestSkill?.label ?? "Not measured"} detail={
          results.weakestSkill ? `${results.weakestSkill.percent}% accuracy` : "No weak point."
        } />
        <Insight label="Recommended lesson" value={results.recommendedLesson.title} detail={results.recommendedLesson.summary} />
      </div>

      <div className="mt-5 rounded-xl border border-border bg-background p-5">
        <h3 className="text-base font-semibold text-foreground">Skill breakdown</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {results.skillBreakdown.map((s) => <SkillMeter key={s.skill} result={s} />)}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" onClick={onRestart}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-white hover:bg-emerald-600 transition">
          <RotateCcw size={17} /> Try again
        </button>
        <button type="button" onClick={onReviewLessons}
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-surface-raised px-5 text-base font-semibold text-foreground hover:bg-border transition">
          <BookOpen size={17} /> Review lesson
        </button>
      </div>
    </section>
  );
}
