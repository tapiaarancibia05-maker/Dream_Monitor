#!/usr/bin/env node

/**
 * Script para debug de la API de Zabbix
 * Compara diferentes formatos de petición
 */

const axios = require('axios');

async function debugZabbixAPI() {
  console.log('🔍 Debug de la API de Zabbix...');
  console.log('📍 URL: http://34.195.37.40/api_jsonrpc.php');
  console.log('');

  try {
    // Test 1: apiinfo.version (sin autenticación)
    console.log('1️⃣ Probando apiinfo.version...');
    const versionResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'apiinfo.version',
      id: 1
    }, {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ apiinfo.version exitoso');
    console.log(`   Resultado: ${versionResponse.data.result}`);

    // Test 2: user.login
    console.log('\n2️⃣ Probando user.login...');
    const loginResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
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

    if (loginResponse.data.error) {
      console.log('❌ Error en login:');
      console.log(`   Código: ${loginResponse.data.error.code}`);
      console.log(`   Mensaje: ${loginResponse.data.error.message}`);
      console.log(`   Datos: ${JSON.stringify(loginResponse.data.error.data)}`);
      return;
    }

    console.log('✅ Login exitoso');
    const token = loginResponse.data.result;
    console.log(`   Token: ${token.substring(0, 20)}...`);

    // Test 3: host.get con token
    console.log('\n3️⃣ Probando host.get con token...');
    const hostsResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'host.get',
      params: {
        output: ['hostid', 'host', 'name']
      },
      auth: token,
      id: 3
    }, {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (hostsResponse.data.error) {
      console.log('❌ Error en host.get:');
      console.log(`   Código: ${hostsResponse.data.error.code}`);
      console.log(`   Mensaje: ${hostsResponse.data.error.message}`);
      console.log(`   Datos: ${JSON.stringify(hostsResponse.data.error.data)}`);
    } else {
      console.log('✅ host.get exitoso');
      console.log(`   Hosts encontrados: ${hostsResponse.data.result.length}`);
    }

    // Test 4: Comparar con el formato que usa la aplicación
    console.log('\n4️⃣ Probando formato de la aplicación...');
    const appFormatResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'host.get',
      params: {
        output: ['hostid', 'host', 'name']
      },
      id: Date.now()
    }, {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Dream-Monitor/1.5.0'
      }
    });

    if (appFormatResponse.data.error) {
      console.log('❌ Error en formato de aplicación:');
      console.log(`   Código: ${appFormatResponse.data.error.code}`);
      console.log(`   Mensaje: ${appFormatResponse.data.error.message}`);
      console.log(`   Datos: ${JSON.stringify(appFormatResponse.data.error.data)}`);
    } else {
      console.log('✅ Formato de aplicación funciona');
    }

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

// Ejecutar el debug
debugZabbixAPI().then(() => {
  console.log('\n🏁 Debug completado');
}).catch(error => {
  console.error('💥 Error inesperado:', error.message);
  process.exit(1);
});
