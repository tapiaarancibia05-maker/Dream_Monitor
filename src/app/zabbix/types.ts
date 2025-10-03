import { z } from 'zod';

const UpsStatusSchema = z.object({
    batteryLevel: z.number(),
    load: z.number(),
    isOnline: z.boolean(),
    voltage: z.number(),
    runtime: z.number(),
  });
  
  const HvacStatusSchema = z.object({
    temperature: z.number(),
    humidity: z.number(),
    optimalTemperature: z.number(),
  });
  
  const EnvironmentDataSchema = z.object({
    time: z.string(),
    temperature: z.number(),
    humidity: z.number(),
  });
  
  const AccessLogEntrySchema = z.object({
    id: z.number(),
    user: z.string(),
    status: z.enum(['Success', 'Failed']),
    timestamp: z.string(),
    location: z.string(),
  });
  
  export const ZabbixDataOutputSchema = z.object({
    upsStatus: UpsStatusSchema.optional(),
    hvacStatus: HvacStatusSchema.optional(),
    environmentData: z.array(EnvironmentDataSchema),
    accessLogs: z.array(AccessLogEntrySchema),
  });
  export type ZabbixDataOutput = z.infer<typeof ZabbixDataOutputSchema>;
  
  export const ZabbixDataInputSchema = z.object({});
  export type ZabbixDataInput = z.infer<typeof ZabbixDataInputSchema>;