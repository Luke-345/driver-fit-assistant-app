import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type {
  BallFlightOption,
  FittingFormState,
  HandednessOption,
  HandicapOption,
  UsualMissOption,
} from "../types/fitting";
import {
  countAnsweredRequired,
  isQuestionAnswered,
} from "../utils/fittingPrompt";
import { ProgressBar } from "./ProgressBar";

interface QuestionnaireScreenProps {
  stepIndex: number;
  form: FittingFormState;
  isEditingFromResults: boolean;
  onChangeForm: (patch: Partial<FittingFormState>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const QuestionnaireScreen: React.FC<QuestionnaireScreenProps> = ({
  stepIndex,
  form,
  isEditingFromResults,
  onChangeForm,
  onNext,
  onBack,
}) => {
  const answeredCount = countAnsweredRequired(form);
  const canProceed = isQuestionAnswered(stepIndex, form);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canProceed) {
      onNext();
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <ProgressBar
        answeredCount={answeredCount}
        totalRequired={6}
        stepLabel={`Question ${stepIndex + 1} of 6`}
      />

      <form
        onSubmit={handleFormSubmit}
        className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-8"
      >
        <div className="space-y-6">
          {stepIndex === 0 && (
            <div className="space-y-3">
              <label
                htmlFor="handedness-select"
                className="block font-display text-2xl font-semibold text-[#113022]"
              >
                Are you right-handed or left-handed?
              </label>
              <p className="text-sm text-[#52635A]">
                Used to confirm left- or right-handed club head availability.
              </p>
              <select
                id="handedness-select"
                value={form.handedness}
                onChange={(e) =>
                  onChangeForm({
                    handedness: e.target.value as HandednessOption,
                  })
                }
                className="mt-2 block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-4 py-3 text-base text-[#14221B] focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
              >
                <option value="">Select handedness...</option>
                <option value="Right-handed">Right-handed</option>
                <option value="Left-handed">Left-handed</option>
              </select>
            </div>
          )}

          {stepIndex === 1 && (
            <div className="space-y-3">
              <label
                htmlFor="handicap-select"
                className="block font-display text-2xl font-semibold text-[#113022]"
              >
                What is your skill level or handicap?
              </label>
              <p className="text-sm text-[#52635A]">
                Helps match forgiveness, stability, and adjustability to your
                strike consistency.
              </p>
              <select
                id="handicap-select"
                value={form.handicap}
                onChange={(e) =>
                  onChangeForm({
                    handicap: e.target.value as HandicapOption,
                  })
                }
                className="mt-2 block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-4 py-3 text-base text-[#14221B] focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
              >
                <option value="">Select skill level or handicap...</option>
                <option value="No handicap">No handicap</option>
                <option value="0–5">0–5</option>
                <option value="6–10">6–10</option>
                <option value="11–15">11–15</option>
                <option value="16–20">16–20</option>
                <option value="21+">21+</option>
              </select>
            </div>
          )}

          {stepIndex === 2 && (
            <div className="space-y-4">
              {!form.unknownSwingSpeed ? (
                <div className="space-y-3">
                  <label
                    htmlFor="swing-speed-input"
                    className="block font-display text-2xl font-semibold text-[#113022]"
                  >
                    What is your driver swing speed (mph)?
                  </label>
                  <p className="text-sm text-[#52635A]">
                    Enter your typical driver clubhead speed in miles per hour.
                  </p>
                  <div className="relative">
                    <input
                      id="swing-speed-input"
                      type="number"
                      min={40}
                      max={160}
                      step="1"
                      inputMode="decimal"
                      placeholder="e.g. 95"
                      value={form.swingSpeedMph}
                      onChange={(e) =>
                        onChangeForm({ swingSpeedMph: e.target.value })
                      }
                      className="block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-4 py-3 pr-16 font-mono text-base text-[#14221B] tabular-nums focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-[#52635A]">
                      mph
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <label
                    htmlFor="carry-distance-input"
                    className="block font-display text-2xl font-semibold text-[#113022]"
                  >
                    About how far do you usually carry your driver (yards)?
                  </label>
                  <p className="text-sm text-[#52635A]">
                    We will use your typical carry distance in the air to
                    estimate your swing speed.
                  </p>
                  <div className="relative">
                    <input
                      id="carry-distance-input"
                      type="number"
                      min={50}
                      max={400}
                      step="1"
                      inputMode="decimal"
                      placeholder="e.g. 225"
                      value={form.carryDistanceYards}
                      onChange={(e) =>
                        onChangeForm({ carryDistanceYards: e.target.value })
                      }
                      className="block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-4 py-3 pr-20 font-mono text-base text-[#14221B] tabular-nums focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-[#52635A]">
                      yards
                    </span>
                  </div>
                </div>
              )}

              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 pt-1 text-base text-[#23362C] select-none">
                <input
                  type="checkbox"
                  checked={form.unknownSwingSpeed}
                  onChange={(e) =>
                    onChangeForm({ unknownSwingSpeed: e.target.checked })
                  }
                  className="h-5 w-5 rounded border-[#9CB0A2] accent-[#15613B]"
                />
                <span>I don&apos;t know my swing speed</span>
              </label>
            </div>
          )}

          {stepIndex === 3 && (
            <div className="space-y-3">
              <label
                htmlFor="ball-flight-select"
                className="block font-display text-2xl font-semibold text-[#113022]"
              >
                How high does your driver ball flight usually go?
              </label>
              <p className="text-sm text-[#52635A]">
                Helps determine optimal loft and shaft launch characteristics.
              </p>
              <select
                id="ball-flight-select"
                value={form.ballFlight}
                onChange={(e) =>
                  onChangeForm({
                    ballFlight: e.target.value as BallFlightOption,
                  })
                }
                className="mt-2 block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-4 py-3 text-base text-[#14221B] focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
              >
                <option value="">Select usual ball flight...</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Not sure">Not sure</option>
              </select>
            </div>
          )}

          {stepIndex === 4 && (
            <div className="space-y-3">
              <label
                htmlFor="usual-miss-select"
                className="block font-display text-2xl font-semibold text-[#113022]"
              >
                What is your usual miss?
              </label>
              <p className="text-sm text-[#52635A]">
                Guides head weighting, draw bias, and hosel adjustments.
              </p>
              <select
                id="usual-miss-select"
                value={form.usualMiss}
                onChange={(e) =>
                  onChangeForm({
                    usualMiss: e.target.value as UsualMissOption,
                  })
                }
                className="mt-2 block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white px-4 py-3 text-base text-[#14221B] focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
              >
                <option value="">Select usual miss...</option>
                <option value="Slice">Slice</option>
                <option value="Hook">Hook</option>
                <option value="Both directions">Both directions</option>
                <option value="Mostly straight">Mostly straight</option>
                <option value="Not sure">Not sure</option>
              </select>
            </div>
          )}

          {stepIndex === 5 && (
            <div className="space-y-3">
              <label
                htmlFor="budget-input"
                className="block font-display text-2xl font-semibold text-[#113022]"
              >
                What is your budget for a new driver (CAD)?
              </label>
              <p className="text-sm text-[#52635A]">
                Used to filter recommended models to your target price range.
              </p>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base font-medium text-[#52635A]">
                  $
                </span>
                <input
                  id="budget-input"
                  type="number"
                  min={1}
                  step="1"
                  inputMode="decimal"
                  placeholder="e.g. 900"
                  value={form.budgetCad}
                  onChange={(e) => onChangeForm({ budgetCad: e.target.value })}
                  className="block min-h-[48px] w-full rounded-lg border border-[#C8D2CB] bg-white py-3 pl-9 pr-16 font-mono text-base text-[#14221B] tabular-nums focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
                />
                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-[#52635A]">
                  CAD
                </span>
              </div>
            </div>
          )}

          <div className="border-t border-[#E6EBE7] pt-5">
            <label
              htmlFor="additional-notes"
              className="block text-sm font-semibold text-[#23362C]"
            >
              Anything else we should know?
            </label>
            <textarea
              id="additional-notes"
              rows={3}
              value={form.additionalNotes}
              onChange={(e) =>
                onChangeForm({ additionalNotes: e.target.value })
              }
              placeholder="Optional — share anything about your current driver, strike pattern, or preferences."
              className="mt-2 block w-full rounded-lg border border-[#C8D2CB] bg-[#FAFBF9] px-4 py-3 text-sm text-[#14221B] placeholder:text-[#73847A] focus:border-[#15613B] focus:bg-white focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25"
            />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#E6EBE7] pt-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#C8D2CB] bg-white px-5 py-2.5 text-base font-medium text-[#23362C] transition-colors duration-150 hover:bg-[#F1F4F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>
              {stepIndex === 0 && isEditingFromResults
                ? "Back to results"
                : "Back"}
            </span>
          </button>

          <button
            type="submit"
            disabled={!canProceed}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#15613B] px-7 py-2.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#0F4C2D] disabled:cursor-not-allowed disabled:bg-[#B8C5BC] disabled:text-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
};
