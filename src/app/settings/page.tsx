"use client";

import { ProtectedLayout } from "@/components/ProtectedLayout";
import { PermissionGuard } from "@/components/PermissionGuard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Save, Shield, Database, Network } from "lucide-react";

export default function SettingsPage() {
  return (
    <ProtectedLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Configuración del Sistema</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Configuración de Zabbix */}
          <PermissionGuard permission="zabbix.manage">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="h-5 w-5" />
                  Configuración de Zabbix
                </CardTitle>
                <CardDescription>
                  Configura la conexión con el servidor Zabbix
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="zabbix-url">URL del Servidor</Label>
                  <Input
                    id="zabbix-url"
                    placeholder="http://34.195.37.40/api_jsonrpc.php"
                    defaultValue="http://34.195.37.40/api_jsonrpc.php"
                  />
                </div>
                <div>
                  <Label htmlFor="zabbix-user">Usuario</Label>
                  <Input
                    id="zabbix-user"
                    placeholder="Admin"
                    defaultValue="Admin"
                  />
                </div>
                <div>
                  <Label htmlFor="zabbix-pass">Contraseña</Label>
                  <Input
                    id="zabbix-pass"
                    type="password"
                    placeholder="zabbix"
                    defaultValue="zabbix"
                  />
                </div>
                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Configuración
                </Button>
              </CardContent>
            </Card>
          </PermissionGuard>

          {/* Configuración de Base de Datos */}
          <PermissionGuard permission="settings.edit">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Base de Datos
                </CardTitle>
                <CardDescription>
                  Gestiona la configuración de la base de datos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="db-backup">Respaldo Automático</Label>
                  <Input
                    id="db-backup"
                    type="checkbox"
                    className="h-4 w-4"
                  />
                  <span className="ml-2 text-sm text-muted-foreground">
                    Realizar respaldo automático cada 24 horas
                  </span>
                </div>
                <div>
                  <Label htmlFor="db-retention">Retención de Datos (días)</Label>
                  <Input
                    id="db-retention"
                    type="number"
                    placeholder="30"
                    defaultValue="30"
                  />
                </div>
                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Configuración
                </Button>
              </CardContent>
            </Card>
          </PermissionGuard>

          {/* Configuración de Seguridad */}
          <PermissionGuard permission="system.admin">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Seguridad
                </CardTitle>
                <CardDescription>
                  Configuración avanzada de seguridad del sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="session-timeout">Timeout de Sesión (minutos)</Label>
                  <Input
                    id="session-timeout"
                    type="number"
                    placeholder="30"
                    defaultValue="30"
                  />
                </div>
                <div>
                  <Label htmlFor="max-login-attempts">Intentos de Login Máximos</Label>
                  <Input
                    id="max-login-attempts"
                    type="number"
                    placeholder="5"
                    defaultValue="5"
                  />
                </div>
                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Configuración
                </Button>
              </CardContent>
            </Card>
          </PermissionGuard>

          {/* Información del Sistema */}
          <Card>
            <CardHeader>
              <CardTitle>Información del Sistema</CardTitle>
              <CardDescription>
                Detalles sobre la instalación actual
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Versión:</span>
                <span className="text-sm font-medium">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Última actualización:</span>
                <span className="text-sm font-medium">2025-10-10</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Base de datos:</span>
                <span className="text-sm font-medium">JSON Local</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedLayout>
  );
}

