import type { UserProfile, MatchReason } from "../types";

export function computeCompatibility(a: UserProfile, b: UserProfile): { score: number; reasons: MatchReason[] } {
  const reasons: MatchReason[] = [];
  let score = 0;

  if (a.learningGoal === b.learningGoal) {
    score += 40;
    reasons.push({ label: "Same learning goal", points: 40 });
  }
  if (a.englishLevel === b.englishLevel) {
    score += 25;
    reasons.push({ label: "Same English level", points: 25 });
  }
  if (a.preferredTime === b.preferredTime) {
    score += 20;
    reasons.push({ label: "Same practice time", points: 20 });
  }
  if (a.country === b.country) {
    score += 10;
    reasons.push({ label: "Same country", points: 10 });
  }
  if (a.nativeLanguage.trim().toLowerCase() === b.nativeLanguage.trim().toLowerCase()) {
    score += 5;
    reasons.push({ label: "Same native language", points: 5 });
  }

  return { score, reasons };
}
