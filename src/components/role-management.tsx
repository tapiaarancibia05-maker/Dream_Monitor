"use client";

import { useState } from "react";
import { useUsers, type Role } from "@/contexts/UserContext";
import { PermissionGuard, HideIfNoPermission } from "@/components/PermissionGuard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield, Plus, Edit, Trash2, Users, Settings, Database, Network, ScrollText } from "lucide-react";

// Definir todos los permisos disponibles
const ALL_PERMISSIONS = [
  { id: 'dashboard.view', label: 'Ver Dashboard', description: 'Acceso al dashboard principal' },
  { id: 'users.view', label: 'Ver Usuarios', description: 'Ver lista de usuarios' },
  { id: 'users.create', label: 'Crear Usuarios', description: 'Crear nuevos usuarios' },
  { id: 'users.edit', label: 'Editar Usuarios', description: 'Modificar usuarios existentes' },
  { id: 'users.delete', label: 'Eliminar Usuarios', description: 'Eliminar usuarios' },
  { id: 'zabbix.view', label: 'Ver Zabbix', description: 'Ver datos de Zabbix' },
  { id: 'zabbix.manage', label: 'Gestionar Zabbix', description: 'Configurar Zabbix' },
  { id: 'settings.view', label: 'Ver Configuración', description: 'Ver configuración del sistema' },
  { id: 'settings.edit', label: 'Editar Configuración', description: 'Modificar configuración' },
  { id: 'logs.view', label: 'Ver Logs', description: 'Acceso a logs del sistema' },
  { id: 'system.admin', label: 'Administrador', description: 'Acceso completo al sistema' }
];

