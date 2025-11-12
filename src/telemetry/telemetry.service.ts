import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Redis } from 'ioredis';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Telemetry, TelemetryDocument } from './schemas/telemetry.schema';
import { CreateTelemetryDto } from './dto/telemetry.dto';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class TelemetryService {
  private readonly webhookUrl: string;

  constructor(
    @InjectModel(Telemetry.name)
    private telemetryModel: Model<TelemetryDocument>,

    @Inject('REDIS_CLIENT')
    private redisClient: Redis,

    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.webhookUrl = this.configService.get<string>('ALERT_WEBHOOK_URL')!;
  }

  async ingest(payload: CreateTelemetryDto | CreateTelemetryDto[]) {
    const readings = Array.isArray(payload) ? payload : [payload];

    const processingTasks = readings.map((reading) =>
      this.processReading(reading),
    );
    await Promise.all(processingTasks);

    return { status: 'ok', ingested: readings.length };
  }

  private async processReading(reading: CreateTelemetryDto) {
    const createdTelemetry = new this.telemetryModel({
      ...reading,
      ts: new Date(reading.ts),
    });
    await createdTelemetry.save();

    const cacheKey = `latest:${reading.deviceId}`;

    await this.redisClient.set(cacheKey, JSON.stringify(reading));

    await this.checkAlerts(reading);
  }

  private async checkAlerts(reading: CreateTelemetryDto) {
    const { deviceId, siteId, ts, metrics } = reading;
    let alertPayload: any = null;

    if (metrics.temperature > 50) {
      alertPayload = {
        deviceId,
        siteId,
        ts,
        reason: 'HIGH_TEMPERATURE',
        value: metrics.temperature,
      };
    } else if (metrics.humidity > 90) {
      alertPayload = {
        deviceId,
        siteId,
        ts,
        reason: 'HIGH_HUMIDITY',
        value: metrics.humidity,
      };
    }

    if (alertPayload) {
      try {
        await firstValueFrom(
          this.httpService.post(this.webhookUrl, alertPayload),
        );
      } catch (error) {
        console.error('Failed to send webhook alert due to :', error.message);
      }
    }
  }

  async getLatest(deviceId: string) {
    const cacheKey = `latest:${deviceId}`;

    const cachedData = await this.redisClient.get(cacheKey);

    if (cachedData) {
      return JSON.parse(cachedData);
    }

    const latestFromMongo = await this.telemetryModel
      .findOne({ deviceId })
      .sort({ ts: -1 })
      .exec();

    if (!latestFromMongo) {
      throw new NotFoundException(
        `No telemetry found for device with id: ${deviceId}`,
      );
    }

    const readingToCache = {
      deviceId: latestFromMongo.deviceId,
      siteId: latestFromMongo.siteId,
      ts: latestFromMongo.ts.toISOString(),
      metrics: latestFromMongo.metrics,
    };
    await this.redisClient.set(cacheKey, JSON.stringify(readingToCache));
    return readingToCache;
  }

  async getSummary(siteId: string, from: string, to: string) {
    const result = await this.telemetryModel.aggregate([
      {
        $match: {
          siteId: siteId,
          ts: {
            $gte: new Date(from),
            $lte: new Date(to),
          },
        },
      },

      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          avgTemperature: { $avg: '$metrics.temperature' },
          maxTemperature: { $max: '$metrics.temperature' },
          avgHumidity: { $avg: '$metrics.humidity' },
          maxHumidity: { $max: '$metrics.humidity' },

          uniqueDevicesSet: { $addToSet: '$deviceId' },
        },
      },

      {
        $project: {
          _id: 0,
          count: 1,
          avgTemperature: 1,
          maxTemperature: 1,
          avgHumidity: 1,
          maxHumidity: 1,

          uniqueDevices: { $size: '$uniqueDevicesSet' },
        },
      },
    ]);

    if (result.length === 0) {
      return {
        count: 0,
        avgTemperature: null,
        maxTemperature: null,
        avgHumidity: null,
        maxHumidity: null,
        uniqueDevices: 0,
      };
    }

    return result[0];
  }
}
