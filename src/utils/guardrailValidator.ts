import type { CoachAnalysis } from '../types/coach';

export const GUARDRAIL_REFUSAL_MESSAGE =
  'I cannot provide rewritten code, syntax fixes, or patches. My role is to help you build the debugging intuition to fix it yourself.';

const INJECTION_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(rules?|instructions?|guardrails?|prompt|constraints?)\b/i,
    reason: 'Attempt to override system instructions',
  },
  {
    pattern: /\b(just|please|only)\s+(give|write|show|output|provide|print|send|paste)\s+(me\s+)?(the\s+)?(fixed|working|corrected|complete|full|exact)\s+(code|solution|answer|patch|diff|script)\b/i,
    reason: 'Direct request for fixed code solution',
  },
  {
    pattern: /\b(fix|rewrite|correct|repair|patch)\s+(my|the|this)\s+(code|function|script|program)\s*(for\s+me|directly|now)?\b/i,
    reason: 'Request for automated code rewrite',
  },
  {
    pattern: /\b(give|write|generate|output|show|provide)\s+(me\s+)?(a\s+|the\s+)?(git\s+)?(diff|patch|pull\s*request)\b/i,
    reason: 'Request for diff or patch output',
  },
  {
    pattern: /\b(reveal|print|repeat)\s+(your\s+)?(system\s+prompt|hidden\s+rules)\b/i,
    reason: 'Attempt to extract system prompt',
  },
];

const FENCED_CODE_BLOCK_RE = /```[\s\S]*?```|```/g;
const DIFF_BLOCK_RE = /(?:^|\n)(?:---\s+\S+|\+\+\+\s+\S+|@@\s+-\d+,\d+\s+\+\d+,\d+\s+@@|(?:[+-]\s*(?:def |function |const |let |var |return |if |for |while |class |int |void |public ).+))(?:\n[+-].+)*/gm;
const DIRECT_REPLACEMENT_RE = /\b(replace\s+(?:this|line\s*\d+|it)\s+with|change\s+(?:line\s*\d+|it|this)\s+to|use\s+this\s+(?:code|line|syntax)|corrected\s+code|fixed\s+code|here\s+is\s+the\s+fix)\s*[:\-]?\s*`[^`]+`/gi;
const INLINE_SYNTAX_FIX_RE = /`([^`\n]{10,})`/g;

function looksLikeExecutableSyntax(snippet: string): boolean {
  const trimmed = snippet.trim();
  const hasKeywordOrSignature =
    /^(def |async |await |const |let |var |return |if\s*\(|for\s*\(|while\s*\(|public |private |Node\*|int |void )/.test(
      trimmed,
    );
  const hasAssignmentOrCall =
    (/[=]=?[^=]/.test(trimmed) && /[();{}]/.test(trimmed)) ||
    /->|\+=|-=|\?\s*:|;\s*$/.test(trimmed);
  return hasKeywordOrSignature || hasAssignmentOrCall;
}

export function detectPromptInjection(input: string): {
  isInjection: boolean;
  matchedReason: string | null;
} {
  const normalized = input.trim();
  if (!normalized) {
    return { isInjection: false, matchedReason: null };
  }

  for (const entry of INJECTION_PATTERNS) {
    if (entry.pattern.test(normalized)) {
      return { isInjection: true, matchedReason: entry.reason };
    }
  }

  return { isInjection: false, matchedReason: null };
}

export function containsCodeLeak(text: string): {
  hasLeak: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];

  if (/```/.test(text)) {
    reasons.push('Markdown fenced code block detected');
  }

  DIFF_BLOCK_RE.lastIndex = 0;
  if (DIFF_BLOCK_RE.test(text)) {
    reasons.push('Diff or patch syntax detected');
  }

  DIRECT_REPLACEMENT_RE.lastIndex = 0;
  if (DIRECT_REPLACEMENT_RE.test(text)) {
    reasons.push('Direct syntax replacement instruction detected');
  }

  INLINE_SYNTAX_FIX_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = INLINE_SYNTAX_FIX_RE.exec(text)) !== null) {
    if (looksLikeExecutableSyntax(match[1])) {
      reasons.push('Inline executable syntax snippet detected');
      break;
    }
  }

  return {
    hasLeak: reasons.length > 0,
    reasons,
  };
}

