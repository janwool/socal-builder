const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export async function apiGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      next: { revalidate: 5 }
    });

    if (!response.ok) {
      return fallback;
    }

    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export async function apiPost<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`POST ${path} failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function apiPut<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: "PUT",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`PUT ${path} failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function apiPatch<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: "PATCH",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`PATCH ${path} failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export interface MatrixRow {
  id: string;
  name: string;
  theme: string;
  language: string;
}

export interface PersonaRow {
  id: string;
  matrixId: string | null;
  name: string;
  roleDescription: string;
  identityBoundary: string;
  voiceProfile: string;
  interests: string[];
  avoidTopics: string[];
  stableOpinions: string[];
}

export interface AccountRow {
  id: string;
  personaId: string;
  matrixId: string | null;
  platform: string;
  handle: string;
  automationLevel: string;
  riskLevel: string;
  healthStatus: string;
}

export interface ReviewTaskRow {
  id: string;
  platform: string;
  actionType: string;
  riskScore: number;
  status: string;
  reasons?: string[];
}

export interface ExecutionJobRow {
  id: string;
  platform: string;
  actionType: string;
  status: string;
  retryCount: number;
  auditReason?: string;
}

export interface RiskEventRow {
  id: string;
  platform: string | null;
  eventType: string;
  severity: string;
  message: string;
}
