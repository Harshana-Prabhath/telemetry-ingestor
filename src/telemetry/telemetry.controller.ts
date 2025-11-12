import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common';
import { TelemetryService } from './telemetry.service';
import { CreateTelemetryDto } from './dto/telemetry.dto';

@Controller('api/v1')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post('telemetry')
  async ingest(@Body() payload: CreateTelemetryDto | CreateTelemetryDto[]) {
    return this.telemetryService.ingest(payload);
  }

  @Get('devices/:deviceId/latest')
  async getLatest(@Param('deviceId') deviceId: string) {
    return this.telemetryService.getLatest(deviceId);
  }

  @Get('sites/:siteId/summary')
  async getSummary(
    @Param('siteId') siteId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.telemetryService.getSummary(siteId, from, to);
  }
}
