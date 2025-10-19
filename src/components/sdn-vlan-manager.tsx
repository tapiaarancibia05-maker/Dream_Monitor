"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  Network,
  Users,
  Settings,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Vlan, Interface } from '@/app/sdn-lite/types';

interface VlanManagerProps {
  routerId: string;
  interfaces: Interface[];
  onVlanChange: () => void;
}

export function VlanManager({ routerId, interfaces, onVlanChange }: VlanManagerProps) {
  const [vlans, setVlans] = useState<Vlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingVlan, setEditingVlan] = useState<Vlan | null>(null);
  const [newVlan, setNewVlan] = useState({
    id: 0,
    name: '',
    description: '',
    interfaces: [] as string[]
  });

  useEffect(() => {
    fetchVlans();
  }, [routerId]);

  const fetchVlans = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Usar el nuevo endpoint RESTCONF
      const response = await fetch('http://localhost:8001/vlans', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.vlans) {
        // Convertir datos RESTCONF al formato esperado
        const convertedVlans = data.vlans.map((vlan: any) => ({
          id: parseInt(vlan.id) || 0,
          name: vlan.name || `VLAN ${vlan.id}`,
          description: vlan.name || `VLAN ${vlan.id}`,
          status: vlan.status || 'active',
          type: vlan.type || 'Configured',
          source: vlan.source || 'RESTCONF',
          interfaces: [] // Se puede poblar con interfaces asociadas
        }));
        
        setVlans(convertedVlans);
      } else {
        // Fallback a datos mock si RESTCONF falla
        setVlans([
          { id: 1, name: 'Management', description: 'Management VLAN', interfaces: [], status: 'active' },
          { id: 10, name: 'Users', description: 'User VLAN', interfaces: [], status: 'active' },
          { id: 20, name: 'Servers', description: 'Server VLAN', interfaces: [], status: 'active' }
        ]);
      }
    } catch (err: any) {
      setError(err.message);
      // Fallback a datos mock en caso de error
      setVlans([
        { id: 1, name: 'Management', description: 'Management VLAN', interfaces: [], status: 'active' },
        { id: 10, name: 'Users', description: 'User VLAN', interfaces: [], status: 'active' }, 
        { id: 20, name: 'Servers', description: 'Server VLAN', interfaces: [], status: 'active' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const createVlan = async () => {
    if (!newVlan.name || newVlan.id === 0) {
      setError('Please fill all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/sdn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createVlan',
          routerId,
          vlanId: newVlan.id,
          name: newVlan.name,
          description: newVlan.description
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create VLAN');
      }

      setNewVlan({ id: 0, name: '', description: '', interfaces: [] });
      setShowCreateDialog(false);
      fetchVlans();
      onVlanChange();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const assignInterface = async (vlanId: number, interfaceName: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/sdn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'assignInterface',
          routerId,
          interfaceName,
          vlanId,
          mode: 'access'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to assign interface');
      }

      fetchVlans();
      onVlanChange();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const removeInterface = async (vlanId: number, interfaceName: string) => {
    setIsLoading(true);
    try {
      // Simulate removing interface from VLAN
      setVlans(prev => prev.map(vlan => 
        vlan.id === vlanId 
          ? { ...vlan, interfaces: vlan.interfaces.filter(iface => iface !== interfaceName) }
          : vlan
      ));
      onVlanChange();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getAvailableInterfaces = (vlanId: number): Interface[] => {
    const vlan = vlans.find(v => v.id === vlanId);
    const assignedInterfaces = vlan?.interfaces || [];
    return interfaces.filter(iface => !assignedInterfaces.includes(iface.name));
  };

  const getVlanStatusColor = (status: string): string => {
    return status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            VLAN Management Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={fetchVlans} className="mt-2">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">VLAN Management</h3>
          <p className="text-sm text-gray-300">
            Configure VLANs and assign interfaces
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={fetchVlans} 
            disabled={isLoading}
            variant="outline"
            className="bg-gray-700 text-white border-gray-600"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Loading...' : 'Refresh from Router'}
          </Button>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create VLAN
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New VLAN</DialogTitle>
              <DialogDescription>
                Configure a new VLAN for your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vlanId">VLAN ID</Label>
                <Input
                  id="vlanId"
                  type="number"
                  value={newVlan.id}
                  onChange={(e) => setNewVlan(prev => ({ ...prev, id: parseInt(e.target.value) || 0 }))}
                  placeholder="10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vlanName">VLAN Name</Label>
                <Input
                  id="vlanName"
                  value={newVlan.name}
                  onChange={(e) => setNewVlan(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="VLAN-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vlanDescription">Description</Label>
                <Input
                  id="vlanDescription"
                  value={newVlan.description}
                  onChange={(e) => setNewVlan(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Management VLAN"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={createVlan} disabled={isLoading}>
                {isLoading ? 'Creating...' : 'Create VLAN'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {vlans.map((vlan) => (
          <Card key={vlan.id} className="bg-gray-900 border-gray-700">
            <CardHeader className="bg-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Network className="h-5 w-5" />
                    VLAN {vlan.id} - {vlan.name}
                  </CardTitle>
                  <CardDescription className="text-gray-300">{vlan.description}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getVlanStatusColor(vlan.status)}>
                    {vlan.status}
                  </Badge>
                  <Button variant="outline" size="sm" className="bg-gray-700 text-white border-gray-600">
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="bg-gray-900">
              <div className="space-y-4">
                {/* Información del Router */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="bg-gray-800 p-3 rounded">
                    <span className="text-gray-300">Estado:</span>
                    <span className="text-white ml-2">{vlan.status || 'N/A'}</span>
                  </div>
                  <div className="bg-gray-800 p-3 rounded">
                    <span className="text-gray-300">Tipo:</span>
                    <span className="text-white ml-2">N/A</span>
                  </div>
                  <div className="bg-gray-800 p-3 rounded">
                    <span className="text-gray-300">Fuente:</span>
                    <span className="text-white ml-2">N/A</span>
                  </div>
                </div>

                {/* Assigned Interfaces */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white">Assigned Interfaces</span>
                    <span className="text-sm text-gray-300">
                      {vlan.interfaces.length} interface(s)
                    </span>
                  </div>
                  {vlan.interfaces.length > 0 ? (
                    <div className="space-y-1">
                      {vlan.interfaces.map((ifaceName) => (
                        <div key={ifaceName} className="flex items-center justify-between p-2 bg-gray-800 rounded">
                          <span className="text-sm">{ifaceName}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeInterface(vlan.id, ifaceName)}
                            disabled={isLoading}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No interfaces assigned</p>
                  )}
                </div>

                {/* Assign New Interface */}
                {getAvailableInterfaces(vlan.id).length > 0 && (
                  <div>
                    <div className="flex items-center gap-2">
                      <Select onValueChange={(value) => assignInterface(vlan.id, value)}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Select interface to assign" />
                        </SelectTrigger>
                        <SelectContent>
                          {getAvailableInterfaces(vlan.id).map((iface) => (
                            <SelectItem key={iface.name} value={iface.name}>
                              {iface.name} - {iface.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // This will be handled by the Select onValueChange
                        }}
                        disabled={isLoading}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {vlans.length === 0 && !isLoading && (
          <Card>
            <CardContent className="p-6 text-center">
              <Network className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No VLANs configured</h3>
              <p className="text-gray-500 mb-4">
                Create your first VLAN to start organizing your network
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create VLAN
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
