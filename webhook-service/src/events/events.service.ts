import { Injectable, NotFoundException } from '@nestjs/common';
import { SubscriptionsStore } from './subscriptions.store';
import { EventRecordsStore } from './event-records.store';
import { DeliveriesStore } from './deliveries.store';
import { RegisterSubscriptionDto } from './dto/register-subscription.dto';
import { UnsubscribeDto } from './dto/unsubscribe.dto';
import { PublishEventDto } from './dto/publish-event.dto';
import { Subscription } from './models/subscription.model';
import { DeliveryQueueItem, DeliveryStatus } from './models/delivery-queue-item.model';

export interface RegisterResult {
  registered: Subscription[];
  skipped: string[];
}

export interface PublishResult {
  eventId: string;
  eventType: string;
  queuedDeliveries: number;
}

@Injectable()
export class EventsService {
  constructor(
    private readonly subscriptions: SubscriptionsStore,
    private readonly eventRecords: EventRecordsStore,
    private readonly deliveries: DeliveriesStore,
  ) {}

  register(dto: RegisterSubscriptionDto): RegisterResult {
    const registered: Subscription[] = [];
    const skipped: string[] = [];

    for (const eventType of dto.events) {
      const { subscription, isNew } = this.subscriptions.add(dto.url, eventType);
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
      return { removed: this.subscriptions.removeAllForUrl(dto.url) };
    }

    let removed = 0;
    for (const eventType of dto.events) {
      if (this.subscriptions.remove(dto.url, eventType)) {
        removed++;
      }
    }
    return { removed };
  }

  publish(dto: PublishEventDto): PublishResult {
    const event = this.eventRecords.create(dto.eventType, dto.payload);
    const subscribers = this.subscriptions.findByEventType(dto.eventType);

    for (const sub of subscribers) {
      this.deliveries.create(event.id, event.eventType, event.payload, sub.url);
    }

    return {
      eventId: event.id,
      eventType: event.eventType,
      queuedDeliveries: subscribers.length,
    };
  }

  list(): Subscription[] {
    return this.subscriptions.all();
  }

  listDeliveries(filter?: { status?: DeliveryStatus; eventType?: string }): DeliveryQueueItem[] {
    return this.deliveries.all(filter);
  }

  getDelivery(id: string): DeliveryQueueItem {
    const item = this.deliveries.find(id);
    if (!item) throw new NotFoundException(`Delivery ${id} not found`);
    return item;
  }

  resendDelivery(id: string): DeliveryQueueItem {
    const item = this.getDelivery(id);
    item.status = 'pending';
    item.attemptCount = 0;
    item.nextRetryAt = new Date().toISOString();
    item.lastError = null;
    this.deliveries.save(item);
    return item;
  }
}
