# 🗺️ Mapa de Navegación del Proyecto

## 📖 Guía de Lectura de la Documentación

### Para Empezar (5 minutos)
1. **[QUICKSTART.md](./QUICKSTART.md)** 🚀
   - Inicio rápido en 5 pasos
   - Comandos básicos
   - Verificación del sistema

### Entender el Proyecto (15 minutos)
2. **[README.md](./README.md)** 📚
   - Visión general completa
   - Características principales
   - API Endpoints
   - Scripts de desarrollo

3. **[SUMMARY.md](./SUMMARY.md)** 📋
   - Resumen ejecutivo
   - Archivos generados
   - Decisiones de diseño
   - Métricas del proyecto

### Profundizar (30 minutos)
4. **[ARCHITECTURE.md](./ARCHITECTURE.md)** 🏛️
   - Arquitectura detallada
   - Flujos de datos
   - Patrones aplicados
   - Escalabilidad

5. **[TESTING.md](./TESTING.md)** 🧪
   - Estrategias de testing
   - Ejemplos de tests
   - Performance testing

### Referencia Rápida
6. **[COMMANDS.md](./COMMANDS.md)** 🛠️
   - Comandos Docker
   - Testing con cURL
   - Troubleshooting
   - Scripts útiles

---

## 📂 Estructura del Repositorio

```
MetricsLoadBalancer/
│
├── 📄 Documentación
│   ├── README.md                    # Guía principal
│   ├── QUICKSTART.md                # Inicio rápido
│   ├── SUMMARY.md                   # Resumen ejecutivo
│   ├── ARCHITECTURE.md              # Arquitectura detallada
│   ├── TESTING.md                   # Guía de testing
│   ├── COMMANDS.md                  # Comandos útiles
│   └── NAVIGATION.md                # Este archivo
│
├── 🔧 Configuración
│   ├── .env                         # Variables de entorno
│   ├── .env.example                 # Template de variables
│   ├── .gitignore                   # Git ignore rules
│   ├── docker-compose.yml           # Orchestración de servicios
│   └── scripts/
│       └── generate-test-data.ps1   # Script de datos de prueba
│
├── 🖥️ Backend (NestJS)
│   └── backend/api/
│       ├── src/
│       │   ├── common/              # Shared components
│       │   │   ├── filters/         # Exception filters
│       │   │   └── interceptors/    # Response interceptors
│       │   ├── temperature-metrics/ # Módulo principal
│       │   │   ├── dto/             # Data Transfer Objects
│       │   │   ├── interfaces/      # TypeScript interfaces
│       │   │   ├── services/        # Business logic
│       │   │   ├── *.controller.ts  # REST endpoints
│       │   │   └── *.module.ts      # Module definition
│       │   ├── app.module.ts        # Root module
│       │   └── main.ts              # Bootstrap & config
│       ├── Dockerfile               # Container image
│       ├── .dockerignore            # Docker ignore rules
│       └── package.json             # Dependencies
│
└── 🎨 Frontend (Angular)
    └── frontend/MetricsPage/
        ├── src/
        │   ├── app/
        │   │   ├── dashboard/       # Main dashboard
        │   │   ├── models/          # TypeScript models
        │   │   ├── services/        # HTTP services
        │   │   ├── app.component.*  # Root component
        │   │   └── app.config.ts    # App configuration
        │   └── index.html           # Entry point
        ├── Dockerfile               # Container image
        ├── .dockerignore            # Docker ignore rules
        └── package.json             # Dependencies
```

---

## 🎯 ¿Qué Archivo Leer Según tu Objetivo?

### Quiero...

#### 🚀 **Ejecutar el proyecto rápidamente**
→ Lee: [QUICKSTART.md](./QUICKSTART.md)

#### 📚 **Entender qué hace el proyecto**
→ Lee: [README.md](./README.md) → Sección "Características"

#### 🔌 **Usar la API**
→ Lee: [README.md](./README.md) → Sección "API Endpoints"

#### 🏗️ **Entender la arquitectura**
→ Lee: [ARCHITECTURE.md](./ARCHITECTURE.md)

#### 🧪 **Escribir tests**
→ Lee: [TESTING.md](./TESTING.md)

#### 🐳 **Trabajar con Docker**
→ Lee: [COMMANDS.md](./COMMANDS.md) → Sección "Docker"

#### 🛠️ **Desarrollar localmente**
→ Lee: [README.md](./README.md) → Sección "Desarrollo"

#### 🐛 **Resolver problemas**
→ Lee: [COMMANDS.md](./COMMANDS.md) → Sección "Troubleshooting"

#### 📊 **Ver qué se ha implementado**
→ Lee: [SUMMARY.md](./SUMMARY.md)