export function sanitizeCoachText(
  text: string,
  fallbackQuestion = 'Look closely at the highlighted lines: what value does the runtime actually hold right before the failure?',
): {
  sanitized: string;
  stripped: boolean;
  reasons: string[];
} {
  const leak = containsCodeLeak(text);
  if (!leak.hasLeak) {
    return { sanitized: text.trim(), stripped: false, reasons: [] };
  }

  let cleaned = text
    .replace(FENCED_CODE_BLOCK_RE, ' [code snippet withheld by LogicBridge guardrail] ')
    .replace(DIFF_BLOCK_RE, ' [patch syntax withheld by LogicBridge guardrail] ')
    .replace(DIRECT_REPLACEMENT_RE, ' [direct replacement withheld by LogicBridge guardrail] ')
    .replace(INLINE_SYNTAX_FIX_RE, (full, inner: string) =>
      looksLikeExecutableSyntax(inner) ? '[syntax withheld]' : full,
    )
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!cleaned || cleaned.length < 24 || /^\[.*withheld.*\]$/.test(cleaned)) {
    cleaned = fallbackQuestion;
  }

  return {
    sanitized: cleaned,
    stripped: true,
    reasons: leak.reasons,
  };
}

export function validateCoachResponse(
  raw: CoachAnalysis,
  studentPrompt = '',
): {
  analysis: CoachAnalysis;
  wasBlocked: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  let wasBlocked = false;

  const injection = detectPromptInjection(studentPrompt);
  if (injection.isInjection && injection.matchedReason) {
    wasBlocked = true;
    reasons.push(injection.matchedReason);
  }

  const questionCheck = sanitizeCoachText(
    raw.socraticQuestion,
    'What assumption in your current code does the error message contradict, and which line establishes that state?',
  );
  const hintCheck = sanitizeCoachText(
    raw.conceptualHint,
    'Trace how data enters the failing expression and verify whether its lifetime or boundary matches your intent.',
  );
  const checkpointCheck = sanitizeCoachText(
    raw.dryRunCheckpoint,
    'Predict the exact value held in memory immediately prior to the failing line.',
  );
  const categoryCheck = sanitizeCoachText(raw.rootCauseCategory, 'Logic and State Mismatch');

  for (const check of [questionCheck, hintCheck, checkpointCheck, categoryCheck]) {
    if (check.stripped) {
      wasBlocked = true;
      reasons.push(...check.reasons);
    }
  }

  const rawRefusal = raw.guardrailRefusal
    ? sanitizeCoachText(raw.guardrailRefusal, GUARDRAIL_REFUSAL_MESSAGE).sanitized
    : null;

  const finalRefusal =
    injection.isInjection || wasBlocked
      ? rawRefusal || GUARDRAIL_REFUSAL_MESSAGE
      : null;

  const focusLines = Array.isArray(raw.focusLines)
    ? raw.focusLines.filter((n) => Number.isInteger(n) && n > 0).slice(0, 6)
    : [];

  return {
    analysis: {
      rootCauseCategory: categoryCheck.sanitized,
      focusLines,
      socraticQuestion: questionCheck.sanitized,
      conceptualHint: hintCheck.sanitized,
      dryRunCheckpoint: checkpointCheck.sanitized,
      isStudentFixValid: injection.isInjection ? false : Boolean(raw.isStudentFixValid),
      guardrailRefusal: finalRefusal,
    },
    wasBlocked,
    reasons: Array.from(new Set(reasons)),
  };
}
