#!/usr/bin/env python3
"""
SSH Router Connectivity Service
Backend Python para probar conectividad SSH con routers
"""

import asyncio
import paramiko
import json
import time
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import logging

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class RouterConnection:
    """Estructura para información de conexión del router"""
    ip: str
    username: str
    password: str
    port: int = 22
    timeout: int = 10

@dataclass
class ConnectionResult:
    """Resultado de la prueba de conectividad"""
    success: bool
    message: str
    response_time: float
    router_info: Optional[Dict] = None
    error: Optional[str] = None
    timestamp: str = None

class SSHRouterService:
    """Servicio para manejar conexiones SSH con routers"""
    
    def __init__(self):
        self.connections = {}
    
    async def test_ssh_connectivity(self, router: RouterConnection) -> ConnectionResult:
        """
        Prueba la conectividad SSH con un router
        """
        start_time = time.time()
        timestamp = datetime.now().isoformat()
        
        try:
            logger.info(f"Probando conectividad SSH con {router.ip}:{router.port}")
            
            # Crear cliente SSH
            ssh_client = paramiko.SSHClient()
            ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            
            # Intentar conexión
            ssh_client.connect(
                hostname=router.ip,
                port=router.port,
                username=router.username,
                password=router.password,
                timeout=router.timeout,
                allow_agent=False,
                look_for_keys=False
            )
            
            # Ejecutar comando básico para verificar conexión
            stdin, stdout, stderr = ssh_client.exec_command('show version')
            version_output = stdout.read().decode('utf-8')
            
            # Ejecutar comando para obtener información del router
            stdin, stdout, stderr = ssh_client.exec_command('show inventory')
            inventory_output = stdout.read().decode('utf-8')
            
            # Cerrar conexión
            ssh_client.close()
            
            response_time = time.time() - start_time
            
            # Extraer información básica del router
            router_info = self._parse_router_info(version_output, inventory_output)
            
            return ConnectionResult(
                success=True,
                message=f"Conexión SSH exitosa con {router.ip}",
                response_time=response_time,
                router_info=router_info,
                timestamp=timestamp
            )
            
        except paramiko.AuthenticationException:
            response_time = time.time() - start_time
            return ConnectionResult(
                success=False,
                message="Error de autenticación SSH",
                response_time=response_time,
                error="Credenciales incorrectas",
                timestamp=timestamp
            )
            
        except paramiko.SSHException as e:
            response_time = time.time() - start_time
            return ConnectionResult(
                success=False,
                message="Error SSH",
                response_time=response_time,
                error=str(e),
                timestamp=timestamp
            )
            
        except Exception as e:
            response_time = time.time() - start_time
            return ConnectionResult(
                success=False,
                message="Error de conectividad",
                response_time=response_time,
                error=str(e),
                timestamp=timestamp
            )
    
    def _parse_router_info(self, version_output: str, inventory_output: str) -> Dict:
        """Extrae información básica del router de los comandos ejecutados"""
        info = {
            "version": "Unknown",
            "model": "Unknown",
            "uptime": "Unknown",
            "interfaces": []
        }
        
        try:
            # Parsear información de versión
            lines = version_output.split('\n')
            for line in lines:
                if 'Cisco' in line and 'Version' in line:
                    info["version"] = line.strip()
                elif 'uptime' in line.lower():
                    info["uptime"] = line.strip()
            
            # Parsear información de inventario
            lines = inventory_output.split('\n')
            for line in lines:
                if 'NAME:' in line and 'DESCR:' in line:
                    parts = line.split('DESCR:')
                    if len(parts) > 1:
                        info["model"] = parts[1].strip()
        
        except Exception as e:
            logger.warning(f"Error parseando información del router: {e}")
        
        return info
    
    async def execute_router_command(self, router: RouterConnection, command: str) -> Dict:
        """
        Ejecuta un comando en el router y retorna el resultado
        """
        try:
            ssh_client = paramiko.SSHClient()
            ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            
            ssh_client.connect(
                hostname=router.ip,
                port=router.port,
                username=router.username,
                password=router.password,
                timeout=router.timeout,
                allow_agent=False,
                look_for_keys=False
            )
            
            stdin, stdout, stderr = ssh_client.exec_command(command)
            output = stdout.read().decode('utf-8')
            error = stderr.read().decode('utf-8')
            
            ssh_client.close()
            
            return {
                "success": True,
                "output": output,
                "error": error,
                "command": command
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "command": command
            }
    
    async def get_router_interfaces(self, router: RouterConnection) -> List[Dict]:
        """
        Obtiene la lista de interfaces del router
        """
        result = await self.execute_router_command(router, "show ip interface brief")
        
        if not result["success"]:
            return []
        
        interfaces = []
        lines = result["output"].split('\n')
        
        for line in lines:
            if 'GigabitEthernet' in line or 'FastEthernet' in line:
                parts = line.split()
                if len(parts) >= 4:
                    interfaces.append({
                        "name": parts[0],
                        "ip": parts[1] if parts[1] != "unassigned" else None,
                        "status": parts[4] if len(parts) > 4 else "Unknown",
                        "protocol": parts[5] if len(parts) > 5 else "Unknown"
                    })
        
        return interfaces

# Instancia global del servicio
ssh_service = SSHRouterService()

async def test_router_connectivity(ip: str, username: str, password: str, port: int = 22) -> Dict:
    """
    Función principal para probar conectividad con un router
    """
    router = RouterConnection(
        ip=ip,
        username=username,
        password=password,
        port=port
    )
    
    result = await ssh_service.test_ssh_connectivity(router)
    
    return {
        "success": result.success,
        "message": result.message,
        "response_time": result.response_time,
        "router_info": result.router_info,
        "error": result.error,
        "timestamp": result.timestamp
    }

async def get_router_info(ip: str, username: str, password: str, port: int = 22) -> Dict:
    """
    Obtiene información detallada del router
    """
    router = RouterConnection(
        ip=ip,
        username=username,
        password=password,
        port=port
    )
    
    # Probar conectividad primero
    connectivity = await ssh_service.test_ssh_connectivity(router)
    
    if not connectivity.success:
        return connectivity.__dict__
    
    # Obtener interfaces
    interfaces = await ssh_service.get_router_interfaces(router)
    
    return {
        "success": True,
        "message": "Información del router obtenida exitosamente",
        "router_info": connectivity.router_info,
        "interfaces": interfaces,
        "response_time": connectivity.response_time,
        "timestamp": connectivity.timestamp
    }

if __name__ == "__main__":
    # Prueba directa del servicio
    async def main():
        print("🔧 Probando conectividad SSH con router...")
        
        result = await test_router_connectivity(
            ip="192.168.1.87",
            username="dreamteam",
            password="dreamadmin",
            port=22
        )
        
        print(f"✅ Resultado: {json.dumps(result, indent=2)}")
    
    asyncio.run(main())
