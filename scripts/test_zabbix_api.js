const { getHostByName } = require('../src/lib/zabbix');

(async () => {
  try {
    const res = await getHostByName('ZabbixServer');
    console.log('getHostByName result:', res);
  } catch (err) {
    console.error('error calling getHostByName:', err && err.stack ? err.stack : err);
    process.exit(1);
  }
})();