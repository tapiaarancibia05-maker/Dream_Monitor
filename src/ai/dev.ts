import { config } from 'dotenv';
config();

import '@/ai/flows/hvac-auto-control.ts';
import '@/ai/flows/temperature-humidity-insights.ts';
import '@/ai/flows/zabbix-fetch-data.ts';
