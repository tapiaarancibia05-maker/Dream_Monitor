"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Network, 
  Router, 
  Wifi, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  Settings
} from 'lucide-react';

interface SimpleDevice {
  id: string;
  name: string;
  ip: string;
  type: string;
  status: string;
}

export function SDNSimpleTopology() {
  const [devices, setDevices] = useState<SimpleDevice[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = async () => {
    setIsLoading(true);
    console.log('Loading devices...');
    
    // No mock devices - start with empty list
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log('No devices configured');
    setDevices([]);
    setIsLoading(false);
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'router':
        return <Router className="h-6 w-6" />;
      case 'switch':
        return <Network className="h-6 w-6" />;
      case 'firewall':
        return <Settings className="h-6 w-6" />;
      default:
        return <Network className="h-6 w-6" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'offline':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <XCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-100 text-green-800';
      case 'offline':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading network devices...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Network Devices</h3>
          <p className="text-sm text-muted-foreground">
            Simple view of network devices
          </p>
        </div>
        <Button onClick={loadDevices} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {devices.map((device) => (
          <Card key={device.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getDeviceIcon(device.type)}
                  <CardTitle className="text-lg">{device.name}</CardTitle>
                </div>
                <Badge className={getStatusColor(device.status)}>
                  {getStatusIcon(device.status)}
                  <span className="ml-1 capitalize">{device.status}</span>
                </Badge>
              </div>
              <CardDescription>
                {device.ip} • {device.type}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium">IP:</span> {device.ip}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Type:</span> {device.type}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Status:</span> 
                  <Badge className={`ml-2 ${getStatusColor(device.status)}`}>
                    {getStatusIcon(device.status)}
                    <span className="ml-1 capitalize">{device.status}</span>
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {devices.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center">
            <Network className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay dispositivos de red configurados</h3>
            <p className="text-gray-500 mb-4">
              Conecta routers para visualizar la topología de la red
            </p>
            <p className="text-sm text-gray-400">
              Los dispositivos aparecerán automáticamente cuando se conecten routers al sistema
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
