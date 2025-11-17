import { Module } from '@nestjs/common';
import { TemperatureMetricsController } from './temperature-metrics.controller';
import { InfluxDbService } from './services/influxdb.service';

@Module({
  controllers: [TemperatureMetricsController],
  providers: [InfluxDbService],
  exports: [InfluxDbService],
})
export class TemperatureMetricsModule {}