#### 🎨 **Modificar el frontend**
→ Navega a: `frontend/MetricsPage/src/app/dashboard/`

#### 🔧 **Modificar el backend**
→ Navega a: `backend/api/src/temperature-metrics/`

#### ⚙️ **Cambiar configuración**
→ Edita: `.env`

---

## 🔑 Archivos Clave por Funcionalidad

### Backend

| Funcionalidad | Archivo | Descripción |
|---------------|---------|-------------|
| **API Endpoints** | `temperature-metrics.controller.ts` | Define rutas REST |
| **Lógica de negocio** | `services/influxdb.service.ts` | Interacción con InfluxDB |
| **Validación** | `dto/*.dto.ts` | Validación de entrada |
| **Respuestas** | `interceptors/transform-response.interceptor.ts` | Formato estándar |
| **Errores** | `filters/all-exceptions.filter.ts` | Manejo de excepciones |
| **Configuración** | `app.module.ts` | Configuración global |
| **Bootstrap** | `main.ts` | Inicialización y CORS |

### Frontend

| Funcionalidad | Archivo | Descripción |
|---------------|---------|-------------|
| **Dashboard** | `dashboard/dashboard.component.ts` | Componente principal |
| **HTTP Requests** | `services/temperature.service.ts` | Llamadas a API |
| **Modelos** | `models/temperature-metric.model.ts` | Tipos TypeScript |
| **Configuración** | `app.config.ts` | HttpClient setup |
| **Template** | `dashboard/dashboard.component.html` | Vista del dashboard |
| **Estilos** | `dashboard/dashboard.component.css` | CSS del dashboard |

### Infraestructura

| Funcionalidad | Archivo | Descripción |
|---------------|---------|-------------|
| **Orquestación** | `docker-compose.yml` | Definición de servicios |
| **Variables** | `.env` | Configuración de entorno |
| **Build API** | `backend/api/Dockerfile` | Imagen del backend |
| **Build Frontend** | `frontend/MetricsPage/Dockerfile` | Imagen del frontend |
| **Datos prueba** | `scripts/generate-test-data.ps1` | Generar métricas |

---

## 🎓 Flujo de Aprendizaje Recomendado

### Nivel 1: Principiante (1 hora)
```
1. QUICKSTART.md
   ↓
2. Ejecutar: docker-compose up -d
   ↓
3. Abrir: http://localhost:4200
   ↓
4. Ejecutar: scripts/generate-test-data.ps1
   ↓
5. Observar dashboard actualizarse
```

### Nivel 2: Intermedio (3 horas)
```
1. README.md completo
   ↓
2. Explorar código del backend
   ├── temperature-metrics.controller.ts
   ├── influxdb.service.ts
   └── *.dto.ts
   ↓
3. Explorar código del frontend
   ├── dashboard.component.ts
   ├── temperature.service.ts
   └── dashboard.component.html
   ↓
4. Probar API con cURL (COMMANDS.md)
   ↓
5. Modificar algo pequeño y ver cambios
```

### Nivel 3: Avanzado (8 horas)
```
1. ARCHITECTURE.md
   ↓
2. TESTING.md
   ↓
3. Implementar un nuevo endpoint
   ↓
4. Escribir tests unitarios
   ↓
5. Agregar nueva funcionalidad al dashboard
   ↓
6. Documentar cambios
```

---

## 📞 ¿Necesitas Ayuda?

### Problemas Comunes

| Problema | Solución |
|----------|----------|
| **Puertos ocupados** | Cambia `API_PORT` o `FRONTEND_PORT` en `.env` |
| **InfluxDB no inicia** | Verifica logs: `docker logs metrics-influxdb` |
| **Frontend no conecta** | Verifica CORS en `backend/api/src/main.ts` |
| **Build falla** | Limpia: `docker-compose down -v` y reconstruye |

### Comandos de Diagnóstico

```bash
# Ver estado de servicios
docker-compose ps

# Ver logs en tiempo real
docker-compose logs -f

# Verificar conexión a API
curl http://localhost:3000/temperature-metrics

# Verificar InfluxDB
curl http://localhost:8086/health
```

---

## 🎯 Próximos Pasos Sugeridos

1. ✅ **Completado**: Sistema base funcional
2. 📝 **Siguiente**: Escribir tests (ver TESTING.md)
3. 🔐 **Siguiente**: Agregar autenticación JWT
4. 📊 **Siguiente**: Integrar con Grafana
5. 🚀 **Siguiente**: CI/CD con GitHub Actions
6. ☁️ **Siguiente**: Deploy a la nube (Azure/AWS)

---

**¡Feliz desarrollo!** 🎉

Si tienes preguntas, revisa la documentación correspondiente o explora el código directamente.
