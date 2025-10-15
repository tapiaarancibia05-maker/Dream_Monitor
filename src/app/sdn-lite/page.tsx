"use client";

import React, { useState, useEffect } from 'react';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Router, 
  Wifi, 
  Download, 
  Plus, 
  Trash2, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  Eye,
  Edit,
  Save,
  X,
  Terminal
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InterfaceStatsComponent } from '@/components/sdn-interface-stats';
import { VlanManager } from '@/components/sdn-vlan-manager';
import { SDNTopology } from '@/components/sdn-topology';
import { SDNSimpleTopology } from '@/components/sdn-simple-topology';
import { RouterConnectivityTest } from '@/components/router-connectivity-test';
import type { Interface } from '@/app/sdn-lite/types';

interface RouterConnection {
  id: string;
  name: string;
  ip: string;
  username: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSeen: Date;
}


interface Vlan {
  id: number;
  name: string;
  description: string;
  interfaces: string[];
}

export default function SDNLitePage() {
  const [routers, setRouters] = useState<RouterConnection[]>([]);
  const [selectedRouter, setSelectedRouter] = useState<RouterConnection | null>(null);
  const [interfaces, setInterfaces] = useState<Interface[]>([]);
  const [vlans, setVlans] = useState<Vlan[]>([]);
  const [showRun, setShowRun] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newRouter, setNewRouter] = useState({
    name: '',
    ip: '',
    username: '',
    password: ''
  });
  const [showAddRouter, setShowAddRouter] = useState(false);

  // Initialize with empty data
  useEffect(() => {
    // No mock routers - start with empty list
    setRouters([]);

    const mockInterfaces: Interface[] = [
      { name: 'GigabitEthernet0/0/1', status: 'up', description: 'Uplink to Core', speed: '1000Mbps' },
      { name: 'GigabitEthernet0/0/2', status: 'up', description: 'Access Port', vlan: 10, speed: '1000Mbps' },
      { name: 'GigabitEthernet0/0/3', status: 'down', description: 'Unused Port', speed: '1000Mbps' },
      { name: 'GigabitEthernet0/0/4', status: 'up', description: 'Trunk Port', vlan: 20, speed: '1000Mbps' }
    ];
    setInterfaces(mockInterfaces);

    const mockVlans: Vlan[] = [
      { id: 10, name: 'VLAN-10', description: 'Management VLAN', interfaces: ['GigabitEthernet0/0/2'] },
      { id: 20, name: 'VLAN-20', description: 'User VLAN', interfaces: ['GigabitEthernet0/0/4'] },
      { id: 30, name: 'VLAN-30', description: 'Guest VLAN', interfaces: [] }
    ];
    setVlans(mockVlans);
  }, []);

  const connectToRouter = async (router: RouterConnection) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate connection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setSelectedRouter(router);
      setRouters(prev => prev.map(r => 
        r.id === router.id ? { ...r, status: 'connected', lastSeen: new Date() } : r
      ));
    } catch (err) {
      setError('Failed to connect to router');
      setRouters(prev => prev.map(r => 
        r.id === router.id ? { ...r, status: 'error' } : r
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const fetchShowRun = async () => {
    if (!selectedRouter) return;
    
    setIsLoading(true);
    try {
      // Simulate fetching show run
      await new Promise(resolve => setTimeout(resolve, 1500));
      setShowRun(`! Configuration for ${selectedRouter.name}
!
version 15.1
service timestamps debug datetime msec
service timestamps log datetime msec
no service password-encryption
!
hostname ${selectedRouter.name}
!
interface GigabitEthernet0/0/1
 description Uplink to Core
 ip address 192.168.1.1 255.255.255.0
 duplex auto
 speed auto
!
interface GigabitEthernet0/0/2
 description Access Port
 switchport access vlan 10
 switchport mode access
!
interface GigabitEthernet0/0/3
 description Unused Port
 shutdown
!
interface GigabitEthernet0/0/4
 description Trunk Port
 switchport trunk allowed vlan 20
 switchport mode trunk
!
vlan 10
 name Management
!
vlan 20
 name User
!
end`);
    } catch (err) {
      setError('Failed to fetch show run');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInterfaces = async () => {
    if (!selectedRouter) return;
    
    setIsLoading(true);
    try {
      // Fetch interfaces from RESTCONF backend
      const response = await fetch('http://localhost:8001/interfaces', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success && data.interfaces) {
        // Convert RESTCONF interface data to our interface format
        const convertedInterfaces = data.interfaces.map((iface: any) => ({
          name: iface.name,
          status: iface.enabled ? 'up' : 'down',
          description: iface.description || 'No description',
          vlan: undefined, // Will be populated from VLAN data
          ip: iface.ipv4_address || undefined,
          subnet: iface.ipv4_netmask || undefined,
          speed: '1000Mbps', // Default speed
          mtu: iface.mtu || undefined,
          type: iface.type || 'ethernet',
          // Nueva información RESTCONF
          enabled: iface.enabled,
          ipv4_address: iface.ipv4_address,
          ipv4_netmask: iface.ipv4_netmask,
          ipv4_forwarding: iface.ipv4_forwarding,
          ipv6_addresses: iface.ipv6_addresses,
          ipv6_forwarding: iface.ipv6_forwarding
        }));
        
        setInterfaces(convertedInterfaces);
      } else {
        // Fallback to mock data if RESTCONF fails
        setInterfaces([
          {
            name: 'GigabitEthernet0/0/0',
            status: 'up',
            description: 'Connected to Core Switch',
            vlan: 1,
            ip: '192.168.1.87',
            speed: '1000Mbps'
          },
          {
            name: 'GigabitEthernet0/0/1',
            status: 'up',
            description: 'Connected to Access Switch',
            vlan: 10,
            ip: '10.0.0.1',
            speed: '1000Mbps'
          },
          {
            name: 'GigabitEthernet0/0/2',
            status: 'down',
            description: 'Management Interface',
            vlan: undefined,
            ip: '172.16.0.1',
            speed: '1000Mbps'
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching interfaces:', error);
      // Set empty interfaces on error
      setInterfaces([]);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadShowRun = () => {
    if (!showRun) return;
    
    const blob = new Blob([showRun], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedRouter?.name || 'router'}_show_run.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const addRouter = () => {
    if (!newRouter.name || !newRouter.ip || !newRouter.username) {
      setError('Please fill all required fields');
      return;
    }
    
    const router: RouterConnection = {
      id: Date.now().toString(),
      name: newRouter.name,
      ip: newRouter.ip,
      username: newRouter.username,
      status: 'disconnected',
      lastSeen: new Date()
    };
    
    setRouters(prev => [...prev, router]);
    setNewRouter({ name: '', ip: '', username: '', password: '' });
    setShowAddRouter(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'disconnected':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <XCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'disconnected':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <ProtectedLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Access SDN-Lite</h1>
            <p className="text-muted-foreground">
              Network device management and configuration
            </p>
          </div>
          <Button onClick={() => setShowAddRouter(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Router
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="routers" className="space-y-4">
          <TabsList>
            <TabsTrigger value="routers">Routers</TabsTrigger>
            <TabsTrigger value="topology">Topology</TabsTrigger>
            <TabsTrigger value="connectivity">Connectivity</TabsTrigger>
            <TabsTrigger value="interfaces" disabled={!selectedRouter}>
              Interfaces
            </TabsTrigger>
            <TabsTrigger value="vlans" disabled={!selectedRouter}>
              VLANs
            </TabsTrigger>
            <TabsTrigger value="config" disabled={!selectedRouter}>
              Configuration
            </TabsTrigger>
          </TabsList>

          <TabsContent value="routers" className="space-y-4">
            {routers.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <Router className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No hay routers configurados</h3>
                  <p className="text-gray-500 mb-4">
                    Agrega tu primer router para comenzar a gestionar la red
                  </p>
                  <Button onClick={() => setShowAddRouter(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Router
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {routers.map((router) => (
                <Card key={router.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{router.name}</CardTitle>
                      <Badge className={getStatusColor(router.status)}>
                        {getStatusIcon(router.status)}
                        <span className="ml-1 capitalize">{router.status}</span>
                      </Badge>
                    </div>
                    <CardDescription>
                      {router.ip} • {router.username}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">
                        Last seen: {router.lastSeen.toLocaleString()}
                      </div>
                      <Button 
                        onClick={() => connectToRouter(router)}
                        disabled={isLoading || router.status === 'connected'}
                        className="w-full"
                      >
                        {router.status === 'connected' ? (
                          <>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Connected
                          </>
                        ) : (
                          <>
                            <Wifi className="h-4 w-4 mr-2" />
                            Connect
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            )}

            {showAddRouter && (
              <Card>
                <CardHeader>
                  <CardTitle>Add New Router</CardTitle>
                  <CardDescription>
                    Configure connection details for a new network device
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Router Name</Label>
                      <Input
                        id="name"
                        value={newRouter.name}
                        onChange={(e) => setNewRouter(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Router-Core-01"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ip">IP Address</Label>
                      <Input
                        id="ip"
                        value={newRouter.ip}
                        onChange={(e) => setNewRouter(prev => ({ ...prev, ip: e.target.value }))}
                        placeholder="192.168.1.1"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        value={newRouter.username}
                        onChange={(e) => setNewRouter(prev => ({ ...prev, username: e.target.value }))}
                        placeholder="admin"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={newRouter.password}
                        onChange={(e) => setNewRouter(prev => ({ ...prev, password: e.target.value }))}
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setShowAddRouter(false)}>
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    <Button onClick={addRouter}>
                      <Save className="h-4 w-4 mr-2" />
                      Add Router
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="topology" className="space-y-4">
            <SDNSimpleTopology />
          </TabsContent>

          <TabsContent value="connectivity" className="space-y-4">
            <RouterConnectivityTest />
          </TabsContent>

          <TabsContent value="interfaces" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Interface Status</h3>
              <Button onClick={fetchInterfaces} disabled={!selectedRouter || isLoading}>
                <RefreshCw className="h-4 w-4 mr-2" />
                {isLoading ? 'Loading...' : 'Refresh'}
              </Button>
            </div>
            
            {!selectedRouter ? (
              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-6 text-center">
                  <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No Router Selected</h3>
                  <p className="text-gray-300">
                    Please select a router from the Routers tab to view interface information.
                  </p>
                </CardContent>
              </Card>
            ) : interfaces.length === 0 ? (
              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-6 text-center">
                  <Wifi className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No Interfaces Found</h3>
                  <p className="text-gray-300 mb-4">
                    No interfaces were found for the selected router.
                  </p>
                  <Button onClick={fetchInterfaces} variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Try Again
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="space-y-2">
                  {interfaces.map((iface, index) => (
                    <Card key={index} className="bg-gray-900 border-gray-700">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="font-medium text-white">{iface.name}</div>
                              <div className="text-sm text-gray-300">{iface.description}</div>
                              {iface.vlan && (
                                <Badge variant="secondary" className="bg-gray-700 text-white border-gray-600">
                                  VLAN {iface.vlan}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center space-x-4">
                              <Badge className={iface.status === 'up' ? 'bg-green-900 text-white' : 'bg-red-900 text-white'}>
                                {iface.status === 'up' ? (
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                ) : (
                                  <XCircle className="h-3 w-3 mr-1" />
                                )}
                                {iface.status}
                              </Badge>
                              {iface.speed && (
                                <span className="text-sm text-gray-300">{iface.speed}</span>
                              )}
                            </div>
                          </div>
                          
                          {/* Información adicional RESTCONF */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            {iface.ipv4_address && (
                              <div className="bg-gray-800 p-2 rounded">
                                <span className="text-gray-300">IPv4:</span>
                                <span className="text-white ml-2">{iface.ipv4_address}</span>
                                {iface.ipv4_netmask && (
                                  <span className="text-gray-400 ml-1">/{iface.ipv4_netmask}</span>
                                )}
                              </div>
                            )}
                            
                            {iface.ipv6_addresses && iface.ipv6_addresses.length > 0 && (
                              <div className="bg-gray-800 p-2 rounded">
                                <span className="text-gray-300">IPv6:</span>
                                <span className="text-white ml-2">{iface.ipv6_addresses[0]}</span>
                                {iface.ipv6_addresses.length > 1 && (
                                  <span className="text-gray-400 ml-1">+{iface.ipv6_addresses.length - 1} más</span>
                                )}
                              </div>
                            )}
                            
                            {iface.mtu && (
                              <div className="bg-gray-800 p-2 rounded">
                                <span className="text-gray-300">MTU:</span>
                                <span className="text-white ml-2">{iface.mtu}</span>
                              </div>
                            )}
                            
                            {iface.type && (
                              <div className="bg-gray-800 p-2 rounded">
                                <span className="text-gray-300">Tipo:</span>
                                <span className="text-white ml-2">{iface.type}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {/* Interface Statistics */}
                {interfaces.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold mb-4 text-white">Interface Statistics</h4>
                    <div className="grid gap-4 md:grid-cols-2">
                      {interfaces.slice(0, 4).map((iface, index) => (
                        <InterfaceStatsComponent
                          key={index}
                          routerId={selectedRouter.id}
                          interfaceName={iface.name}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="vlans" className="space-y-4">
            {selectedRouter ? (
              <VlanManager 
                routerId={selectedRouter.id}
                interfaces={interfaces}
                onVlanChange={() => {
                  // Refresh VLANs when changes occur
                  console.log('VLAN configuration changed');
                }}
              />
            ) : (
              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-6 text-center">
                  <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No Router Selected</h3>
                  <p className="text-gray-300">
                    Please connect to a router first to manage VLANs
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="config" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Configuration</h3>
              <div className="space-x-2">
                <Button onClick={fetchShowRun} disabled={isLoading}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {isLoading ? 'Loading...' : 'Fetch Show Run'}
                </Button>
                {showRun && (
                  <Button onClick={downloadShowRun}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                )}
              </div>
            </div>
            
            {!selectedRouter ? (
              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-6 text-center">
                  <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No Router Selected</h3>
                  <p className="text-gray-300">
                    Please select a router from the Routers tab to view configuration.
                  </p>
                </CardContent>
              </Card>
            ) : showRun ? (
              <Card className="bg-gray-900 border-gray-700">
                <CardHeader className="bg-gray-800">
                  <CardTitle className="text-white">Show Run - {selectedRouter?.name}</CardTitle>
                  <CardDescription className="text-gray-300">
                    Current running configuration
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <pre className="bg-black text-white p-4 rounded-lg text-sm font-mono overflow-x-auto border">
                    {showRun}
                  </pre>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-6 text-center">
                  <Terminal className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No Configuration Loaded</h3>
                  <p className="text-gray-300 mb-4">
                    Click "Fetch Show Run" to load the current configuration.
                  </p>
                  <Button onClick={fetchShowRun} disabled={isLoading}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {isLoading ? 'Loading...' : 'Fetch Show Run'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </ProtectedLayout>
  );
}
