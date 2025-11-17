export interface TemperatureMetric {
  temperature: number;
  timestamp: Date;
  location?: string;
}

export interface MetricResponse {
  temperature: number;
  timestamp: string;
  location?: string;
}
