// Definición de permisos del sistema
export type Permission = 
  | 'dashboard.view'
  | 'users.view'
  | 'users.create'
  | 'users.edit'
  | 'users.delete'
  | 'zabbix.view'
  | 'zabbix.manage'
  | 'settings.view'
  | 'settings.edit'
  | 'logs.view'
  | 'network.view'
  | 'system.admin';

// Definición de roles y sus permisos
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  admin: [
    'dashboard.view',
    'users.view',
    'users.create',
    'users.edit',
    'users.delete',
    'zabbix.view',
    'zabbix.manage',
    'settings.view',
    'settings.edit',
    'logs.view',
    'network.view',
    'system.admin'
  ],
  user: [
    'dashboard.view',
    'zabbix.view',
    'logs.view'
  ]
};

// Función para verificar si un usuario tiene un permiso específico
export function hasPermission(userRole: string, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
  return rolePermissions.includes(permission);
}

// Función para verificar múltiples permisos (todos deben estar presentes)
export function hasAllPermissions(userRole: string, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(userRole, permission));
}

// Función para verificar múltiples permisos (al menos uno debe estar presente)
export function hasAnyPermission(userRole: string, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(userRole, permission));
}

// Función para obtener todos los permisos de un rol
export function getRolePermissions(userRole: string): Permission[] {
  return ROLE_PERMISSIONS[userRole] || [];
}

// Función para verificar si un usuario puede acceder a una ruta específica
export function canAccessRoute(userRole: string, route: string): boolean {
  const routePermissions: Record<string, Permission[]> = {
    '/': ['dashboard.view'],
    '/user-management': ['users.view'],
    '/zabbix': ['zabbix.view'],
    '/settings': ['settings.view'],
    '/access-log': ['logs.view']
  };

  const requiredPermissions = routePermissions[route] || [];
  return hasAnyPermission(userRole, requiredPermissions);
}

// Función para obtener permisos de usuario en formato legible
export function getPermissionDescription(permission: Permission): string {
  const descriptions: Record<Permission, string> = {
    'dashboard.view': 'Ver el dashboard principal',
    'users.view': 'Ver lista de usuarios',
    'users.create': 'Crear nuevos usuarios',
    'users.edit': 'Editar usuarios existentes',
    'users.delete': 'Eliminar usuarios',
    'zabbix.view': 'Ver datos de Zabbix',
    'zabbix.manage': 'Gestionar configuración de Zabbix',
    'settings.view': 'Ver configuración del sistema',
    'settings.edit': 'Editar configuración del sistema',
    'logs.view': 'Ver logs del sistema',
    'network.view': 'Ver información de red',
    'system.admin': 'Acceso completo al sistema'
  };

  return descriptions[permission] || permission;
}

