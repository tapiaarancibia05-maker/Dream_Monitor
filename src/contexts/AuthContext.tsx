"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";

interface AuthContextType {
  isAuthenticated: boolean;
  user: string | null;
  userRole: string | null; // Changed to string to support custom roles
  userPermissions: string[]; // Added user permissions
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // No verificar sesión guardada - siempre requerir login
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        setIsAuthenticated(true);
        setUser(data.user.username);
        setUserRole(data.user.role);
        setUserPermissions(data.user.permissions || []);
        // No guardar en localStorage - sesión solo durante la sesión actual
        return { success: true };
      }
      
      // Manejar errores específicos del servidor
      const errorData = await response.json();
      console.log('API Error Response:', errorData);
      if (errorData.error === 'Usuario Inactivo') {
        console.log('Returning Usuario Inactivo error');
        return { success: false, error: 'Usuario Inactivo' };
      }
      
      return { success: false, error: 'Credenciales incorrectas' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Error de conexión' };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setUserRole(null);
    setUserPermissions([]);
    // No limpiar localStorage ya que no lo usamos
    // Pequeño delay para mostrar el mensaje de cierre de sesión
    setTimeout(() => {
      router.push("/login");
    }, 500);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, userRole, userPermissions, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
