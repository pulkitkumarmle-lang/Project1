import { useState } from 'react';
import {
  BookOpen,
  Cpu,
  GitBranch,
  KeyRound,
  NotebookPen,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import type { NavTab } from '../types/coach';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isGeminiLive: boolean;
  hasBuildEnvKey: boolean;
  guardrailAuditCount: number;
  onSaveRuntimeApiKey: (key: string) => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof Terminal;
}> = [
  { id: 'studio', label: 'Debug Studio', icon: Terminal },
  { id: 'library', label: 'MOOC Library', icon: BookOpen },
  { id: 'journal', label: 'Debugging Journal', icon: NotebookPen },
];

export function Header({
  activeTab,
  onSelectTab,
  isGeminiLive,
  hasBuildEnvKey,
  guardrailAuditCount,
  onSaveRuntimeApiKey,
}: HeaderProps) {
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState('');

  const handleSaveKey = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveRuntimeApiKey(apiKeyDraft);
    setApiKeyDraft('');
    setIsApiModalOpen(false);
  };

  const handleClearKey = () => {
    onSaveRuntimeApiKey('');
    setApiKeyDraft('');
    setIsApiModalOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-[#FFFFFF]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#EFF6FF] text-[#2563EB]">
              <GitBranch className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="flex items-baseline">
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-[#18181B]">
                LogicBridge
              </span>
              <span className="hidden whitespace-nowrap pl-2 text-xs text-[#71717A] lg:inline">
                Socratic Debugging Coach
              </span>
            </div>
          </div>

          <nav aria-label="Primary sections" role="tablist" className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#2563EB]'
                      : 'text-[#71717A] hover:bg-[#FAFAFA] hover:text-[#18181B]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="relative flex items-center gap-2.5">
          <div
            title="Syntax-lock enforcement active: LogicBridge blocks rewritten code, diffs, and prompt-injection requests."
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E4E4E7] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#065F46]"
          >
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Guardrail Active</span>
            <span
              aria-label={`${guardrailAuditCount} guardrail blocks logged`}
              className="ml-0.5 rounded-full bg-[#FFFFFF] px-1.5 py-0.2 text-[11px] font-semibold text-[#065F46]"
            >
              {guardrailAuditCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsApiModalOpen((prev) => !prev)}
            aria-expanded={isApiModalOpen}
            aria-label="Configure Gemini API key"
            title="Click to connect your own Gemini API key for this browser session or switch back to Demo Coach Mode"
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E4E4E7] px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              isGeminiLive
                ? 'bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE]'
                : 'bg-[#FAFAFA] text-[#71717A] hover:border-[#2563EB] hover:text-[#18181B]'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{isGeminiLive ? 'Gemini Live' : 'Demo Coach Mode'}</span>
          </button>

          {isApiModalOpen && (
            <div
              role="dialog"
              aria-label="Gemini API configuration"
              className="absolute right-0 top-11 z-40 w-80 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-4 shadow-sm"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                  <KeyRound className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
                  <span>Gemini API Connection</span>
                </div>
                <button
                  type="button"
                  aria-label="Close API configuration"
                  onClick={() => setIsApiModalOpen(false)}
                  className="rounded p-0.5 text-[#71717A] hover:text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              {hasBuildEnvKey ? (
                <p className="text-xs leading-relaxed text-[#065F46]">
                  Gemini Live is active via the build environment variable (VITE_GEMINI_API_KEY).
                </p>
              ) : (
                <form onSubmit={handleSaveKey} className="space-y-2.5">
                  <p className="text-xs leading-relaxed text-[#71717A]">
                    Paste a Gemini API key to enable live <code className="font-mono">gemini-2.5-flash</code> coaching for this browser session (kept in sessionStorage only, never stored on a server).
                  </p>
                  <label htmlFor="runtime-gemini-key" className="sr-only">
                    Gemini API Key
                  </label>
                  <input
                    id="runtime-gemini-key"
                    type="password"
                    value={apiKeyDraft}
                    onChange={(e) => setApiKeyDraft(e.target.value)}
                    placeholder="AIza..."
                    autoComplete="off"
                    className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 font-mono text-xs text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    {isGeminiLive ? (
                      <button
                        type="button"
                        onClick={handleClearKey}
                        className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-medium text-[#71717A] hover:text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                      >
                        Use Demo Mode
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#71717A]">Fallback: Demo Coach</span>
                    )}
                    <button
                      type="submit"
                      disabled={!apiKeyDraft.trim()}
                      className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      Connect Key
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