export function RoleManagement() {
  const { roles, addRole, updateRole, deleteRole, refreshRoles } = useUsers();
  const [isLoading, setIsLoading] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const [newRole, setNewRole] = useState({
    name: "",
    description: "",
    permissions: [] as string[]
  });

  const handleCreateRole = async () => {
    if (!newRole.name || !newRole.description) {
      alert("Por favor completa todos los campos requeridos");
      return;
    }

    if (newRole.permissions.length === 0) {
      alert("Debes seleccionar al menos un permiso");
      return;
    }

    try {
      await addRole({ ...newRole, isSystem: false });
      setNewRole({ name: "", description: "", permissions: [] });
      setIsCreateDialogOpen(false);
    } catch (error: any) {
      alert(error.message || "Error al crear el rol");
    }
  };

  const handleEditRole = async () => {
    if (!editingRole) return;

    if (!editingRole.name || !editingRole.description) {
      alert("Por favor completa todos los campos requeridos");
      return;
    }

    if (editingRole.permissions.length === 0) {
      alert("Debes seleccionar al menos un permiso");
      return;
    }

    try {
      await updateRole(editingRole.id, {
        name: editingRole.name,
        description: editingRole.description,
        permissions: editingRole.permissions
      });
      setEditingRole(null);
      setIsEditDialogOpen(false);
    } catch (error: any) {
      alert(error.message || "Error al actualizar el rol");
    }
  };

  const handleDeleteRole = async (role: Role) => {
    if (role.isSystem) {
      alert('No se puede eliminar un rol del sistema');
      return;
    }
    if (confirm(`¿Estás seguro de que quieres eliminar el rol "${role.name}"?`)) {
      try {
        await deleteRole(role.id);
      } catch (error: any) {
        alert(error.message || "Error al eliminar el rol");
      }
    }
  };

  const openEditDialog = (role: Role) => {
    setEditingRole({ ...role });
    setIsEditDialogOpen(true);
  };

  const togglePermission = (permissionId: string, isChecked: boolean, isEdit: boolean = false) => {
    if (isEdit && editingRole) {
      setEditingRole({
        ...editingRole,
        permissions: isChecked 
          ? [...editingRole.permissions, permissionId]
          : editingRole.permissions.filter(p => p !== permissionId)
      });
    } else {
      setNewRole({
        ...newRole,
        permissions: isChecked 
          ? [...newRole.permissions, permissionId]
          : newRole.permissions.filter(p => p !== permissionId)
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="ml-4 text-lg text-muted-foreground">Cargando roles...</p>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Shield className="text-primary" />
          Gestión de Roles
        </CardTitle>
        <CardDescription>
          Administra los roles y permisos del sistema.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-muted-foreground">
            Total: {roles.length} roles
          </div>
          <HideIfNoPermission permission="system.admin">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Nuevo Rol
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Rol</DialogTitle>
                  <DialogDescription>
                    Define un nuevo rol con permisos específicos.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="role-name">Nombre del Rol</Label>
                    <Input
                      id="role-name"
                      value={newRole.name}
                      onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                      placeholder="Ej: Supervisor, Operador, etc."
                    />
                  </div>
                  <div>
                    <Label htmlFor="role-description">Descripción</Label>
                    <Textarea
                      id="role-description"
                      value={newRole.description}
                      onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                      placeholder="Describe las responsabilidades de este rol..."
                    />
                  </div>
                  <div>
                    <Label>Permisos</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 max-h-60 overflow-y-auto border rounded p-3">
                      {ALL_PERMISSIONS.map((permission) => (
                        <div key={permission.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`new-${permission.id}`}
                            checked={newRole.permissions.includes(permission.id)}
                            onCheckedChange={(checked) => 
                              togglePermission(permission.id, checked as boolean, false)
                            }
                          />
                          <Label htmlFor={`new-${permission.id}`} className="text-sm">
                            {permission.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateRole}>Crear Rol</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </HideIfNoPermission>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rol</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Permisos</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((role) => (
              <TableRow key={role.id}>
                <TableCell className="font-medium">{role.name}</TableCell>
                <TableCell>{role.description}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {role.permissions.slice(0, 3).map((permission) => (
                      <Badge key={permission} variant="secondary" className="text-xs">
                        {ALL_PERMISSIONS.find(p => p.id === permission)?.label || permission}
                      </Badge>
                    ))}
                    {role.permissions.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{role.permissions.length - 3} más
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={role.isSystem ? "default" : "secondary"}>
                    {role.isSystem ? "Sistema" : "Personalizado"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center gap-2">
                    <HideIfNoPermission permission="system.admin">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(role)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </HideIfNoPermission>
                    <HideIfNoPermission permission="system.admin">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            disabled={role.isSystem}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar rol?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. Se eliminará permanentemente el rol "{role.name}".
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteRole(role)}>
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </HideIfNoPermission>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Dialog para editar rol */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Editar Rol</DialogTitle>
              <DialogDescription>
                Modifica la información y permisos del rol.
              </DialogDescription>
            </DialogHeader>
            {editingRole && (
              <div className="space-y-4">
                {editingRole.isSystem ? (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-800">Rol del Sistema</span>
                    </div>
                    <p className="text-xs text-blue-700">
                      Este es un rol del sistema. Solo puedes modificar la descripción y los permisos.
                    </p>
                  </div>
                ) : (
                  <div>
                    <Label htmlFor="edit-role-name">Nombre del Rol</Label>
                    <Input
                      id="edit-role-name"
                      value={editingRole.name}
                      onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                    />
                  </div>
                )}
                <div>
                  <Label htmlFor="edit-role-description">Descripción</Label>
                  <Textarea
                    id="edit-role-description"
                    value={editingRole.description}
                    onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Permisos</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 max-h-60 overflow-y-auto border rounded p-3">
                    {ALL_PERMISSIONS.map((permission) => (
                      <div key={permission.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`edit-${permission.id}`}
                          checked={editingRole.permissions.includes(permission.id)}
                          onCheckedChange={(checked) => 
                            togglePermission(permission.id, checked as boolean, true)
                          }
                        />
                        <Label htmlFor={`edit-${permission.id}`} className="text-sm">
                          {permission.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleEditRole}>Guardar Cambios</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
