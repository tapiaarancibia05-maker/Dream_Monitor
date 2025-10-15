import { zabbixService } from './zabbix-service';

export interface HVACData {
  temperature: {
    value: number;
    unit: string;
    timestamp: number;
  };
  humidity: {
    value: number;
    unit: string;
    timestamp: number;
  };
  host: string;
  lastUpdate: string;
}

export class HVACService {
  async getHVACData(hostname: string = 'DREAM_MONITOR'): Promise<HVACData> {
    try {
      // Obtener el host
      const hosts = await zabbixService.getHostByName(hostname);
      if (!hosts || hosts.length === 0) {
        throw new Error(`Host '${hostname}' not found`);
      }

      const hostId = hosts[0].hostid;
      
      // Obtener items específicos de HVAC
      const items = await zabbixService.getItems(hostId, [
        'sensor.temp',  // Temperatura
        'sensor.hum'    // Humedad
      ]);

      const tempItem = items.find(item => item.key_ === 'sensor.temp');
      const humItem = items.find(item => item.key_ === 'sensor.hum');

      const now = Date.now();

      return {
        temperature: {
          value: parseFloat(tempItem?.lastvalue || '0'),
          unit: '°C',
          timestamp: now
        },
        humidity: {
          value: parseFloat(humItem?.lastvalue || '0'),
          unit: '%',
          timestamp: now
        },
        host: hostname,
        lastUpdate: new Date(now).toLocaleString()
      };
    } catch (error) {
      console.error('Error getting HVAC data:', error);
      throw error;
    }
  }

  async getHVACHistory(hostname: string = 'DREAM_MONITOR', limit: number = 24): Promise<any[]> {
    try {
      const hosts = await zabbixService.getHostByName(hostname);
      if (!hosts || hosts.length === 0) {
        throw new Error(`Host '${hostname}' not found`);
      }

      const hostId = hosts[0].hostid;
      const items = await zabbixService.getItems(hostId, ['sensor.temp', 'sensor.hum']);

      const historyData = [];
      
      for (const item of items) {
        try {
          const history = await zabbixService.getHistory(item.itemid, 3, limit);
          historyData.push({
            key: item.key_,
            name: item.name,
            unit: item.units,
            data: history.map(point => ({
              timestamp: parseInt(point.clock) * 1000,
              value: parseFloat(point.value)
            }))
          });
        } catch (error) {
          console.warn(`Could not get history for ${item.key_}:`, error);
        }
      }

      return historyData;
    } catch (error) {
      console.error('Error getting HVAC history:', error);
      throw error;
    }
  }
}

export const hvacService = new HVACService();
