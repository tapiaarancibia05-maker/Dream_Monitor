"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { AirVent, Thermometer, Droplets } from "lucide-react";
import { Button } from "@/components/ui/button";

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

export function HvacControlReal() {
  const [hvacData, setHvacData] = useState<HVACData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchHVACData = async (showError = true) => {
    try {
      setError(null);
      
      const response = await fetch('/api/hvac?host=DREAM_MONITOR');
      const result = await response.json();
      
      if (result.success) {
        setHvacData(result.data);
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
    
    // Silent refresh every 30 seconds
    const interval = setInterval(() => {
      fetchHVACData(false);
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Show loading state only if no data is available yet
  if (!hvacData && !error) {
    return (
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
    );
  }

  if (error) {
    return (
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
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={() => fetchHVACData()} variant="outline">
              Retry Connection
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const temperature = hvacData?.temperature?.value || 0;
  const humidity = hvacData?.humidity?.value || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <AirVent className="size-6 text-primary" />
          HVAC Control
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
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/80 rounded-lg p-4 flex flex-col items-center justify-center border border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <Thermometer className="size-4 text-blue-400" />
                <span className="text-4xl font-bold text-blue-300">{temperature.toFixed(1)}°C</span>
              </div>
              <span className="text-sm text-gray-300">Current Temperature</span>
            </div>
            <div className="bg-black/80 rounded-lg p-4 flex flex-col items-center justify-center border border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="size-4 text-cyan-400" />
                <span className="text-4xl font-bold text-cyan-300">{humidity.toFixed(1)}%</span>
              </div>
              <span className="text-sm text-gray-300">Current Humidity</span>
            </div>
          </div>
      </CardContent>
    </Card>
  );
}
