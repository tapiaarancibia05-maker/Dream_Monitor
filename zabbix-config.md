# Configuración de Zabbix para Dream Monitor

## 🎯 Configuración Actual

- **IP del servidor Zabbix**: `34.195.37.40`
- **URL de la API**: `http://34.195.37.40/api_jsonrpc.php`
- **Usuario por defecto**: `Admin`
- **Contraseña por defecto**: `DreamTeam`

## 🔧 Pasos para Configurar

### 1. Crear archivo de variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con el siguiente contenido:

```bash
# Zabbix Configuration
ZABBIX_URL=http://34.195.37.40/api_jsonrpc.php
ZABBIX_USER=Admin
ZABBIX_PASS=zabbix

# Alternative environment variable names
ZABBIX_API_URL=http://34.195.37.40/api_jsonrpc.php
```

### 2. Verificar conectividad

Ejecuta el script de prueba:

```bash
node scripts/test-zabbix-connection.js
```

### 3. Verificar que Zabbix esté ejecutándose

- Accede a la interfaz web de Zabbix: `http://34.195.37.40`
- Verifica que puedas hacer login con las credenciales
- Verifica que la API esté habilitada

## 🚨 Solución de Problemas

### Si el servidor no responde:

1. **Verificar que Zabbix esté ejecutándose**:
   ```bash
   # En el servidor Zabbix
   systemctl status zabbix-server
   systemctl status zabbix-agent
   ```

2. **Verificar conectividad de red**:
   ```bash
   ping 34.195.37.40
   telnet 34.195.37.40 80
   ```

3. **Verificar que la API esté habilitada**:
   - En Zabbix Web: Administration → General → API
   - Asegúrate de que "Enable API" esté marcado

4. **Verificar firewall**:
   ```bash
   # En el servidor Zabbix
   ufw status
   # o
   firewall-cmd --list-all
   ```

### Si hay problemas de autenticación:

1. **Verificar credenciales**:
   - Usuario: `Admin`
   - Contraseña: `zabbix`
   - O las credenciales que configuraste

2. **Verificar permisos del usuario**:
   - El usuario debe tener permisos de API
   - El usuario debe estar activo

## 📊 Estado Actual

- ✅ **Dashboard funciona** con datos mock
- ⚠️ **Conexión con Zabbix** pendiente de verificación
- ✅ **Fallback automático** implementado
- ✅ **Indicador de estado** muestra el estado de la conexión

## 🎯 Próximos Pasos

1. **Verificar que Zabbix esté ejecutándose** en 34.195.37.40
2. **Crear el archivo `.env.local`** con la configuración
3. **Reiniciar el servidor de desarrollo**: `npm run dev`
4. **Verificar el indicador de estado** en el dashboard

El dashboard funcionará con datos mock hasta que se establezca la conexión con Zabbix.
