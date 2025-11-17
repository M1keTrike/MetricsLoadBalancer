# 🌡️ Temperature Metrics Load Balancer

Sistema completo de monitoreo de métricas de temperatura con **NestJS**, **Angular**, **InfluxDB** y **Docker**.

## 📋 Tabla de Contenidos
- [Características](#características)
- [Arquitectura](#arquitectura)
- [Tecnologías](#tecnologías)
- [Instalación](#instalación)
- [Uso](#uso)
- [API Endpoints](#api-endpoints)
- [Desarrollo](#desarrollo)

## ✨ Características

### Backend (NestJS)
- ✅ **Validación robusta** con `class-validator`
- ✅ **Interceptor de respuestas** estandarizado
- ✅ **Filtro de excepciones** global
- ✅ **Integración con InfluxDB** para series temporales
- ✅ **CORS** configurado
- ✅ **Arquitectura SOLID**

### Frontend (Angular 18)
- ✅ **Gráfica de línea** con Chart.js
- ✅ **Tabla paginada** de históricos
- ✅ **Formulario** para agregar métricas manualmente
- ✅ **Auto-refresh** cada 30 segundos
- ✅ **Standalone Components**

### Infraestructura
- ✅ **Docker Compose** con InfluxDB, API y Frontend
- ✅ **Health checks** configurados
- ✅ **Persistencia de datos** con volúmenes
- ✅ **Redes aisladas**

## 🏗️ Arquitectura

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│                 │      │                 │      │                 │
│  Angular        │─────▶│  NestJS API     │─────▶│  InfluxDB       │
│  Frontend       │ HTTP │  Backend        │ TCP  │  Time-Series DB │
│  (Port 4200)    │◀─────│  (Port 3000)    │◀─────│  (Port 8086)    │
│                 │      │                 │      │                 │
└─────────────────┘      └─────────────────┘      └─────────────────┘
```

## 🛠️ Tecnologías

| Capa | Tecnologías |
|------|-------------|
| **Frontend** | Angular 18, TypeScript, Chart.js, RxJS |
| **Backend** | NestJS, TypeScript, class-validator, class-transformer |
| **Base de Datos** | InfluxDB 2.7 (Time-Series Database) |
| **Infraestructura** | Docker, Docker Compose |

## 📦 Instalación

### Prerrequisitos
- Node.js 20+
- Docker y Docker Compose
- pnpm (para backend)

### Opción 1: Docker (Recomendado)

1. **Clonar el repositorio**
```bash
git clone <tu-repo>
cd MetricsLoadBalancer
```

2. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con tus credenciales
```

3. **Levantar todos los servicios**
```bash
docker-compose up -d
```

4. **Verificar que todo esté corriendo**
```bash
docker-compose ps
```

### Opción 2: Desarrollo Local

#### Backend
```bash
cd backend/api
pnpm install
pnpm run start:dev
```

#### Frontend
```bash
cd frontend/MetricsPage
npm install
npm start
```

#### InfluxDB (Manual)
Descarga e instala InfluxDB 2.7 desde https://www.influxdata.com/downloads/

## 🚀 Uso

### Acceso a los Servicios

| Servicio | URL | Descripción |
|----------|-----|-------------|
| **Frontend** | http://localhost:4200 | Dashboard de métricas |
| **API** | http://localhost:3000 | API REST de métricas |
| **InfluxDB UI** | http://localhost:8086 | Panel de administración de InfluxDB |

### Credenciales InfluxDB
```
Usuario: admin
Password: adminpassword123
Organization: metrics-org
Bucket: temperature-metrics
```

## 📡 API Endpoints

### POST `/temperature-metrics`
Crear una nueva métrica de temperatura.

**Body:**
```json
{
  "temperature": 25.5,
  "timestamp": "2025-11-17T10:30:00Z",
  "location": "sensor-1"
}
```

### GET `/temperature-metrics`
Obtener métricas históricas con paginación.

**Query Parameters:**
- `limit` (default: 100, max: 1000)
- `offset` (default: 0)
- `start` (default: "-7d")
- `stop` (default: "now()")

### GET `/temperature-metrics/latest`
Obtener la última métrica registrada.

## 🔧 Desarrollo

### Scripts Backend
```bash
pnpm run start:dev      # Desarrollo con hot-reload
pnpm run build          # Build para producción
pnpm run test           # Tests unitarios
```

### Scripts Frontend
```bash
npm start               # Desarrollo (ng serve)
npm run build           # Build para producción
npm test                # Tests unitarios
```

## 🎯 Decisiones de Diseño

### Backend
1. **Interceptor de Respuestas**: Formato estandarizado con `data` y `meta`
2. **Exception Filter Global**: Maneja errores de InfluxDB
3. **Validación con Pipes**: `ValidationPipe` global
4. **CORS**: Configurado para el frontend
5. **Variables de Entorno**: `.env` compartido

### Frontend
1. **Standalone Components**: Nueva arquitectura de Angular
2. **Chart.js**: Librería ligera para gráficas
3. **Auto-refresh**: Actualización cada 30 segundos
4. **HttpClient**: Con manejo de respuestas de la API

### Docker
1. **Multi-stage builds**: Imágenes optimizadas
2. **Health checks**: Disponibilidad de servicios
3. **Volúmenes persistentes**: Datos de InfluxDB
4. **Redes aisladas**: Comunicación privada

---

**Desarrollado con ❤️ usando NestJS, Angular e InfluxDB**
