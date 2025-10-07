# Script para iniciar el dashboard con configuración de Zabbix
Write-Host "🚀 Iniciando Dream Monitor Dashboard con Zabbix..." -ForegroundColor Green

# Configurar variables de entorno
$env:ZABBIX_API_URL = "http://192.168.252.8/api_jsonrpc.php"
$env:ZABBIX_USER = "Admin"
$env:ZABBIX_PASS = "zabbix"
$env:ZABBIX_URL = "http://192.168.252.8/api_jsonrpc.php"

Write-Host "📋 Configuración de Zabbix:" -ForegroundColor Blue
Write-Host "  API URL: $env:ZABBIX_API_URL"
Write-Host "  Usuario: $env:ZABBIX_USER"
Write-Host "  Password: $env:ZABBIX_PASS"

Write-Host "`n🌐 Iniciando servidor de desarrollo..." -ForegroundColor Yellow
Write-Host "El dashboard estará disponible en: http://localhost:3000" -ForegroundColor Cyan

# Iniciar el servidor
npm run dev

