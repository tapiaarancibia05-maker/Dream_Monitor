"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { AirVent, Thermometer, Droplets, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HVACData {
  temperature: {
    value: number;
    unit: string;
    timestamp: number;
  };
  humidity: {
    value: number;
    unit: string;
    timestamp: number;
  };
  host: string;
  lastUpdate: string;
}

interface HistoryData {
  key: string;
  name: string;
  unit: string;
  data: Array<{
    timestamp: number;
    value: number;
  }>;
}

export function HvacControlDetailed() {
  const [hvacData, setHvacData] = useState<HVACData | null>(null);
  const [historyData, setHistoryData] = useState<HistoryData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchHVACData = async (showError = true) => {
    try {
      setError(null);
      
      const response = await fetch('/api/hvac?host=DREAM_MONITOR&history=true');
      const result = await response.json();
      
      if (result.success) {
        setHvacData(result.data);
        if (result.history) {
          setHistoryData(result.history);
        }
      } else if (showError) {
        setError(result.error || 'Failed to fetch HVAC data');
      }
    } catch (err) {
      if (showError) {
        setError('Network error: Could not connect to HVAC service');
        console.error('HVAC fetch error:', err);
      }
    }
  };

  useEffect(() => {
    // Initial load with error display
    fetchHVACData(true);
    
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      // Silent refresh every 30 seconds
      interval = setInterval(() => {
        fetchHVACData(false);
      }, 30000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const getTemperatureStatus = (temp: number) => {
    if (temp >= 18 && temp <= 24) return { status: 'Optimal', color: 'text-green-400' };
    if (temp > 24) return { status: 'High Temperature', color: 'text-orange-400' };
    return { status: 'Low Temperature', color: 'text-blue-400' };
  };

  const getHumidityStatus = (humidity: number) => {
    if (humidity >= 40 && humidity <= 60) return { status: 'Optimal', color: 'text-green-400' };
    if (humidity > 60) return { status: 'High Humidity', color: 'text-orange-400' };
    return { status: 'Low Humidity', color: 'text-blue-400' };
  };

  // Show loading state only if no data is available yet
  if (!hvacData && !error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <AirVent className="size-6 text-primary" />
              HVAC Control
            </CardTitle>
            <CardDescription>
              Loading real-time climate data from DREAM_MONITOR...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <AirVent className="size-6 text-primary" />
              HVAC Control
            </CardTitle>
            <CardDescription>
              Error loading climate data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={() => fetchHVACData()} variant="outline">
                Retry Connection
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const temperature = hvacData?.temperature?.value || 0;
  const humidity = hvacData?.humidity?.value || 0;
  const tempStatus = getTemperatureStatus(temperature);
  const humStatus = getHumidityStatus(humidity);

  return (
    <div className="space-y-6">
      {/* Main HVAC Control Card */}
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <AirVent className="size-6 text-primary" />
            HVAC Control
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchHVACData(true)}
              >
                <RefreshCw className="size-4 mr-2" />
                Refresh
              </Button>
              <Button
                variant={autoRefresh ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
              >
                Auto Refresh {autoRefresh ? 'ON' : 'OFF'}
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Monitor and control the climate in the main server room.
            <br />
            <span className="text-xs text-muted-foreground">
              Data from: {hvacData?.host} | Last update: {hvacData?.lastUpdate}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Current Readings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/80 rounded-lg p-6 flex flex-col items-center justify-center border border-gray-700">
                <div className="flex items-center gap-2 mb-2">
                  <Thermometer className="size-5 text-blue-400" />
                  <span className="text-5xl font-bold text-blue-300">{temperature.toFixed(1)}°C</span>
                </div>
                <span className="text-sm text-gray-300">Current Temperature</span>
                <Badge variant="outline" className={`mt-2 ${tempStatus.color} border-gray-600 bg-black/50`}>
                  {tempStatus.status}
                </Badge>
              </div>
              <div className="bg-black/80 rounded-lg p-6 flex flex-col items-center justify-center border border-gray-700">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="size-5 text-cyan-400" />
                  <span className="text-5xl font-bold text-cyan-300">{humidity.toFixed(1)}%</span>
                </div>
                <span className="text-sm text-gray-300">Current Humidity</span>
                <Badge variant="outline" className={`mt-2 ${humStatus.color} border-gray-600 bg-black/50`}>
                  {humStatus.status}
                </Badge>
              </div>
            </div>

            {/* Status Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/80 p-4 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-200">Temperature Status:</span>
                  <span className={`text-sm font-medium ${tempStatus.color}`}>
                    {tempStatus.status}
                  </span>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Current: {temperature.toFixed(1)}°C
                </div>
              </div>

              <div className="bg-black/80 p-4 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-200">Humidity Status:</span>
                  <span className={`text-sm font-medium ${humStatus.color}`}>
                    {humStatus.status}
                  </span>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Current: {humidity.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Data */}
      {historyData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Historical Data</CardTitle>
            <CardDescription>
              Recent temperature and humidity readings from DREAM_MONITOR sensors.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {historyData.map((item, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{item.name}</h4>
                    <span className="text-sm text-muted-foreground">{item.unit}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Latest: {item.data[0]?.value.toFixed(1)} {item.unit} at {new Date(item.data[0]?.timestamp).toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {item.data.length} readings available
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
