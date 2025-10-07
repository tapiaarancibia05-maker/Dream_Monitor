"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Thermometer } from "lucide-react";
import type { ZabbixDataOutput } from "@/app/zabbix/types";

type EnvironmentMonitorProps = {
    data: ZabbixDataOutput['environmentData'];
}

export function EnvironmentMonitor({ data }: EnvironmentMonitorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Thermometer className="text-primary"/>
                Environment Monitor
            </div>
        </CardTitle>
        <CardDescription>
          Historical temperature and humidity data.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false}/>
            <XAxis dataKey="time" />
            <YAxis yAxisId="left" stroke="hsl(var(--chart-1))" />
            <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-2))" />
            <Tooltip
                contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))'
                }}
             />
            <Legend />
            <Bar key="temperature" yAxisId="left" dataKey="temperature" fill="hsl(var(--chart-1))" name="Temperature (°C)" radius={[4, 4, 0, 0]} />
            <Bar key="humidity" yAxisId="right" dataKey="humidity" fill="hsl(var(--chart-2))" name="Humidity (%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
