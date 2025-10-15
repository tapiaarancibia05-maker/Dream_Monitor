"use client";

import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Shield, LogOut, Home, Settings } from 'lucide-react';

interface TransitionScreenProps {
  type: 'loading' | 'redirecting' | 'logging-out' | 'initializing';
  message?: string;
  subMessage?: string;
}

export function TransitionScreen({ 
  type, 
  message, 
  subMessage 
}: TransitionScreenProps) {
  const getTransitionConfig = () => {
    switch (type) {
      case 'loading':
        return {
          icon: <Loader2 className="h-8 w-8 animate-spin text-blue-500" />,
          message: message || 'Cargando Dream Monitor...',
          subMessage: subMessage || 'Inicializando sistema de monitoreo'
        };
      case 'redirecting':
        return {
          icon: <Shield className="h-8 w-8 text-blue-500" />,
          message: message || 'Redirigiendo...',
          subMessage: subMessage || 'Preparando la siguiente página'
        };
      case 'logging-out':
        return {
          icon: <LogOut className="h-8 w-8 text-orange-500" />,
          message: message || 'Cerrando sesión...',
          subMessage: subMessage || 'Guardando cambios y finalizando sesión'
        };
      case 'initializing':
        return {
          icon: <Settings className="h-8 w-8 animate-pulse text-purple-500" />,
          message: message || 'Inicializando sistema...',
          subMessage: subMessage || 'Configurando componentes y servicios'
        };
      default:
        return {
          icon: <Loader2 className="h-8 w-8 animate-spin text-blue-500" />,
          message: message || 'Procesando...',
          subMessage: subMessage || 'Por favor espera'
        };
    }
  };

  const config = getTransitionConfig();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Card className="border-0 shadow-2xl bg-slate-800/50 backdrop-blur-sm">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-4">
            {config.icon}
          </div>
          <h2 className="text-xl font-semibold text-slate-200 mb-2">
            {config.message}
          </h2>
          {config.subMessage && (
            <p className="text-sm text-slate-400">
              {config.subMessage}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
