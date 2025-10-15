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
  Eye,
  Settings
} from 'lucide-react';
import type { NetworkDevice, NetworkTopology } from '@/app/sdn-lite/types';

interface TopologyProps {
  routerId?: string;
  onDeviceSelect?: (device: NetworkDevice) => void;
}

export function SDNTopology({ routerId, onDeviceSelect }: TopologyProps) {
  const [topology, setTopology] = useState<NetworkTopology | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<NetworkDevice | null>(null);

  useEffect(() => {
    fetchTopology();
  }, [routerId]);

  // Debug: Log when topology changes
  useEffect(() => {
    if (topology) {
      console.log('Topology loaded:', topology);
    }
  }, [topology]);

  const fetchTopology = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Fetching topology...');
      // Simulate fetching network topology
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockTopology: NetworkTopology = {
        devices: [
          {
            id: '1',
            name: 'Core-Router-01',
            ip: '192.168.1.1',
            type: 'router',
            vendor: 'Cisco',
            model: 'ISR4331',
            os: 'IOS',
            version: '16.12.04',
            uptime: 86400,
            interfaces: [],
            status: 'online'
          },
          {
            id: '2',
            name: 'Access-Switch-01',
            ip: '192.168.1.2',
            type: 'switch',
            vendor: 'Cisco',
            model: 'Catalyst 2960',
            os: 'IOS',
            version: '15.2',
            uptime: 172800,
            interfaces: [],
            status: 'online'
          },
          {
            id: '3',
            name: 'Access-Switch-02',
            ip: '192.168.1.3',
            type: 'switch',
            vendor: 'Cisco',
            model: 'Catalyst 2960',
            os: 'IOS',
            version: '15.2',
            uptime: 172800,
            interfaces: [],
            status: 'offline'
          },
          {
            id: '4',
            name: 'Firewall-01',
            ip: '192.168.1.4',
            type: 'firewall',
            vendor: 'Fortinet',
            model: 'FortiGate 60E',
            os: 'FortiOS',
            version: '7.0.5',
            uptime: 259200,
            interfaces: [],
            status: 'online'
          }
        ],
        connections: [
          { from: '1', to: '2', interface: 'GigabitEthernet0/0/1', type: 'ethernet' },
          { from: '1', to: '3', interface: 'GigabitEthernet0/0/2', type: 'ethernet' },
          { from: '1', to: '4', interface: 'GigabitEthernet0/0/3', type: 'ethernet' },
          { from: '2', to: '3', interface: 'GigabitEthernet0/1/1', type: 'ethernet' }
        ],
        vlans: [
          { id: 10, name: 'Management', description: 'Management VLAN', interfaces: [], status: 'active' },
          { id: 20, name: 'Users', description: 'User VLAN', interfaces: [], status: 'active' },
          { id: 30, name: 'Guests', description: 'Guest VLAN', interfaces: [], status: 'active' }
        ]
      };
      
      console.log('Setting topology:', mockTopology);
      setTopology(mockTopology);
    } catch (err: any) {
      console.error('Error fetching topology:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'router':
        return <Router className="h-6 w-6" />;
      case 'switch':
        return <Network className="h-6 w-6" />;
      case 'firewall':
        return <Settings className="h-6 w-6" />;
      case 'access-point':
        return <Wifi className="h-6 w-6" />;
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
      case 'maintenance':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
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
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatUptime = (seconds: number): string => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleDeviceClick = (device: NetworkDevice) => {
    setSelectedDevice(device);
    onDeviceSelect?.(device);
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            Topology Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600">{error}</p>
          <Button onClick={fetchTopology} className="mt-2">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading network topology...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!topology) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Network className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Topology Data</h3>
          <p className="text-gray-500">
            Unable to load network topology information
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Network Topology</h3>
          <p className="text-sm text-muted-foreground">
            Overview of network devices and connections
          </p>
        </div>
        <Button onClick={fetchTopology} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Network Devices */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {topology.devices && topology.devices.length > 0 ? topology.devices.map((device) => (
          <Card 
            key={device.id} 
            className={`cursor-pointer hover:shadow-md transition-shadow ${
              selectedDevice?.id === device.id ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => handleDeviceClick(device)}
          >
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
                {device.vendor} {device.model} • {device.ip}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium">OS:</span> {device.os} {device.version}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Uptime:</span> {formatUptime(device.uptime)}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Type:</span> {device.type}
                </div>
              </div>
            </CardContent>
          </Card>
        )) : (
          <div className="col-span-full text-center py-8">
            <p className="text-muted-foreground">No devices found</p>
          </div>
        )}
      </div>

      {/* Network Connections */}
      <Card>
        <CardHeader>
          <CardTitle>Network Connections</CardTitle>
          <CardDescription>
            Physical and logical connections between devices
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topology.connections.map((connection, index) => {
              const fromDevice = topology.devices.find(d => d.id === connection.from);
              const toDevice = topology.devices.find(d => d.id === connection.to);
              
              return (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(fromDevice?.type || '')}
                      <span className="font-medium">{fromDevice?.name}</span>
                    </div>
                    <div className="text-gray-400">→</div>
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(toDevice?.type || '')}
                      <span className="font-medium">{toDevice?.name}</span>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {connection.interface} • {connection.type}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* VLAN Information */}
      <Card>
        <CardHeader>
          <CardTitle>VLAN Configuration</CardTitle>
          <CardDescription>
            Virtual LANs configured in the network
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {topology.vlans.map((vlan) => (
              <div key={vlan.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium">VLAN {vlan.id}</div>
                  <div className="text-sm text-muted-foreground">{vlan.name}</div>
                  <div className="text-sm text-muted-foreground">{vlan.description}</div>
                </div>
                <Badge variant={vlan.status === 'active' ? 'default' : 'secondary'}>
                  {vlan.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Selected Device Details */}
      {selectedDevice && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Device Details: {selectedDevice.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium">IP Address:</span> {selectedDevice.ip}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Vendor:</span> {selectedDevice.vendor}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Model:</span> {selectedDevice.model}
                </div>
                <div className="text-sm">
                  <span className="font-medium">OS:</span> {selectedDevice.os}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium">Version:</span> {selectedDevice.version}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Uptime:</span> {formatUptime(selectedDevice.uptime)}
                </div>
                <div className="text-sm">
                  <span className="font-medium">Status:</span> 
                  <Badge className={`ml-2 ${getStatusColor(selectedDevice.status)}`}>
                    {getStatusIcon(selectedDevice.status)}
                    <span className="ml-1 capitalize">{selectedDevice.status}</span>
                  </Badge>
                </div>
                <div className="text-sm">
                  <span className="font-medium">Type:</span> {selectedDevice.type}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
