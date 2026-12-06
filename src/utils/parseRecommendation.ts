import type { ParsedRecommendation } from "../types/fitting";

type SectionKey =
  | "gameProfile"
  | "recommendedSetup"
  | "suitedDriverList"
  | "whatToTest";

const HEADING_MAP: Record<string, SectionKey> = {
  "game profile": "gameProfile",
  "recommended setup": "recommendedSetup",
  "suited driver list": "suitedDriverList",
  "what to test": "whatToTest",
};

function cleanLine(raw: string): string {
  return raw
    .trim()
    .replace(/^[-*•]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .trim();
}

export function parseRecommendationResponse(
  markdown: string
): ParsedRecommendation {
  const result: ParsedRecommendation = {
    hasAllFourSections: false,
    preamble: [],
    gameProfile: [],
    recommendedSetup: [],
    suitedDriverList: [],
    whatToTest: [],
    postamble: [],
  };

  const lines = markdown.split(/\r?\n/);
  let currentSection: SectionKey | null = null;
  let seenWhatToTest = false;
  let inPostamble = false;

  const headingRegex =
    /^(?:#{1,6}\s*|[-*•]\s+|\d+[.)]\s+)?(?:\*\*)?(Game profile|Recommended setup|Suited driver list|What to test)(?:\*\*)?\s*:?\s*(.*)$/i;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      continue;
    }

    const match = trimmed.match(headingRegex);
    if (match) {
      const normalizedKey = match[1].toLowerCase();
      const target = HEADING_MAP[normalizedKey];
      if (target) {
        currentSection = target;
        inPostamble = false;
        if (target === "whatToTest") {
          seenWhatToTest = true;
        }
        const trailingText = match[2]?.trim();
        if (trailingText) {
          const cleaned = cleanLine(trailingText);
          if (cleaned) {
            result[target].push(cleaned);
          }
        }
        continue;
      }
    }

    // Detect if the AI has moved into its step-8 closing prompt after "What to test"
    if (
      seenWhatToTest &&
      currentSection === "whatToTest" &&
      /^(what would you like|would you like to|let me know if|next steps|feel free to ask|you can ask)/i.test(
        cleanLine(trimmed)
      )
    ) {
      inPostamble = true;
    }

    if (inPostamble) {
      result.postamble.push(cleanLine(trimmed));
    } else if (currentSection) {
      const cleaned = cleanLine(trimmed);
      if (cleaned) {
        result[currentSection].push(cleaned);
      }
    } else {
      result.preamble.push(cleanLine(trimmed));
    }
  }

  result.hasAllFourSections =
    result.gameProfile.length > 0 &&
    result.recommendedSetup.length > 0 &&
    result.suitedDriverList.length > 0 &&
    result.whatToTest.length > 0;

  return result;
}
