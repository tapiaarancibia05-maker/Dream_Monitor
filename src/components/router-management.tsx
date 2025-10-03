
"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Router } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";


type Interface = {
  name: string;
  status: "Up" | "Down";
  traffic: number;
};

type RouterInfo = {
  hostname: string;
  model: string;
  cpu: number;
  memory: number;
  interfaces: Interface[];
};

const routerInfo: RouterInfo = {
  hostname: "Cisco Router",
  model: "Cisco 2901",
  cpu: 26.4,
  memory: 58.0,
  interfaces: [
    { name: "GigabitEthernet0/0", status: "Up", traffic: 16.7 },
    { name: "GigabitEthernet0/1", status: "Up", traffic: 87.1 },
    { name: "Serial0/0/0", status: "Down", traffic: 0.0 },
    { name: "Vlan1", status: "Up", traffic: 0.0 },
  ],
};

export function RouterManagement() {

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <Router className="text-primary"/>
            Cisco Router Status
        </CardTitle>
        <CardDescription>Live metrics from the core network router.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label>CPU Usage</Label>
                <Progress value={routerInfo.cpu} />
                <span className="text-xs text-muted-foreground">{routerInfo.cpu}%</span>
            </div>
             <div className="space-y-2">
                <Label>Memory Usage</Label>
                <Progress value={routerInfo.memory} className="[&>div]:bg-accent" />
                <span className="text-xs text-muted-foreground">{routerInfo.memory}%</span>
            </div>
        </div>
        <div>
            <h4 className="font-medium mb-2">Interface Status</h4>
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Interface</TableHead>
                    <TableHead className="text-right">Traffic</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {routerInfo.interfaces.map(intf => (
                        <TableRow key={intf.name}>
                            <TableCell className="flex items-center gap-2">
                                <span className={cn("h-2 w-2 rounded-full", intf.status === 'Up' ? 'bg-green-500' : 'bg-red-500')} />
                                {intf.name}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">{intf.traffic} Mbps</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
  );
}
