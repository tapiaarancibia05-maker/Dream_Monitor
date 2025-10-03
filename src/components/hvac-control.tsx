"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { AirVent } from "lucide-react";
import { Label } from "@/components/ui/label";
import type { ZabbixDataOutput } from "@/app/zabbix/types";

type HvacControlProps = {
    data: ZabbixDataOutput['hvacStatus'];
}

export function HvacControl({ data }: HvacControlProps) {
  const [optimalTemperature, setOptimalTemperature] = useState(data?.optimalTemperature ?? 22);

  useEffect(() => {
    if (data?.optimalTemperature) {
        setOptimalTemperature(data.optimalTemperature);
    }
  }, [data?.optimalTemperature]);

  const temperature = data?.temperature ?? 0;
  const humidity = data?.humidity ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <AirVent className="size-6 text-primary" />
          HVAC Control
        </CardTitle>
        <CardDescription>
          Monitor and control the climate in the main server room.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 rounded-lg p-4 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold">{temperature.toFixed(1)}°C</span>
                  <span className="text-sm text-muted-foreground">Current Temperature</span>
              </div>
               <div className="bg-muted/50 rounded-lg p-4 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold">{humidity.toFixed(1)}%</span>
                  <span className="text-sm text-muted-foreground">Current Humidity</span>
              </div>
          </div>
          <div className="space-y-2 pt-4">
              <div className="flex justify-between items-center">
                <Label htmlFor="optimalTemperature" className="flex items-center gap-1">
                    Target Temperature
                </Label>
                <span className="text-lg font-bold">{optimalTemperature}°C</span>
              </div>
              <Slider
                id="optimalTemperature"
                min={18}
                max={26}
                step={0.5}
                value={[optimalTemperature]}
                onValueChange={(v) => setOptimalTemperature(v[0])}
              />
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
