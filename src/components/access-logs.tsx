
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
import { Badge } from "@/components/ui/badge";
import { ScrollText } from "lucide-react";
import type { ZabbixDataOutput } from "@/app/zabbix/types";

type AccessLogsProps = {
  data: ZabbixDataOutput['accessLogs'];
}

export function AccessLogs({ data: logs }: AccessLogsProps) {
  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <ScrollText className="text-primary"/>
            Access Control Log
        </CardTitle>
        <CardDescription>Recent access events from the building's control system.</CardDescription>
      </CardHeader>
      <CardContent className="pr-2">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  <Badge
                    variant={log.status === "Success" ? "default" : "destructive"}
                  >
                    {log.status}
                  </Badge>
                </TableCell>
                <TableCell>{log.user}</TableCell>
                <TableCell>{log.location}</TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">{log.timestamp}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
