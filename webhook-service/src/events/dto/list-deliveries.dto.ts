import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { DELIVERY_STATUSES, DeliveryStatus } from '../models/delivery-queue-item.model';

export class ListDeliveriesQueryDto {
  @ApiPropertyOptional({
    enum: DELIVERY_STATUSES,
    description: 'Filter to deliveries currently in this state',
  })
  @IsOptional()
  @IsIn(DELIVERY_STATUSES)
  status?: DeliveryStatus;

  @ApiPropertyOptional({ example: 'order.paid' })
  @IsOptional()
  @IsString()
  eventType?: string;
}
