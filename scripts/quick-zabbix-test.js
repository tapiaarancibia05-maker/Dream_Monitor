#!/usr/bin/env node

/**
 * Script rápido para probar la conexión con Zabbix
 */

const axios = require('axios');

async function quickTest() {
  console.log('🚀 Prueba rápida de conexión con Zabbix...');
  console.log('📍 IP: 34.195.37.40');
  console.log('👤 Usuario: Admin');
  console.log('');

  try {
    // Test 1: Verificar que el servidor responde
    console.log('1️⃣ Probando conexión HTTP...');
    const response = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'apiinfo.version',
      id: 1
    }, {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Servidor responde');
    console.log(`   Status: ${response.status}`);
    console.log(`   Versión: ${response.data.result || 'N/A'}`);

    // Test 2: Probar autenticación
    console.log('\n2️⃣ Probando autenticación...');
    const authResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'user.login',
      params: {
        username: 'Admin',
        password: 'zabbix'
      },
      id: 2
    }, {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (authResponse.data.result) {
      console.log('✅ Autenticación exitosa');
      console.log('   Token obtenido correctamente');
      
      // Test 3: Probar obtener hosts
      console.log('\n3️⃣ Probando obtención de hosts...');
      const hostsResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
        jsonrpc: '2.0',
        method: 'host.get',
        params: {
          output: ['hostid', 'host', 'name']
        },
        auth: authResponse.data.result,
        id: 3
      }, {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (hostsResponse.data.result) {
        console.log(`✅ Hosts obtenidos: ${hostsResponse.data.result.length} encontrados`);
        console.log('   Primeros hosts:');
        hostsResponse.data.result.slice(0, 3).forEach(host => {
          console.log(`   - ${host.host} (${host.name})`);
        });
      }

      console.log('\n🎉 ¡Conexión con Zabbix exitosa!');
      console.log('   La aplicación debería funcionar correctamente con datos reales.');

    } else {
      console.log('❌ Error de autenticación');
      if (authResponse.data.error) {
        console.log(`   Error: ${authResponse.data.error.message}`);
      }
    }

  } catch (error) {
    console.log('❌ Error de conexión:');
    
    if (error.code === 'ECONNREFUSED') {
      console.log('   El servidor no está ejecutándose o no es accesible');
    } else if (error.code === 'ETIMEDOUT') {
      console.log('   Timeout de conexión');
    } else if (error.response) {
      console.log(`   HTTP ${error.response.status}: ${error.response.statusText}`);
      if (error.response.data) {
        console.log(`   Respuesta: ${JSON.stringify(error.response.data)}`);
      }
    } else {
      console.log(`   ${error.message}`);
    }
    
    console.log('\n💡 Soluciones:');
    console.log('   - Verificar que Zabbix esté ejecutándose en 34.195.37.40');
    console.log('   - Verificar que la API esté habilitada');
    console.log('   - Verificar credenciales (Admin/zabbix)');
    console.log('   - Verificar firewall y puertos');
  }
}

// Ejecutar el test
quickTest().then(() => {
  console.log('\n🏁 Test completado');
}).catch(error => {
  console.error('💥 Error inesperado:', error.message);
  process.exit(1);
});
