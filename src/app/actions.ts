"use server";

import {
  hvacAutoControl,
  type HvacAutoControlInput,
  type HvacAutoControlOutput,
} from "@/ai/flows/hvac-auto-control";

import {
  getTemperatureHumidityInsights,
  type TemperatureHumidityInput,
  type TemperatureHumidityOutput,
} from "@/ai/flows/temperature-humidity-insights";

import {
    zabbixFetchData,
} from "@/ai/flows/zabbix-fetch-data";
import { ZabbixDataInput, ZabbixDataOutput } from "./zabbix/types";

type ActionResult<T> = {
    data: T | null;
    error: Error | null;
}

export async function runHvacAutoControl(
  input: HvacAutoControlInput
): Promise<ActionResult<HvacAutoControlOutput>> {
  try {
    const output = await hvacAutoControl(input);
    return { data: output, error: null };
  } catch (e: any) {
    return { data: null, error: new Error("AI failed to generate HVAC recommendation.") };
  }
}

export async function runGetTemperatureHumidityInsights(
  input: TemperatureHumidityInput
): Promise<ActionResult<TemperatureHumidityOutput>> {
  try {
    const output = await getTemperatureHumidityInsights(input);
    return { data: output, error: null };
  } catch (e: any) {
    return { data: null, error: new Error("AI failed to generate environment insights.") };
  }
}

export async function runZabbixFetchData(
    input: ZabbixDataInput
  ): Promise<ActionResult<ZabbixDataOutput>> {
    try {
      const output = await zabbixFetchData(input);
      return { data: output, error: null };
    } catch (e: any) {
      return { data: null, error: new Error("Failed to fetch Zabbix data.") };
    }
  }