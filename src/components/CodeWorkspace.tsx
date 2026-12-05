import { useRef } from 'react';
import { AlertCircle, CheckCircle2, Code2, Play, Terminal } from 'lucide-react';
import type { Language } from '../types/coach';

interface CodeWorkspaceProps {
  title: string;
  language: Language;
  code: string;
  errorLog: string;
  focusLines: number[];
  isLoading: boolean;
  onTitleChange: (title: string) => void;
  onLanguageChange: (language: Language) => void;
  onCodeChange: (code: string) => void;
  onErrorLogChange: (errorLog: string) => void;
  onDiagnose: () => void;
  onVerifyFix: () => void;
}

const LANGUAGES: Language[] = ['Python', 'JavaScript', 'C++', 'Java'];

export function CodeWorkspace({
  title,
  language,
  code,
  errorLog,
  focusLines,
  isLoading,
  onTitleChange,
  onLanguageChange,
  onCodeChange,
  onErrorLogChange,
  onDiagnose,
  onVerifyFix,
}: CodeWorkspaceProps) {
  const gutterRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lines = code.split('\n');
  const lineCount = Math.max(lines.length, 10);

  const syncScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  return (
    <section
      aria-label="Student code workspace"
      className="flex flex-col rounded-xl border border-[#E4E4E7] bg-[#FFFFFF]"
    >
      {/* Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Code2 className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.75} aria-hidden="true" />
          <label htmlFor="session-title-input" className="sr-only">
            Session Title
          </label>
          <input
            id="session-title-input"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            maxLength={80}
            className="w-full min-w-0 rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-semibold text-[#18181B] hover:border-[#E4E4E7] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="language-select" className="text-xs font-medium text-[#71717A]">
            Language
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Editor Sub-bar */}
      <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2 text-xs text-[#71717A]">
        <span>Student-owned source code (AI cannot edit this buffer)</span>
        {focusLines.length > 0 && (
          <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-medium text-[#2563EB]">
            Coach focus: {focusLines.length === 1 ? 'Line' : 'Lines'} {focusLines.join(', ')}
          </span>
        )}
      </div>

      {/* Light-mode Line-Numbered Editor */}
      <div className="relative flex h-72 overflow-hidden border-b border-[#E4E4E7] bg-[#FFFFFF]">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-12 shrink-0 select-none overflow-hidden border-r border-[#E4E4E7] bg-[#F4F4F5] py-3 text-right font-mono text-[13px] leading-6 text-[#A1A1AA]"
        >
          {Array.from({ length: lineCount }, (_, idx) => {
            const lineNumber = idx + 1;
            const isFocused = focusLines.includes(lineNumber);
            return (
              <div
                key={lineNumber}
                className={`px-2.5 ${
                  isFocused
                    ? 'border-l-2 border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#2563EB]'
                    : ''
                }`}
              >
                {lineNumber}
              </div>
            );
          })}
        </div>

        <label htmlFor="broken-code-editor" className="sr-only">
          Broken source code editor
        </label>
        <textarea
          ref={textareaRef}
          id="broken-code-editor"
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          onScroll={syncScroll}
          spellCheck={false}
          maxLength={8000}
          placeholder="Paste your broken code here..."
          className="h-full w-full resize-none bg-[#FFFFFF] px-4 py-3 font-mono text-[13px] leading-6 text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none"
        />
      </div>

      {/* Error Log / Stack Trace Input */}
      <div className="border-b border-[#E4E4E7] bg-[#FFFFFF] p-4">
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="error-log-input"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B]"
          >
            <Terminal className="h-3.5 w-3.5 text-[#71717A]" strokeWidth={1.75} aria-hidden="true" />
            <span>Error Log / Stack Trace</span>
          </label>
          {errorLog.trim() && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#991B1B]">
              <AlertCircle className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              Failure trace attached
            </span>
          )}
        </div>
        <textarea
          id="error-log-input"
          value={errorLog}
          onChange={(e) => onErrorLogChange(e.target.value)}
          spellCheck={false}
          maxLength={3000}
          rows={4}
          placeholder="Paste compiler errors, runtime tracebacks, or failing test output..."
          className="w-full resize-y rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-2.5 font-mono text-xs leading-5 text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
        />
      </div>

      {/* Primary Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAFAFA] px-4 py-3 rounded-b-xl">
        <p className="text-xs text-[#71717A]">
          Edit the code directly above, then ask the coach to verify your reasoning.
        </p>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isLoading || !code.trim()}
            onClick={onDiagnose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <Play className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
            <span>Diagnose Logic</span>
          </button>
          <button
            type="button"
            disabled={isLoading || !code.trim()}
            onClick={onVerifyFix}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Verify My Fix</span>
          </button>
        </div>
      </div>
    </section>
  );
}
