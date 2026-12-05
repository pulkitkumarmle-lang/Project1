import { useState } from 'react';
import { CodeWorkspace } from './components/CodeWorkspace';
import { DebuggingJournal } from './components/DebuggingJournal';
import { DryRunTracer } from './components/DryRunTracer';
import { Header } from './components/Header';
import { MoocLibrary } from './components/MoocLibrary';
import { SocraticCoachPanel } from './components/SocraticCoachPanel';
import { MOOC_CASES, createInitialAppState } from './data/sampleCases';
import { STORAGE_KEY, usePersistentState } from './hooks/usePersistentState';
import {
  hasBuildEnvGeminiKey,
  isGeminiConfigured,
  requestSocraticCoaching,
  setRuntimeGeminiKey,
} from './services/geminiCoach';
import type {
  CoachActionType,
  CoachMessage,
  DryRunStep,
  HintStage,
  JournalEntry,
  Language,
  MoocCase,
  NavTab,
  PersistedAppState,
} from './types/coach';

function isValidPersistedState(raw: unknown): raw is PersistedAppState {
  if (!raw || typeof raw !== 'object') {
    return false;
  }
  const candidate = raw as Partial<PersistedAppState>;
  return (
    candidate.version === 1 &&
    typeof candidate.activeTab === 'string' &&
    Boolean(candidate.session) &&
    Array.isArray(candidate.journal)
  );
}

function formatTimeNow(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 5);
}

function makeMessageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildCustomDryRunSteps(
  code: string,
  focusLines: number[],
  checkpointHint: string,
): DryRunStep[] {
  const lines = code.split('\n');
  const targetLine = focusLines[0] ?? Math.min(2, lines.length);
  const crashLine = focusLines[focusLines.length - 1] ?? lines.length;
  return [
    {
      step: 1,
      line: 1,
      variableState: 'Initial call frame entered',
      expectedVsActual: 'Expected: inputs match preconditions | Actual: execution starts',
    },
    {
      step: 2,
      line: targetLine,
      variableState: `Line ${targetLine} evaluated`,
      expectedVsActual: 'Expected: expected invariant preserved | Actual: state diverges here',
    },
    {
      step: 3,
      line: crashLine,
      variableState: 'Pre-failure state = ?',
      expectedVsActual: checkpointHint,
      isCheckpoint: true,
      actualValueAtCrash: 'See coach trace feedback',
      acceptedAnswers: [],
      hintForPrediction: checkpointHint,
    },
  ];
}

