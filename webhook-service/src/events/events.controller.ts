import { Body, Controller, Delete, Get, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { RegisterSubscriptionDto } from './dto/register-subscription.dto';
import { UnsubscribeDto } from './dto/unsubscribe.dto';
import { PublishEventDto } from './dto/publish-event.dto';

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
  @ApiOperation({ summary: 'Simulate an event firing and fan it out to subscribers' })
  publish(@Body() dto: PublishEventDto) {
    return this.eventsService.publish(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all current subscriptions' })
  list() {
    return this.eventsService.list();
  }
}
