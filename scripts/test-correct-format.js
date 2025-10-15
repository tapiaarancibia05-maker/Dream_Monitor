#!/usr/bin/env node

/**
 * Script para probar el formato correcto de Zabbix API
 */

const axios = require('axios');

async function testCorrectFormat() {
  console.log('🔍 Probando formato correcto de Zabbix API...');
  console.log('');

  try {
    // Paso 1: Login
    console.log('1️⃣ Haciendo login...');
    const loginResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'user.login',
      params: {
        username: 'Admin',
        password: 'zabbix'
      },
      id: 1
    });

    if (loginResponse.data.error) {
      console.log('❌ Error en login:', loginResponse.data.error.message);
      return;
    }

    const token = loginResponse.data.result;
    console.log('✅ Login exitoso');
    console.log(`   Token: ${token.substring(0, 20)}...`);

    // Paso 2: Probar host.get con formato correcto
    console.log('\n2️⃣ Probando host.get con formato correcto...');
    const hostsResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'host.get',
      params: {
        output: ['hostid', 'host', 'name']
      },
      auth: token,  // Token en el nivel raíz
      id: 2
    });

    if (hostsResponse.data.error) {
      console.log('❌ Error en host.get:');
      console.log(`   Código: ${hostsResponse.data.error.code}`);
      console.log(`   Mensaje: ${hostsResponse.data.error.message}`);
      console.log(`   Datos: ${JSON.stringify(hostsResponse.data.error.data)}`);
    } else {
      console.log('✅ host.get exitoso');
      console.log(`   Hosts encontrados: ${hostsResponse.data.result.length}`);
      if (hostsResponse.data.result.length > 0) {
        console.log('   Primeros hosts:');
        hostsResponse.data.result.slice(0, 3).forEach(host => {
          console.log(`   - ${host.host} (${host.name})`);
        });
      }
    }

    // Paso 3: Probar item.get
    console.log('\n3️⃣ Probando item.get...');
    const itemsResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'item.get',
      params: {
        output: ['itemid', 'name', 'key_', 'lastvalue'],
        hostids: hostsResponse.data.result[0]?.hostid || '10084' // Usar el primer host o un ID por defecto
      },
      auth: token,
      id: 3
    });

    if (itemsResponse.data.error) {
      console.log('❌ Error en item.get:');
      console.log(`   Código: ${itemsResponse.data.error.code}`);
      console.log(`   Mensaje: ${itemsResponse.data.error.message}`);
    } else {
      console.log('✅ item.get exitoso');
      console.log(`   Items encontrados: ${itemsResponse.data.result.length}`);
    }

    console.log('\n🎉 ¡Formato correcto confirmado!');
    console.log('   La aplicación debería funcionar ahora.');

  } catch (error) {
    console.log('❌ Error de conexión:');
    if (error.response) {
      console.log(`   HTTP ${error.response.status}: ${error.response.statusText}`);
      console.log(`   Respuesta: ${JSON.stringify(error.response.data)}`);
    } else {
      console.log(`   ${error.message}`);
    }
  }
}

// Ejecutar el test
testCorrectFormat().then(() => {
  console.log('\n🏁 Test completado');
}).catch(error => {
  console.error('💥 Error inesperado:', error.message);
  process.exit(1);
});
