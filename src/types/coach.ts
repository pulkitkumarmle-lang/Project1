export type Language = 'Python' | 'JavaScript' | 'C++' | 'Java';

export type NavTab = 'studio' | 'library' | 'journal';

export type HintStage = 1 | 2 | 3 | 4;

export type CoachActionType = 'diagnose' | 'chat' | 'hint' | 'verify' | 'predict';

export interface DryRunStep {
  step: number;
  line: number;
  variableState: string;
  expectedVsActual: string;
  isCheckpoint?: boolean;
  actualValueAtCrash?: string;
  acceptedAnswers?: string[];
  hintForPrediction?: string;
}

export interface CoachMessage {
  id: string;
  role: 'coach' | 'student' | 'system';
  content: string;
  timestamp: string;
  stage?: HintStage;
  guardrailBlocked?: boolean;
  conceptualHint?: string;
}

export interface CoachAnalysis {
  rootCauseCategory: string;
  focusLines: number[];
  socraticQuestion: string;
  conceptualHint: string;
  dryRunCheckpoint: string;
  isStudentFixValid: boolean;
  guardrailRefusal: string | null;
}

export interface MoocCase {
  id: string;
  title: string;
  course: string;
  difficulty: 'Intro' | 'Intermediate' | 'Core CS';
  language: Language;
  bugCategory: string;
  summary: string;
  code: string;
  errorLog: string;
  focusLines: number[];
  dryRunSteps: DryRunStep[];
  initialHintStage: HintStage;
  initialMessages: CoachMessage[];
}

export interface JournalEntry {
  id: string;
  caseId?: string;
  title: string;
  date: string;
  language: Language;
  rootCauseCategory: string;
  status: 'In Progress' | 'Solved Independently';
  highestHintStage: HintStage;
  guardrailBlocks: number;
  takeawayNote: string;
  codeSnapshot: string;
  errorLogSnapshot: string;
}

export interface WorkspaceSession {
  activeCaseId: string | null;
  title: string;
  language: Language;
  code: string;
  errorLog: string;
  rootCauseCategory: string;
  focusLines: number[];
  hintStage: HintStage;
  messages: CoachMessage[];
  dryRunSteps: DryRunStep[];
  predictionInput: string;
  predictionSubmitted: boolean;
  predictionMatchesActual: boolean | null;
  isSolved: boolean;
}

export interface PersistedAppState {
  version: 1;
  activeTab: NavTab;
  session: WorkspaceSession;
  journal: JournalEntry[];
  guardrailAuditCount: number;
}
