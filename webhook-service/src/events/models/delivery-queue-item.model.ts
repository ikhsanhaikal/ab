export const DELIVERY_STATUSES = ['pending', 'delivered', 'failed', 'exhausted'] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export interface DeliveryQueueItem {
  id: string;
  eventId: string;
  eventType: string;
  payload: Record<string, unknown>;
  url: string;
  status: DeliveryStatus;

  attemptCount: number;
  maxAttempts: number;
  nextRetryAt: string | null;
  lastAttemptAt: string | null;
  lastError: string | null;
  lastHttpStatus: number | null;

  createdAt: string;
  updatedAt: string;
}
