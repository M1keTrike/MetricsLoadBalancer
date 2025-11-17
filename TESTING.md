# 🧪 Guía de Testing

## Introducción

Este documento contiene ejemplos y estrategias para testear el sistema de métricas de temperatura.

## 📝 Testing del Backend (NestJS)

### Setup de Testing

```bash
cd backend/api
pnpm run test           # Unit tests
pnpm run test:e2e       # E2E tests
pnpm run test:cov       # Coverage report
```

### Unit Tests: Service

```typescript
// temperature-metrics/services/influxdb.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { InfluxDbService } from './influxdb.service';

describe('InfluxDbService', () => {
  let service: InfluxDbService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InfluxDbService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                INFLUXDB_URL: 'http://localhost:8086',
                INFLUXDB_TOKEN: 'test-token',
                INFLUXDB_ORG: 'test-org',
                INFLUXDB_BUCKET: 'test-bucket',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<InfluxDbService>(InfluxDbService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should throw error if config is incomplete', () => {
    jest.spyOn(configService, 'get').mockReturnValue(undefined);
    expect(() => service.onModuleInit()).toThrow();
  });
});
```

### Unit Tests: Controller

```typescript
// temperature-metrics/temperature-metrics.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { TemperatureMetricsController } from './temperature-metrics.controller';
import { InfluxDbService } from './services/influxdb.service';

describe('TemperatureMetricsController', () => {
  let controller: TemperatureMetricsController;
  let service: InfluxDbService;

  const mockInfluxDbService = {
    writeMetric: jest.fn(),
    queryMetrics: jest.fn(),
    getLatestMetric: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TemperatureMetricsController],
      providers: [
        {
          provide: InfluxDbService,
          useValue: mockInfluxDbService,
        },
      ],
    }).compile();

    controller = module.get<TemperatureMetricsController>(
      TemperatureMetricsController,
    );
    service = module.get<InfluxDbService>(InfluxDbService);
  });

  it('should create a metric', async () => {
    const dto = { temperature: 25.5, location: 'test' };
    mockInfluxDbService.writeMetric.mockResolvedValue(undefined);

    const result = await controller.createMetric(dto);

    expect(service.writeMetric).toHaveBeenCalledWith(dto);
    expect(result).toEqual({ message: 'Metric successfully recorded' });
  });

  it('should get metrics', async () => {
    const mockMetrics = [
      { temperature: 25.5, timestamp: '2025-11-17T10:00:00Z', location: 'test' },
    ];
    mockInfluxDbService.queryMetrics.mockResolvedValue(mockMetrics);

    const result = await controller.getMetrics({ limit: 10 });

    expect(service.queryMetrics).toHaveBeenCalled();
    expect(result).toEqual(mockMetrics);
  });
});
```

### E2E Tests

```typescript
// test/app.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('TemperatureMetrics E2E', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /temperature-metrics', () => {
    it('should create a metric', () => {
      return request(app.getHttpServer())
        .post('/temperature-metrics')
        .send({ temperature: 25.5, location: 'test' })
        .expect(201)
        .expect((res) => {
          expect(res.body.data.message).toBe('Metric successfully recorded');
        });
    });

    it('should fail with invalid temperature', () => {
      return request(app.getHttpServer())
        .post('/temperature-metrics')
        .send({ temperature: 'invalid', location: 'test' })
        .expect(400);
    });
  });

  describe('GET /temperature-metrics', () => {
    it('should return metrics array', () => {
      return request(app.getHttpServer())
        .get('/temperature-metrics')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('should accept query parameters', () => {
      return request(app.getHttpServer())
        .get('/temperature-metrics?limit=5&start=-1h')
        .expect(200);
    });
  });
});
```

## 🎨 Testing del Frontend (Angular)

### Setup de Testing

```bash
cd frontend/MetricsPage
npm test                # Run tests with watch
npm run test -- --no-watch --code-coverage  # Coverage
```

### Unit Tests: Service

