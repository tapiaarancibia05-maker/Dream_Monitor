"use client";

import { useAuth } from '@/contexts/AuthContext';
import { 
  hasPermission, 
  hasAllPermissions, 
  hasAnyPermission, 
  canAccessRoute,
  type Permission 
} from '@/lib/permissions';

export function usePermissions() {
  const { userRole, userPermissions } = useAuth();


  return {
    // Verificar un permiso específico
    hasPermission: (permission: Permission) => {
      // Si es admin, siempre tiene todos los permisos
      if (userRole === 'admin') return true;
      
      // Verificar en los permisos del usuario
      return userPermissions.includes(permission);
    },
    
    // Verificar múltiples permisos (todos requeridos)
    hasAllPermissions: (permissions: Permission[]) => {
      if (userRole === 'admin') return true;
      return permissions.every(permission => userPermissions.includes(permission));
    },
    
    // Verificar múltiples permisos (al menos uno requerido)
    hasAnyPermission: (permissions: Permission[]) => {
      if (userRole === 'admin') return true;
      return permissions.some(permission => userPermissions.includes(permission));
    },
    
    // Verificar acceso a una ruta
    canAccessRoute: (route: string) => canAccessRoute(userRole || '', route),
    
    // Obtener el rol actual
    userRole,
    
    // Obtener permisos del usuario
    userPermissions,
    
    // Verificar si es administrador
    isAdmin: () => userRole === 'admin',
    
    // Verificar si es usuario regular
    isUser: () => userRole === 'user'
  };
}
