import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { SubscriptionsStore } from './subscriptions.store';

@Module({
  controllers: [EventsController],
  providers: [EventsService, SubscriptionsStore],
})
export class EventsModule {}
