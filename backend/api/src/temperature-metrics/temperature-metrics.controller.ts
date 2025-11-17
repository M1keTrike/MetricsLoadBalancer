import { Controller, Get, Post, Body, Query, ValidationPipe, UsePipes, HttpCode, HttpStatus } from '@nestjs/common';
import { InfluxDbService } from './services/influxdb.service';
import { CreateMetricDto, PaginationQueryDto } from './dto';
import { MetricResponse } from './interfaces';

@Controller('temperature-metrics')
export class TemperatureMetricsController {
  constructor(private readonly influxDbService: InfluxDbService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createMetric(@Body() createMetricDto: CreateMetricDto): Promise<{ message: string }> {
    await this.influxDbService.writeMetric(createMetricDto);
    return { message: 'Metric successfully recorded' };
  }

  @Get()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMetrics(@Query() query: PaginationQueryDto): Promise<MetricResponse[]> {
    const start = query.start || '-7d';
    const stop = query.stop || 'now()';
    const limit = query.limit || 100;

    return this.influxDbService.queryMetrics(start, stop, limit);
  }

  @Get('latest')
  async getLatestMetric(): Promise<MetricResponse | null> {
    return this.influxDbService.getLatestMetric();
  }
}

