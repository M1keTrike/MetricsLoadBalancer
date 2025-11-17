export interface TemperatureMetric {
  temperature: number;
  timestamp: string;
  location?: string;
}

export interface CreateMetricDto {
  temperature: number;
  timestamp?: string;
  location?: string;
}

export interface ApiResponse<T> {
  data: T;
  meta: {
    timestamp: string;
    path: string;
    method: string;
  };
}

export interface PaginationQuery {
  limit?: number;
  offset?: number;
  start?: string;
  stop?: string;
}
