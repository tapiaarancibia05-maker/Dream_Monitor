import { zabbixService } from './zabbix-service';
import { environmentDB } from './database';

export interface EnvironmentDataPoint {
  time: string;
  temperature: number;
  humidity: number;
  timestamp: number;
}

export interface EnvironmentHistoryData {
  temperature: Array<{
    timestamp: number;
    value: number;
  }>;
  humidity: Array<{
    timestamp: number;
    value: number;
  }>;
}

export class EnvironmentService {
  async getEnvironmentData(hostname: string = 'DREAM_MONITOR'): Promise<EnvironmentDataPoint[]> {
    try {
      // Obtener datos históricos de la base de datos
      const historyData = environmentDB.getEnvironmentHistory(hostname, 24);
      
      if (historyData.length === 0) {
        // Si no hay datos históricos, obtener datos actuales y crear el primer registro
        const currentData = await this.getCurrentEnvironmentData(hostname);
        
        // Guardar el primer punto de datos
        environmentDB.addEnvironmentData({
          hostname,
          temperature: currentData.temperature,
          humidity: currentData.humidity,
          timestamp: currentData.timestamp
        });
        
        // Retornar solo el punto actual
        return [{
          time: new Date(currentData.timestamp).toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          temperature: currentData.temperature,
          humidity: currentData.humidity,
          timestamp: currentData.timestamp
        }];
      }

      // Calcular promedios por hora
      const hourlyAverages = this.calculateHourlyAverages(historyData);
      
      // Convertir a formato del gráfico
      return hourlyAverages.map(data => ({
        time: new Date(data.timestamp).toLocaleTimeString('es-ES', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        temperature: data.temperature,
        humidity: data.humidity,
        timestamp: data.timestamp
      }));
    } catch (error) {
      console.error('Error getting environment data:', error);
      throw error;
    }
  }

  // Calcular promedios por hora
  private calculateHourlyAverages(historyData: any[]): EnvironmentDataPoint[] {
    // Agrupar datos por hora
    const hourlyGroups: { [key: string]: any[] } = {};
    
    historyData.forEach(data => {
      const date = new Date(data.timestamp);
      const hourKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
      
      if (!hourlyGroups[hourKey]) {
        hourlyGroups[hourKey] = [];
      }
      hourlyGroups[hourKey].push(data);
    });

    // Calcular promedios para cada hora
    const hourlyAverages: EnvironmentDataPoint[] = [];
    
    Object.entries(hourlyGroups).forEach(([hourKey, dataPoints]) => {
      if (dataPoints.length > 0) {
        const avgTemperature = dataPoints.reduce((sum, point) => sum + point.temperature, 0) / dataPoints.length;
        const avgHumidity = dataPoints.reduce((sum, point) => sum + point.humidity, 0) / dataPoints.length;
        
        // Usar el timestamp de la primera medición de la hora
        const firstTimestamp = Math.min(...dataPoints.map(p => p.timestamp));
        
        hourlyAverages.push({
          time: new Date(firstTimestamp).toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          temperature: Math.round(avgTemperature * 10) / 10, // Redondear a 1 decimal
          humidity: Math.round(avgHumidity * 10) / 10,
          timestamp: firstTimestamp
        });
      }
    });

    // Ordenar por timestamp
    return hourlyAverages.sort((a, b) => a.timestamp - b.timestamp);
  }

  async getCurrentEnvironmentData(hostname: string = 'DREAM_MONITOR'): Promise<{
    temperature: number;
    humidity: number;
    timestamp: number;
  }> {
    try {
      const hosts = await zabbixService.getHostByName(hostname);
      if (!hosts || hosts.length === 0) {
        throw new Error(`Host '${hostname}' not found`);
      }

      const hostId = hosts[0].hostid;
      const items = await zabbixService.getItems(hostId, ['sensor.temp', 'sensor.hum']);

      const tempItem = items.find(item => item.key_ === 'sensor.temp');
      const humItem = items.find(item => item.key_ === 'sensor.hum');

      const currentData = {
        temperature: parseFloat(tempItem?.lastvalue || '0'),
        humidity: parseFloat(humItem?.lastvalue || '0'),
        timestamp: Date.now()
      };

      // Almacenar datos actuales en la base de datos
      environmentDB.addEnvironmentData({
        hostname,
        temperature: currentData.temperature,
        humidity: currentData.humidity,
        timestamp: currentData.timestamp
      });

      return currentData;
    } catch (error) {
      console.error('Error getting current environment data:', error);
      throw error;
    }
  }

  // Método para obtener estadísticas de la base de datos
  getEnvironmentStats(hostname: string = 'DREAM_MONITOR') {
    return environmentDB.getEnvironmentStats(hostname);
  }
}

export const environmentService = new EnvironmentService();
