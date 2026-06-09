export const ALLOWED_STATUS_TRANSITIONS: Record<string, string[]> = {
  OPEN: ["TRIAGE", "IN_PROGRESS", "CANCELED"],
  TRIAGE: ["IN_PROGRESS", "WAITING", "CANCELED"],
  IN_PROGRESS: ["WAITING", "RESOLVED", "CANCELED"],
  WAITING: ["TRIAGE", "IN_PROGRESS", "RESOLVED", "CANCELED"],
  RESOLVED: ["IN_PROGRESS", "CLOSED"],
  CLOSED: [],
  CANCELED: [],
};

export const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export type TicketStatus = keyof typeof ALLOWED_STATUS_TRANSITIONS;
export type TicketPriority = (typeof VALID_PRIORITIES)[number];

export function canTransitionStatus(
  from: string,
  to: string,
): boolean {
  const allowed = ALLOWED_STATUS_TRANSITIONS[from];
  return allowed ? allowed.includes(to) : false;
}
