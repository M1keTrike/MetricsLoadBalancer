# 📐 Arquitectura del Sistema

## Visión General

Este sistema implementa un **monitoreo de métricas de temperatura en tiempo real** siguiendo arquitecturas modernas y principios SOLID.

## 🏛️ Arquitectura General

```
┌─────────────────────────────────────────────────────────────────┐
│                         Cliente Web                              │
│                     (Angular 18 SPA)                             │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP REST
                           │ CORS enabled
┌──────────────────────────▼──────────────────────────────────────┐
│                      API Gateway                                 │
│                   (NestJS Application)                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                │
│  │ Controller │──│ Validation │──│  Service   │                │
│  │   Layer    │  │   Pipes    │  │   Layer    │                │
│  └────────────┘  └────────────┘  └─────┬──────┘                │
│                                         │                         │
│  ┌────────────────────────────────────┐ │                        │
│  │   Global Exception Filter          │ │                        │
│  │   Response Transform Interceptor   │ │                        │
│  └────────────────────────────────────┘ │                        │
└──────────────────────────────────────────┼─────────────────────┘
                                           │ InfluxDB Client
                                           │ (TCP/HTTP)
┌──────────────────────────────────────────▼─────────────────────┐
│                   Time-Series Database                          │
│                      (InfluxDB 2.7)                             │
│                                                                  │
│  ┌──────────────────────────────────────────────────┐          │
│  │  Bucket: temperature-metrics                     │          │
│  │  Measurement: temperature                        │          │
│  │  Fields: value (float)                           │          │
│  │  Tags: location (string)                         │          │
│  └──────────────────────────────────────────────────┘          │
└──────────────────────────────────────────────────────────────────┘
```

## 🎯 Capas de la Aplicación

### 1️⃣ Frontend Layer (Angular)

**Responsabilidades:**
- Presentación de datos
- Interacción con el usuario
- Visualización de gráficas
- Gestión del estado local

**Componentes Principales:**
```
DashboardComponent
├── TemperatureService (HTTP Client)
├── Chart.js Integration
├── Reactive Forms
└── Real-time Updates (polling)
```

**Flujo de Datos:**
```
User Input → Component → Service → HTTP Request → API
                                                     │
Chart ← Component ← Service ← HTTP Response ←───────┘
```

### 2️⃣ Backend Layer (NestJS)

**Arquitectura en Capas:**

```
┌─────────────────────────────────────────┐
│          HTTP Request                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│     Global Middleware & Guards          │
│  - CORS                                 │
│  - Validation Pipe                      │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Controller Layer                │
│  - TemperatureMetricsController         │
│  - Route Handlers                       │
│  - DTOs Validation                      │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│          Service Layer                  │
│  - InfluxDbService                      │
│  - Business Logic                       │
│  - Data Access                          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│       Response Interceptor              │
│  - Transform to Standard Format         │
│  - Add Metadata                         │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│       Exception Filter                  │
│  - Error Handling                       │
│  - Friendly Error Messages              │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│          HTTP Response                  │
└─────────────────────────────────────────┘
```

**Módulos:**

```typescript
AppModule
├── ConfigModule (Global)
├── TemperatureMetricsModule
│   ├── TemperatureMetricsController
│   └── InfluxDbService
└── CommonModule
    ├── AllExceptionsFilter
    └── TransformResponseInterceptor
```

### 3️⃣ Data Layer (InfluxDB)

**Modelo de Datos:**

```
Measurement: temperature
│
├── Fields
│   └── value: Float (temperatura en °C)
│
├── Tags (Indexed)
│   └── location: String (ubicación del sensor)
│
└── Timestamp (Primary Key)
    └── Time: RFC3339 (momento de la medición)
```

**Queries Principales:**

```flux
// Obtener últimas N métricas
from(bucket: "temperature-metrics")
  |> range(start: -24h, stop: now())
  |> filter(fn: (r) => r["_measurement"] == "temperature")
  |> filter(fn: (r) => r["_field"] == "value")
  |> sort(columns: ["_time"], desc: true)
  |> limit(n: 100)

// Agregar nueva métrica
Point("temperature")
  .floatField("value", 25.5)
  .tag("location", "sensor-1")
  .timestamp(now())
```

## 🔄 Flujos de Datos

### Flujo: Crear Métrica

```
┌──────────┐    POST     ┌──────────┐   Validate   ┌──────────┐
│ Frontend │──────────▶│Controller│──────────▶│   DTO    │
└──────────┘  /metrics  └──────────┘            └──────────┘
                              │                      │
                              │                      ✓
                              ▼                      │
                        ┌──────────┐                │
                        │ Service  │◀───────────────┘
                        └──────────┘
                              │
                              │ Write Point
                              ▼
                        ┌──────────┐
                        │ InfluxDB │
                        └──────────┘
                              │
                              │ Success
                              ▼
                        ┌──────────┐
                        │Transform │
                        │Interceptor│
                        └──────────┘
                              │
                              │ {"data": {...}, "meta": {...}}
                              ▼
                        ┌──────────┐
                        │ Response │
                        └──────────┘
```

