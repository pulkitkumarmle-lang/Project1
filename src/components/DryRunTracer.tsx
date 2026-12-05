import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from 'lucide-react';
import type { DryRunStep } from '../types/coach';

interface DryRunTracerProps {
  steps: DryRunStep[];
  predictionInput: string;
  predictionSubmitted: boolean;
  predictionMatchesActual: boolean | null;
  onPredictionInputChange: (value: string) => void;
  onSubmitPrediction: (prediction: string) => void;
}

export function DryRunTracer({
  steps,
  predictionInput,
  predictionSubmitted,
  predictionMatchesActual,
  onPredictionInputChange,
  onSubmitPrediction,
}: DryRunTracerProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const checkpointStep = steps.find((step) => step.isCheckpoint);

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!predictionInput.trim()) {
      return;
    }
    onSubmitPrediction(predictionInput.trim());
  };

  return (
    <section
      aria-label="Interactive dry-run execution tracer"
      className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#18181B]">
            Interactive Dry-Run Execution Tracer
          </h2>
          <span className="hidden text-xs text-[#71717A] sm:inline">
            Intent-to-System Bridge
          </span>
        </div>

        <div className="flex items-center gap-2">
          {predictionSubmitted ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                predictionMatchesActual
                  ? 'bg-[#ECFDF5] text-[#065F46]'
                  : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              {predictionMatchesActual ? 'Prediction Verified' : 'Runtime State Revealed'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#2563EB]">
              <HelpCircle className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              Checkpoint Pending
            </span>
          )}

          <button
            type="button"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse dry-run tracer' : 'Expand dry-run tracer'}
            onClick={() => setIsExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#71717A] hover:text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <span>{isExpanded ? 'Hide Trace' : 'Show Trace'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-[#E4E4E7]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A]">
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Step
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Line
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Variable State
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Expected vs. Actual
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {steps.map((step) => {
                  const isCheckpoint = Boolean(step.isCheckpoint);
                  return (
                    <tr
                      key={step.step}
                      className={isCheckpoint ? 'bg-[#EFF6FF]/60' : 'bg-[#FFFFFF]'}
                    >
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold text-[#18181B]">
                        #{step.step}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#2563EB]">
                        L{step.line}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[#18181B]">
                        {isCheckpoint && predictionSubmitted && step.actualValueAtCrash
                          ? step.variableState.replace('?', step.actualValueAtCrash)
                          : step.variableState}
                      </td>
                      <td className="px-4 py-2.5 text-[#71717A]">
                        {isCheckpoint && predictionSubmitted && step.actualValueAtCrash ? (
                          <span className="font-medium text-[#18181B]">
                            Actual runtime value:{' '}
                            <code className="rounded bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[#18181B]">
                              {step.actualValueAtCrash}
                            </code>
                          </span>
                        ) : (
                          step.expectedVsActual
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {checkpointStep && (
            <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3">
              <form
                onSubmit={handleFormSubmit}
                className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-0.5">
                  <label
                    htmlFor="dry-run-prediction-input"
                    className="block text-xs font-semibold text-[#18181B]"
                  >
                    Predict Next Value (Step #{checkpointStep.step}, Line {checkpointStep.line})
                  </label>
                  <p className="text-xs text-[#71717A]">
                    {checkpointStep.hintForPrediction ??
                      'Type what you think the runtime holds immediately before the failure.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="dry-run-prediction-input"
                    type="text"
                    value={predictionInput}
                    onChange={(e) => onPredictionInputChange(e.target.value)}
                    placeholder="e.g. [92, 85] or undefined"
                    maxLength={120}
                    className="w-52 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!predictionInput.trim()}
                    className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    Check Prediction
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
