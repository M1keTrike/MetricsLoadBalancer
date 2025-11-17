import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TemperatureMetric, CreateMetricDto, ApiResponse, PaginationQuery } from '../models/temperature-metric.model';

@Injectable({
  providedIn: 'root'
})
export class TemperatureService {
  private readonly apiUrl = 'http://localhost:3000/temperature-metrics';

  constructor(private http: HttpClient) {}

  getMetrics(query?: PaginationQuery): Observable<TemperatureMetric[]> {
    let params = new HttpParams();
    
    if (query?.limit) {
      params = params.set('limit', query.limit.toString());
    }
    if (query?.offset) {
      params = params.set('offset', query.offset.toString());
    }
    if (query?.start) {
      params = params.set('start', query.start);
    }
    if (query?.stop) {
      params = params.set('stop', query.stop);
    }

    return this.http.get<ApiResponse<TemperatureMetric[]>>(this.apiUrl, { params })
      .pipe(map(response => response.data));
  }

  getLatestMetric(): Observable<TemperatureMetric | null> {
    return this.http.get<ApiResponse<TemperatureMetric | null>>(`${this.apiUrl}/latest`)
      .pipe(map(response => response.data));
  }

  createMetric(metric: CreateMetricDto): Observable<{ message: string }> {
    return this.http.post<ApiResponse<{ message: string }>>(this.apiUrl, metric)
      .pipe(map(response => response.data));
  }
}
