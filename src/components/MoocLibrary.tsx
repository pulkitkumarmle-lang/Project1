import { useState } from 'react';
import { ArrowRight, BookOpen, Code2 } from 'lucide-react';
import type { Language, MoocCase } from '../types/coach';

interface MoocLibraryProps {
  cases: MoocCase[];
  activeCaseId: string | null;
  onSelectCase: (moocCase: MoocCase) => void;
}

const FILTER_OPTIONS: Array<'All' | Language> = ['All', 'Python', 'JavaScript', 'C++', 'Java'];

export function MoocLibrary({ cases, activeCaseId, onSelectCase }: MoocLibraryProps) {
  const [selectedLang, setSelectedLang] = useState<'All' | Language>('All');

  const filtered =
    selectedLang === 'All'
      ? cases
      : cases.filter((item) => item.language === selectedLang);

  return (
    <section aria-label="MOOC broken code library" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-5">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
            <h1 className="text-base font-semibold text-[#18181B]">
              MOOC Diagnostic Challenge Library
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#71717A]">
            Select a realistic failing coursework problem to practice root-cause reasoning without code spoilers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by language">
          {FILTER_OPTIONS.map((lang) => {
            const isSelected = selectedLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isSelected
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                    : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-8 text-center text-sm text-[#71717A]">
          No pre-loaded MOOC challenges match {selectedLang}. You can still paste custom {selectedLang}{' '}
          code directly in the Debug Studio.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const isCurrent = item.id === activeCaseId;
            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-xl border bg-[#FFFFFF] p-5 transition-colors ${
                  isCurrent ? 'border-[#2563EB]' : 'border-[#E4E4E7]'
                }`}
              >
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#71717A]">{item.course}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] font-medium text-[#18181B]">
                        {item.language}
                      </span>
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                        {item.bugCategory}
                      </span>
                    </div>
                  </div>

                  <h2 className="text-base font-semibold text-[#18181B]">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#71717A]">{item.summary}</p>

                  <div className="mt-3 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#71717A]">
                      <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Observed Error Output</span>
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-5 text-[#18181B]">
                      {item.errorLog.split('\n').slice(0, 3).join('\n')}
                    </pre>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E4E4E7] pt-3">
                  <span className="text-xs text-[#71717A]">Difficulty: {item.difficulty}</span>
                  <button
                    type="button"
                    onClick={() => onSelectCase(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    <span>{isCurrent ? 'Resume in Studio' : 'Open in Debug Studio'}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
