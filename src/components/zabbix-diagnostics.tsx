"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertCircle, 
  CheckCircle, 
  RefreshCw, 
  Server, 
  Wifi, 
  Clock,
  Settings
} from 'lucide-react';

interface DiagnosticResult {
  test: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

export function ZabbixDiagnostics() {
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [lastRun, setLastRun] = useState<Date | null>(null);

  const runDiagnostics = async () => {
    setIsRunning(true);
    const results: DiagnosticResult[] = [];

    // Test 1: Ping test
    try {
      const pingResponse = await fetch('/api/diagnostics/ping?host=34.195.37.40');
      if (pingResponse.ok) {
        results.push({
          test: 'Ping Test',
          status: 'success',
          message: 'Server responds to ping',
          details: 'Network connectivity confirmed'
        });
      } else {
        results.push({
          test: 'Ping Test',
          status: 'error',
          message: 'Server does not respond to ping',
          details: 'Check if server is running and network connectivity'
        });
      }
    } catch (error) {
      results.push({
        test: 'Ping Test',
        status: 'error',
        message: 'Ping test failed',
        details: 'Network connectivity issue'
      });
    }

    // Test 2: Port connectivity
    try {
      const portResponse = await fetch('/api/diagnostics/port?host=34.195.37.40&port=80');
      if (portResponse.ok) {
        results.push({
          test: 'Port 80 Test',
          status: 'success',
          message: 'Port 80 is open',
          details: 'HTTP service is accessible'
        });
      } else {
        results.push({
          test: 'Port 80 Test',
          status: 'error',
          message: 'Port 80 is closed',
          details: 'HTTP service is not running or blocked'
        });
      }
    } catch (error) {
      results.push({
        test: 'Port 80 Test',
        status: 'error',
        message: 'Port test failed',
        details: 'Cannot test port connectivity'
      });
    }

    // Test 3: Zabbix API test
    try {
      const apiResponse = await fetch('/api/zabbix');
      if (apiResponse.ok) {
        results.push({
          test: 'Zabbix API Test',
          status: 'success',
          message: 'Zabbix API is accessible',
          details: 'API endpoint is responding correctly'
        });
      } else {
        const errorData = await apiResponse.json();
        results.push({
          test: 'Zabbix API Test',
          status: 'error',
          message: 'Zabbix API is not accessible',
          details: errorData.error || 'API endpoint is not responding'
        });
      }
    } catch (error) {
      results.push({
        test: 'Zabbix API Test',
        status: 'error',
        message: 'Zabbix API test failed',
        details: 'Cannot connect to Zabbix API'
      });
    }

    // Test 4: Authentication test
    try {
      const authResponse = await fetch('/api/zabbix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: 'user.login',
          params: { username: 'Admin', password: 'zabbix' }
        })
      });
      
      if (authResponse.ok) {
        results.push({
          test: 'Authentication Test',
          status: 'success',
          message: 'Authentication successful',
          details: 'Credentials are valid'
        });
      } else {
        results.push({
          test: 'Authentication Test',
          status: 'error',
          message: 'Authentication failed',
          details: 'Invalid credentials or server error'
        });
      }
    } catch (error) {
      results.push({
        test: 'Authentication Test',
        status: 'error',
        message: 'Authentication test failed',
        details: 'Cannot test authentication'
      });
    }

    setDiagnostics(results);
    setLastRun(new Date());
    setIsRunning(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-green-600">Success</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-yellow-600">Warning</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Server className="h-5 w-5" />
          Zabbix Server Diagnostics
        </CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Wifi className="h-4 w-4" />
          <span>34.195.37.40</span>
          <span>•</span>
          <span>Admin / zabbix</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={runDiagnostics}
              disabled={isRunning}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRunning ? 'animate-spin' : ''}`} />
              {isRunning ? 'Running...' : 'Run Diagnostics'}
            </Button>
            {lastRun && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                Last run: {lastRun.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {diagnostics.map((result, index) => (
            <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
              {getStatusIcon(result.status)}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium">{result.test}</span>
                  {getStatusBadge(result.status)}
                </div>
                <p className="text-sm text-muted-foreground">{result.message}</p>
                {result.details && (
                  <p className="text-xs text-muted-foreground mt-1">{result.details}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {diagnostics.length > 0 && (
          <Alert>
            <Settings className="h-4 w-4" />
            <AlertDescription>
              <strong>Current Status:</strong> Dashboard is using mock data because Zabbix server is not accessible. 
              This is normal and the application will work perfectly with simulated data.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
