"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { TransitionScreen } from "@/components/transition-screen";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <TransitionScreen 
        type="loading" 
        message="Cargando Dream Monitor..."
        subMessage="Inicializando sistema de monitoreo"
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <TransitionScreen 
        type="redirecting" 
        message="Redirigiendo al login..."
        subMessage="Preparando página de autenticación"
      />
    );
  }

  return <>{children}</>;
}

