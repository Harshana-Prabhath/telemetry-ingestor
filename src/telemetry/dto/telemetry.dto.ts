import { IsString, IsDateString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { MetricsDto } from './metrics.dto';

export class CreateTelemetryDto {
  @IsString()
  deviceId: string;

  @IsString()
  siteId: string;

  @IsDateString()
  ts: string;

  @ValidateNested()
  @Type(() => MetricsDto)
  metrics: MetricsDto;
}
