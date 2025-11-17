import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InfluxDB, Point, QueryApi, WriteApi } from '@influxdata/influxdb-client';
import { CreateMetricDto } from '../dto';
import { MetricResponse } from '../interfaces';

@Injectable()
export class InfluxDbService implements OnModuleInit {
  private readonly logger = new Logger(InfluxDbService.name);
  private influxDB: InfluxDB;
  private writeApi: WriteApi;
  private queryApi: QueryApi;
  private bucket: string;
  private org: string;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const url = this.configService.get<string>('INFLUXDB_URL');
    const token = this.configService.get<string>('INFLUXDB_TOKEN');
    const org = this.configService.get<string>('INFLUXDB_ORG');
    const bucket = this.configService.get<string>('INFLUXDB_BUCKET');

    if (!url || !token || !org || !bucket) {
      throw new Error('InfluxDB configuration is incomplete. Check environment variables.');
    }

    this.org = org;
    this.bucket = bucket;

    this.influxDB = new InfluxDB({ url, token });
    this.writeApi = this.influxDB.getWriteApi(this.org, this.bucket, 'ms');
    this.queryApi = this.influxDB.getQueryApi(this.org);

    this.logger.log(`InfluxDB connected to ${url}`);
  }

  async writeMetric(metric: CreateMetricDto): Promise<void> {
    try {
      const point = new Point('temperature')
        .floatField('value', metric.temperature)
        .timestamp(metric.timestamp ? new Date(metric.timestamp) : new Date());

      if (metric.location) {
        point.tag('location', metric.location);
      }

      this.writeApi.writePoint(point);
      await this.writeApi.flush();
      
      this.logger.debug(`Metric written: ${metric.temperature}°C`);
    } catch (error) {
      this.logger.error('Failed to write metric to InfluxDB', error instanceof Error ? error.stack : String(error));
      throw new Error('Failed to write metric to InfluxDB');
    }
  }

  async queryMetrics(
    start: string = '-7d',
    stop: string = 'now()',
    limit: number = 100,
  ): Promise<MetricResponse[]> {
    try {
      const fluxQuery = `
        from(bucket: "${this.bucket}")
          |> range(start: ${start}, stop: ${stop})
          |> filter(fn: (r) => r["_measurement"] == "temperature")
          |> filter(fn: (r) => r["_field"] == "value")
          |> sort(columns: ["_time"], desc: true)
          |> limit(n: ${limit})
      `;

      const metrics: MetricResponse[] = [];

      return new Promise((resolve, reject) => {
        this.queryApi.queryRows(fluxQuery, {
          next: (row, tableMeta) => {
            const record = tableMeta.toObject(row);
            metrics.push({
              temperature: record._value as number,
              timestamp: record._time as string,
              location: (record.location as string) || 'default',
            });
          },
          error: (error) => {
            this.logger.error('Failed to query metrics from InfluxDB', error.stack);
            reject(new Error('Failed to query metrics from InfluxDB'));
          },
          complete: () => {
            this.logger.debug(`Retrieved ${metrics.length} metrics`);
            resolve(metrics);
          },
        });
      });
    } catch (error) {
      this.logger.error('Failed to execute query', error instanceof Error ? error.stack : String(error));
      throw new Error('Failed to query metrics from InfluxDB');
    }
  }

  async getLatestMetric(): Promise<MetricResponse | null> {
    const metrics = await this.queryMetrics('-1h', 'now()', 1);
    return metrics.length > 0 ? metrics[0] : null;
  }
}
