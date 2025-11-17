# Comandos Útiles

## 🐳 Docker

### Levantar todos los servicios
```bash
docker-compose up -d
```

### Ver logs de todos los servicios
```bash
docker-compose logs -f
```

### Ver logs de un servicio específico
```bash
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f influxdb
```

### Detener todos los servicios
```bash
docker-compose down
```

### Reconstruir imágenes
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Limpiar todo (⚠️ BORRA LOS DATOS)
```bash
docker-compose down -v
```

## 🧪 Testing con cURL

### Crear una métrica
```bash
curl -X POST http://localhost:3000/temperature-metrics \
  -H "Content-Type: application/json" \
  -d '{
    "temperature": 25.5,
    "location": "sensor-1"
  }'
```

### Obtener métricas de las últimas 24 horas
```bash
curl "http://localhost:3000/temperature-metrics?start=-24h&limit=50"
```

### Obtener la última métrica
```bash
curl http://localhost:3000/temperature-metrics/latest
```

## 📊 InfluxDB CLI

### Acceder al contenedor de InfluxDB
```bash
docker exec -it metrics-influxdb sh
```

### Consultar datos (desde dentro del contenedor)
```bash
influx query 'from(bucket:"temperature-metrics") |> range(start: -1h)'
```

## 🛠️ Desarrollo Local

### Backend (NestJS)
```bash
cd backend/api
pnpm install
pnpm run start:dev
```

### Frontend (Angular)
```bash
cd frontend/MetricsPage
npm install
npm start
```

### Generar datos de prueba (PowerShell)
```powershell
for ($i=1; $i -le 10; $i++) {
  $temp = 20 + (Get-Random -Minimum -5 -Maximum 15)
  $body = @{
    temperature = $temp
    location = "sensor-test"
  } | ConvertTo-Json
  
  Invoke-RestMethod -Uri "http://localhost:3000/temperature-metrics" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body
  
  Start-Sleep -Seconds 2
}
```

## 🔍 Troubleshooting

### Verificar estado de los servicios
```bash
docker-compose ps
```

### Verificar health checks
```bash
docker inspect metrics-api | grep -A 10 Health
docker inspect metrics-influxdb | grep -A 10 Health
```

### Limpiar caché de Docker
```bash
docker system prune -a
```

### Ver uso de volúmenes
```bash
docker volume ls
docker volume inspect metricsloadbalancer_influxdb-data
```