```typescript
// services/temperature.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TemperatureService } from './temperature.service';

describe('TemperatureService', () => {
  let service: TemperatureService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TemperatureService]
    });
    service = TestBed.inject(TemperatureService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get metrics', () => {
    const mockResponse = {
      data: [
        { temperature: 25.5, timestamp: '2025-11-17T10:00:00Z', location: 'test' }
      ],
      meta: { timestamp: '2025-11-17T10:00:05Z', path: '/metrics', method: 'GET' }
    };

    service.getMetrics({ limit: 10 }).subscribe(metrics => {
      expect(metrics.length).toBe(1);
      expect(metrics[0].temperature).toBe(25.5);
    });

    const req = httpMock.expectOne(req => req.url.includes('/temperature-metrics'));
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create a metric', () => {
    const newMetric = { temperature: 25.5, location: 'test' };
    const mockResponse = {
      data: { message: 'Metric successfully recorded' },
      meta: { timestamp: '2025-11-17T10:00:05Z', path: '/metrics', method: 'POST' }
    };

    service.createMetric(newMetric).subscribe(response => {
      expect(response.message).toBe('Metric successfully recorded');
    });

    const req = httpMock.expectOne('http://localhost:3000/temperature-metrics');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newMetric);
    req.flush(mockResponse);
  });
});
```

### Component Tests

```typescript
// dashboard/dashboard.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { DashboardComponent } from './dashboard.component';
import { TemperatureService } from '../services/temperature.service';
import { of } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let service: TemperatureService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent, HttpClientTestingModule, FormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(TemperatureService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load metrics on init', () => {
    const mockMetrics = [
      { temperature: 25.5, timestamp: '2025-11-17T10:00:00Z', location: 'test' }
    ];
    
    jest.spyOn(service, 'getMetrics').mockReturnValue(of(mockMetrics));
    jest.spyOn(service, 'getLatestMetric').mockReturnValue(of(mockMetrics[0]));

    component.ngOnInit();

    expect(service.getMetrics).toHaveBeenCalled();
    expect(component.metrics).toEqual(mockMetrics);
  });

  it('should submit a new metric', () => {
    const newMetric = { temperature: 25.5, location: 'test' };
    component.newMetric = newMetric;

    jest.spyOn(service, 'createMetric').mockReturnValue(
      of({ message: 'Metric successfully recorded' })
    );
    jest.spyOn(window, 'alert').mockImplementation(() => {});

    component.submitMetric();

    expect(service.createMetric).toHaveBeenCalledWith(newMetric);
  });
});
```

## 🐳 Integration Tests con Docker

### Test Script

```bash
#!/bin/bash
# scripts/integration-test.sh

echo "🚀 Starting integration tests..."

# Start services
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services..."
sleep 10

# Test API health
echo "🔍 Testing API health..."
curl -f http://localhost:3000/temperature-metrics || exit 1

# Create test metric
echo "📝 Creating test metric..."
curl -X POST http://localhost:3000/temperature-metrics \
  -H "Content-Type: application/json" \
  -d '{"temperature": 25.5, "location": "test"}' || exit 1

# Query metrics
echo "📊 Querying metrics..."
curl -f http://localhost:3000/temperature-metrics || exit 1

# Cleanup
echo "🧹 Cleaning up..."
docker-compose down -v

echo "✅ All integration tests passed!"
```

## 📊 Coverage Goals

### Backend
- **Lines**: > 80%
- **Functions**: > 80%
- **Branches**: > 70%

### Frontend
- **Lines**: > 70%
- **Functions**: > 70%
- **Branches**: > 60%

## 🔍 Performance Testing

### Load Test con k6

```javascript
// scripts/load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  vus: 10,
  duration: '30s',
};

export default function() {
  // POST new metric
  let payload = JSON.stringify({
    temperature: Math.random() * 20 + 15,
    location: 'load-test'
  });

  let params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  let postRes = http.post('http://localhost:3000/temperature-metrics', payload, params);
  check(postRes, {
    'POST status is 201': (r) => r.status === 201,
  });

  // GET metrics
  let getRes = http.get('http://localhost:3000/temperature-metrics');
  check(getRes, {
    'GET status is 200': (r) => r.status === 200,
    'Response has data': (r) => r.json('data') !== undefined,
  });

  sleep(1);
}
```

Ejecutar:
```bash
k6 run scripts/load-test.js
```

---

**Testing es parte integral del desarrollo - No es opcional!** 🧪✨
