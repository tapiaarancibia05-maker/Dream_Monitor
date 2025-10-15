import { hashPassword, verifyPassword } from './password';
import fs from 'fs';
import path from 'path';

export interface DatabaseUser {
  id: string;
  username: string;
  email: string;
  password: string; // Contraseña hasheada
  role: string; // Ahora es string para soportar roles personalizados
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

export interface DatabaseRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean; // Si es un rol del sistema (admin, user)
  createdAt: string;
  createdBy: string;
}

export interface EnvironmentDataPoint {
  id: string;
  hostname: string;
  temperature: number;
  humidity: number;
  timestamp: number;
  createdAt: string;
}

interface Database {
  users: DatabaseUser[];
  roles: DatabaseRole[];
  environmentHistory: EnvironmentDataPoint[];
  version: string;
  lastUpdated: string;
}

const DB_PATH = path.join(process.cwd(), 'data', 'database.json');

// Crear directorio de datos si no existe
function ensureDataDirectory() {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// Inicializar base de datos
function initializeDatabase(): Database {
  const defaultDatabase: Database = {
    users: [
      {
        id: '1',
        username: 'admin',
        email: 'admin@dreammonitor.com',
        password: hashPassword('admin'),
        role: 'admin',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        isActive: true
      },
      {
        id: '2',
        username: 'operator',
        email: 'operator@dreammonitor.com',
        password: hashPassword('operator123'),
        role: 'user',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        lastLogin: new Date(Date.now() - 3600000).toISOString(),
        isActive: true
      }
    ],
    roles: [
      {
        id: 'admin',
        name: 'Administrador',
        description: 'Acceso completo al sistema',
        permissions: [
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
          'system.admin'
        ],
        isSystem: true,
        createdAt: new Date().toISOString(),
        createdBy: 'system'
      },
      {
        id: 'user',
        name: 'Usuario',
        description: 'Acceso básico al sistema',
        permissions: [
          'dashboard.view',
          'zabbix.view',
          'logs.view'
        ],
        isSystem: false,
        createdAt: new Date().toISOString(),
        createdBy: 'system'
      }
    ],
    environmentHistory: [],
    version: '1.0.0',
    lastUpdated: new Date().toISOString()
  };

  ensureDataDirectory();
  fs.writeFileSync(DB_PATH, JSON.stringify(defaultDatabase, null, 2));
  return defaultDatabase;
}

// Cargar base de datos
function loadDatabase(): Database {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return initializeDatabase();
    }
    
    const data = fs.readFileSync(DB_PATH, 'utf8');
    const database = JSON.parse(data);
    
    // Migración: Si no existe la propiedad roles, agregarla
    if (!database.roles) {
      console.log('Migrating database: Adding roles structure...');
      database.roles = [
        {
          id: 'admin',
          name: 'Administrador',
          description: 'Acceso completo al sistema',
          permissions: [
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
            'system.admin'
          ],
          isSystem: true,
          createdAt: new Date().toISOString(),
          createdBy: 'system'
        },
        {
          id: 'user',
          name: 'Usuario',
          description: 'Acceso básico al sistema',
          permissions: [
            'dashboard.view',
            'zabbix.view',
            'logs.view'
          ],
          isSystem: false,
          createdAt: new Date().toISOString(),
          createdBy: 'system'
        }
      ];
      
      // Guardar la base de datos migrada
      saveDatabase(database);
    }

    // Migración: Si no existe la propiedad environmentHistory, agregarla
    if (!database.environmentHistory) {
      console.log('Migrating database: Adding environment history structure...');
      database.environmentHistory = [];
      saveDatabase(database);
    }
    
    return database;
  } catch (error) {
    console.error('Error loading database:', error);
    return initializeDatabase();
  }
}

// Guardar base de datos
function saveDatabase(database: Database): void {
  try {
    ensureDataDirectory();
    database.lastUpdated = new Date().toISOString();
    fs.writeFileSync(DB_PATH, JSON.stringify(database, null, 2));
  } catch (error) {
    console.error('Error saving database:', error);
    throw new Error('Failed to save database');
  }
}

// Funciones CRUD para usuarios
export class UserDatabase {
  private database: Database;

  constructor() {
    this.database = loadDatabase();
  }

  // Obtener todos los usuarios
  getAllUsers(): DatabaseUser[] {
    return this.database.users;
  }

  // Obtener usuario por ID
  getUserById(id: string): DatabaseUser | null {
    return this.database.users.find(user => user.id === id) || null;
  }

