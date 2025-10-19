"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string; // Optional password field for editing
  role: string; // Changed to string to support custom roles
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
}

interface UserContextType {
  users: User[];
  roles: Role[];
  addUser: (user: { username: string; email: string; password: string; role: string; isActive: boolean }) => Promise<void>;
  updateUser: (id: string, user: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  addRole: (roleData: Omit<Role, 'id' | 'createdAt'>) => Promise<void>;
  updateRole: (id: string, updates: Partial<Role>) => Promise<void>;
  deleteRole: (id: string) => Promise<void>;
  isLoading: boolean;
  refreshUsers: () => Promise<void>;
  refreshRoles: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      } else {
        console.error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await fetch('/api/roles');
      if (response.ok) {
        const data = await response.json();
        setRoles(data.roles);
      } else {
        console.error('Failed to fetch roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchUsers(), fetchRoles()]);
    };
    loadData();
  }, []);

  const addUser = async (userData: { username: string; email: string; password: string; role: string; isActive: boolean }) => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        await fetchUsers(); // Recargar la lista
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  };

  const updateUser = async (id: string, updates: Partial<User>) => {
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchUsers(); // Recargar la lista
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const deleteUser = async (id: string): Promise<void> => {
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Usuario eliminado exitosamente, recargar la lista
        await fetchUsers();
      } else {
        // Manejar diferentes tipos de errores
        const error = await response.json();
        if (response.status === 404) {
          // Usuario no encontrado - puede que ya fue eliminado
          console.warn('User not found, refreshing list anyway');
          await fetchUsers(); // Recargar la lista para sincronizar
          throw new Error('Usuario no encontrado o ya fue eliminado');
        } else {
          throw new Error(error.error || 'Failed to delete user');
        }
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  };

  const refreshUsers = async () => {
    setIsLoading(true);
    await fetchUsers();
  };

  const refreshRoles = async () => {
    await fetchRoles();
  };

  const addRole = async (roleData: Omit<Role, 'id' | 'createdAt'>) => {
    // Asegurar que isSystem esté definido
    const roleWithDefaults = {
      ...roleData,
      isSystem: roleData.isSystem ?? false
    };
    try {
      const response = await fetch('/api/roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(roleWithDefaults),
      });

      if (response.ok) {
        await fetchRoles();
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create role');
      }
    } catch (error) {
      console.error('Error creating role:', error);
      throw error;
    }
  };

  const updateRole = async (id: string, updates: Partial<Role>) => {
    try {
      const response = await fetch(`/api/roles/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchRoles();
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update role');
      }
    } catch (error) {
      console.error('Error updating role:', error);
      throw error;
    }
  };

  const deleteRole = async (id: string) => {
    try {
      const response = await fetch(`/api/roles/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchRoles();
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete role');
      }
    } catch (error) {
      console.error('Error deleting role:', error);
      throw error;
    }
  };

  return (
    <UserContext.Provider value={{ 
      users, 
      roles,
      addUser, 
      updateUser, 
      deleteUser,
      addRole,
      updateRole,
      deleteRole,
      isLoading, 
      refreshUsers,
      refreshRoles
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUsers() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUsers must be used within a UserProvider");
  }
  return context;
}