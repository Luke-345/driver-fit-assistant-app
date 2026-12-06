export type HandednessOption = "" | "Right-handed" | "Left-handed";

export type HandicapOption =
  | ""
  | "No handicap"
  | "0–5"
  | "6–10"
  | "11–15"
  | "16–20"
  | "21+";

export type BallFlightOption = "" | "Low" | "Medium" | "High" | "Not sure";

export type UsualMissOption =
  | ""
  | "Slice"
  | "Hook"
  | "Both directions"
  | "Mostly straight"
  | "Not sure";

export interface FittingFormState {
  handedness: HandednessOption;
  handicap: HandicapOption;
  unknownSwingSpeed: boolean;
  swingSpeedMph: string;
  carryDistanceYards: string;
  ballFlight: BallFlightOption;
  usualMiss: UsualMissOption;
  budgetCad: string;
  additionalNotes: string;
  ballSpeedMph: string;
  launchAngleDeg: string;
  spinRateRpm: string;
}

export const INITIAL_FORM_STATE: FittingFormState = {
  handedness: "",
  handicap: "",
  unknownSwingSpeed: false,
  swingSpeedMph: "",
  carryDistanceYards: "",
  ballFlight: "",
  usualMiss: "",
  budgetCad: "",
  additionalNotes: "",
  ballSpeedMph: "",
  launchAngleDeg: "",
  spinRateRpm: "",
};

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  displayLabel?: string;
  kind?: "form-submit" | "form-update" | "follow-up" | "finish" | "ai-reply";
}

export interface ParsedRecommendation {
  hasAllFourSections: boolean;
  preamble: string[];
  gameProfile: string[];
  recommendedSetup: string[];
  suitedDriverList: string[];
  whatToTest: string[];
  postamble: string[];
}
