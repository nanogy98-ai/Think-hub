"use client";

import {
  CheckCircle2, Eye, Filter, Network, ShieldCheck, Target, type LucideIcon,
} from "lucide-react";
import type { Results, Skill, ThinkingNoteFeedback } from "@/lib/training";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const skillTone: Record<Skill, string> = {
  factDiscipline: "bg-emerald-500",
  assumptionControl: "bg-amber-500",
  elimination: "bg-rose-500",
  patternGrouping: "bg-indigo-500",
  testSelection: "bg-cyan-500",
};

export const skillIcons: Record<Skill, LucideIcon> = {
  factDiscipline: Eye,
  assumptionControl: ShieldCheck,
  elimination: Filter,
  patternGrouping: Network,
  testSelection: Target,
};

/* ── Compact stat pill for the header ── */
export function HeaderStat({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm">
      <Icon size={15} className="text-muted" />
      <span className="text-muted">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}

/* ── Larger metric card ── */
export function Metric({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-muted">
        <Icon size={16} />
        {label}
      </div>
      <div className="mt-2 text-3xl font-semibold text-foreground">{value}</div>
    </div>
  );
}

/* ── Skill progress bar ── */
export function SkillMeter({ result }: { result: Results["skillBreakdown"][number] }) {
  const Icon = skillIcons[result.skill];
  const width = result.attempted === 0 ? 4 : Math.max(4, result.percent);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5 text-base font-medium text-foreground">
          <Icon size={16} className="text-muted" />
          <span className="truncate">{result.label}</span>
        </div>
        <span className="text-sm font-medium text-muted">
          {result.attempted === 0 ? "—" : `${result.percent}%`}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-border">
        <div
          className={cx("h-full rounded-full transition-all duration-500", skillTone[result.skill])}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

/* ── Thinking note feedback chip ── */
export function NoteFeedback({ feedback }: { feedback: ThinkingNoteFeedback }) {
  const ok = feedback.status === "recognized";
  return (
    <div className={cx(
      "mt-2 rounded-lg border p-3.5 text-sm leading-6",
      ok ? "border-emerald-700/50 bg-emerald-950/30 text-emerald-300"
         : "border-amber-700/50 bg-amber-950/30 text-amber-300",
    )}>
      <div className="flex items-center gap-2 font-semibold">
        {ok ? <CheckCircle2 size={15} /> : <Target size={15} />}
        {feedback.title}
      </div>
      <p className="mt-1">{feedback.detail}</p>
    </div>
  );
}

/* ── Insight card (used in dashboard & results) ── */
export function Insight({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="mt-2 text-lg font-semibold text-foreground leading-snug">{value}</div>
      <p className="mt-2 text-sm leading-6 text-muted">{detail}</p>
    </div>
  );
}
