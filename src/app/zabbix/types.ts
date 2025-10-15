import { z } from 'zod';

// UPS Status Schema
const UPSStatusSchema = z.object({
  batteryLevel: z.number().min(0).max(100),
  load: z.number().min(0).max(100),
  isOnline: z.boolean(),
  voltage: z.number(),
  runtime: z.number(), // in minutes
});

// HVAC Status Schema
const HVACStatusSchema = z.object({
  temperature: z.number(),
  humidity: z.number().min(0).max(100),
  optimalTemperature: z.number(),
});

// Environment Data Point Schema
const EnvironmentDataPointSchema = z.object({
  time: z.string(),
  temperature: z.number(),
  humidity: z.number(),
});

// Access Log Schema
const AccessLogSchema = z.object({
  id: z.number(),
  user: z.string(),
  status: z.enum(['Success', 'Failed']),
  timestamp: z.string(),
  location: z.string(),
});

// Zabbix Data Input Schema
export const ZabbixDataInputSchema = z.object({
  hostname: z.string().optional().default('DREAM_MONITOR'),
  includeHistory: z.boolean().optional().default(true),
  timeRange: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
  }).optional(),
});

// Zabbix Data Output Schema
export const ZabbixDataOutputSchema = z.object({
  upsStatus: UPSStatusSchema,
  hvacStatus: HVACStatusSchema,
  environmentData: z.array(EnvironmentDataPointSchema),
  accessLogs: z.array(AccessLogSchema),
});

// Type exports
export type ZabbixDataInput = z.infer<typeof ZabbixDataInputSchema>;
export type ZabbixDataOutput = z.infer<typeof ZabbixDataOutputSchema>;
export type UPSStatus = z.infer<typeof UPSStatusSchema>;
export type HVACStatus = z.infer<typeof HVACStatusSchema>;
export type EnvironmentDataPoint = z.infer<typeof EnvironmentDataPointSchema>;
export type AccessLog = z.infer<typeof AccessLogSchema>;

// Zabbix API Response Types
export interface ZabbixHost {
  hostid: string;
  host: string;
  name: string;
  status: string;
  available: string;
}

export interface ZabbixItem {
  itemid: string;
  name: string;
  key_: string;
  lastvalue: string;
  units: string;
  value_type: string;
  status: string;
}

export interface ZabbixHistoryPoint {
  clock: string;
  value: string;
  ns: string;
}

// Error types
export interface ZabbixConnectionError {
  code: string;
  message: string;
  details?: string;
  suggestion?: string;
}

// Configuration types
export interface ZabbixConfig {
  url: string;
  username: string;
  password: string;
  timeout: number;
  retryAttempts: number;
}
