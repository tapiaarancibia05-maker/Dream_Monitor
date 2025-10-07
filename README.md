# Dream Monitor v1.5

Un dashboard de monitoreo en tiempo real integrado con Zabbix para supervisar sistemas y infraestructura.

## 🚀 Características

- **Integración con Zabbix**: Conexión directa con servidor Zabbix para datos en tiempo real
- **Dashboard Responsivo**: Interfaz moderna y adaptable a diferentes dispositivos
- **Monitoreo en Tiempo Real**: 
  - System Load (carga del sistema)
  - CPU Usage (uso de CPU por usuario y sistema)
  - Server Time (tiempo del servidor con comparación de zona horaria)
- **Manejo de Errores**: Gestión robusta de errores con mensajes informativos
- **Auto-refresh**: Actualización automática de datos cada 10 segundos
- **Comparación de Zonas Horarias**: Visualización de diferencias entre servidor y sistema

## 🛠️ Tecnologías

- **Next.js 14**: Framework de React para aplicaciones web
- **TypeScript**: Tipado estático para JavaScript
- **Tailwind CSS**: Framework de CSS para diseño responsivo
- **Zabbix API**: Integración con API de Zabbix para datos de monitoreo
- **Recharts**: Librería de gráficos para visualización de datos

## 📋 Requisitos

- Node.js 18+ 
- Servidor Zabbix accesible
- Credenciales de Zabbix (usuario y contraseña)

## 🚀 Instalación

1. **Clonar el repositorio**:
   ```bash
   git clone <repository-url>
   cd Dream_Monitor
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**:
   Crear archivo `.env.local`:
   ```env
   ZABBIX_API_URL=http://192.168.252.8/api_jsonrpc.php
   ZABBIX_USER=Admin
   ZABBIX_PASS=zabbix
   ```

4. **Ejecutar en modo desarrollo**:
   ```bash
   npm run dev
   ```

5. **Acceder al dashboard**:
   ```
   http://localhost:3000/zabbix
   ```

## 📊 Funcionalidades del Dashboard

### Dashboard Principal
- **System Load**: Carga promedio del sistema (1 minuto)
- **CPU Usage**: Uso de CPU por usuario y sistema
- **Server Time**: Tiempo del servidor Zabbix con comparación

### Características Técnicas
- **Autenticación Bearer Token**: Segura con Zabbix API
- **Timeout Management**: Manejo de timeouts con reintentos
- **Error Handling**: Mensajes de error claros y soluciones sugeridas
- **Responsive Design**: Adaptable a móviles, tablets y desktop

## 🔧 Configuración de Zabbix

### Requisitos del Servidor Zabbix
- Zabbix Server 7.4.2+
- API habilitada
- Usuario con permisos de lectura
- Items de monitoreo configurados:
  - `system.cpu.load[all,avg1]`
  - `system.cpu.util[,user]`
  - `system.cpu.util[,system]`
  - `system.localtime`

### Solución de Problemas

#### Error de Timeout
Si el dashboard muestra "Zabbix server timeout":
1. Verificar que el servidor Zabbix esté ejecutándose
2. Comprobar conectividad de red
3. Verificar credenciales en `.env.local`

#### Error de Zona Horaria
Si la hora del servidor es incorrecta:
1. Configurar zona horaria en el servidor Zabbix
2. Sincronizar con servidor NTP
3. Verificar configuración del sistema operativo

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── api/zabbix/          # API routes para Zabbix
│   └── zabbix/              # Dashboard principal
├── components/              # Componentes reutilizables
├── lib/                     # Utilidades y configuración
└── hooks/                   # React hooks personalizados
```

## 🚀 Scripts Disponibles

- `npm run dev`: Ejecutar en modo desarrollo
- `npm run build`: Construir para producción
- `npm run start`: Ejecutar en modo producción
- `npm run lint`: Ejecutar linter

## 📝 Changelog

### v1.5.0
- ✅ Integración completa con Zabbix
- ✅ Dashboard de monitoreo en tiempo real
- ✅ Manejo robusto de errores
- ✅ Comparación de zonas horarias
- ✅ UI mejorada con mejor contraste
- ✅ Limpieza de código y optimización

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 📞 Soporte

Para soporte técnico o preguntas:
- Crear un issue en GitHub
- Contactar al equipo de desarrollo

---

**Dream Monitor v1.5** - Monitoreo inteligente para infraestructura moderna