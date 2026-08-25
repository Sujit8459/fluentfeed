import type {
  UserProfile,
  ProfileInput,
  MatchResult,
  Connection,
  PartnerFilters,
  ApiError,
  PracticeSession,
} from "../types";

const BASE = "/api";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    let body: ApiError;

    try {
      body = await res.json();
    } catch {
      body = {
        error: "unknown_error",
        message: `Request failed with status ${res.status}`,
      };
    }

    throw new ApiRequestError(res.status, body);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export class ApiRequestError extends Error {
  status: number;
  body: ApiError;

  constructor(status: number, body: ApiError) {
    super(body.message);
    this.status = status;
    this.body = body;
  }
}

function buildQuery(params: object): string {
  const entries = Object.entries(params).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === "string" &&
      entry[1] !== ""
  );

  if (entries.length === 0) return "";

  return `?${new URLSearchParams(entries).toString()}`;
}

export const api = {
  createProfile: (data: ProfileInput) =>
    request<UserProfile>("/profile", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getProfile: (id: string) =>
    request<UserProfile>(`/profile/${id}`),

  updateProfile: (
    id: string,
    data: Partial<ProfileInput>
  ) =>
    request<UserProfile>(`/profile/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  listUsers: (
    filters: PartnerFilters & { excludeId?: string } = {}
  ) =>
    request<UserProfile[]>(
      `/users${buildQuery(filters)}`
    ),

  getMatches: (
    userId: string,
    filters: PartnerFilters = {}
  ) =>
    request<MatchResult[]>(
      `/matches/${userId}${buildQuery(filters)}`
    ),

  sendConnection: (
    senderId: string,
    receiverId: string
  ) =>
    request<Connection>("/connections", {
      method: "POST",
      body: JSON.stringify({
        senderId,
        receiverId,
      }),
    }),

  getConnections: (userId: string) =>
    request<{
      incoming: Connection[];
      outgoing: Connection[];
      connected: Connection[];
    }>(`/connections/${userId}`),

  respondToConnection: (
    id: string,
    status: "accepted" | "rejected"
  ) =>
    request<Connection>(`/connections/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  getPracticeSession: (
    connectionId: string,
    userId: string
  ) =>
    request<PracticeSession>(
      `/practice/${connectionId}?userId=${encodeURIComponent(
        userId
      )}`
    ),

  startPractice: (
    connectionId: string,
    userId: string
  ) =>
    request<PracticeSession>(
      `/practice/${connectionId}/start`,
      {
        method: "POST",
        body: JSON.stringify({ userId }),
      }
    ),

  endPractice: (
    connectionId: string,
    sessionId: string,
    userId: string
  ) =>
    request<PracticeSession>(
      `/practice/${connectionId}/end`,
      {
        method: "POST",
        body: JSON.stringify({ userId, sessionId }),
      }
    ),
};
