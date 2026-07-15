import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EventRecord } from './models/event-record.model';

@Injectable()
export class EventRecordsStore {
  private records = new Map<string, EventRecord>();

  create(eventType: string, payload: Record<string, unknown>): EventRecord {
    const record: EventRecord = {
      id: randomUUID(),
      eventType,
      payload,
      createdAt: new Date().toISOString(),
    };
    this.records.set(record.id, record);
    return record;
  }

  find(id: string): EventRecord | undefined {
    return this.records.get(id);
  }
}
