'use server';

/**
 * @fileOverview This file defines a flow for fetching monitoring data,
 * intended to be integrated with a Zabbix server in the future.
 *
 * @exports zabbixFetchData - The main function to trigger the data fetch.
 */

import { ZabbixDataInputSchema, ZabbixDataOutputSchema, type ZabbixDataInput, type ZabbixDataOutput } from '@/app/zabbix/types';
import { z } from 'zod';

export async function zabbixFetchData(input: ZabbixDataInput): Promise<ZabbixDataOutput> {
  // For now, return mock data directly; no genkit usage required.
  const now = new Date();
  return {
    upsStatus: {
      batteryLevel: 99,
      load: 45,
      isOnline: true,
      voltage: 238.5,
      runtime: 60,
    },
    hvacStatus: {
      temperature: 23.5,
      humidity: 48.2,
      optimalTemperature: 22,
    },
    environmentData: [
      { time: "12:00", temperature: 22, humidity: 55 },
      { time: "13:00", temperature: 23, humidity: 58 },
      { time: "14:00", temperature: 24, humidity: 62 },
      { time: "15:00", temperature: 23.5, humidity: 60 },
      { time: "16:00", temperature: 23, humidity: 57 },
      { time: "17:00", temperature: 22.5, humidity: 56 },
    ],
    accessLogs: [
      { id: 1, user: 'user_001', status: 'Success', timestamp: new Date(now.getTime() - 1000 * 60 * 5).toLocaleString(), location: "Main Entrance" },
      { id: 2, user: 'user_002', status: 'Failed', timestamp: new Date(now.getTime() - 1000 * 60 * 2).toLocaleString(), location: "Server Room" },
      { id: 3, user: 'user_003', status: 'Success', timestamp: new Date(now.getTime() - 1000 * 60 * 8).toLocaleString(), location: "Main Entrance" },
      { id: 4, user: 'user_001', status: 'Success', timestamp: new Date(now.getTime() - 1000 * 60 * 15).toLocaleString(), location: "Lab 1" },
      { id: 5, user: 'user_004', status: 'Failed', timestamp: new Date(now.getTime() - 1000 * 60 * 22).toLocaleString(), location: "Server Room" },
    ]
  };
}
