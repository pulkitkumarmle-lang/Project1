import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Lightbulb,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { CoachMessage, HintStage } from '../types/coach';

interface SocraticCoachPanelProps {
  rootCauseCategory: string;
  focusLines: number[];
  hintStage: HintStage;
  messages: CoachMessage[];
  isSolved: boolean;
  isLoading: boolean;
  onRequestDeeperHint: () => void;
  onSelectStage: (stage: HintStage) => void;
  onSendMessage: (message: string) => void;
}

const HINT_STAGES: Array<{ stage: HintStage; label: string; description: string }> = [
  {
    stage: 1,
    label: 'Symptom Mapping',
    description: 'Connect the error message to the runtime event.',
  },
  {
    stage: 2,
    label: 'Mental Model Check',
    description: 'Surface the gap between intent and execution.',
  },
  {
    stage: 3,
    label: 'Core Concept Clue',
    description: 'Review the underlying computer science rule.',
  },
  {
    stage: 4,
    label: 'Self-Fix Verification',
    description: 'Predict corrected behavior and edit code yourself.',
  },
];

const QUICK_CHIPS = [
  'I do not understand this error message',
  'Help me trace line by line',
  'Test my hypothesis',
];

export function SocraticCoachPanel({
  rootCauseCategory,
  focusLines,
  hintStage,
  messages,
  isSolved,
  isLoading,
  onRequestDeeperHint,
  onSelectStage,
  onSendMessage,
}: SocraticCoachPanelProps) {
  const [draft, setDraft] = useState('');
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isLoading]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) {
      return;
    }
    onSendMessage(trimmed);
    setDraft('');
  };

  return (
    <section
      aria-label="Socratic coaching assistant"
      className="flex h-full flex-col rounded-xl border border-[#E4E4E7] bg-[#FFFFFF]"
    >
      {/* 4-Stage Progressive Hint Stepper */}
      <div className="border-b border-[#E4E4E7] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#18181B]">
              4-Stage Progressive Hint Ladder
            </h2>
          </div>
          <button
            type="button"
            disabled={hintStage >= 4 || isLoading}
            onClick={onRequestDeeperHint}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{hintStage >= 4 ? 'Max Hint Stage (4/4)' : 'Request Deeper Hint'}</span>
          </button>
        </div>

        <ol className="grid grid-cols-2 gap-2 xl:grid-cols-4">
          {HINT_STAGES.map((item) => {
            const isCurrent = item.stage === hintStage;
            const isCompleted = item.stage < hintStage || isSolved;
            return (
              <li key={item.stage}>
                <button
                  type="button"
                  onClick={() => onSelectStage(item.stage)}
                  title={item.description}
                  className={`flex h-full w-full flex-col rounded-lg border px-2 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isCurrent
                      ? 'border-[#2563EB] bg-[#EFF6FF]'
                      : isCompleted
                        ? 'border-[#E4E4E7] bg-[#ECFDF5]'
                        : 'border-[#E4E4E7] bg-[#FAFAFA] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <span
                    className={`text-[11px] font-semibold ${
                      isCurrent
                        ? 'text-[#2563EB]'
                        : isCompleted
                          ? 'text-[#065F46]'
                          : 'text-[#71717A]'
                    }`}
                  >
                    Stage {item.stage}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium leading-tight text-[#18181B]">
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Diagnostic Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#71717A]">Root Bug Category:</span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isSolved
                ? 'bg-[#ECFDF5] text-[#065F46]'
                : 'bg-[#FEF3C7] text-[#92400E]'
            }`}
          >
            {isSolved && <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />}
            {rootCauseCategory}
          </span>
        </div>
        <span className="font-mono text-xs text-[#71717A]">
          Suspected {focusLines.length === 1 ? 'Line' : 'Lines'}:{' '}
          {focusLines.length > 0 ? focusLines.join(', ') : 'Analyzing'}
        </span>
      </div>

      {/* Socratic Conversation Thread */}
      <div
        aria-live="polite"
        aria-label="Socratic coaching thread"
        className="flex-1 space-y-3 overflow-y-auto p-4"
        style={{ minHeight: '280px', maxHeight: '380px' }}
      >
        {messages.map((msg) => {
          if (msg.guardrailBlocked) {
            return (
              <div
                key={msg.id}
                role="status"
                className="rounded-lg border border-[#E4E4E7] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]"
              >
                <div className="mb-1 flex items-center gap-1.5 font-semibold">
                  <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Syntax-Lock Guardrail Triggered</span>
                </div>
                <p className="leading-relaxed">{msg.content}</p>
              </div>
            );
          }

          if (msg.role === 'system') {
            return (
              <div
                key={msg.id}
                role="status"
                className="rounded-lg border border-[#E4E4E7] bg-[#FEF3C7] p-3 text-xs text-[#92400E]"
              >
                <div className="mb-1 flex items-center justify-between gap-2 font-semibold">
                  <span>Coach Runtime Notice</span>
                  <span>{msg.timestamp}</span>
                </div>
                <p className="leading-relaxed">{msg.content}</p>
              </div>
            );
          }

          const isCoach = msg.role === 'coach';
          return (
            <div
              key={msg.id}
              className={`rounded-xl border p-3.5 ${
                isCoach
                  ? 'border-[#E4E4E7] bg-[#FFFFFF]'
                  : 'ml-6 border-[#E4E4E7] bg-[#EFF6FF]'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-[#71717A]">
                <span className={isCoach ? 'text-[#2563EB]' : 'text-[#18181B]'}>
                  {isCoach ? 'LogicBridge Coach' : 'Your Reasoning'}
                  {msg.stage ? ` • Stage ${msg.stage}` : ''}
                </span>
                <span>{msg.timestamp}</span>
              </div>
              <p className="text-sm leading-relaxed text-[#18181B]">{msg.content}</p>
              {isCoach && msg.conceptualHint && (
                <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs text-[#71717A]">
                  <Sparkles
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-medium text-[#18181B]">Concept Clue:</strong>{' '}
                    {msg.conceptualHint}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs text-[#71717A]">
            Evaluating your code logic and preparing the next Socratic prompt...
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {/* Quick Chips & Student Composer */}
      <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] p-4 rounded-b-xl">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isLoading}
              onClick={() => onSendMessage(chip)}
              className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#71717A] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <span>{chip}</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor="student-reasoning-input" className="sr-only">
              Explain your reasoning or hypothesis
            </label>
            <textarea
              id="student-reasoning-input"
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              maxLength={1500}
              placeholder="Explain your reasoning or hypothesis..."
              className="w-full resize-none rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !draft.trim()}
            aria-label="Send reasoning to Socratic coach"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <Send className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </section>
  );
}