  // Obtener usuario por username
  getUserByUsername(username: string): DatabaseUser | null {
    return this.database.users.find(user => user.username === username) || null;
  }

  // Obtener usuario por email
  getUserByEmail(email: string): DatabaseUser | null {
    return this.database.users.find(user => user.email === email) || null;
  }

  // Verificar credenciales de login
  verifyCredentials(username: string, password: string): DatabaseUser | null {
    const user = this.getUserByUsername(username);
    if (!user || !user.isActive) {
      return null;
    }

    if (verifyPassword(password, user.password)) {
      // Actualizar último login
      this.updateUser(user.id, { lastLogin: new Date().toISOString() });
      return user;
    }

    return null;
  }

  // Crear nuevo usuario
  createUser(userData: Omit<DatabaseUser, 'id' | 'createdAt'>): DatabaseUser {
    // Verificar si el usuario ya existe
    if (this.getUserByUsername(userData.username)) {
      throw new Error('Username already exists');
    }
    
    if (this.getUserByEmail(userData.email)) {
      throw new Error('Email already exists');
    }

    const newUser: DatabaseUser = {
      ...userData,
      password: hashPassword(userData.password), // Hashear la contraseña
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };

    this.database.users.push(newUser);
    saveDatabase(this.database);
    return newUser;
  }

  // Actualizar usuario
  updateUser(id: string, updates: Partial<DatabaseUser>): DatabaseUser | null {
    const userIndex = this.database.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return null;
    }

    // Si se proporciona una nueva contraseña, hashearla
    if (updates.password) {
      updates.password = hashPassword(updates.password);
    }

    this.database.users[userIndex] = { ...this.database.users[userIndex], ...updates };
    saveDatabase(this.database);
    return this.database.users[userIndex];
  }

  // Eliminar usuario
  deleteUser(id: string): boolean {
    // No permitir eliminar el usuario admin principal
    if (id === '1') {
      throw new Error('Cannot delete main admin user');
    }

    const userIndex = this.database.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return false;
    }

    this.database.users.splice(userIndex, 1);
    saveDatabase(this.database);
    return true;
  }

  // Buscar usuarios
  searchUsers(query: string): DatabaseUser[] {
    const lowercaseQuery = query.toLowerCase();
    return this.database.users.filter(user =>
      user.username.toLowerCase().includes(lowercaseQuery) ||
      user.email.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Obtener estadísticas
  getStats() {
    const totalUsers = this.database.users.length;
    const activeUsers = this.database.users.filter(user => user.isActive).length;
    const adminUsers = this.database.users.filter(user => user.role === 'admin').length;
    const regularUsers = this.database.users.filter(user => user.role === 'user').length;

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      adminUsers,
      regularUsers,
      lastUpdated: this.database.lastUpdated
    };
  }

  // === MÉTODOS PARA GESTIONAR ROLES ===

  // Obtener todos los roles
  getAllRoles(): DatabaseRole[] {
    return this.database.roles;
  }

  // Obtener rol por ID
  getRoleById(id: string): DatabaseRole | null {
    return this.database.roles.find(role => role.id === id) || null;
  }

  // Crear nuevo rol
  createRole(roleData: Omit<DatabaseRole, 'id' | 'createdAt'>): DatabaseRole {
    // Verificar si el rol ya existe
    if (this.getRoleById(roleData.name.toLowerCase().replace(/\s+/g, '-'))) {
      throw new Error('Role already exists');
    }

    const newRole: DatabaseRole = {
      ...roleData,
      id: roleData.name.toLowerCase().replace(/\s+/g, '-'),
      createdAt: new Date().toISOString()
    };

    this.database.roles.push(newRole);
    saveDatabase(this.database);
    return newRole;
  }

  // Actualizar rol
  updateRole(id: string, updates: Partial<DatabaseRole>): DatabaseRole | null {
    const roleIndex = this.database.roles.findIndex(role => role.id === id);
    if (roleIndex === -1) {
      return null;
    }

    const currentRole = this.database.roles[roleIndex];
    
    // Solo el rol "admin" es de sistema y tiene restricciones especiales
    if (currentRole.id === 'admin' && currentRole.isSystem) {
      // Para el rol admin del sistema, solo permitir modificar permisos y descripción
      const allowedUpdates = {
        description: updates.description,
        permissions: updates.permissions
      };
      
      // Filtrar solo las propiedades permitidas
      const filteredUpdates = Object.fromEntries(
        Object.entries(allowedUpdates).filter(([_, value]) => value !== undefined)
      );
      
      this.database.roles[roleIndex] = { ...currentRole, ...filteredUpdates };
    } else {
      // Para todos los demás roles (incluyendo "user"), permitir todos los cambios
      // Permitir cambiar isSystem para el rol "user" para convertirlo en personalizado
      this.database.roles[roleIndex] = { ...currentRole, ...updates };
    }

    saveDatabase(this.database);
    return this.database.roles[roleIndex];
  }

  // Eliminar rol
  deleteRole(id: string): boolean {
    const roleIndex = this.database.roles.findIndex(role => role.id === id);
    if (roleIndex === -1) {
      return false;
    }

    // Solo permitir eliminar el rol admin del sistema
    if (this.database.roles[roleIndex].id === 'admin' && this.database.roles[roleIndex].isSystem) {
      throw new Error('Cannot delete admin system role');
    }

    // Verificar si hay usuarios usando este rol
    const usersWithRole = this.database.users.filter(user => user.role === id);
    if (usersWithRole.length > 0) {
      throw new Error('Cannot delete role that is assigned to users');
    }

    this.database.roles.splice(roleIndex, 1);
    saveDatabase(this.database);
    return true;
  }

  // Obtener permisos de un rol
  getRolePermissions(roleId: string): string[] {
    const role = this.getRoleById(roleId);
    return role ? role.permissions : [];
  }
}

