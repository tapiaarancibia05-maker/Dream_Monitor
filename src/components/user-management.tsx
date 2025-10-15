"use client";

import { useState } from "react";
import { useUsers, type User } from "@/contexts/UserContext";
import { PermissionGuard, HideIfNoPermission } from "@/components/PermissionGuard";
import { generateTemporaryPassword } from "@/lib/password";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Plus, Edit, Trash2, Shield, User as UserIcon, Mail, Calendar, Clock, Settings } from "lucide-react";
import { RoleManagement } from "@/components/role-management";

export function UserManagement() {
  const { users, roles, addUser, updateUser, deleteUser, isLoading, refreshUsers } = useUsers();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");


  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    password: "",
    role: "user", // Default to 'user' role
    isActive: true
  });

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateUser = async () => {
    if (!newUser.username || !newUser.email || !newUser.password) {
      alert("Por favor completa todos los campos requeridos");
      return;
    }

    if (newUser.password.length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      await addUser(newUser);
      setNewUser({ username: "", email: "", password: "", role: "user", isActive: true });
      setIsCreateDialogOpen(false);
    } catch (error: any) {
      alert(error.message || "Error al crear el usuario");
    }
  };

  const handleEditUser = async () => {
    if (!editingUser) return;

    if (!editingUser.username || !editingUser.email) {
      alert("Por favor completa todos los campos requeridos");
      return;
    }

    // Si se proporciona una nueva contraseña, validarla
    if (editingUser.password && editingUser.password.length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      // Preparar los datos para actualizar
      const updateData: any = {
        username: editingUser.username,
        email: editingUser.email,
        role: editingUser.role,
        isActive: editingUser.isActive
      };

      // Solo actualizar la contraseña si se proporciona una nueva
      if (editingUser.password) {
        updateData.password = editingUser.password;
      }


      await updateUser(editingUser.id, updateData);
      setEditingUser(null);
      setIsEditDialogOpen(false);
    } catch (error: any) {
      console.error('Error updating user:', error);
      alert(error.message || "Error al actualizar el usuario");
    }
  };

  const handleDeleteUser = async (user: User) => {
    try {
      await deleteUser(user.id);
      // La lista se actualiza automáticamente en deleteUser
    } catch (error: any) {
      console.error('Error deleting user:', error);
      // Mostrar mensaje más específico basado en el tipo de error
      if (error.message?.includes('not found') || error.message?.includes('no encontrado')) {
        alert("El usuario ya no existe o fue eliminado por otro usuario. La lista se ha actualizado.");
      } else if (error.message?.includes('Cannot delete main admin')) {
        alert("No se puede eliminar el usuario administrador principal.");
      } else {
        alert(error.message || "Error al eliminar el usuario");
      }
    }
  };

  const openEditDialog = (user: User) => {
    setEditingUser({ ...user });
    setIsEditDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Users className="h-6 w-6 text-primary" />
            Usuarios
          </h2>
          <p className="text-muted-foreground mt-1">
            Gestiona los usuarios del sistema
          </p>
        </div>
        <PermissionGuard permission="users.create">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Nuevo Usuario
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Nuevo Usuario</DialogTitle>
              <DialogDescription>
                Completa la información para crear un nuevo usuario
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="username">Nombre de Usuario</Label>
                <Input
                  id="username"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  placeholder="Ingresa el nombre de usuario"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="usuario@ejemplo.com"
                />
              </div>
              <div>
                <Label htmlFor="password">Contraseña</Label>
                <div className="flex gap-2">
                  <Input
                    id="password"
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="Mínimo 6 caracteres"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setNewUser({ ...newUser, password: generateTemporaryPassword() })}
                  >
                    Generar
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Mínimo 6 caracteres. Usa "Generar" para crear una contraseña temporal.
                </p>
              </div>
              <div>
                <Label htmlFor="role">Rol</Label>
                <Select value={newUser.role} onValueChange={(value: string) => setNewUser({ ...newUser, role: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => {
                      // Solo mostrar el rol admin si el usuario actual tiene permisos de administrador
                      if (role.id === 'admin') {
                        return (
                          <HideIfNoPermission key={role.id} permission="system.admin">
                            <SelectItem value={role.id}>
                              <div className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-blue-500" />
                                <span>{role.name}</span>
                                <span className="text-xs text-blue-600">(Sistema)</span>
                              </div>
                            </SelectItem>
                          </HideIfNoPermission>
                        );
                      }
                      
                      return (
                        <SelectItem key={role.id} value={role.id}>
                          <div className="flex items-center gap-2">
                            {role.isSystem ? (
                              <Shield className="h-4 w-4 text-blue-500" />
                            ) : (
                              <UserIcon className="h-4 w-4 text-gray-500" />
                            )}
                            <span>{role.name}</span>
                            {role.isSystem && (
                              <span className="text-xs text-blue-600">(Sistema)</span>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateUser}>
                Crear Usuario
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </PermissionGuard>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
          <CardDescription>
            Gestiona los usuarios del sistema. Total: {users.length} usuarios
          </CardDescription>
                 <div className="flex items-center gap-4 mt-4">
                   <div className="flex-1">
                     <Input
                       placeholder="Buscar usuarios..."
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                       className="max-w-sm"
                     />
                   </div>
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={() => refreshUsers()}
                     className="flex items-center gap-2"
                   >
                     <Settings className="h-4 w-4" />
                     Actualizar Lista
                   </Button>
                 </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Último Acceso</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {(() => {
                        const userRole = roles.find(role => role.id === user.role);
                        return userRole?.isSystem ? (
                          <Shield className="h-4 w-4 text-red-500" />
                        ) : (
                          <UserIcon className="h-4 w-4 text-blue-500" />
                        );
                      })()}
                      <span className="font-medium">{user.username}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      {user.email}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={(() => {
                      const userRole = roles.find(role => role.id === user.role);
                      return userRole?.isSystem ? 'destructive' : 'secondary';
                    })()}>
                      {(() => {
                        const userRole = roles.find(role => role.id === user.role);
                        return userRole?.name || user.role;
                      })()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.isActive ? 'default' : 'secondary'}>
                      {user.isActive ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Nunca'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <PermissionGuard permission="users.edit">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </PermissionGuard>
                      {user.id !== '1' && (
                        <HideIfNoPermission permission="users.delete">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta acción no se puede deshacer. Se eliminará permanentemente el usuario "{user.username}".
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteUser(user)}>
                                  Eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </HideIfNoPermission>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog para editar usuario */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>
              Modifica la información del usuario
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-username">Nombre de Usuario</Label>
                <Input
                  id="edit-username"
                  value={editingUser.username}
                  onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-password">Nueva Contraseña (opcional)</Label>
                <div className="flex gap-2">
                  <Input
                    id="edit-password"
                    type="password"
                    placeholder="Dejar vacío para mantener la actual"
                    onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingUser({ ...editingUser, password: generateTemporaryPassword() })}
                  >
                    Generar
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Deja vacío para mantener la contraseña actual.
                </p>
              </div>
              <div>
                <Label htmlFor="edit-role">Rol</Label>
                <Select 
                  value={editingUser.role} 
                  onValueChange={(value: string) => setEditingUser({ ...editingUser, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => {
                      // Solo mostrar el rol admin si el usuario actual tiene permisos de administrador
                      if (role.id === 'admin') {
                        return (
                          <HideIfNoPermission key={role.id} permission="system.admin">
                            <SelectItem value={role.id}>
                              <div className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-blue-500" />
                                <span>{role.name}</span>
                                <span className="text-xs text-blue-600">(Sistema)</span>
                              </div>
                            </SelectItem>
                          </HideIfNoPermission>
                        );
                      }
                      
                      return (
                        <SelectItem key={role.id} value={role.id}>
                          <div className="flex items-center gap-2">
                            {role.isSystem ? (
                              <Shield className="h-4 w-4 text-blue-500" />
                            ) : (
                              <UserIcon className="h-4 w-4 text-gray-500" />
                            )}
                            <span>{role.name}</span>
                            {role.isSystem && (
                              <span className="text-xs text-blue-600">(Sistema)</span>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="edit-active"
                  checked={editingUser.isActive}
                  onChange={(e) => {
                    setEditingUser({ ...editingUser, isActive: e.target.checked });
                  }}
                />
                <Label htmlFor="edit-active">Usuario activo</Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditUser}>
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
