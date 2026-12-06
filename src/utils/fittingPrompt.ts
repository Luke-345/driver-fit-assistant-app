import type { FittingFormState } from "../types/fitting";

export function isValidPositiveNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const num = Number(trimmed);
  return Number.isFinite(num) && num > 0;
}

export function isQuestionAnswered(
  stepIndex: number,
  form: FittingFormState
): boolean {
  switch (stepIndex) {
    case 0:
      return form.handedness !== "";
    case 1:
      return form.handicap !== "";
    case 2:
      return form.unknownSwingSpeed
        ? isValidPositiveNumber(form.carryDistanceYards)
        : isValidPositiveNumber(form.swingSpeedMph);
    case 3:
      return form.ballFlight !== "";
    case 4:
      return form.usualMiss !== "";
    case 5:
      return isValidPositiveNumber(form.budgetCad);
    default:
      return false;
  }
}

export function countAnsweredRequired(form: FittingFormState): number {
  let count = 0;
  for (let i = 0; i < 6; i++) {
    if (isQuestionAnswered(i, form)) {
      count += 1;
    }
  }
  return count;
}

export function buildFittingSubmissionMessage(
  form: FittingFormState,
  options: { skipOptional?: boolean; isUpdate?: boolean } = {}
): string {
  const { skipOptional = false, isUpdate = false } = options;

  const lines: string[] = [
    "The golfer has already answered all six required questions using the app's form, and has either answered or skipped the optional launch-monitor questions. Do not introduce yourself or ask these questions again. Check the answers using your instructions, then give the recommendation.",
  ];

  if (isUpdate) {
    lines.push(
      "",
      "Note: The golfer has changed one or more answers from their earlier submission. Please update their profile, recheck all required information, provide an updated recommendation in the exact four-heading format, and clearly explain which specifications changed and why."
    );
  }

  lines.push(
    "",
    "Golfer Answers:",
    `1. Handedness: ${form.handedness}`,
    `2. Skill level or handicap: ${form.handicap}`
  );

  if (form.unknownSwingSpeed) {
    lines.push(
      `3. Driver swing speed: I don't know my swing speed. Typical driver carry distance: ${form.carryDistanceYards.trim()} yards.`
    );
  } else {
    lines.push(`3. Driver swing speed: ${form.swingSpeedMph.trim()} mph`);
  }

  lines.push(
    `4. Usual ball flight: ${form.ballFlight}`,
    `5. Usual miss: ${form.usualMiss}`,
    `6. Budget for a new driver: $${form.budgetCad.trim()} CAD`
  );

  const hasBallSpeed = !skipOptional && isValidPositiveNumber(form.ballSpeedMph);
  const hasLaunchAngle =
    !skipOptional && form.launchAngleDeg.trim() !== "" && Number.isFinite(Number(form.launchAngleDeg));
  const hasSpinRate = !skipOptional && isValidPositiveNumber(form.spinRateRpm);

  if (hasBallSpeed || hasLaunchAngle || hasSpinRate) {
    lines.push("Optional launch-monitor numbers:");
    lines.push(
      `- Ball speed: ${hasBallSpeed ? `${form.ballSpeedMph.trim()} mph` : "Not provided"}`
    );
    lines.push(
      `- Launch angle: ${hasLaunchAngle ? `${form.launchAngleDeg.trim()} degrees` : "Not provided"}`
    );
    lines.push(
      `- Spin rate: ${hasSpinRate ? `${form.spinRateRpm.trim()} rpm` : "Not provided"}`
    );
  } else {
    lines.push("Optional launch-monitor numbers: Skipped");
  }

  if (form.additionalNotes.trim()) {
    lines.push(
      `Anything else we should know?: ${form.additionalNotes.trim()}`
    );
  }

  return lines.join("\n");
}
