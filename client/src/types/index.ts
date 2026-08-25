export type EnglishLevel =
  | "Beginner"
  | "Intermediate"
  | "Advanced";

export type LearningGoal =
  | "IELTS"
  | "TOEFL"
  | "Job Interview"
  | "Daily Communication"
  | "Business English";

export type PracticeTime =
  | "Morning"
  | "Afternoon"
  | "Evening"
  | "Night";

export type ConnectionStatus =
  | "pending"
  | "accepted"
  | "rejected";

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  englishLevel: EnglishLevel;
  learningGoal: LearningGoal;
  nativeLanguage: string;
  country: string;
  preferredTime: PracticeTime;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export type ProfileInput = Omit<
  UserProfile,
  "id" | "createdAt" | "updatedAt"
>;

export interface MatchReason {
  label: string;
  points: number;
}

export interface MatchResult {
  user: UserProfile;
  score: number;
  reasons: MatchReason[];
}

export interface Connection {
  id: string;
  senderId: string;
  receiverId: string;
  status: ConnectionStatus;
  createdAt: string;
  updatedAt: string;
  sender?: UserProfile;
  receiver?: UserProfile;
}

export interface PartnerFilters {
  englishLevel?: EnglishLevel | "";
  learningGoal?: LearningGoal | "";
  country?: string;
  preferredTime?: PracticeTime | "";
}

export interface PracticeSession {
  id: string;
  connectionId: string;
  topic: string;
  status:
    | "ready"
    | "waiting"
    | "active"
    | "ended"
    | "expired"
    | "cancelled";
  initiatorId: string | null;
  senderStarted: boolean;
  receiverStarted: boolean;
  youStarted: boolean;
  partnerStarted: boolean;
  waitingExpiresAt: string | null;
  startedAt: string | null;
  endsAt: string | null;
}

export interface ApiError {
  error: string;
  message: string;
  details?: unknown;
}
