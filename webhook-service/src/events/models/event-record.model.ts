export interface EventRecord {
  id: string;
  eventType: string;
  payload: Record<string, unknown>;
  createdAt: string;
}
