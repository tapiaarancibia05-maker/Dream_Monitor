import axios, { AxiosError } from 'axios';
import type { ZabbixConfig, ZabbixConnectionError, ZabbixHost, ZabbixItem, ZabbixHistoryPoint } from '@/app/zabbix/types';

export class ZabbixService {
  private config: ZabbixConfig;
  private authToken: string | null = null;
  private authExpiry: number = 0;

  constructor(config?: Partial<ZabbixConfig>) {
    this.config = {
      url: process.env.ZABBIX_URL || process.env.ZABBIX_API_URL || 'http://34.195.37.40:8080/zabbix/api_jsonrpc.php',
      username: process.env.ZABBIX_USER || 'Admin',
      password: process.env.ZABBIX_PASS || 'DreamTeam2025',
      timeout: 10000, // Reducido para diagnóstico más rápido
      retryAttempts: 2, // Reducido para evitar esperas largas
      ...config
    };
  }

  private async makeRequest(method: string, params: any = {}, retryCount = 0): Promise<any> {
    const requestBody = {
      jsonrpc: '2.0',
      method,
      params,
      id: Date.now()
    };

    // Preparar headers
    const headers: any = {
      'Content-Type': 'application/json',
      'User-Agent': 'Dream-Monitor/1.5.0'
    };

    // Para Zabbix, el token va en el header Authorization
    if (this.authToken && method !== 'user.login') {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    try {
      // Use WHATWG URL API instead of deprecated url.parse()
      const url = new URL(this.config.url);
      
      const response = await axios.post(url.toString(), requestBody, {
        headers,
        timeout: this.config.timeout
      });

      if (response.data.error) {
        console.error('Zabbix API Error Details:', {
          code: response.data.error.code,
          message: response.data.error.message,
          data: response.data.error.data,
          requestBody
        });
        throw new Error(`Zabbix API Error: ${response.data.error.message}`);
      }

      return response.data.result;
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.code === 'ECONNREFUSED') {
          throw new ZabbixConnectionError('Cannot connect to Zabbix server', 'ECONNREFUSED', 'Check if Zabbix server is running and accessible');
        }
        if (error.code === 'ETIMEDOUT') {
          throw new ZabbixConnectionError('Zabbix server timeout', 'ETIMEDOUT', 'Server may be overloaded, try again later');
        }
      }

      // Retry logic for transient errors
      if (retryCount < this.config.retryAttempts && this.shouldRetry(error)) {
        await this.delay(1000 * (retryCount + 1)); // Exponential backoff
        return this.makeRequest(method, params, retryCount + 1);
      }

      throw error;
    }
  }

  private shouldRetry(error: any): boolean {
    const retryableErrors = ['ETIMEDOUT', 'ECONNRESET', 'ENOTFOUND'];
    return retryableErrors.some(code => error.code === code);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async authenticate(): Promise<string> {
    const now = Date.now();
    if (this.authToken && now < this.authExpiry - 5000) {
      return this.authToken;
    }

    try {
      const result = await this.makeRequest('user.login', {
        username: this.config.username,
        password: this.config.password
      });

      this.authToken = result;
      this.authExpiry = now + 25 * 60 * 1000; // 25 minutes
      return this.authToken;
    } catch (error: any) {
      console.error('Zabbix authentication error:', error);
      
      // Provide more specific error messages
      if (error.message?.includes('Invalid user name or password')) {
        throw new ZabbixConnectionError(
          'Invalid credentials', 'AUTH_ERROR', 
          'Check ZABBIX_USER and ZABBIX_PASS environment variables'
        );
      }
      
      if (error.message?.includes('timeout')) {
        throw new ZabbixConnectionError(
          'Authentication timeout', 'AUTH_TIMEOUT', 
          'Zabbix server is not responding, check if it\'s running'
        );
      }
      
      throw new ZabbixConnectionError(
        'Authentication failed', 'AUTH_ERROR', 
        `Check Zabbix server configuration: ${error.message}`
      );
    }
  }

  async getHosts(): Promise<ZabbixHost[]> {
    await this.authenticate();
    return this.makeRequest('host.get', {
      output: ['hostid', 'host', 'name', 'status', 'available'],
      selectInterfaces: ['interfaceid', 'ip', 'dns', 'port']
    });
  }

  async getHostByName(hostname: string): Promise<ZabbixHost[]> {
    await this.authenticate();
    return this.makeRequest('host.get', {
      output: ['hostid', 'host', 'name', 'status', 'available'],
      filter: { host: [hostname] },
      selectInterfaces: ['interfaceid', 'ip', 'dns', 'port']
    });
  }

  async getItems(hostId: string, itemKeys?: string[]): Promise<ZabbixItem[]> {
    await this.authenticate();
    
    const params: any = {
      output: ['itemid', 'name', 'key_', 'lastvalue', 'units', 'value_type', 'status'],
      hostids: hostId
    };

    if (itemKeys && itemKeys.length > 0) {
      params.filter = { key_: itemKeys };
    }

    return this.makeRequest('item.get', params);
  }

  async getHistory(itemId: string, historyType: number = 3, limit: number = 100): Promise<ZabbixHistoryPoint[]> {
    await this.authenticate();
    return this.makeRequest('history.get', {
      output: 'extend',
      history: historyType,
      itemids: itemId,
      sortfield: 'clock',
      sortorder: 'DESC',
      limit
    });
  }

  async getSystemMetrics(hostname: string = 'DREAM_MONITOR') {
    try {
      const hosts = await this.getHostByName(hostname);
      if (!hosts || hosts.length === 0) {
        throw new Error(`Host '${hostname}' not found`);
      }

      const hostId = hosts[0].hostid;
      
      // Get system metrics
      const items = await this.getItems(hostId, [
        'system.cpu.load[all,avg1]',
        'system.cpu.util[,user]',
        'system.cpu.util[,system]',
        'system.localtime'
      ]);

      const loadItem = items.find(item => item.key_ === 'system.cpu.load[all,avg1]');
      const cpuUserItem = items.find(item => item.key_ === 'system.cpu.util[,user]');
      const cpuSystemItem = items.find(item => item.key_ === 'system.cpu.util[,system]');
      const timeItem = items.find(item => item.key_ === 'system.localtime');

      // Get server time history
      let serverTime: any[] = [];
      if (timeItem) {
        try {
          const timeHistory = await this.getHistory(timeItem.itemid, 3, 20);
          serverTime = timeHistory.map(point => ({
            clock: parseInt(point.clock),
            value: parseInt(point.value)
          }));
        } catch (error) {
          console.warn('Failed to get server time history:', error);
          serverTime = [{
            clock: Math.floor(Date.now() / 1000),
            value: parseInt(timeItem.lastvalue || '0')
          }];
        }
      }

      return {
        systemLoad: {
          last: [parseFloat(loadItem?.lastvalue || '0')],
          min: [parseFloat(loadItem?.lastvalue || '0') * 0.8],
          avg: [parseFloat(loadItem?.lastvalue || '0')],
          max: [parseFloat(loadItem?.lastvalue || '0') * 1.2],
          times: [Math.floor(Date.now() / 1000)]
        },
        cpuUsage: {
          last: {
            guest_nice: 0,
            guest: 0,
            softirq: 0,
            user: parseFloat(cpuUserItem?.lastvalue || '0'),
            system: parseFloat(cpuSystemItem?.lastvalue || '0')
          },
          avg: {
            guest_nice: 0,
            guest: 0,
            softirq: 0,
            user: parseFloat(cpuUserItem?.lastvalue || '0'),
            system: parseFloat(cpuSystemItem?.lastvalue || '0')
          }
        },
        serverTime
      };
    } catch (error) {
      console.error('Failed to get system metrics:', error);
      throw error;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.authenticate();
      return true;
    } catch (error) {
      console.error('Zabbix connection test failed:', error);
      return false;
    }
  }
}

// Custom error class for Zabbix connection issues
class ZabbixConnectionError extends Error {
  public code: string;
  public suggestion: string;

  constructor(message: string, code: string, suggestion: string) {
    super(message);
    this.name = 'ZabbixConnectionError';
    this.code = code;
    this.suggestion = suggestion;
  }
}

// Export singleton instance
export const zabbixService = new ZabbixService();