// Clase para manejo de datos de ambiente
export class EnvironmentDatabase {
  private database: Database;

  constructor() {
    this.database = loadDatabase();
  }

  // Agregar punto de datos de ambiente
  addEnvironmentData(data: {
    hostname: string;
    temperature: number;
    humidity: number;
    timestamp: number;
  }): EnvironmentDataPoint {
    const newDataPoint: EnvironmentDataPoint = {
      id: Date.now().toString(),
      hostname: data.hostname,
      temperature: data.temperature,
      humidity: data.humidity,
      timestamp: data.timestamp,
      createdAt: new Date().toISOString()
    };

    this.database.environmentHistory.push(newDataPoint);
    
    // Limpiar datos antiguos (más de 24 horas)
    this.cleanOldData();
    
    saveDatabase(this.database);
    return newDataPoint;
  }

  // Obtener historial de ambiente para un host específico
  getEnvironmentHistory(hostname: string, hours: number = 24): EnvironmentDataPoint[] {
    const cutoffTime = Date.now() - (hours * 60 * 60 * 1000);
    
    return this.database.environmentHistory
      .filter(data => 
        data.hostname === hostname && 
        data.timestamp >= cutoffTime
      )
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  // Obtener último dato de ambiente para un host
  getLatestEnvironmentData(hostname: string): EnvironmentDataPoint | null {
    const hostData = this.database.environmentHistory
      .filter(data => data.hostname === hostname)
      .sort((a, b) => b.timestamp - a.timestamp);
    
    return hostData.length > 0 ? hostData[0] : null;
  }

  // Limpiar datos antiguos (más de 24 horas)
  private cleanOldData(): void {
    const cutoffTime = Date.now() - (24 * 60 * 60 * 1000); // 24 horas
    this.database.environmentHistory = this.database.environmentHistory
      .filter(data => data.timestamp >= cutoffTime);
  }

  // Obtener estadísticas de datos de ambiente
  getEnvironmentStats(hostname: string) {
    const hostData = this.database.environmentHistory
      .filter(data => data.hostname === hostname);

    if (hostData.length === 0) {
      return {
        totalRecords: 0,
        temperatureRange: { min: 0, max: 0, avg: 0 },
        humidityRange: { min: 0, max: 0, avg: 0 },
        lastUpdate: null
      };
    }

    const temperatures = hostData.map(d => d.temperature);
    const humidities = hostData.map(d => d.humidity);

    return {
      totalRecords: hostData.length,
      temperatureRange: {
        min: Math.min(...temperatures),
        max: Math.max(...temperatures),
        avg: temperatures.reduce((a, b) => a + b, 0) / temperatures.length
      },
      humidityRange: {
        min: Math.min(...humidities),
        max: Math.max(...humidities),
        avg: humidities.reduce((a, b) => a + b, 0) / humidities.length
      },
      lastUpdate: hostData.sort((a, b) => b.timestamp - a.timestamp)[0]?.timestamp
    };
  }

  // Eliminar todos los datos de ambiente (para limpieza)
  clearEnvironmentData(): void {
    this.database.environmentHistory = [];
    saveDatabase(this.database);
  }
}

// Instancia singleton de la base de datos
export const userDB = new UserDatabase();
export const environmentDB = new EnvironmentDatabase();
