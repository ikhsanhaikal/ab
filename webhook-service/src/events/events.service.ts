import { Injectable, Logger } from '@nestjs/common';
import { SubscriptionsStore } from './subscriptions.store';
import { RegisterSubscriptionDto } from './dto/register-subscription.dto';
import { UnsubscribeDto } from './dto/unsubscribe.dto';
import { PublishEventDto } from './dto/publish-event.dto';
import { Subscription } from './models/subscription.model';

export interface RegisterResult {
  registered: Subscription[];
  skipped: string[];
}

export interface PublishResultItem {
  url: string;
  status: 'delivered' | 'failed';
  httpStatus?: number;
  error?: string;
}

export interface PublishResult {
  eventType: string;
  matchedSubscriptions: number;
  results: PublishResultItem[];
}

const DELIVERY_TIMEOUT_MS = 5000;

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly store: SubscriptionsStore) {}

  register(dto: RegisterSubscriptionDto): RegisterResult {
    const registered: Subscription[] = [];
    const skipped: string[] = [];

    for (const eventType of dto.events) {
      const { subscription, isNew } = this.store.add(dto.url, eventType);
      if (isNew) {
        registered.push(subscription);
      } else {
        skipped.push(eventType);
      }
    }

    return { registered, skipped };
  }

  unsubscribe(dto: UnsubscribeDto): { removed: number } {
    if (!dto.events || dto.events.length === 0) {
      return { removed: this.store.removeAllForUrl(dto.url) };
    }

    let removed = 0;
    for (const eventType of dto.events) {
      if (this.store.remove(dto.url, eventType)) {
        removed++;
      }
    }
    return { removed };
  }

  async publish(dto: PublishEventDto): Promise<PublishResult> {
    const subscribers = this.store.findByEventType(dto.eventType);

    const results = await Promise.all(
      subscribers.map((sub) => this.deliver(sub, dto)),
    );

    return {
      eventType: dto.eventType,
      matchedSubscriptions: subscribers.length,
      results,
    };
  }

  private async deliver(
    sub: Subscription,
    dto: PublishEventDto,
  ): Promise<PublishResultItem> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DELIVERY_TIMEOUT_MS);

    try {
      const res = await fetch(sub.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          eventType: dto.eventType,
          payload: dto.payload,
        }),
        signal: controller.signal,
      });

      if (res.ok) {
        return { url: sub.url, status: 'delivered', httpStatus: res.status };
      }
      return { url: sub.url, status: 'failed', httpStatus: res.status };
    } catch (err) {
      this.logger.warn(`Delivery to ${sub.url} failed: ${err.message}`);
      return { url: sub.url, status: 'failed', error: err.message };
    } finally {
      clearTimeout(timeout);
    }
  }

  list(): Subscription[] {
    return this.store.all();
  }
}
