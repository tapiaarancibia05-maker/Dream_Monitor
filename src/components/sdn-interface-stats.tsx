"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RefreshCw, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import type { InterfaceStats } from '@/app/sdn-lite/types';

interface InterfaceStatsProps {
  routerId: string;
  interfaceName: string;
  onRefresh?: () => void;
}

export function InterfaceStatsComponent({ routerId, interfaceName, onRefresh }: InterfaceStatsProps) {
  const [stats, setStats] = useState<InterfaceStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/sdn?action=interfaceStats&routerId=${routerId}&interface=${interfaceName}`);
      if (!response.ok) {
        throw new Error('Failed to fetch interface stats');
      }
      
      const data = await response.json();
      setStats(data.stats);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [routerId, interfaceName]);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getUtilizationColor = (utilization: number): string => {
    if (utilization < 50) return 'text-green-600';
    if (utilization < 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getUtilizationStatus = (utilization: number): string => {
    if (utilization < 50) return 'Low';
    if (utilization < 80) return 'Medium';
    return 'High';
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-500" />
            Interface Statistics Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600">{error}</p>
          <Button onClick={fetchStats} className="mt-2">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading interface statistics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              {stats.name}
            </CardTitle>
            <CardDescription>
              Last updated: {stats.lastUpdated.toLocaleString()}
            </CardDescription>
          </div>
          <Button 
            onClick={fetchStats} 
            disabled={isLoading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Utilization */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Utilization</span>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${getUtilizationColor(stats.utilization)}`}>
                {stats.utilization.toFixed(1)}%
              </span>
              <Badge variant={stats.utilization < 50 ? 'default' : stats.utilization < 80 ? 'secondary' : 'destructive'}>
                {getUtilizationStatus(stats.utilization)}
              </Badge>
            </div>
          </div>
          <Progress value={stats.utilization} className="h-2" />
        </div>

        {/* Traffic Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Bytes In</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {formatBytes(stats.bytesIn)}
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Bytes Out</span>
            </div>
            <div className="text-2xl font-bold text-green-600">
              {formatBytes(stats.bytesOut)}
            </div>
          </div>
        </div>

        {/* Packet Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Packets In</span>
            </div>
            <div className="text-xl font-semibold text-blue-600">
              {stats.packetsIn.toLocaleString()}
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Packets Out</span>
            </div>
            <div className="text-xl font-semibold text-green-600">
              {stats.packetsOut.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Error Stats */}
        {(stats.errorsIn > 0 || stats.errorsOut > 0 || stats.dropsIn > 0 || stats.dropsOut > 0) && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium text-orange-600">Error Statistics</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-600">Errors In</div>
                <div className="text-lg font-semibold text-orange-600">
                  {stats.errorsIn.toLocaleString()}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-600">Errors Out</div>
                <div className="text-lg font-semibold text-orange-600">
                  {stats.errorsOut.toLocaleString()}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-600">Drops In</div>
                <div className="text-lg font-semibold text-red-600">
                  {stats.dropsIn.toLocaleString()}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-600">Drops Out</div>
                <div className="text-lg font-semibold text-red-600">
                  {stats.dropsOut.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Health Status */}
        <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
          <span className="text-sm font-medium">Interface Health</span>
          <div className="flex items-center gap-2">
            {stats.errorsIn === 0 && stats.errorsOut === 0 && stats.dropsIn === 0 && stats.dropsOut === 0 ? (
              <>
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm text-green-600">Healthy</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <span className="text-sm text-orange-600">Issues Detected</span>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
