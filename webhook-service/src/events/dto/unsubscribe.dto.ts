import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsOptional, IsString, IsUrl } from 'class-validator';

export class UnsubscribeDto {
  @ApiProperty({ example: 'http://127.0.0.1:4000/webhook' })
  @IsUrl({ require_tld: false, protocols: ['http', 'https'] })
  url: string;

  @ApiPropertyOptional({
    example: ['order.created'],
    type: [String],
    description: 'Omit to remove every subscription for this url.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  events?: string[];
}
