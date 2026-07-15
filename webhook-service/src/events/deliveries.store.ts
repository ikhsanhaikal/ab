import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DeliveryQueueItem, DeliveryStatus } from './models/delivery-queue-item.model';
import { MAX_ATTEMPTS } from './backoff';

@Injectable()
export class DeliveriesStore {
  private items = new Map<string, DeliveryQueueItem>();

  create(
    eventId: string,
    eventType: string,
    payload: Record<string, unknown>,
    url: string,
  ): DeliveryQueueItem {
    const now = new Date().toISOString();
    const item: DeliveryQueueItem = {
      id: randomUUID(),
      eventId,
      eventType,
      payload,
      url,
      status: 'pending',
      attemptCount: 0,
      maxAttempts: MAX_ATTEMPTS,
      nextRetryAt: now,
      lastAttemptAt: null,
      lastError: null,
      lastHttpStatus: null,
      createdAt: now,
      updatedAt: now,
    };
    this.items.set(item.id, item);
    return item;
  }

  find(id: string): DeliveryQueueItem | undefined {
    return this.items.get(id);
  }

  findDue(now: Date = new Date()): DeliveryQueueItem[] {
    return [...this.items.values()].filter(
      (item) =>
        (item.status === 'pending' || item.status === 'failed') &&
        item.nextRetryAt !== null &&
        new Date(item.nextRetryAt) <= now,
    );
  }

  all(filter?: { status?: DeliveryStatus; eventType?: string }): DeliveryQueueItem[] {
    let list = [...this.items.values()];
    if (filter?.status) list = list.filter((i) => i.status === filter.status);
    if (filter?.eventType) list = list.filter((i) => i.eventType === filter.eventType);
    return list;
  }

  save(item: DeliveryQueueItem): void {
    item.updatedAt = new Date().toISOString();
    this.items.set(item.id, item);
  }
}
