"use client";

import { useState, useEffect } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Thermometer, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EnvironmentDataPoint {
  time: string;
  temperature: number;
  humidity: number;
  timestamp: number;
}

interface CurrentEnvironmentData {
  temperature: number;
  humidity: number;
  timestamp: number;
}

export function EnvironmentMonitorReal() {
  const [historyData, setHistoryData] = useState<EnvironmentDataPoint[]>([]);
  const [currentData, setCurrentData] = useState<CurrentEnvironmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEnvironmentData = async (showError = true) => {
    try {
      setError(null);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch('/api/environment?host=DREAM_MONITOR&history=true', {
        signal: controller.signal,
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setCurrentData(result.current);
        if (result.history) {
          setHistoryData(result.history);
        }
      } else if (showError) {
        setError(result.error || 'Failed to fetch environment data');
      }
    } catch (err: any) {
      if (showError) {
        if (err.name === 'AbortError') {
          setError('Request timeout: Environment service is not responding');
        } else if (err.message.includes('Failed to fetch')) {
          setError('Network error: Could not connect to environment service');
        } else {
          setError(`Connection error: ${err.message}`);
        }
        console.error('Environment fetch error:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial load with error display
    fetchEnvironmentData(true);
    
    // Silent refresh every 30 seconds with retry logic
    const interval = setInterval(() => {
      fetchEnvironmentData(false);
    }, 30000);
    
    // Retry mechanism for failed connections
    const retryInterval = setInterval(() => {
      if (error && !currentData) {
        console.log('Retrying environment data fetch...');
        fetchEnvironmentData(false);
      }
    }, 60000); // Retry every minute if there's an error
    
    return () => {
      clearInterval(interval);
      clearInterval(retryInterval);
    };
  }, [error, currentData]);

  // Show loading state only if no data is available yet
  if (!currentData && !error && loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Thermometer className="text-primary" />
            Environment Monitor
          </CardTitle>
          <CardDescription>
            Loading historical temperature and humidity data from DREAM_MONITOR...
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
            <Thermometer className="text-primary" />
            Environment Monitor
          </CardTitle>
          <CardDescription>
            Error loading environment data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={() => fetchEnvironmentData(true)} variant="outline">
              Retry Connection
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 shadow-2xl">
      <CardHeader className="bg-gradient-to-r from-blue-600/10 to-cyan-600/10 border-b border-slate-700">
        <CardTitle className="font-headline flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Thermometer className="text-blue-400 size-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Environment Monitor</h3>
              <p className="text-sm text-slate-300 font-normal">Real-time monitoring</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchEnvironmentData(true)}
              className="bg-slate-700/50 border-slate-600 text-slate-200 hover:bg-slate-600/50 hover:border-slate-500 transition-all duration-200"
            >
              <RefreshCw className="size-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardTitle>
        <CardDescription className="text-slate-300">
          Historical temperature and humidity data from DREAM_MONITOR (hourly averages).
          {currentData && (
            <span className="text-xs text-slate-400 block mt-2 bg-slate-800/50 p-2 rounded-lg">
              <span className="font-semibold">Current:</span> {currentData.temperature.toFixed(1)}°C, {currentData.humidity.toFixed(1)}% | 
              <span className="font-semibold ml-2">Last update:</span> {new Date(currentData.timestamp).toLocaleString()}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
            {/* Current Values - Compact */}
            {currentData && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 rounded-lg p-3 flex items-center justify-between border border-blue-500/30 shadow-lg hover:shadow-blue-500/20 transition-all duration-300">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-blue-500/20 rounded-lg">
                      <Thermometer className="size-4 text-blue-400" />
                    </div>
                    <div>
                      <span className="text-lg font-bold text-blue-300">{currentData.temperature.toFixed(1)}°C</span>
                      <div className="text-xs text-blue-200">Temperature</div>
                    </div>
                  </div>
                  <div className="w-16 bg-blue-900/30 rounded-full h-1.5">
                    <div 
                      className="bg-gradient-to-r from-blue-400 to-blue-500 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (currentData.temperature / 30) * 100)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-cyan-900/30 to-cyan-800/20 rounded-lg p-3 flex items-center justify-between border border-cyan-500/30 shadow-lg hover:shadow-cyan-500/20 transition-all duration-300">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-cyan-500/20 rounded-lg">
                      <Thermometer className="size-4 text-cyan-400" />
                    </div>
                    <div>
                      <span className="text-lg font-bold text-cyan-300">{currentData.humidity.toFixed(1)}%</span>
                      <div className="text-xs text-cyan-200">Humidity</div>
                    </div>
                  </div>
                  <div className="w-16 bg-cyan-900/30 rounded-full h-1.5">
                    <div 
                      className="bg-gradient-to-r from-cyan-400 to-cyan-500 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${currentData.humidity}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}

            {/* Historical Chart - Compact */}
            <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-base font-semibold text-white flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>Historical Data</span>
                </h4>
                <div className="text-xs text-slate-400">
                  {historyData.length} points
                </div>
              </div>
              <ResponsiveContainer width="100%" height={250}>
            <BarChart data={historyData} margin={{ top: 30, right: 40, left: 40, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#4B5563" opacity={0.3} />
              <XAxis 
                dataKey="time" 
                stroke="#9CA3AF"
                fontSize={14}
                tick={{ fill: '#9CA3AF' }}
                tickLine={{ stroke: '#9CA3AF' }}
                axisLine={{ stroke: '#9CA3AF' }}
              />
              <YAxis 
                yAxisId="left" 
                stroke="#3B82F6" 
                fontSize={14}
                tick={{ fill: '#3B82F6' }}
                tickLine={{ stroke: '#3B82F6' }}
                axisLine={{ stroke: '#3B82F6' }}
                label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#3B82F6', fontSize: '14px' } }}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                stroke="#06B6D4" 
                fontSize={14}
                tick={{ fill: '#06B6D4' }}
                tickLine={{ stroke: '#06B6D4' }}
                axisLine={{ stroke: '#06B6D4' }}
                label={{ value: 'Humidity (%)', angle: 90, position: 'insideRight', style: { textAnchor: 'middle', fill: '#06B6D4', fontSize: '14px' } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1E293B',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  color: '#F1F5F9',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)'
                }}
                labelStyle={{ color: '#F1F5F9', fontWeight: 'bold' }}
              />
              <Legend 
                wrapperStyle={{ color: '#F1F5F9' }}
              />
              <Bar 
                yAxisId="left" 
                dataKey="temperature" 
                fill="url(#temperatureGradient)" 
                name="Temperature (°C)" 
                radius={[6, 6, 0, 0]}
                className="hover:opacity-80 transition-opacity duration-200"
              />
              <Bar 
                yAxisId="right" 
                dataKey="humidity" 
                fill="url(#humidityGradient)" 
                name="Humidity (%)" 
                radius={[6, 6, 0, 0]}
                className="hover:opacity-80 transition-opacity duration-200"
              />
              <defs>
                <linearGradient id="temperatureGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
                <linearGradient id="humidityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#0891B2" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

            {/* Data Summary - Compact */}
            {historyData.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/10 rounded-lg p-2 border border-blue-500/20">
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                    <span className="font-semibold text-blue-200 text-xs">Temp Range</span>
                  </div>
                  <div className="text-sm font-bold text-blue-100">
                    {Math.min(...historyData.map(d => d.temperature)).toFixed(1)}°C - {Math.max(...historyData.map(d => d.temperature)).toFixed(1)}°C
                  </div>
                  <div className="text-xs text-blue-300">
                    Avg: {(historyData.reduce((sum, d) => sum + d.temperature, 0) / historyData.length).toFixed(1)}°C
                  </div>
                </div>
                <div className="bg-gradient-to-br from-cyan-900/20 to-cyan-800/10 rounded-lg p-2 border border-cyan-500/20">
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>
                    <span className="font-semibold text-cyan-200 text-xs">Humidity Range</span>
                  </div>
                  <div className="text-sm font-bold text-cyan-100">
                    {Math.min(...historyData.map(d => d.humidity)).toFixed(1)}% - {Math.max(...historyData.map(d => d.humidity)).toFixed(1)}%
                  </div>
                  <div className="text-xs text-cyan-300">
                    Avg: {(historyData.reduce((sum, d) => sum + d.humidity, 0) / historyData.length).toFixed(1)}%
                  </div>
                </div>
              </div>
            )}
      </CardContent>
    </Card>
  );
}
