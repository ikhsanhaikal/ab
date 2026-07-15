import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Subscription } from './models/subscription.model';

function key(url: string, eventType: string): string {
  return `${url}::${eventType}`;
}

@Injectable()
export class SubscriptionsStore {
  private byKey = new Map<string, Subscription>();
  private byEventType = new Map<string, Set<string>>(); // eventType -> set of keys

  add(url: string, eventType: string): { subscription: Subscription; isNew: boolean } {
    const k = key(url, eventType);
    const existing = this.byKey.get(k);
    if (existing) {
      return { subscription: existing, isNew: false };
    }

    const subscription: Subscription = {
      id: randomUUID(),
      url,
      eventType,
      createdAt: new Date().toISOString(),
    };
    this.byKey.set(k, subscription);

    if (!this.byEventType.has(eventType)) {
      this.byEventType.set(eventType, new Set());
    }
    this.byEventType.get(eventType).add(k);

    return { subscription, isNew: true };
  }

  findByEventType(eventType: string): Subscription[] {
    const keys = this.byEventType.get(eventType);
    if (!keys) return [];
    return [...keys].map((k) => this.byKey.get(k)).filter(Boolean);
  }

  remove(url: string, eventType: string): boolean {
    const k = key(url, eventType);
    if (!this.byKey.has(k)) return false;
    this.byKey.delete(k);
    this.byEventType.get(eventType)?.delete(k);
    return true;
  }

  removeAllForUrl(url: string): number {
    let removed = 0;
    for (const sub of this.byKey.values()) {
      if (sub.url === url) {
        this.remove(sub.url, sub.eventType);
        removed++;
      }
    }
    return removed;
  }

  all(): Subscription[] {
    return [...this.byKey.values()];
  }
}
