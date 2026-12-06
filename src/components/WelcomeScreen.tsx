import React, { useState } from "react";
import { ArrowRight } from "lucide-react";

interface WelcomeScreenProps {
  onStart: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <section className="mx-auto max-w-5xl">
      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#DDE3DE] bg-white lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="space-y-6">
            <p className="text-sm font-medium text-[#15613B]">
              Driver Fitting Guide · Setup &amp; Shortlist
            </p>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#113022] [text-wrap:balance] sm:text-4xl lg:text-5xl">
              Driver Fit Assistant
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#36473E] sm:text-lg">
              Answer six quick questions about your swing, ball flight, and
              budget to receive a tailored starting driver setup, shaft pairing,
              and model shortlist.
            </p>

            <div className="border-t border-[#E6EBE7] pt-5">
              <p className="text-sm leading-relaxed text-[#52635A]">
                Note: This recommendation is a starting point for testing clubs
                in a golf shop and is not a replacement for an in-person
                professional fitting.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-2">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#15613B] px-7 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#0F4C2D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start fitting</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative min-h-[260px] bg-[#113022] lg:col-span-5 lg:min-h-[420px]">
          {!imageError ? (
            <img
              src="/src/assets/images/golf_driver_studio_1796516690291.jpg"
              alt="Modern carbon-crown golf driver beside a golf ball on a wooden tee"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#113022] p-8 text-center text-white/90">
              <svg
                className="mb-4 h-12 w-12 text-[#8BB99E]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v18m0-18l7 4-7 4"
                />
                <circle cx="12" cy="19" r="2" />
              </svg>
              <p className="font-display text-lg font-semibold">
                Driver Setup &amp; Model Match
              </p>
              <p className="mt-1 text-sm text-white/70">
                Loft · Head Type · Shaft Flex &amp; Weight
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
