"use client";

import React, { useEffect, useState } from 'react';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { ZabbixDiagnostics } from '@/components/zabbix-diagnostics';

export default function ZabbixPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let intervalId: NodeJS.Timeout;
    
    const fetchData = async () => {
      try {
        setIsUpdating(true);
        
        const response = await fetch('/api/zabbix', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        
        if (isMounted) {
          if (result.error) {
            setError(result.error);
          } else {
            setData(result);
            setError(null);
            setLastUpdate(new Date());
          }
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Unknown error');
          setLoading(false);
        }
      } finally {
        if (isMounted) {
          setIsUpdating(false);
        }
      }
    };

    // Fetch data immediately
    fetchData();
    
    // Set up interval to fetch data every 10 seconds
    intervalId = setInterval(() => {
      if (isMounted) {
        fetchData();
      }
    }, 10000);
    
    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  if (loading) {
    return (
      <ProtectedLayout>
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-4">Dream Monitor - Zabbix</h1>
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <div>Loading Zabbix data...</div>
            <div className="text-sm text-gray-500 mt-2">
              This may take up to 30 seconds if Zabbix server is slow
            </div>
          </div>
        </div>
      </ProtectedLayout>
    );
  }

  if (error) {
    return (
      <ProtectedLayout>
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-4">Dream Monitor - Zabbix</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm">!</div>
              <h2 className="text-lg font-semibold text-red-800">Error de Conexión</h2>
            </div>
            <div className="text-red-700 mb-4">
              <p className="font-medium">No se pueden obtener datos del servidor Zabbix:</p>
              <p className="text-sm mt-2 font-mono bg-red-100 p-2 rounded">{error}</p>
            </div>
            <div className="text-sm text-red-600 mb-4">
              <p>Posibles soluciones:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>El servidor Zabbix está sobrecargado - intenta en unos minutos</li>
                <li>Verifica que el servidor Zabbix esté ejecutándose</li>
                <li>Revisa la conectividad de red</li>
              </ul>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => window.location.reload()} 
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
              >
                Reintentar
              </button>
              <button 
                onClick={() => window.open('/api/zabbix', '_blank')} 
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                Ver API Directa
              </button>
            </div>
          </div>
        </div>
      </ProtectedLayout>
    );
  }

  if (!data) {
    return (
      <ProtectedLayout>
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-4">Dream Monitor - Zabbix</h1>
          <div className="text-center">
            <div className="text-gray-500 mb-4">No data available</div>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Recargar
            </button>
          </div>
        </div>
      </ProtectedLayout>
    );
  }

  return (
    <ProtectedLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-lg">D</div>
            <h1 className="text-2xl font-bold">Dream Monitor - Zabbix</h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isUpdating ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
              <span>{isUpdating ? 'Updating...' : 'Connected'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Auto-refresh: 10s</span>
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              Last update: {lastUpdate ? lastUpdate.toLocaleTimeString() : 'Never'}
            </div>
            <button 
              onClick={() => {
                setIsUpdating(true);
                fetch('/api/zabbix')
                  .then(response => response.json())
                  .then(result => {
                    if (result.error) {
                      setError(result.error);
                    } else {
                      setData(result);
                      setError(null);
                      setLastUpdate(new Date());
                    }
                  })
                  .catch(err => {
                    setError(err.message);
                  })
                  .finally(() => {
                    setIsUpdating(false);
                  });
              }}
              disabled={isUpdating}
              className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdating ? 'Updating...' : 'Refresh'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Linux: System load</h2>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {data.systemLoad?.last?.[0] || 'N/A'}
            </div>
            <div className="text-sm text-gray-600 font-medium">
              Load average (1m)
            </div>
          </div>
            
          <div className="bg-white border rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Linux: CPU usage</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">User:</span>
                <span className="font-bold text-lg text-gray-800">{data.cpuUsage?.last?.user || 'N/A'}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">System:</span>
                <span className="font-bold text-lg text-gray-800">{data.cpuUsage?.last?.system || 'N/A'}%</span>
              </div>
            </div>
          </div>
            
          <div className="bg-white border rounded-lg p-6 md:col-span-2 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Zabbix server time</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-gray-600 font-medium">Zabbix Server Time:</div>
                <div className="text-xl font-mono text-gray-800">
                  {data.serverTime && data.serverTime.length > 0 ? (
                    new Date(data.serverTime[0].clock * 1000).toLocaleString()
                  ) : (
                    'No time data'
                  )}
                </div>
                {data.serverTime && data.serverTime.length > 0 && (
                  <div className="text-xs text-gray-500 font-mono">Unix: {data.serverTime[0].clock}</div>
                )}
              </div>
              <div className="space-y-2">
                <div className="text-sm text-gray-600 font-medium">System Time (Real):</div>
                <div className="text-xl font-mono text-blue-600">
                  {new Date().toLocaleString()}
                </div>
                <div className="text-xs text-gray-500 font-mono">Unix: {Math.floor(Date.now() / 1000)}</div>
              </div>
            </div>
            {data.serverTime && data.serverTime.length > 0 && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="text-sm text-yellow-800">
                  <strong>⚠️ Advertencia:</strong> El servidor Zabbix tiene la hora configurada incorrectamente. 
                  La diferencia es de aproximadamente {Math.round((Date.now() / 1000 - data.serverTime[0].clock) / 3600)} horas.
                </div>
              </div>
            )}
          </div>
        </div>
          
        <div className="mt-6 space-y-6">
          <div className="bg-gray-100 rounded-lg p-4 border">
            <h3 className="font-semibold mb-3 text-gray-800">Debug Info:</h3>
            <div className="text-sm text-gray-700 grid grid-cols-2 gap-3">
              <div className="font-medium">System Load: <span className="text-blue-600 font-bold">{data.systemLoad?.last?.[0] || 'N/A'}</span></div>
              <div className="font-medium">CPU User: <span className="text-green-600 font-bold">{data.cpuUsage?.last?.user || 'N/A'}%</span></div>
              <div className="font-medium">CPU System: <span className="text-orange-600 font-bold">{data.cpuUsage?.last?.system || 'N/A'}%</span></div>
              <div className="font-medium">Server Time points: <span className="text-purple-600 font-bold">{data.serverTime?.length || 0}</span></div>
              <div className="font-medium">Auto-refresh: <span className="text-indigo-600 font-bold">10 seconds</span></div>
              <div className="font-medium">Status: <span className={`font-bold ${isUpdating ? 'text-yellow-600' : 'text-green-600'}`}>{isUpdating ? 'Updating' : 'Idle'}</span></div>
            </div>
          </div>
          
          <ZabbixDiagnostics />
        </div>
      </div>
    </ProtectedLayout>
  );
}