"use client";

import { Circle, Play, TimerReset } from "lucide-react";
import { cx, skillIcons } from "./ui";
import { skillLabels, type Lesson } from "@/lib/training";

export function LessonsPanel({
  lessons,
  selectedLesson,
  onSelectLesson,
  onStartPractice,
}: {
  lessons: Lesson[];
  selectedLesson: Lesson;
  onSelectLesson: (id: string) => void;
  onStartPractice: () => void;
}) {
  const SkillIcon = skillIcons[selectedLesson.skill];

  return (
    <section className="rounded-2xl border border-border bg-surface overflow-hidden">
      {/* Lesson tabs */}
      <div className="border-b border-border px-6 py-4">
        <div className="flex flex-wrap gap-2">
          {lessons.map((l) => (
            <button key={l.id} type="button" onClick={() => onSelectLesson(l.id)}
              className={cx(
                "inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition",
                l.id === selectedLesson.id
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-surface-raised text-muted hover:text-foreground hover:border-accent/30",
              )}>
              <span className="text-sm font-bold">{l.letter}</span>
              {l.title.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Lesson content */}
      <div className="p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-accent/10 px-3.5 py-2 text-sm font-semibold text-accent">
              <SkillIcon size={16} />
              {skillLabels[selectedLesson.skill]}
            </div>
            <h2 className="text-3xl font-semibold text-foreground">
              {selectedLesson.letter}: {selectedLesson.title}
            </h2>
            <p className="mt-3 text-lg leading-8 text-muted">{selectedLesson.principle}</p>
          </div>
          <button type="button" onClick={onStartPractice}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-white hover:bg-emerald-600 transition">
            <Play size={17} /> Practise this
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_300px]">
          {/* Key questions */}
          <div className="rounded-xl border border-border bg-background p-5">
            <h3 className="font-semibold text-foreground text-base">Key Questions</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {selectedLesson.key_questions.map((q) => (
                <div key={q} className="flex gap-3 rounded-lg border border-border-subtle bg-surface p-3.5">
                  <Circle size={14} className="mt-1 shrink-0 text-accent/50" />
                  <p className="text-sm leading-6 text-muted">{q}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Thinking pause */}
          <div className="rounded-xl border border-accent/20 bg-accent/5 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-accent">
              <TimerReset size={16} />
              Thinking pause
            </div>
            <p className="mt-3 text-lg font-semibold leading-8 text-foreground">
              {selectedLesson.practice_prompt}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
