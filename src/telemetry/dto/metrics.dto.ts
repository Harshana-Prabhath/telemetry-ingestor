import { IsNumber } from 'class-validator';

export class MetricsDto {
  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;
}
