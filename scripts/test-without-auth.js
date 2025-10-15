#!/usr/bin/env node

/**
 * Script para probar sin campo auth
 */

const axios = require('axios');

async function testWithoutAuth() {
  console.log('🔍 Probando sin campo auth...');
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

    // Paso 2: Probar host.get SIN campo auth
    console.log('\n2️⃣ Probando host.get SIN campo auth...');
    const hostsResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'host.get',
      params: {
        output: ['hostid', 'host', 'name']
      },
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
    }

    // Paso 3: Probar con token en headers
    console.log('\n3️⃣ Probando con token en headers...');
    const headersResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'host.get',
      params: {
        output: ['hostid', 'host', 'name']
      },
      id: 3
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (headersResponse.data.error) {
      console.log('❌ Error con headers:');
      console.log(`   Código: ${headersResponse.data.error.code}`);
      console.log(`   Mensaje: ${headersResponse.data.error.message}`);
    } else {
      console.log('✅ Headers funcionan');
      console.log(`   Hosts encontrados: ${headersResponse.data.result.length}`);
    }

    // Paso 4: Probar con token en params
    console.log('\n4️⃣ Probando con token en params...');
    const paramsResponse = await axios.post('http://34.195.37.40/api_jsonrpc.php', {
      jsonrpc: '2.0',
      method: 'host.get',
      params: {
        output: ['hostid', 'host', 'name'],
        auth: token
      },
      id: 4
    });

    if (paramsResponse.data.error) {
      console.log('❌ Error con params:');
      console.log(`   Código: ${paramsResponse.data.error.code}`);
      console.log(`   Mensaje: ${paramsResponse.data.error.message}`);
    } else {
      console.log('✅ Params funcionan');
      console.log(`   Hosts encontrados: ${paramsResponse.data.result.length}`);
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

// Ejecutar el test
testWithoutAuth().then(() => {
  console.log('\n🏁 Test completado');
}).catch(error => {
  console.error('💥 Error inesperado:', error.message);
  process.exit(1);
});
