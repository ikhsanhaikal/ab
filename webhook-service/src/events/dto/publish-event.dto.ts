import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmptyObject, IsString } from 'class-validator';

export class PublishEventDto {
  @ApiProperty({ example: 'order.paid' })
  @IsString()
  eventType: string;

  @ApiProperty({ example: { orderId: '123', amount: 42 } })
  @IsNotEmptyObject()
  payload: Record<string, unknown>;
}
