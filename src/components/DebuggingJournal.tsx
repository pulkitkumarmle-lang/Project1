import {
  CheckCircle2,
  Clock,
  NotebookPen,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { JournalEntry } from '../types/coach';

interface DebuggingJournalProps {
  entries: JournalEntry[];
  guardrailAuditCount: number;
  onUpdateNote: (id: string, note: string) => void;
  onLoadEntryInStudio: (entry: JournalEntry) => void;
  onResetSampleData: () => void;
}

export function DebuggingJournal({
  entries,
  guardrailAuditCount,
  onUpdateNote,
  onLoadEntryInStudio,
  onResetSampleData,
}: DebuggingJournalProps) {
  const solvedCount = entries.filter((e) => e.status === 'Solved Independently').length;
  const avgHintStage =
    entries.length > 0
      ? (
          entries.reduce((acc, item) => acc + item.highestHintStage, 0) / entries.length
        ).toFixed(1)
      : '0.0';

  const patternCounts = entries.reduce<Record<string, number>>((acc, item) => {
    acc[item.rootCauseCategory] = (acc[item.rootCauseCategory] ?? 0) + 1;
    return acc;
  }, {});
  const topPattern =
    Object.entries(patternCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'None yet';

  return (
    <section aria-label="Debugging mastery journal" className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-5">
        <div>
          <div className="flex items-center gap-2">
            <NotebookPen className="h-4 w-4 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
            <h1 className="text-base font-semibold text-[#18181B]">
              Personal Debugging Mastery Journal
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#71717A]">
            Track recurring conceptual bug patterns and record takeaways in your own words.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetSampleData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#71717A]" strokeWidth={1.75} aria-hidden="true" />
          <span>Reset Sample Data</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#71717A]">
            <span>Total Bugs Solved Independently</span>
            <CheckCircle2 className="h-4 w-4 text-[#065F46]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18181B]">{solvedCount}</p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#71717A]">
            <span>Average Hint Stage Used</span>
            <Clock className="h-4 w-4 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18181B]">{avgHintStage} / 4</p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#71717A]">
            <span>Prompt-Injection Guardrail Blocks</span>
            <ShieldAlert className="h-4 w-4 text-[#991B1B]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#18181B]">{guardrailAuditCount}</p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#71717A]">
            <span>Top Bug Pattern</span>
            <TrendingUp className="h-4 w-4 text-[#92400E]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="mt-2 truncate text-base font-semibold text-[#18181B]" title={topPattern}>
            {topPattern}
          </p>
        </div>
      </div>

      {/* Journal Entries List */}
      <div className="space-y-3">
        {entries.map((entry) => {
          const isSolved = entry.status === 'Solved Independently';
          return (
            <article
              key={entry.id}
              className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#18181B]">{entry.title}</h2>
                    <span className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] font-medium text-[#18181B]">
                      {entry.language}
                    </span>
                    <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                      {entry.rootCauseCategory}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isSolved
                          ? 'bg-[#ECFDF5] text-[#065F46]'
                          : 'bg-[#EFF6FF] text-[#2563EB]'
                      }`}
                    >
                      {entry.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#71717A]">
                    Date: {entry.date} • Highest Hint Stage: {entry.highestHintStage}/4
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onLoadEntryInStudio(entry)}
                  className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  Load in Studio
                </button>
              </div>

              <div className="mt-3">
                <label
                  htmlFor={`takeaway-${entry.id}`}
                  className="mb-1 block text-xs font-semibold text-[#18181B]"
                >
                  My Takeaway Note
                </label>
                <textarea
                  id={`takeaway-${entry.id}`}
                  rows={2}
                  value={entry.takeawayNote}
                  onChange={(e) => onUpdateNote(entry.id, e.target.value)}
                  maxLength={500}
                  placeholder="Write what you learned in your own words..."
                  className="w-full resize-none rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs leading-relaxed text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
