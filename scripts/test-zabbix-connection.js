#!/usr/bin/env node

/**
 * Script para probar la conexión con el servidor Zabbix
 * Uso: node scripts/test-zabbix-connection.js
 */

const axios = require('axios');

const ZABBIX_URL = 'http://34.195.37.40:8080/zabbix/api_jsonrpc.php';
const ZABBIX_USER = 'Admin';
const ZABBIX_PASS = 'DreamTeam2025';

async function testZabbixConnection() {
  console.log('🔍 Probando conexión con Zabbix...');
  console.log(`📍 URL: ${ZABBIX_URL}`);
  console.log(`👤 Usuario: ${ZABBIX_USER}`);
  console.log('');

  try {
    // Test 1: Verificar que el servidor responde
    console.log('1️⃣ Verificando que el servidor responde...');
    const response = await axios.post(ZABBIX_URL, {
      jsonrpc: '2.0',
      method: 'apiinfo.version',
      id: 1
    }, {
      timeout: 5000, // Reducido para diagnóstico más rápido
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Dream-Monitor-Test/1.0'
      }
    });

    if (response.data.result) {
      console.log(`✅ Servidor responde - Versión: ${response.data.result}`);
    } else {
      console.log('❌ Servidor no responde correctamente');
      return;
    }

    // Test 2: Intentar autenticación
    console.log('\n2️⃣ Probando autenticación...');
    const authResponse = await axios.post(ZABBIX_URL, {
      jsonrpc: '2.0',
      method: 'user.login',
      params: {
        username: ZABBIX_USER,
        password: ZABBIX_PASS
      },
      id: 2
    }, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (authResponse.data.result) {
      console.log('✅ Autenticación exitosa');
      const token = authResponse.data.result;
      
      // Test 3: Obtener hosts
      console.log('\n3️⃣ Obteniendo lista de hosts...');
      const hostsResponse = await axios.post(ZABBIX_URL, {
        jsonrpc: '2.0',
        method: 'host.get',
        params: {
          output: ['hostid', 'host', 'name'],
          selectInterfaces: ['interfaceid', 'ip', 'dns', 'port']
        },
        auth: token,
        id: 3
      }, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (hostsResponse.data.result) {
        console.log(`✅ Encontrados ${hostsResponse.data.result.length} hosts`);
        
        // Buscar el host "Zabbix server"
        const zabbixServer = hostsResponse.data.result.find(host => 
          host.host === 'Zabbix server' || host.name === 'Zabbix server'
        );
        
        if (zabbixServer) {
          console.log(`✅ Host "Zabbix server" encontrado (ID: ${zabbixServer.hostid})`);
          
          // Test 4: Obtener items del sistema
          console.log('\n4️⃣ Obteniendo métricas del sistema...');
          const itemsResponse = await axios.post(ZABBIX_URL, {
            jsonrpc: '2.0',
            method: 'item.get',
            params: {
              output: ['itemid', 'name', 'key_', 'lastvalue', 'units'],
              hostids: zabbixServer.hostid,
              filter: {
                key_: [
                  'system.cpu.load[all,avg1]',
                  'system.cpu.util[,user]',
                  'system.cpu.util[,system]',
                  'system.localtime'
                ]
              }
            },
            auth: token,
            id: 4
          }, {
            timeout: 10000,
            headers: {
              'Content-Type': 'application/json'
            }
          });

          if (itemsResponse.data.result) {
            console.log(`✅ Encontrados ${itemsResponse.data.result.length} items del sistema`);
            itemsResponse.data.result.forEach(item => {
              console.log(`   📊 ${item.name}: ${item.lastvalue} ${item.units || ''}`);
            });
          } else {
            console.log('⚠️ No se encontraron items del sistema');
          }
        } else {
          console.log('⚠️ Host "Zabbix server" no encontrado');
          console.log('   Hosts disponibles:');
          hostsResponse.data.result.slice(0, 5).forEach(host => {
            console.log(`   - ${host.host} (${host.name})`);
          });
        }
      } else {
        console.log('❌ No se pudieron obtener los hosts');
      }
    } else {
      console.log('❌ Error de autenticación');
      if (authResponse.data.error) {
        console.log(`   Error: ${authResponse.data.error.message}`);
      }
    }

  } catch (error) {
    console.log('❌ Error de conexión:');
    if (error.code === 'ECONNREFUSED') {
      console.log('   El servidor Zabbix no está ejecutándose o no es accesible');
      console.log('   Verifica que el servidor esté corriendo en 34.195.37.40');
      console.log('   🔧 Soluciones:');
      console.log('      - Verificar que Zabbix esté instalado y ejecutándose');
      console.log('      - Verificar que el puerto 80/443 esté abierto');
      console.log('      - Verificar conectividad de red: ping 34.195.37.40');
    } else if (error.code === 'ETIMEDOUT') {
      console.log('   Timeout de conexión - el servidor puede estar sobrecargado');
      console.log('   🔧 Soluciones:');
      console.log('      - El servidor puede estar procesando muchas consultas');
      console.log('      - Verificar recursos del servidor (CPU, memoria)');
      console.log('      - Intentar nuevamente en unos minutos');
    } else if (error.code === 'ENOTFOUND') {
      console.log('   No se puede resolver el nombre del servidor');
      console.log('   🔧 Soluciones:');
      console.log('      - Verificar que la IP 34.195.37.40 sea correcta');
      console.log('      - Verificar conectividad de red');
    } else {
      console.log(`   ${error.message}`);
    }
    
    console.log('\n🔍 Diagnóstico adicional:');
    console.log('   - Verificar que el servidor Zabbix esté ejecutándose');
    console.log('   - Verificar que la API esté habilitada en Zabbix');
    console.log('   - Verificar firewall y reglas de red');
      console.log('   - Probar acceso directo: http://34.195.37.40:8080/zabbix/api_jsonrpc.php');
  }
}

// Ejecutar el test
testZabbixConnection().then(() => {
  console.log('\n🏁 Test completado');
}).catch(error => {
  console.error('💥 Error inesperado:', error.message);
  process.exit(1);
});
