import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { RegisterSubscriptionDto } from './dto/register-subscription.dto';
import { UnsubscribeDto } from './dto/unsubscribe.dto';
import { PublishEventDto } from './dto/publish-event.dto';
import { DeliveryStatus } from './models/delivery-queue-item.model';

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Register a url for one or more event types' })
  register(@Body() dto: RegisterSubscriptionDto) {
    return this.eventsService.register(dto);
  }

  @Delete()
  @ApiOperation({ summary: 'Unsubscribe a url from one, some, or all event types' })
  unsubscribe(@Body() dto: UnsubscribeDto) {
    return this.eventsService.unsubscribe(dto);
  }

  @Post('publish')
  @ApiOperation({
    summary: 'Simulate an event firing — queues a delivery per subscriber, worker sends them async',
  })
  publish(@Body() dto: PublishEventDto) {
    return this.eventsService.publish(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all current subscriptions' })
  list() {
    return this.eventsService.list();
  }
}

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List delivery attempts, optionally filtered by status/eventType' })
  list(@Query('status') status?: DeliveryStatus, @Query('eventType') eventType?: string) {
    return this.eventsService.listDeliveries({ status, eventType });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one delivery record, including attempt history fields' })
  get(@Param('id') id: string) {
    return this.eventsService.getDelivery(id);
  }

  @Post(':id/resend')
  @ApiOperation({ summary: 'Manually re-arm an exhausted (or still-failing) delivery for another push attempt' })
  resend(@Param('id') id: string) {
    return this.eventsService.resendDelivery(id);
  }
}
