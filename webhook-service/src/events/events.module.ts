import { Module } from '@nestjs/common';
import { EventsController, DeliveriesController } from './events.controller';
import { EventsService } from './events.service';
import { SubscriptionsStore } from './subscriptions.store';
import { EventRecordsStore } from './event-records.store';
import { DeliveriesStore } from './deliveries.store';
import { DeliveryWorkerService } from './delivery-worker.service';

@Module({
  controllers: [EventsController, DeliveriesController],
  providers: [
    EventsService,
    SubscriptionsStore,
    EventRecordsStore,
    DeliveriesStore,
    DeliveryWorkerService,
  ],
})
export class EventsModule {}
