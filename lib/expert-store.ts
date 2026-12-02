import {
  adminExperts,
  consultRequests,
  type AdminExpert,
  type ConsultRequest,
  type ConsultationStatus,
} from "@/data/admin";

const EXPERTS_KEY = "kb-admin-experts";
const REQUESTS_KEY = "kb-consult-requests";

let cachedRequests: ConsultRequest[] | null = null;

function readArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function readExperts(): AdminExpert[] {
  const stored = readArray<AdminExpert>(EXPERTS_KEY);
  return stored.length > 0 ? stored : adminExperts;
}

export function saveExperts(experts: AdminExpert[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(EXPERTS_KEY, JSON.stringify(experts));
  } catch {}
}

export function approvedExperts(): AdminExpert[] {
  return readExperts().filter((expert) => expert.status === "Verified");
}

export function readConsultRequests(): ConsultRequest[] {
  const stored = readArray<ConsultRequest>(REQUESTS_KEY);
  if (stored.length > 0) {
    cachedRequests = stored;
    return stored;
  }
  return cachedRequests ?? consultRequests;
}

export function saveConsultRequests(requests: ConsultRequest[]) {
  cachedRequests = requests;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  } catch {}
}

export function addConsultRequest(request: ConsultRequest) {
  saveConsultRequests([request, ...readConsultRequests()]);
}

export function updateConsultRequestStatus(
  id: number,
  status: ConsultationStatus,
) {
  saveConsultRequests(
    readConsultRequests().map((request) =>
      request.id === id ? { ...request, status } : request,
    ),
  );
}
