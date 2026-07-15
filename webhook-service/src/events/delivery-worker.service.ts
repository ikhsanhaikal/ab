import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DeliveriesStore } from './deliveries.store';
import { computeBackoffMs } from './backoff';
import { DeliveryQueueItem } from './models/delivery-queue-item.model';

const POLL_INTERVAL_MS = 1000;
const DELIVERY_TIMEOUT_MS = 5000;

@Injectable()
export class DeliveryWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DeliveryWorkerService.name);
  private timer: NodeJS.Timeout;

  constructor(private readonly deliveries: DeliveriesStore) {}

  onModuleInit() {
    this.timer = setInterval(() => this.tick(), POLL_INTERVAL_MS);
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  private async tick() {
    const due = this.deliveries.findDue();
    await Promise.all(due.map((item) => this.attempt(item)));
  }

  private async attempt(item: DeliveryQueueItem) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DELIVERY_TIMEOUT_MS);

    item.attemptCount++;
    item.lastAttemptAt = new Date().toISOString();

    try {
      const res = await fetch(item.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ eventType: item.eventType, payload: item.payload }),
        signal: controller.signal,
      });

      item.lastHttpStatus = res.status;

      if (res.ok) {
        item.status = 'delivered';
        item.nextRetryAt = null;
        item.lastError = null;
        this.logger.log(`Delivered ${item.eventType} -> ${item.url}`);
      } else {
        this.scheduleRetryOrExhaust(item, `HTTP ${res.status}`);
      }
    } catch (err) {
      item.lastHttpStatus = null;
      this.scheduleRetryOrExhaust(item, err.message);
    } finally {
      clearTimeout(timeout);
      this.deliveries.save(item);
    }
  }

  private scheduleRetryOrExhaust(item: DeliveryQueueItem, error: string) {
    item.lastError = error;

    if (item.attemptCount >= item.maxAttempts) {
      item.status = 'exhausted';
      item.nextRetryAt = null;
      this.logger.warn(
        `Exhausted retries for ${item.eventType} -> ${item.url}: ${error}`,
      );
      return;
    }

    item.status = 'failed';
    const delayMs = computeBackoffMs(item.attemptCount);
    item.nextRetryAt = new Date(Date.now() + delayMs).toISOString();
    this.logger.warn(
      `Delivery failed for ${item.eventType} -> ${item.url} (attempt ${item.attemptCount}/${item.maxAttempts}): ${error}. Retrying in ${delayMs}ms`,
    );
  }
}