export function App() {
  const [appState, setAppState, resetAppState] = usePersistentState<PersistedAppState>(
    STORAGE_KEY,
    createInitialAppState,
    isValidPersistedState,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isGeminiLive, setIsGeminiLive] = useState(() => isGeminiConfigured());

  const hasBuildEnvKey = hasBuildEnvGeminiKey();
  const { session, journal, activeTab, guardrailAuditCount } = appState;

  const handleSaveRuntimeApiKey = (key: string) => {
    setRuntimeGeminiKey(key);
    setIsGeminiLive(isGeminiConfigured());
  };

  const upsertJournalEntry = (
    updates: Partial<JournalEntry> & { title: string; language: Language; rootCauseCategory: string },
  ) => {
    setAppState((prev) => {
      const existingIdx = prev.journal.findIndex(
        (item) =>
          (prev.session.activeCaseId && item.caseId === prev.session.activeCaseId) ||
          item.title === updates.title,
      );

      const today = new Date().toISOString().slice(0, 10);
      if (existingIdx >= 0) {
        const nextJournal = prev.journal.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                ...updates,
                highestHintStage: Math.max(
                  item.highestHintStage,
                  updates.highestHintStage ?? prev.session.hintStage,
                ) as HintStage,
              }
            : item,
        );
        return { ...prev, journal: nextJournal };
      }

      const newEntry: JournalEntry = {
        id: makeMessageId('journal'),
        caseId: prev.session.activeCaseId ?? undefined,
        title: updates.title,
        date: today,
        language: updates.language,
        rootCauseCategory: updates.rootCauseCategory,
        status: updates.status ?? 'In Progress',
        highestHintStage: updates.highestHintStage ?? prev.session.hintStage,
        guardrailBlocks: updates.guardrailBlocks ?? 0,
        takeawayNote:
          updates.takeawayNote ??
          'Document the mental model gap that caused this failure in your own words.',
        codeSnapshot: prev.session.code,
        errorLogSnapshot: prev.session.errorLog,
      };
      return { ...prev, journal: [newEntry, ...prev.journal] };
    });
  };

  const runCoachTurn = async (
    action: CoachActionType,
    studentMessage: string,
    targetStage?: HintStage,
    appendStudentBubble = false,
  ) => {
    const activeStage = targetStage ?? session.hintStage;
    const nowTime = formatTimeNow();

    if (appendStudentBubble && studentMessage.trim()) {
      const studentMsg: CoachMessage = {
        id: makeMessageId('student'),
        role: 'student',
        content: studentMessage.trim(),
        timestamp: nowTime,
      };
      setAppState((prev) => ({
        ...prev,
        session: {
          ...prev.session,
          hintStage: activeStage,
          messages: [...prev.session.messages, studentMsg],
        },
      }));
    } else if (targetStage && targetStage !== session.hintStage) {
      setAppState((prev) => ({
        ...prev,
        session: {
          ...prev.session,
          hintStage: targetStage,
        },
      }));
    }

    setIsLoading(true);
    try {
      const recentSummary = session.messages
        .slice(-4)
        .map((m) => `${m.role}: ${m.content}`)
        .join('\n');

      const result = await requestSocraticCoaching({
        language: session.language,
        code: session.code,
        errorLog: session.errorLog,
        hintStage: activeStage,
        studentMessage,
        action,
        conversationSummary: recentSummary,
      });

      const { analysis, wasGuardrailBlocked, fallbackNotice } = result;
      const newMessages: CoachMessage[] = [];

      if (fallbackNotice) {
        newMessages.push({
          id: makeMessageId('notice'),
          role: 'system',
          content: fallbackNotice,
          timestamp: formatTimeNow(),
        });
      }

      if (analysis.guardrailRefusal) {
        newMessages.push({
          id: makeMessageId('guardrail'),
          role: 'system',
          content: analysis.guardrailRefusal,
          timestamp: formatTimeNow(),
          guardrailBlocked: true,
        });
      }

      newMessages.push({
        id: makeMessageId('coach'),
        role: 'coach',
        stage: activeStage,
        content: analysis.socraticQuestion,
        conceptualHint: analysis.conceptualHint,
        timestamp: formatTimeNow(),
      });

      const matchedKnownCase = MOOC_CASES.find((c) => c.id === session.activeCaseId);

      setAppState((prev) => {
        const nextSteps =
          matchedKnownCase && prev.session.activeCaseId === matchedKnownCase.id
            ? prev.session.dryRunSteps
            : buildCustomDryRunSteps(
                prev.session.code,
                analysis.focusLines,
                analysis.dryRunCheckpoint,
              );

        return {
          ...prev,
          guardrailAuditCount:
            prev.guardrailAuditCount + (wasGuardrailBlocked || analysis.guardrailRefusal ? 1 : 0),
          session: {
            ...prev.session,
            rootCauseCategory: analysis.rootCauseCategory,
            focusLines:
              analysis.focusLines.length > 0 ? analysis.focusLines : prev.session.focusLines,
            hintStage: analysis.isStudentFixValid ? 4 : activeStage,
            isSolved: prev.session.isSolved || analysis.isStudentFixValid,
            dryRunSteps: nextSteps,
            messages: [...prev.session.messages, ...newMessages],
          },
        };
      });

      upsertJournalEntry({
        title: session.title || 'Custom Debugging Session',
        language: session.language,
        rootCauseCategory: analysis.rootCauseCategory,
        status: analysis.isStudentFixValid ? 'Solved Independently' : 'In Progress',
        highestHintStage: analysis.isStudentFixValid ? 4 : activeStage,
        codeSnapshot: session.code,
        errorLogSnapshot: session.errorLog,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestDeeperHint = () => {
    const nextStage = Math.min(4, session.hintStage + 1) as HintStage;
    void runCoachTurn(
      'hint',
      `Please guide me using Stage ${nextStage} of the hint ladder.`,
      nextStage,
      false,
    );
  };

  const handleSelectStage = (stage: HintStage) => {
    setAppState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        hintStage: stage,
      },
    }));
  };

  const handleSubmitPrediction = (prediction: string) => {
    const checkpoint = session.dryRunSteps.find((s) => s.isCheckpoint);
    const normalizedInput = prediction.trim().toLowerCase();
    const accepted = checkpoint?.acceptedAnswers?.map((a) => a.toLowerCase()) ?? [];
    const matches =
      accepted.length > 0
        ? accepted.some((ans) => normalizedInput === ans || normalizedInput.includes(ans))
        : null;

    setAppState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        predictionInput: prediction,
        predictionSubmitted: true,
        predictionMatchesActual: matches,
      },
    }));

    const actualText = checkpoint?.actualValueAtCrash ?? 'the runtime crash state';
    const reasoningPrompt =
      matches === true
        ? `My dry-run prediction was "${prediction}", which matched the actual runtime state (${actualText}). What should I check next?`
        : `My dry-run prediction was "${prediction}", whereas the actual runtime value was ${actualText}. Help me reconcile why.`;

    void runCoachTurn('predict', reasoningPrompt, session.hintStage, true);
  };

  const handleSelectCase = (moocCase: MoocCase) => {
    setAppState((prev) => ({
      ...prev,
      activeTab: 'studio',
      session: {
        activeCaseId: moocCase.id,
        title: moocCase.title,
        language: moocCase.language,
        code: moocCase.code,
        errorLog: moocCase.errorLog,
        rootCauseCategory: moocCase.bugCategory,
        focusLines: [...moocCase.focusLines],
        hintStage: moocCase.initialHintStage,
        messages: moocCase.initialMessages.map((m) => ({ ...m })),
        dryRunSteps: moocCase.dryRunSteps.map((s) => ({ ...s })),
        predictionInput: '',
        predictionSubmitted: false,
        predictionMatchesActual: null,
        isSolved: false,
      },
    }));
  };

  const handleLoadJournalEntry = (entry: JournalEntry) => {
    const matchedCase = MOOC_CASES.find((c) => c.id === entry.caseId);
    if (matchedCase) {
      handleSelectCase(matchedCase);
      return;
    }

    setAppState((prev) => ({
      ...prev,
      activeTab: 'studio',
      session: {
        activeCaseId: null,
        title: entry.title,
        language: entry.language,
        code: entry.codeSnapshot,
        errorLog: entry.errorLogSnapshot,
        rootCauseCategory: entry.rootCauseCategory,
        focusLines: [1, 2],
        hintStage: entry.highestHintStage,
        messages: [
          {
            id: makeMessageId('coach'),
            role: 'coach',
            stage: entry.highestHintStage,
            timestamp: formatTimeNow(),
            content: `Resumed "${entry.title}". Review your code and error log, then click Diagnose Logic or explain your current hypothesis.`,
          },
        ],
        dryRunSteps: buildCustomDryRunSteps(
          entry.codeSnapshot,
          [1, 2],
          'Predict the runtime value prior to failure.',
        ),
        predictionInput: '',
        predictionSubmitted: false,
        predictionMatchesActual: null,
        isSolved: entry.status === 'Solved Independently',
      },
    }));
  };

  const handleUpdateJournalNote = (id: string, note: string) => {
    setAppState((prev) => ({
      ...prev,
      journal: prev.journal.map((item) =>
        item.id === id ? { ...item, takeawayNote: note } : item,
      ),
    }));
  };

  const handleTabChange = (tab: NavTab) => {
    setAppState((prev) => ({ ...prev, activeTab: tab }));
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B]">
      <Header
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        isGeminiLive={isGeminiLive}
        hasBuildEnvKey={hasBuildEnvKey}
        guardrailAuditCount={guardrailAuditCount}
        onSaveRuntimeApiKey={handleSaveRuntimeApiKey}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'studio' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <CodeWorkspace
                  title={session.title}
                  language={session.language}
                  code={session.code}
                  errorLog={session.errorLog}
                  focusLines={session.focusLines}
                  isLoading={isLoading}
                  onTitleChange={(title) =>
                    setAppState((prev) => ({
                      ...prev,
                      session: { ...prev.session, title },
                    }))
                  }
                  onLanguageChange={(language) =>
                    setAppState((prev) => ({
                      ...prev,
                      session: { ...prev.session, language, activeCaseId: null },
                    }))
                  }
                  onCodeChange={(code) =>
                    setAppState((prev) => ({
                      ...prev,
                      session: { ...prev.session, code },
                    }))
                  }
                  onErrorLogChange={(errorLog) =>
                    setAppState((prev) => ({
                      ...prev,
                      session: { ...prev.session, errorLog },
                    }))
                  }
                  onDiagnose={() =>
                    void runCoachTurn(
                      'diagnose',
                      'Analyze my current source code and error log without giving away the code fix.',
                      1,
                      false,
                    )
                  }
                  onVerifyFix={() =>
                    void runCoachTurn(
                      'verify',
                      'I edited my code. Verify whether my manual change fixes the underlying logic bug.',
                      4,
                      false,
                    )
                  }
                />
              </div>

              <div className="lg:col-span-6">
                <SocraticCoachPanel
                  rootCauseCategory={session.rootCauseCategory}
                  focusLines={session.focusLines}
                  hintStage={session.hintStage}
                  messages={session.messages}
                  isSolved={session.isSolved}
                  isLoading={isLoading}
                  onRequestDeeperHint={handleRequestDeeperHint}
                  onSelectStage={handleSelectStage}
                  onSendMessage={(msg) => void runCoachTurn('chat', msg, session.hintStage, true)}
                />
              </div>
            </div>

            <DryRunTracer
              steps={session.dryRunSteps}
              predictionInput={session.predictionInput}
              predictionSubmitted={session.predictionSubmitted}
              predictionMatchesActual={session.predictionMatchesActual}
              onPredictionInputChange={(val) =>
                setAppState((prev) => ({
                  ...prev,
                  session: { ...prev.session, predictionInput: val },
                }))
              }
              onSubmitPrediction={handleSubmitPrediction}
            />
          </div>
        )}

        {activeTab === 'library' && (
          <MoocLibrary
            cases={MOOC_CASES}
            activeCaseId={session.activeCaseId}
            onSelectCase={handleSelectCase}
          />
        )}

        {activeTab === 'journal' && (
          <DebuggingJournal
            entries={journal}
            guardrailAuditCount={guardrailAuditCount}
            onUpdateNote={handleUpdateJournalNote}
            onLoadEntryInStudio={handleLoadJournalEntry}
            onResetSampleData={resetAppState}
          />
        )}
      </main>
    </div>
  );
}

export default App;
