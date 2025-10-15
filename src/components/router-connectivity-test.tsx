"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Router, 
  Wifi, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  RefreshCw,
  Terminal,
  Network,
  Clock,
  User,
  Key,
  Globe
} from 'lucide-react';

interface ConnectivityResult {
  success: boolean;
  message: string;
  response_time: number;
  router_info?: {
    version: string;
    model: string;
    uptime: string;
  };
  interfaces?: Array<{
    name: string;
    ip: string | null;
    status: string;
    protocol: string;
  }>;
  error?: string;
  timestamp: string;
}

export function RouterConnectivityTest() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ConnectivityResult | null>(null);
  const [routerConfig, setRouterConfig] = useState({
    ip: '192.168.1.87',
    username: 'dreamteam',
    password: 'dreamadmin',
    port: 22
  });

  const testConnectivity = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      // Usar el nuevo endpoint RESTCONF
      const response = await fetch('http://localhost:8001/test-router', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Convertir la respuesta al formato esperado
      const connectivityResult: ConnectivityResult = {
        success: data.success,
        message: data.message,
        response_time: data.response_time,
        router_info: data.success ? {
          version: "Cisco IOS XE (RESTCONF)",
          model: "DreamHost Router",
          uptime: "N/A"
        } : undefined,
        interfaces: data.success ? [
          { name: "GigabitEthernet0/0/0", ip: "192.168.1.87", status: "up", protocol: "up" },
          { name: "GigabitEthernet0/0/1", ip: null, status: "up", protocol: "up" }
        ] : undefined,
        error: data.error,
        timestamp: data.timestamp
      };
      
      setResult(connectivityResult);
    } catch (error: any) {
      setResult({
        success: false,
        message: 'Error de conectividad con el backend',
        response_time: 0,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRouterInfo = async () => {
    if (!result?.success) return;

    setIsLoading(true);

    try {
      // Obtener información del sistema
      const systemResponse = await fetch('http://localhost:8001/system-info', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // Obtener interfaces
      const interfacesResponse = await fetch('http://localhost:8001/interfaces', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const systemData = await systemResponse.json();
      const interfacesData = await interfacesResponse.json();

      // Actualizar el resultado con la información obtenida
      setResult(prev => prev ? { 
        ...prev, 
        router_info: {
          version: "Cisco IOS XE (RESTCONF)",
          model: "DreamHost Router",
          uptime: "N/A"
        },
        interfaces: interfacesData.success ? interfacesData.interfaces.map((iface: any) => ({
          name: iface.name,
          ip: null,
          status: iface.enabled ? "up" : "down",
          protocol: iface.enabled ? "up" : "down"
        })) : []
      } : prev);
    } catch (error: any) {
      console.error('Error obteniendo información del router:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (success: boolean) => {
    return success ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-red-500" />
    );
  };

  const getStatusColor = (success: boolean) => {
    return success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Router className="h-5 w-5" />
            Prueba de Conectividad RESTCONF
          </CardTitle>
          <CardDescription>
            Prueba la conectividad RESTCONF con el router DreamHost (192.168.1.87)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <Network className="h-4 w-4 text-blue-400" />
              <span className="font-medium text-white">Configuración del Router</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-white">
                <span className="font-medium">IP:</span> <span className="text-gray-300">192.168.1.87</span>
              </div>
              <div className="text-white">
                <span className="font-medium">Protocolo:</span> <span className="text-gray-300">RESTCONF (HTTPS)</span>
              </div>
              <div className="text-white">
                <span className="font-medium">Usuario:</span> <span className="text-gray-300">dreamapi</span>
              </div>
              <div className="text-white">
                <span className="font-medium">Estado:</span> <span className="text-green-400">Configurado</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={testConnectivity} 
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Wifi className="h-4 w-4 mr-2" />
              )}
              Probar Conectividad
            </Button>
            
            {result?.success && (
              <Button 
                onClick={getRouterInfo} 
                disabled={isLoading}
                variant="outline"
              >
                <Terminal className="h-4 w-4 mr-2" />
                Obtener Info
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader className="bg-gray-800">
            <CardTitle className="flex items-center gap-2 text-white">
              {getStatusIcon(result.success)}
              Resultado de la Prueba
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 bg-gray-900 text-white">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-300" />
                <span className="text-sm font-medium text-white">Tiempo de respuesta:</span>
                <span className="text-sm text-gray-300">{result.response_time.toFixed(2)}s</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(result.success)}>
                  {result.success ? 'ÉXITO' : 'FALLO'}
                </Badge>
              </div>
            </div>

            <Alert className={result.success ? 'border-green-200 bg-green-900 text-white' : 'border-red-200 bg-red-900 text-white'}>
              <AlertDescription className="text-white">
                {result.message}
              </AlertDescription>
            </Alert>

            {result.error && (
              <Alert className="border-red-200 bg-red-900 text-white">
                <XCircle className="h-4 w-4" />
                <AlertDescription className="text-white">
                  <strong>Error:</strong> {result.error}
                </AlertDescription>
              </Alert>
            )}

            {result.router_info && (
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Network className="h-4 w-4" />
                  Información del Router
                </h4>
                <div className="bg-gray-800 p-4 rounded-lg">
                  <div className="grid grid-cols-1 gap-2 text-sm">
                    <div className="flex justify-between text-white">
                      <span className="font-medium">Versión:</span>
                      <span className="text-gray-300">{result.router_info.version}</span>
                    </div>
                    <div className="flex justify-between text-white">
                      <span className="font-medium">Modelo:</span>
                      <span className="text-gray-300">{result.router_info.model}</span>
                    </div>
                    <div className="flex justify-between text-white">
                      <span className="font-medium">Uptime:</span>
                      <span className="text-gray-300">{result.router_info.uptime}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {result.interfaces && result.interfaces.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Terminal className="h-4 w-4" />
                  Interfaces ({result.interfaces.length})
                </h4>
                <div className="space-y-2">
                  {result.interfaces.map((interface_, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-800 rounded text-white">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm text-white">{interface_.name}</span>
                        <Badge variant="outline" className="text-xs bg-gray-700 text-white border-gray-600">
                          {interface_.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-300">
                        {interface_.ip || 'Sin IP'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="text-xs text-gray-400">
              Prueba realizada: {new Date(result.timestamp).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
