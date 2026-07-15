export type DeliveryStatus = 'pending' | 'delivered' | 'failed' | 'exhausted';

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
