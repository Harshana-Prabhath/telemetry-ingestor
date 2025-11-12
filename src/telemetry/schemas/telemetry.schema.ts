import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ _id: false })
export class Metrics {
  @Prop()
  temperature: number;

  @Prop()
  humidity: number;
}

export type TelemetryDocument = HydratedDocument<Telemetry>;

@Schema({ timestamps: true })
export class Telemetry {
  @Prop({ required: true, index: true })
  deviceId: string;

  @Prop({ required: true, index: true })
  siteId: string;

  @Prop({ required: true, index: true })
  ts: Date;

  @Prop({ type: Metrics })
  metrics: Metrics;
}

export const TelemetrySchema = SchemaFactory.createForClass(Telemetry);
