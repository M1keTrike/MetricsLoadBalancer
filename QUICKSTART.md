# Quick Start Guide

## 🚀 Inicio Rápido (5 minutos)

### Paso 1: Configuración Inicial
```bash
# Copiar variables de entorno
cp .env.example .env

# (Opcional) Editar .env si necesitas cambiar puertos o credenciales
```

### Paso 2: Levantar con Docker
```bash
# Levantar todos los servicios
docker-compose up -d

# Ver logs en tiempo real
docker-compose logs -f
```

### Paso 3: Verificar que todo funcione
```bash
# Estado de los servicios
docker-compose ps

# Deberías ver:
# metrics-influxdb   influxdb:2.7-alpine   Up (healthy)
# metrics-api        ...                   Up (healthy)  
# metrics-frontend   ...                   Up
```

### Paso 4: Acceder a las aplicaciones

1. **Frontend Dashboard**: http://localhost:4200
2. **API REST**: http://localhost:3000/temperature-metrics
3. **InfluxDB UI**: http://localhost:8086
   - Usuario: `admin`
   - Password: `adminpassword123`

### Paso 5: Probar la API

```bash
# Crear una métrica de prueba
curl -X POST http://localhost:3000/temperature-metrics \
  -H "Content-Type: application/json" \
  -d '{"temperature": 25.5, "location": "test-sensor"}'

# Ver métricas
curl http://localhost:3000/temperature-metrics
```

## 🧪 Generar Datos de Prueba

### PowerShell (Windows)
```powershell
# Ejecutar desde la raíz del proyecto
.\scripts\generate-test-data.ps1
```

O manualmente:
```powershell
for ($i=1; $i -le 20; $i++) {
  $temp = 18 + (Get-Random -Minimum 0 -Maximum 15)
  $body = @{
    temperature = $temp
    location = "sensor-lab"
  } | ConvertTo-Json
  
  Invoke-RestMethod -Uri "http://localhost:3000/temperature-metrics" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body
  
  Write-Host "Enviada temperatura: $temp°C"
  Start-Sleep -Seconds 1
}
```

### Bash (Linux/Mac)
```bash
for i in {1..20}; do
  temp=$((18 + RANDOM % 15))
  curl -X POST http://localhost:3000/temperature-metrics \
    -H "Content-Type: application/json" \
    -d "{\"temperature\": $temp, \"location\": \"sensor-lab\"}"
  echo "Enviada temperatura: ${temp}°C"
  sleep 1
done
```

## 📊 Ver el Dashboard

Abre tu navegador en **http://localhost:4200** y verás:

- 🌡️ **Temperatura actual** en la tarjeta superior
- 📈 **Gráfica de evolución** de las últimas 24 horas
- 📝 **Formulario** para agregar métricas manualmente
- 📋 **Tabla histórica** con paginación

## 🛑 Detener los Servicios

```bash
# Detener servicios (mantiene los datos)
docker-compose down

# Detener y eliminar datos
docker-compose down -v
```

## 🔧 Desarrollo Local (Sin Docker)

### Terminal 1: Backend
```bash
cd backend/api
pnpm install
pnpm run start:dev
```

### Terminal 2: Frontend
```bash
cd frontend/MetricsPage
npm install
npm start
```

### Terminal 3: InfluxDB
```bash
docker run -d -p 8086:8086 \
  -e DOCKER_INFLUXDB_INIT_MODE=setup \
  -e DOCKER_INFLUXDB_INIT_USERNAME=admin \
  -e DOCKER_INFLUXDB_INIT_PASSWORD=adminpassword123 \
  -e DOCKER_INFLUXDB_INIT_ORG=metrics-org \
  -e DOCKER_INFLUXDB_INIT_BUCKET=temperature-metrics \
  -e DOCKER_INFLUXDB_INIT_ADMIN_TOKEN=my-super-secret-auth-token-change-this-in-production \
  influxdb:2.7-alpine
```

## ❓ Solución de Problemas

### El frontend no se conecta a la API
Verifica que CORS esté configurado correctamente en `backend/api/src/main.ts`

### InfluxDB no inicia
```bash
# Ver logs
docker logs metrics-influxdb

# Reiniciar el servicio
docker-compose restart influxdb
```

### Puertos ocupados
Edita `.env` y cambia los puertos:
```env
API_PORT=3001
FRONTEND_PORT=4201
```

Luego reinicia:
```bash
docker-compose down
docker-compose up -d
```

## 📚 Siguiente Paso

Lee el **README.md** completo para entender la arquitectura y las decisiones de diseño.

---

**¡Listo para usar! 🎉**
