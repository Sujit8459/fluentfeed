export interface MatchableUser {
  id: string;
  learning_goal: string;
  english_level: string;
  preferred_time: string;
  country: string;
  native_language: string;
}

export interface MatchReason {
  label: string;
  points: number;
}

export interface ScoredMatch<T extends MatchableUser> {
  user: T;
  score: number;
  reasons: MatchReason[];
}

const WEIGHTS = {
  learningGoal: 40,
  englishLevel: 25,
  preferredTime: 20,
  country: 10,
  nativeLanguage: 5,
} as const;

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function scoreMatch<T extends MatchableUser>(current: MatchableUser, candidate: T): ScoredMatch<T> {
  const reasons: MatchReason[] = [];
  let score = 0;

  if (normalize(current.learning_goal) === normalize(candidate.learning_goal)) {
    score += WEIGHTS.learningGoal;
    reasons.push({ label: "Same learning goal", points: WEIGHTS.learningGoal });
  }
  if (normalize(current.english_level) === normalize(candidate.english_level)) {
    score += WEIGHTS.englishLevel;
    reasons.push({ label: "Same English level", points: WEIGHTS.englishLevel });
  }
  if (normalize(current.preferred_time) === normalize(candidate.preferred_time)) {
    score += WEIGHTS.preferredTime;
    reasons.push({ label: "Same practice time", points: WEIGHTS.preferredTime });
  }
  if (normalize(current.country) === normalize(candidate.country)) {
    score += WEIGHTS.country;
    reasons.push({ label: "Same country", points: WEIGHTS.country });
  }
  if (normalize(current.native_language) === normalize(candidate.native_language)) {
    score += WEIGHTS.nativeLanguage;
    reasons.push({ label: "Same native language", points: WEIGHTS.nativeLanguage });
  }

  return { user: candidate, score, reasons };
}

export function rankMatches<T extends MatchableUser>(
  current: MatchableUser,
  candidates: T[],
  limit = 5
): ScoredMatch<T>[] {
  return candidates
    .filter((c) => c.id !== current.id)
    .map((c) => scoreMatch(current, c))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
