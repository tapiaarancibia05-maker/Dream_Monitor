"use client";

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

interface ZabbixStatusProps {
  className?: string;
}

export function ZabbixStatus({ className }: ZabbixStatusProps) {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [error, setError] = useState<string>('');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  const checkConnection = async () => {
    setStatus('checking');
    try {
      const response = await fetch('/api/zabbix');
      if (response.ok) {
        setStatus('connected');
        setError('');
      } else {
        const errorData = await response.json();
        setStatus('error');
        setError(errorData.error || 'Connection failed');
      }
    } catch (err) {
      setStatus('error');
      setError('Cannot connect to Zabbix server at 34.195.37.40');
    }
    setLastCheck(new Date());
  };

  useEffect(() => {
    checkConnection();
  }, []);

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm font-medium">Zabbix Status:</span>
        {status === 'checking' && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <RefreshCw className="h-3 w-3 animate-spin" />
            Checking...
          </Badge>
        )}
        {status === 'connected' && (
          <Badge variant="default" className="flex items-center gap-1 bg-green-600">
            <CheckCircle className="h-3 w-3" />
            Connected
          </Badge>
        )}
        {status === 'error' && (
          <Badge variant="destructive" className="flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            Error
          </Badge>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={checkConnection}
          disabled={status === 'checking'}
        >
          <RefreshCw className={`h-3 w-3 ${status === 'checking' ? 'animate-spin' : ''}`} />
        </Button>
      </div>
      
      {status === 'error' && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <br />
            <span className="text-xs text-muted-foreground mt-1 block">
              Dashboard will use mock data. Check if Zabbix server is running at 34.195.37.40
            </span>
          </AlertDescription>
        </Alert>
      )}
      
      {lastCheck && (
        <p className="text-xs text-muted-foreground">
          Last check: {lastCheck.toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
