import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, ArrayUnique, IsArray, IsString, IsUrl } from 'class-validator';

export class RegisterSubscriptionDto {
  @ApiProperty({ example: 'http://127.0.0.1:4000/webhook' })
  @IsUrl({ require_tld: false, protocols: ['http', 'https'] })
  url: string;

  @ApiProperty({ example: ['order.created', 'order.paid'], type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsString({ each: true })
  events: string[];
}
