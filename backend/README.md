# Dream Monitor Backend

Backend consolidado para el sistema Dream Monitor con conectividad RESTCONF y SSH al router DreamHost.

## Características

- ✅ Conectividad RESTCONF con router DreamHost (192.168.1.87)
- ✅ Conectividad SSH con router DreamHost
- ✅ Extracción de interfaces con información completa (IPv4, IPv6, MTU)
- ✅ Extracción de VLANs activas del router
- ✅ Información del sistema del router
- ✅ API REST simple y eficiente

## Configuración del Router

- **IP**: 192.168.1.87
- **RESTCONF Usuario**: dreamapi
- **RESTCONF Contraseña**: dreamapi123
- **SSH Usuario**: dreamteam
- **SSH Contraseña**: dreamadmin

## Instalación y Uso

### Opción 1: Ejecución directa
```bash
cd backend
python dream_monitor_backend.py
```

### Opción 2: Con instalación automática
```bash
cd backend
python start.py
```

## Endpoints Disponibles

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/health` | GET | Estado del servidor |
| `/test-router` | GET | Probar conectividad RESTCONF |
| `/test-ssh` | GET | Probar conectividad SSH |
| `/interfaces` | GET | Obtener interfaces del router |
| `/system-info` | GET | Información del sistema |
| `/vlans` | GET | Obtener VLANs del router |

## Estructura de Archivos

```
backend/
├── dream_monitor_backend.py    # Servidor principal consolidado
├── start.py                   # Script de inicio
├── requirements.txt              # Dependencias Python
├── README.md                  # Este archivo
├── ssh_router_service.py      # Servicio SSH (legacy)
├── test_router_connection.py  # Pruebas de conectividad (legacy)
└── vlan_extractor.py          # Extractor de VLANs (legacy)
```

## Dependencias

- `requests==2.31.0` - Para peticiones HTTP/RESTCONF
- `paramiko==3.3.1` - Para conexiones SSH
- `urllib3==2.0.7` - Para manejo de URLs

## Uso desde el Frontend

El frontend Next.js se conecta automáticamente a `http://localhost:8001` para obtener datos del router.

## Troubleshooting

1. **Error de conexión**: Verificar que el router esté accesible en 192.168.1.87
2. **Error de autenticación**: Verificar credenciales del router
3. **Puerto ocupado**: Cambiar el puerto en `dream_monitor_backend.py` si es necesario