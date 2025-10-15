"use client";

import { usePermissions } from '@/hooks/usePermissions';
import { type Permission } from '@/lib/permissions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Lock } from 'lucide-react';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean; // Si true, requiere todos los permisos; si false, requiere al menos uno
  fallback?: React.ReactNode;
  showError?: boolean;
}

export function PermissionGuard({ 
  children, 
  permission, 
  permissions = [], 
  requireAll = false,
  fallback,
  showError = true 
}: PermissionGuardProps) {
  const { hasPermission, hasAllPermissions, hasAnyPermission } = usePermissions();

  // Determinar qué permisos verificar
  const permissionsToCheck = permission ? [permission, ...permissions] : permissions;


  // Verificar permisos según el modo
  let hasAccess = false;
  if (requireAll) {
    hasAccess = hasAllPermissions(permissionsToCheck);
  } else {
    hasAccess = hasAnyPermission(permissionsToCheck);
  }


  // Si no tiene acceso, mostrar fallback o mensaje de error
  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }

    if (showError) {
      return (
        <Alert variant="destructive" className="m-4">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            No tienes permisos para acceder a esta funcionalidad.
            {permissionsToCheck.length > 0 && (
              <div className="mt-2 text-sm">
                Permisos requeridos: {permissionsToCheck.join(', ')}
              </div>
            )}
          </AlertDescription>
        </Alert>
      );
    }

    return null;
  }

  return <>{children}</>;
}

// Componente específico para ocultar elementos según permisos
interface HideIfNoPermissionProps {
  children: React.ReactNode;
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
}

export function HideIfNoPermission({ 
  children, 
  permission, 
  permissions = [], 
  requireAll = false 
}: HideIfNoPermissionProps) {
  const { hasPermission, hasAllPermissions, hasAnyPermission } = usePermissions();

  const permissionsToCheck = permission ? [permission, ...permissions] : permissions;

  let hasAccess = false;
  if (requireAll) {
    hasAccess = hasAllPermissions(permissionsToCheck);
  } else {
    hasAccess = hasAnyPermission(permissionsToCheck);
  }

  if (!hasAccess) {
    return null;
  }

  return <>{children}</>;
}
