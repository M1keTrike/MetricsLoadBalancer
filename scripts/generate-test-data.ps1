# Script para generar datos de prueba
# Ejecutar: .\scripts\generate-test-data.ps1

$apiUrl = "http://localhost:3000/temperature-metrics"
$numberOfMetrics = 50
$delaySeconds = 0.5

Write-Host "🌡️ Generando $numberOfMetrics métricas de temperatura..." -ForegroundColor Cyan
Write-Host ""

$locations = @("sensor-1", "sensor-2", "sensor-3", "lab-A", "lab-B")

for ($i = 1; $i -le $numberOfMetrics; $i++) {
    # Generar temperatura aleatoria entre 15°C y 35°C
    $temperature = [math]::Round((Get-Random -Minimum 15 -Maximum 35) + (Get-Random) - 0.5, 2)
    
    # Seleccionar ubicación aleatoria
    $location = $locations | Get-Random
    
    # Crear timestamp (retrocediendo en el tiempo)
    $timestamp = (Get-Date).AddMinutes(-($numberOfMetrics - $i) * 5).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    
    $body = @{
        temperature = $temperature
        location = $location
        timestamp = $timestamp
    } | ConvertTo-Json
    
    try {
        Invoke-RestMethod -Uri $apiUrl `
            -Method Post `
            -ContentType "application/json" `
            -Body $body `
            -ErrorAction Stop | Out-Null
        
        Write-Host "✅ [$i/$numberOfMetrics] $temperature°C @ $location - $timestamp" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ [$i/$numberOfMetrics] Error: $_" -ForegroundColor Red
    }
    
    Start-Sleep -Seconds $delaySeconds
}

Write-Host ""
Write-Host "✨ Generación completada! Abre http://localhost:4200 para ver el dashboard" -ForegroundColor Cyan
