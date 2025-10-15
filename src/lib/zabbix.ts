import axios from 'axios';

const API = process.env.ZABBIX_API_URL || process.env.ZABBIX_URL || 'http://34.195.37.40:8080/zabbix/api_jsonrpc.php';

function getEnvUser() {
  // Fallback a valores hardcodeados si las variables de entorno no están disponibles
  return process.env.ZABBIX_USER || 'Admin';
}

function getEnvPass() {
  // Fallback a valores hardcodeados si las variables de entorno no están disponibles
  return process.env.ZABBIX_PASS || 'DreamTeam2025';
}

type RpcReq = {
  jsonrpc: '2.0';
  method: string;
  params?: any;
  id: number | string;
  auth?: string | null;
};

type RpcRes<T = any> = {
  jsonrpc: '2.0';
  result?: T;
  error?: { code: number; message: string; data?: any };
  id: number | string;
};

let authToken: string | null = null;
let authExpiry = 0; // timestamp ms

async function rawCall<T = any>(req: RpcReq): Promise<RpcRes<T>> {
  const headers: any = { 
    'Content-Type': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  };
  
  // Create request body
  const requestBody: any = {
    jsonrpc: req.jsonrpc,
    method: req.method,
    params: req.params,
    id: req.id
  };
  
  // Add auth token to Authorization header for Zabbix API
  if (req.auth) {
    headers['Authorization'] = `Bearer ${req.auth}`;
  }
  
  const res = await axios.post<RpcRes<T>>(API, requestBody, {
    headers,
    timeout: 30000,
  });
  return res.data;
}

export async function loginOnce(user: string, password: string): Promise<string> {
  const now = Date.now();
  if (authToken && now < authExpiry - 5000) return authToken;

  const req: RpcReq = {
    jsonrpc: '2.0',
    method: 'user.login',
    params: { username: user, password },
    id: Date.now(),
  };
  const r = await rawCall<string>(req);
  if (r.error) throw new Error(r.error.data || r.error.message || 'zabbix login failed');
  authToken = r.result as unknown as string;
  authExpiry = Date.now() + 25 * 60 * 1000;
  return authToken;
}

async function loginIfNeeded(): Promise<string> {
  const now = Date.now();
  if (authToken && now < authExpiry - 5000) return authToken;
  
  const user = getEnvUser();
  const pass = getEnvPass();
  
  if (!user || !pass) {
    throw new Error('ZABBIX_USER/PASS not set in env');
  }
  
  return await loginOnce(user, pass);
}

export async function zabbixRequest(method: string, params?: any): Promise<any> {
  const noAuthMethods = ['apiinfo.version', 'user.login'];
  const needsAuth = !noAuthMethods.includes(method);
  
  if (needsAuth) {
    await loginIfNeeded();
  }
  
  const req: RpcReq = {
    jsonrpc: '2.0',
    method,
    params: params ?? {},
    id: Date.now(),
  };
  
  if (needsAuth && authToken) {
    req.auth = authToken;
  }
  
  const r = await rawCall<any>(req);
  if (r.error) throw r.error;
  return r.result;
}

export async function getHostByName(hostname: string) {
  return zabbixRequest('host.get', {
    output: ['hostid', 'host', 'name'],
    filter: { host: [hostname] },
    selectInterfaces: ['interfaceid', 'ip', 'dns', 'port'],
  });
}

export async function getItemsForHost(hostId: string) {
  return zabbixRequest('item.get', {
    output: ['itemid', 'name', 'key_', 'lastvalue', 'units', 'value_type'],
    hostids: hostId,
  });
}

export async function getLatestPoints(itemId: string, limit = 100, history = 3) {
  const res = await zabbixRequest('history.get', {
    output: 'extend',
    history,
    itemids: itemId,
    sortfield: 'clock',
    sortorder: 'DESC',
    limit,
  });
  return (res || []).reverse();
}