### Flujo: Consultar Métricas

```
┌──────────┐    GET      ┌──────────┐   Validate   ┌──────────┐
│ Frontend │──────────▶│Controller│──────────▶│   Query  │
└──────────┘ ?limit=100 └──────────┘            └──────────┘
                              │                      │
                              │                      ✓
                              ▼                      │
                        ┌──────────┐                │
                        │ Service  │◀───────────────┘
                        └──────────┘
                              │
                              │ Flux Query
                              ▼
                        ┌──────────┐
                        │ InfluxDB │
                        └──────────┘
                              │
                              │ Stream Results
                              ▼
                        ┌──────────┐
                        │  Parse   │
                        │ Records  │
                        └──────────┘
                              │
                              │ Array<MetricResponse>
                              ▼
                        ┌──────────┐
                        │Transform │
                        │Interceptor│
                        └──────────┘
                              │
                              │ {"data": [...], "meta": {...}}
                              ▼
                        ┌──────────┐
                        │ Response │
                        └──────────┘
```

## 🛡️ Seguridad y Validación

### Validación en Capas

1. **Frontend (TypeScript)**
   - Tipado fuerte con interfaces
   - Validación en formularios (Angular Forms)

2. **API Gateway (NestJS)**
   - `ValidationPipe` con `class-validator`
   - DTOs con decoradores de validación
   - Whitelist & forbidNonWhitelisted

3. **InfluxDB**
   - Schema enforcement
   - Type safety en Flux queries

### Manejo de Errores

```
┌─────────────────────────────────────────┐
│         Exception Occurred              │
└─────────────────┬───────────────────────┘
                  │
         ┌────────▼────────┐
         │  HttpException? │
         └────────┬────────┘
                  │
         ┌────────▼────────┐
         │  Error.message? │
         └────────┬────────┘
                  │
         ┌────────▼────────┐
         │ InfluxDB Error? │
         └────────┬────────┘
                  │
         ┌────────▼────────┐
         │  Format Error   │
         │  Add Context    │
         └────────┬────────┘
                  │
         ┌────────▼────────┐
         │  Log Error      │
         └────────┬────────┘
                  │
         ┌────────▼────────┐
         │ Return Friendly │
         │  Error Response │
         └─────────────────┘
```

## 🚀 Escalabilidad

### Optimizaciones Implementadas

1. **Conexión Persistente a InfluxDB**
   - WriteApi y QueryApi singleton
   - Connection pooling

2. **Batch Writing**
   - WriteApi con flush manual
   - Reduce round-trips

3. **Query Optimization**
   - Límites en queries
   - Rango de tiempo específico
   - Sort en base de datos

4. **Frontend**
   - Paginación en memoria
   - Auto-refresh controlado
   - Lazy loading potencial

### Posibles Mejoras Futuras

- [ ] Redis para caché
- [ ] WebSockets para real-time
- [ ] Load balancer (Nginx)
- [ ] Horizontal scaling con Kubernetes
- [ ] Message queue (RabbitMQ/Kafka)
- [ ] Batch processing para escrituras masivas

## 📊 Métricas y Monitoreo

### Health Checks Implementados

```yaml
influxdb:
  healthcheck:
    test: influx ping
    interval: 30s

api:
  healthcheck:
    test: wget --spider http://localhost:3000
    interval: 30s
```

### Logging Strategy

- **Frontend**: Console logging (desarrollo)
- **Backend**: NestJS Logger con niveles
- **InfluxDB**: Built-in logging

## 🔧 Configuración

### Variables de Entorno (12-Factor App)

Todas las configuraciones sensibles y específicas del entorno están en `.env`:

```env
# Database
INFLUXDB_URL
INFLUXDB_TOKEN
INFLUXDB_ORG
INFLUXDB_BUCKET

# API
API_PORT
NODE_ENV

# Frontend
FRONTEND_URL
```

### Inyección de Dependencias

NestJS utiliza IoC (Inversion of Control):

```typescript
@Injectable()
class InfluxDbService {
  constructor(private configService: ConfigService) {}
}
```

## 📚 Patrones de Diseño Aplicados

1. **Repository Pattern**: InfluxDbService actúa como repositorio
2. **DTO Pattern**: Validación y transformación de datos
3. **Interceptor Pattern**: Transformación de respuestas
4. **Filter Pattern**: Manejo centralizado de errores
5. **Dependency Injection**: Gestión de dependencias
6. **Observer Pattern**: RxJS en Angular

---

**Arquitectura diseñada para ser mantenible, escalable y testeable** ✨
