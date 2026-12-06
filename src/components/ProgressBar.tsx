import React from "react";

interface ProgressBarProps {
  answeredCount: number;
  totalRequired: number;
  stepLabel: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  answeredCount,
  totalRequired,
  stepLabel,
}) => {
  const clamped = Math.min(Math.max(answeredCount, 0), totalRequired);
  const percentage = Math.round((clamped / totalRequired) * 100);

  return (
    <div className="mb-6 space-y-2.5">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="font-medium text-[#113022]">{stepLabel}</span>
        <span className="font-mono text-xs text-[#52635A] tabular-nums sm:text-sm">
          {clamped} of {totalRequired} required questions answered
        </span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-[#E1E7E2]"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={totalRequired}
        aria-label={`${clamped} of ${totalRequired} required questions answered`}
      >
        <div
          className="h-full rounded-full bg-[#15613B] transition-all duration-200 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
