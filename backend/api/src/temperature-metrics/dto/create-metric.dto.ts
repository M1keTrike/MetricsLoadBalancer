import { IsNumber, IsOptional, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMetricDto {
  @IsNumber()
  @Type(() => Number)
  temperature: number;

  @IsOptional()
  @IsDateString()
  timestamp?: string;

  @IsOptional()
  location?: string;
}
