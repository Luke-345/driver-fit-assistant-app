import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { FittingFormState } from "../types/fitting";
import { countAnsweredRequired } from "../utils/fittingPrompt";
import { ProgressBar } from "./ProgressBar";

interface LaunchMonitorScreenProps {
  form: FittingFormState;
  isLoading: boolean;
  errorMessage: string | null;
  onChangeForm: (patch: Partial<FittingFormState>) => void;
  onBack: () => void;
  onSkip: () => void;
  onSubmit: () => void;
}

export const LaunchMonitorScreen: React.FC<LaunchMonitorScreenProps> = ({
  form,
  isLoading,
  errorMessage,
  onChangeForm,
  onBack,
  onSkip,
  onSubmit,
}) => {
  const answeredCount = countAnsweredRequired(form);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) {
      onSubmit();
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <ProgressBar
        answeredCount={answeredCount}
        totalRequired={6}
        stepLabel="Optional launch-monitor step"
      />

      <form
        onSubmit={handleFormSubmit}
        className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-8"
      >
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#113022] [text-wrap:balance]">
            Optional: launch-monitor numbers
          </h2>
          <p className="text-sm leading-relaxed text-[#52635A]">
            If you have recent simulator or launch-monitor averages, enter them
            below to refine shaft launch and spin guidance. You can also skip
            this step.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="space-y-2">
            <label
              htmlFor="ball-speed-input"
              className="block text-sm font-semibold text-[#23362C]"
            >
              Ball speed (mph)
            </label>
            <input
              id="ball-speed-input"
              type="number"
              min={50}
              max={230}
              step="0.1"
              inputMode="decimal"
              placeholder="e.g. 142"
              disabled={isLoading}
              value={form.ballSpeedMph}
              onChange={(e) => onChangeForm({ ballSpeedMph: e.target.value })}
              className="block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-3.5 py-2.5 font-mono text-base text-[#14221B] tabular-nums focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25 disabled:bg-[#F1F4F1]"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="launch-angle-input"
              className="block text-sm font-semibold text-[#23362C]"
            >
              Launch angle (degrees)
            </label>
            <input
              id="launch-angle-input"
              type="number"
              min={-5}
              max={40}
              step="0.1"
              inputMode="decimal"
              placeholder="e.g. 13.5"
              disabled={isLoading}
              value={form.launchAngleDeg}
              onChange={(e) =>
                onChangeForm({ launchAngleDeg: e.target.value })
              }
              className="block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-3.5 py-2.5 font-mono text-base text-[#14221B] tabular-nums focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25 disabled:bg-[#F1F4F1]"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="spin-rate-input"
              className="block text-sm font-semibold text-[#23362C]"
            >
              Spin rate (rpm)
            </label>
            <input
              id="spin-rate-input"
              type="number"
              min={500}
              max={8000}
              step="50"
              inputMode="decimal"
              placeholder="e.g. 2600"
              disabled={isLoading}
              value={form.spinRateRpm}
              onChange={(e) => onChangeForm({ spinRateRpm: e.target.value })}
              className="block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-3.5 py-2.5 font-mono text-base text-[#14221B] tabular-nums focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25 disabled:bg-[#F1F4F1]"
            />
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center gap-3 rounded-lg border border-[#DDE3DE] bg-[#F6F8F6] px-4 py-3.5 text-sm font-medium text-[#113022]"
          >
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-[#15613B] border-t-transparent"
              aria-hidden="true"
            />
            <span>Building your recommendation…</span>
          </div>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E6EBE7] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            disabled={isLoading}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#C8D2CB] bg-white px-5 py-2.5 text-base font-medium text-[#23362C] transition-colors duration-150 hover:bg-[#F1F4F1] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onSkip}
              disabled={isLoading}
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#C8D2CB] bg-white px-6 py-2.5 text-base font-medium text-[#23362C] transition-colors duration-150 hover:bg-[#F1F4F1] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Skip
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#15613B] px-7 py-2.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#0F4C2D] disabled:cursor-not-allowed disabled:bg-[#7CA08C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Get my recommendation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
