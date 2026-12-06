import React, { useEffect, useRef, useState } from "react";
import { Check, Pencil, RotateCcw, Send } from "lucide-react";
import type {
  ChatMessage,
  FittingFormState,
  ParsedRecommendation,
} from "../types/fitting";
import { isValidPositiveNumber } from "../utils/fittingPrompt";
import { parseRecommendationResponse } from "../utils/parseRecommendation";
import { FormattedLine } from "./FormattedLine";

interface ResultsScreenProps {
  form: FittingFormState;
  recommendation: ParsedRecommendation | null;
  messages: ChatMessage[];
  finalSummary: string | null;
  isLoading: boolean;
  errorMessage: string | null;
  onSendFollowUp: (text: string) => void;
  onChangeAnswer: () => void;
  onStartOver: () => void;
  onFinish: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  form,
  recommendation,
  messages,
  finalSummary,
  isLoading,
  errorMessage,
  onSendFollowUp,
  onChangeAnswer,
  onStartOver,
  onFinish,
}) => {
  const [followUpText, setFollowUpText] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, finalSummary]);

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = followUpText.trim();
    if (!trimmed || isLoading) return;
    setFollowUpText("");
    onSendFollowUp(trimmed);
  };

  const hasOptionalNumbers =
    isValidPositiveNumber(form.ballSpeedMph) ||
    (form.launchAngleDeg.trim() !== "" &&
      Number.isFinite(Number(form.launchAngleDeg))) ||
    isValidPositiveNumber(form.spinRateRpm);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Short summary of golfer's answers */}
      <section
        aria-label="Your answers summary"
        className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6EBE7] pb-4">
          <h2 className="font-display text-lg font-semibold text-[#113022]">
            Your Fitting Profile
          </h2>
          <span className="text-xs text-[#52635A]">
            Starting point for shop testing · Not a replacement for a
            professional fitting
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <dt className="text-xs font-medium text-[#52635A]">Handedness</dt>
            <dd className="mt-1 text-sm font-semibold text-[#14221B]">
              {form.handedness}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#52635A]">Handicap</dt>
            <dd className="mt-1 text-sm font-semibold text-[#14221B] tabular-nums">
              {form.handicap}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#52635A]">
              {form.unknownSwingSpeed ? "Carry Distance" : "Swing Speed"}
            </dt>
            <dd className="mt-1 font-mono text-sm font-medium text-[#14221B] tabular-nums">
              {form.unknownSwingSpeed
                ? `${form.carryDistanceYards} yds (est.)`
                : `${form.swingSpeedMph} mph`}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#52635A]">Ball Flight</dt>
            <dd className="mt-1 text-sm font-semibold text-[#14221B]">
              {form.ballFlight}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#52635A]">Usual Miss</dt>
            <dd className="mt-1 text-sm font-semibold text-[#14221B]">
              {form.usualMiss}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#52635A]">Budget</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-[#14221B] tabular-nums">
              ${form.budgetCad} CAD
            </dd>
          </div>
        </dl>

        {(hasOptionalNumbers || form.additionalNotes.trim()) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E6EBE7] pt-4 text-xs text-[#36473E]">
            {hasOptionalNumbers && (
              <span className="font-mono tabular-nums">
                Launch monitor:{" "}
                {[
                  isValidPositiveNumber(form.ballSpeedMph)
                    ? `${form.ballSpeedMph} mph ball speed`
                    : null,
                  form.launchAngleDeg.trim() !== ""
                    ? `${form.launchAngleDeg}° launch`
                    : null,
                  isValidPositiveNumber(form.spinRateRpm)
                    ? `${form.spinRateRpm} rpm spin`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
            {form.additionalNotes.trim() && (
              <span>Notes: {form.additionalNotes.trim()}</span>
            )}
          </div>
        )}
      </section>

      {/* Update notes if the AI explained what changed after "Change an answer" */}
      {recommendation?.hasAllFourSections &&
        recommendation.preamble.length > 0 && (
          <section
            aria-label="Updated fitting notes"
            className="rounded-xl border border-[#C8D2CB] bg-white p-6"
          >
            <h3 className="font-display text-base font-semibold text-[#113022]">
              What Changed
            </h3>
            <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#23362C]">
              {recommendation.preamble.map((line, idx) => (
                <p key={idx}>
                  <FormattedLine text={line} />
                </p>
              ))}
            </div>
          </section>
        )}

      {/* Four recommendation cards in exact required order */}
      {recommendation?.hasAllFourSections && (
        <section
          aria-label="Driver fitting recommendation"
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {/* Card 1: Game profile */}
          <article className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-7">
            <h2 className="font-display text-xl font-semibold text-[#113022]">
              Game profile
            </h2>
            <div className="mt-4 divide-y divide-[#EEF2EF]">
              {recommendation.gameProfile.map((line, idx) => (
                <p
                  key={idx}
                  className="py-2.5 text-sm leading-relaxed text-[#23362C] first:pt-0 last:pb-0 sm:text-base"
                >
                  <FormattedLine text={line} />
                </p>
              ))}
            </div>
          </article>

          {/* Card 2: Recommended setup */}
          <article className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-7">
            <h2 className="font-display text-xl font-semibold text-[#113022]">
              Recommended setup
            </h2>
            <ul className="mt-4 divide-y divide-[#EEF2EF]">
              {recommendation.recommendedSetup.map((line, idx) => (
                <li
                  key={idx}
                  className="py-2.5 text-sm leading-relaxed text-[#23362C] first:pt-0 last:pb-0 sm:text-base"
                >
                  <FormattedLine text={line} />
                </li>
              ))}
            </ul>
          </article>

          {/* Card 3: Suited driver list */}
          <article className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-7">
            <h2 className="font-display text-xl font-semibold text-[#113022]">
              Suited driver list
            </h2>
            <ul className="mt-4 divide-y divide-[#EEF2EF]">
              {recommendation.suitedDriverList.map((line, idx) => (
                <li
                  key={idx}
                  className="py-2.5 text-sm leading-relaxed text-[#23362C] first:pt-0 last:pb-0 sm:text-base"
                >
                  <FormattedLine text={line} />
                </li>
              ))}
            </ul>
          </article>

          {/* Card 4: What to test */}
          <article className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-7">
            <h2 className="font-display text-xl font-semibold text-[#113022]">
              What to test
            </h2>
            <ul className="mt-4 divide-y divide-[#EEF2EF]">
              {recommendation.whatToTest.map((line, idx) => (
                <li
                  key={idx}
                  className="py-2.5 text-sm leading-relaxed text-[#23362C] first:pt-0 last:pb-0 sm:text-base"
                >
                  <FormattedLine text={line} />
                </li>
              ))}
            </ul>
          </article>
        </section>
      )}

      {/* Final summary shown when "Finish" is selected */}
      {finalSummary && (
        <section
          aria-label="Final fitting summary"
          className="rounded-xl border border-[#15613B]/35 bg-white p-6 sm:p-7"
        >
          <h2 className="font-display text-xl font-semibold text-[#113022]">
            Final Summary
          </h2>
          <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#23362C] sm:text-base">
            {finalSummary
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line, idx) => (
                <p key={idx}>
                  <FormattedLine text={line} />
                </p>
              ))}
          </div>
        </section>
      )}

      {/* Action buttons: Change an answer, Start over, Finish */}
      <section
        aria-label="Fitting actions"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE3DE] bg-white px-6 py-5"
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onChangeAnswer}
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C8D2CB] bg-white px-5 py-2.5 text-sm font-semibold text-[#23362C] transition-colors duration-150 hover:bg-[#F1F4F1] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Change an answer</span>
          </button>

          <button
            type="button"
            onClick={onStartOver}
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C8D2CB] bg-white px-5 py-2.5 text-sm font-semibold text-[#23362C] transition-colors duration-150 hover:bg-[#F1F4F1] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Start over</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onFinish}
          disabled={isLoading || Boolean(finalSummary)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#15613B] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0F4C2D] disabled:cursor-not-allowed disabled:bg-[#7CA08C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>{finalSummary ? "Summary ready" : "Finish"}</span>
        </button>
      </section>

      {/* Follow-up chat box */}
      <section
        aria-label="Follow-up questions"
        className="rounded-xl border border-[#DDE3DE] bg-white p-6 sm:p-7"
      >
        <div className="border-b border-[#E6EBE7] pb-4">
          <h2 className="font-display text-xl font-semibold text-[#113022]">
            {recommendation?.hasAllFourSections
              ? "Ask a follow-up question"
              : "Fitting assistant conversation"}
          </h2>
          <p className="mt-1 text-sm text-[#52635A]">
            {recommendation?.hasAllFourSections
              ? "Ask about shaft alternatives, loft adjustments, or how models compare."
              : "Please answer the assistant's question below to complete your fitting."}
          </p>
        </div>

        <div className="mt-5 max-h-[420px] space-y-4 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isUser = msg.role === "user";

            if (msg.kind === "form-submit" || msg.kind === "form-update") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl rounded-lg bg-[#E9EFEA] px-4 py-2.5 text-sm font-medium text-[#113022]">
                    {msg.displayLabel ||
                      (msg.kind === "form-update"
                        ? "Updated fitting answers submitted"
                        : "Fitting answers submitted")}
                  </div>
                </div>
              );
            }

            if (msg.kind === "finish") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl rounded-lg bg-[#E9EFEA] px-4 py-2.5 text-sm font-medium text-[#113022]">
                    Requested final summary
                  </div>
                </div>
              );
            }

            if (isUser) {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl rounded-lg bg-[#15613B] px-4 py-3 text-sm leading-relaxed text-white">
                    {msg.text}
                  </div>
                </div>
              );
            }

            // AI reply: if it contains the full 4-section recommendation and we are already displaying the 4 cards above,
            // keep the chat message concise unless it's asking a question or answering follow-ups.
            const parsed = parseRecommendationResponse(msg.text);
            if (parsed.hasAllFourSections && recommendation?.hasAllFourSections) {
              const isLatestRecommendation =
                messages
                  .filter((m) => m.role === "model" && parseRecommendationResponse(m.text).hasAllFourSections)
                  .slice(-1)[0]?.id === msg.id;

              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-2xl rounded-lg border border-[#E1E7E2] bg-[#FAFBF9] px-4 py-3 text-sm leading-relaxed text-[#23362C]">
                    <p className="font-medium text-[#113022]">
                      {isLatestRecommendation
                        ? "Your driver recommendation is displayed in the four cards above."
                        : "Updated driver recommendation generated above."}
                    </p>
                    {parsed.postamble.length > 0 && (
                      <p className="mt-1.5 text-[#52635A]">
                        {parsed.postamble.join(" ")}
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-2xl space-y-2 rounded-lg border border-[#E1E7E2] bg-[#FAFBF9] px-4 py-3 text-sm leading-relaxed text-[#23362C]">
                  {msg.text
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, idx) => (
                      <p key={idx}>
                        <FormattedLine text={line} />
                      </p>
                    ))}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 rounded-lg border border-[#E1E7E2] bg-[#FAFBF9] px-4 py-3 text-sm font-medium text-[#113022]"
            >
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-[#15613B] border-t-transparent"
                aria-hidden="true"
              />
              <span>Building your recommendation…</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            {errorMessage}
          </div>
        )}

        <form
          onSubmit={handleFollowUpSubmit}
          className="mt-5 flex flex-col gap-3 border-t border-[#E6EBE7] pt-5 sm:flex-row sm:items-center"
        >
          <label htmlFor="follow-up-input" className="sr-only">
            Ask a follow-up question
          </label>
          <input
            id="follow-up-input"
            type="text"
            value={followUpText}
            onChange={(e) => setFollowUpText(e.target.value)}
            disabled={isLoading}
            placeholder="Ask a follow-up question about your driver setup..."
            className="min-h-[48px] flex-1 rounded-lg border border-[#C8D2CB] bg-white px-4 py-2.5 text-base text-[#14221B] placeholder:text-[#73847A] focus:border-[#15613B] focus:outline-2 focus:outline-offset-0 focus:outline-[#15613B]/25 disabled:bg-[#F1F4F1]"
          />
          <button
            type="submit"
            disabled={isLoading || !followUpText.trim()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#15613B] px-6 py-2.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#0F4C2D] disabled:cursor-not-allowed disabled:bg-[#B8C5BC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Send</span>
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>
  );
};
