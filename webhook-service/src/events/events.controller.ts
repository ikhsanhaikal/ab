import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { RegisterSubscriptionDto } from './dto/register-subscription.dto';
import { UnsubscribeDto } from './dto/unsubscribe.dto';
import { PublishEventDto } from './dto/publish-event.dto';
import { ListDeliveriesQueryDto } from './dto/list-deliveries.dto';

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

const DELIVERY_EXAMPLE = {
  id: '92487559-dad9-440d-9bc1-2cf3e9983cad',
  eventId: 'd02603d2-ceff-4797-bbc7-18eb2a051483',
  eventType: 'order.paid',
  payload: { orderId: '123', amount: 42 },
  url: 'http://127.0.0.1:4000/webhook',
  status: 'exhausted',
  attemptCount: 5,
  maxAttempts: 5,
  nextRetryAt: null,
  lastAttemptAt: '2026-07-15T14:20:29.996Z',
  lastError: 'fetch failed',
  lastHttpStatus: null,
  createdAt: '2026-07-15T14:19:53.159Z',
  updatedAt: '2026-07-15T14:20:30.001Z',
};

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List delivery attempts, optionally filtered by status/eventType' })
  @ApiResponse({
    status: 200,
    description: 'Array of delivery records',
    schema: { type: 'array', items: { example: DELIVERY_EXAMPLE } },
  })
  list(@Query() query: ListDeliveriesQueryDto) {
    return this.eventsService.listDeliveries(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one delivery record, including attempt history fields' })
  @ApiParam({ name: 'id', example: DELIVERY_EXAMPLE.id })
  @ApiResponse({ status: 200, schema: { example: DELIVERY_EXAMPLE } })
  get(@Param('id') id: string) {
    return this.eventsService.getDelivery(id);
  }

  @Post(':id/resend')
  @ApiOperation({
    summary: 'Manually re-arm an exhausted (or still-failing) delivery for another push attempt',
  })
  @ApiParam({ name: 'id', example: DELIVERY_EXAMPLE.id })
  @ApiResponse({
    status: 201,
    description: 'Delivery reset to pending, attemptCount cleared, due immediately',
    schema: {
      example: {
        ...DELIVERY_EXAMPLE,
        status: 'pending',
        attemptCount: 0,
        nextRetryAt: '2026-07-15T14:20:58.526Z',
        lastError: null,
      },
    },
  })
  resend(@Param('id') id: string) {
    return this.eventsService.resendDelivery(id);
  }
}
