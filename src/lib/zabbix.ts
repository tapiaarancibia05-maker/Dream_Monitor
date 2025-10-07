import axios from 'axios';

const API = process.env.ZABBIX_API_URL || process.env.ZABBIX_URL || 'http://127.0.0.1/api_jsonrpc.php';
const ENV_USER = process.env.ZABBIX_USER;
const ENV_PASS = process.env.ZABBIX_PASS;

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
  const headers: any = { 'Content-Type': 'application/json' };
  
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
    timeout: 30000, // Aumentar timeout a 30 segundos
  });
  return res.data;
}

export async function loginOnce(user: string, password: string): Promise<string> {
  const now = Date.now();
  // if there's a cached token, return it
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
  authExpiry = Date.now() + 25 * 60 * 1000; // 25 minutes
  return authToken;
}

async function loginIfNeeded(): Promise<string> {
  const now = Date.now();
  if (authToken && now < authExpiry - 5000) return authToken;
  if (!ENV_USER || !ENV_PASS) throw new Error('ZABBIX_USER/PASS not set in env');
  return await loginOnce(ENV_USER, ENV_PASS);
}

export async function zabbixRequest(method: string, params?: any): Promise<any> {
  // Methods that don't require authentication
  const noAuthMethods = ['apiinfo.version', 'user.login'];
  const needsAuth = !noAuthMethods.includes(method);
  
  // Ensure we have a token only if needed
  if (needsAuth) {
    await loginIfNeeded();
  }
  
  const req: RpcReq = {
    jsonrpc: '2.0',
    method,
    params: params ?? {},
    id: Date.now(),
  };
  
  // Only add auth token if method requires it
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
