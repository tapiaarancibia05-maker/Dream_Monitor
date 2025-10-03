"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BatteryCharging } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import type { ZabbixDataOutput } from "@/app/zabbix/types";

type UPSStatusProps = {
    data: ZabbixDataOutput['upsStatus'];
}

export function UPSStatus({ data }: UPSStatusProps) {
  const batteryLevel = data?.batteryLevel ?? 0;
  const load = data?.load ?? 0;
  const isOnline = data?.isOnline ?? false;
  const voltage = data?.voltage ?? 0;
  const runtime = data?.runtime ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <BatteryCharging className="text-primary" />
            UPS Status
        </CardTitle>
        <CardDescription>Uninterruptible Power Supply monitoring.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <Label>Battery Level</Label>
                <span className="font-bold">{batteryLevel}%</span>
            </div>
            <Progress value={batteryLevel} />
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
                <p className="text-muted-foreground">Status</p>
                <Badge variant={isOnline ? "default" : "destructive"}>
                    {isOnline ? "Online" : "Offline"}
                </Badge>
            </div>
            <div className="space-y-1">
                <p className="text-muted-foreground">Est. Runtime</p>
                <p>{runtime} min</p>
            </div>
            <div className="space-y-1">
                <p className="text-muted-foreground">Input Voltage</p>
                <p>{voltage} V</p>
            </div>
            <div className="space-y-1">
                <p className="text-muted-foreground">Load</p>
                <p>{load}%</p>
            </div>
        </div>

      </CardContent>
    </Card>
  );
}
