#!/usr/bin/env python3
"""
Dream Monitor Backend - Servidor RESTCONF para router DreamHost
Consolidado con todas las funcionalidades necesarias
"""

import http.server
import socketserver
import json
import requests
import time
import base64
import urllib3
import paramiko
import re
import logging

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Deshabilitar warnings SSL
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

class DreamMonitorBackendHandler(http.server.BaseHTTPRequestHandler):
    
    # Configuración del router DreamHost
    ROUTER_IP = "192.168.1.87"
    ROUTER_USERNAME = "dreamapi"
    ROUTER_PASSWORD = "dreamapi123"
    ROUTER_SSH_USER = "dreamteam"
    ROUTER_SSH_PASS = "dreamadmin"
    
    def _set_cors_headers(self):
        """Configurar headers CORS"""
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
    
    def do_OPTIONS(self):
        """Manejar preflight CORS"""
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()
    
    def do_GET(self):
        """Manejar solicitudes GET"""
        if self.path == '/health':
            self.health_check()
        elif self.path == '/test-router':
            self.test_router_connectivity()
        elif self.path == '/interfaces':
            self.get_interfaces()
        elif self.path == '/system-info':
            self.get_system_info()
        elif self.path == '/vlans':
            self.get_vlans()
        elif self.path == '/test-ssh':
            self.test_ssh_connectivity()
        else:
            self.send_response(404)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            error_response = {"success": False, "error": "Endpoint not found"}
            self.wfile.write(json.dumps(error_response).encode())
    
    def health_check(self):
        """Verificar estado del servidor"""
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self._set_cors_headers()
        self.end_headers()
        response = {
            "status": "ok", 
            "message": "Dream Monitor Backend is running",
            "router_ip": self.ROUTER_IP,
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
        }
        self.wfile.write(json.dumps(response).encode())
    
    def test_router_connectivity(self):
        """Probar conectividad RESTCONF con el router"""
        try:
            result = self._connect_via_restconf()
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps(result).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            error_response = {"success": False, "error": str(e)}
            self.wfile.write(json.dumps(error_response).encode())
    
    def test_ssh_connectivity(self):
        """Probar conectividad SSH con el router"""
        try:
            result = self._connect_via_ssh()
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps(result).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            error_response = {"success": False, "error": str(e)}
            self.wfile.write(json.dumps(error_response).encode())
    
    def get_interfaces(self):
        """Obtener interfaces del router via RESTCONF"""
        try:
            interfaces = self._get_interfaces_via_restconf()
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps(interfaces).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            error_response = {"success": False, "error": str(e)}
            self.wfile.write(json.dumps(error_response).encode())
    
    def get_system_info(self):
        """Obtener información del sistema via RESTCONF"""
        try:
            system_info = self._get_system_info_via_restconf()
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps(system_info).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            error_response = {"success": False, "error": str(e)}
            self.wfile.write(json.dumps(error_response).encode())
    
    def get_vlans(self):
        """Obtener VLANs del router via RESTCONF"""
        try:
            vlans = self._get_vlans_via_restconf()
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps(vlans).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            error_response = {"success": False, "error": str(e)}
            self.wfile.write(json.dumps(error_response).encode())
    
    def _connect_via_restconf(self):
        """Conectar via RESTCONF"""
        start_time = time.time()
        
        try:
            headers = {
                'Accept': 'application/yang-data+json',
                'Content-Type': 'application/yang-data+json'
            }
            
            base_url = f"https://{self.ROUTER_IP}:443/restconf/data"
            test_url = f"{base_url}/ietf-interfaces:interfaces"
            
            response = requests.get(
                test_url,
                auth=(self.ROUTER_USERNAME, self.ROUTER_PASSWORD),
                headers=headers,
                verify=False,
                timeout=10
            )
            
            response_time = round(time.time() - start_time, 2)
            
            if response.status_code == 200:
                return {
                    "success": True,
                    "message": "Conexión RESTCONF exitosa",
                    "response_time": response_time,
                    "status_code": response.status_code,
                    "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
                }
            else:
                return {
                    "success": False,
                    "message": f"Error HTTP: {response.status_code}",
                    "response_time": response_time,
                    "status_code": response.status_code,
                    "error": response.text,
                    "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
                }
                
        except requests.exceptions.ConnectionError as e:
            return {
                "success": False,
                "message": "Error de conexión",
                "error": str(e),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
        except Exception as e:
            return {
                "success": False,
                "message": "Error general",
                "error": str(e),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
    
    def _connect_via_ssh(self):
        """Conectar via SSH"""
        start_time = time.time()
        
        try:
            client = paramiko.SSHClient()
            client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            client.connect(
                hostname=self.ROUTER_IP,
                port=22,
                username=self.ROUTER_SSH_USER,
                password=self.ROUTER_SSH_PASS,
                timeout=10
            )
            
            response_time = round(time.time() - start_time, 2)
            
            # Obtener información básica
            stdin, stdout, stderr = client.exec_command("show version")
            version_output = stdout.read().decode('utf-8')
            
            # Parsear información del router
            version_match = re.search(r"Cisco IOS Software, .*Version ([\d\.]+)", version_output)
            model_match = re.search(r"Processor board ID ([\w\d]+)", version_output)
            uptime_match = re.search(r"uptime is (.*)", version_output)
            
            router_info = {
                "version": version_match.group(1) if version_match else "N/A",
                "model": model_match.group(1) if model_match else "N/A",
                "uptime": uptime_match.group(1) if uptime_match else "N/A"
            }
            
            client.close()
            
            return {
                "success": True,
                "message": "Conexión SSH exitosa",
                "response_time": response_time,
                "router_info": router_info,
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
            
        except paramiko.AuthenticationException:
            return {
                "success": False,
                "message": "Error de autenticación SSH",
                "error": "Credenciales incorrectas",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
        except paramiko.SSHException as e:
            return {
                "success": False,
                "message": "Error SSH",
                "error": str(e),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
        except Exception as e:
            return {
                "success": False,
                "message": "Error de conexión SSH",
                "error": str(e),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
    
    def _get_interfaces_via_restconf(self):
        """Obtener interfaces via RESTCONF con información completa"""
        try:
            url = f"https://{self.ROUTER_IP}/restconf/data/ietf-interfaces:interfaces"
            
            response = requests.get(
                url,
                auth=(self.ROUTER_USERNAME, self.ROUTER_PASSWORD),
                headers={'Accept': 'application/yang-data+json'},
                verify=False,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                interfaces = []
                
                for interface in data.get('ietf-interfaces:interfaces', {}).get('interface', []):
                    # Información básica
                    interface_info = {
                        "name": interface.get('name', ''),
                        "description": interface.get('description', ''),
                        "type": interface.get('type', ''),
                        "enabled": interface.get('enabled', False),
                        "mtu": interface.get('ietf-ip:ipv4', {}).get('mtu', ''),
                    }
                    
                    # Información de IPv4
                    ipv4_info = interface.get('ietf-ip:ipv4', {})
                    if ipv4_info:
                        addresses = ipv4_info.get('address', [])
                        if addresses:
                            interface_info["ipv4_address"] = addresses[0].get('ip', '')
                            interface_info["ipv4_netmask"] = addresses[0].get('netmask', '')
                        
                        # Configuración adicional IPv4
                        interface_info["ipv4_forwarding"] = ipv4_info.get('forwarding', False)
                    
                    # Información de IPv6
                    ipv6_info = interface.get('ietf-ip:ipv6', {})
                    if ipv6_info:
                        ipv6_addresses = ipv6_info.get('address', [])
                        if ipv6_addresses:
                            interface_info["ipv6_addresses"] = [
                                addr.get('ip', '') for addr in ipv6_addresses
                            ]
                        interface_info["ipv6_forwarding"] = ipv6_info.get('forwarding', False)
                    
                    interfaces.append(interface_info)
                
                return {
                    "success": True, 
                    "interfaces": interfaces, 
                    "count": len(interfaces),
                    "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
                }
            else:
                return {
                    "success": False,
                    "error": f"HTTP {response.status_code}: {response.text}",
                    "count": 0
                }
                
        except requests.exceptions.ConnectionError as e:
            return {
                "success": False,
                "error": f"Error de conexión: {e}",
                "count": 0
            }
        except requests.exceptions.Timeout as e:
            return {
                "success": False,
                "error": f"Timeout: {e}",
                "count": 0
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Error general: {e}",
                "count": 0
            }
    
    def _get_system_info_via_restconf(self):
        """Obtener información del sistema via RESTCONF"""
        try:
            headers = {
                'Accept': 'application/yang-data+json',
            }
            
            endpoints = [
                "/restconf/data/Cisco-IOS-XE-native:native/version",
                "/restconf/data/ietf-system:system-state",
                "/restconf/data/Cisco-IOS-XE-device-hardware-oper:device-hardware-data"
            ]
            
            system_info = {}
            
            for endpoint in endpoints:
                url = f"https://{self.ROUTER_IP}{endpoint}"
                
                try:
                    response = requests.get(
                        url,
                        auth=(self.ROUTER_USERNAME, self.ROUTER_PASSWORD),
                        headers=headers,
                        verify=False,
                        timeout=5
                    )
                    
                    if response.status_code == 200:
                        system_info[endpoint.split('/')[-1]] = response.json()
                except:
                    continue
            
            return {
                "success": True,
                "system_info": system_info,
                "router_ip": self.ROUTER_IP
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def _get_vlans_via_restconf(self):
        """Obtener VLANs via RESTCONF con múltiples endpoints"""
        try:
            headers = {
                'Accept': 'application/yang-data+json',
            }
            
            # Intentar diferentes endpoints YANG para VLANs
            endpoints = {
                'vlans_basic': '/Cisco-IOS-XE-vlan-oper:vlans',
                'vlans_details': '/Cisco-IOS-XE-vlan-oper:vlan-oper-data',
                'vlans_config': '/Cisco-IOS-XE-native:native/vlan',
                'vlans_summary': '/Cisco-IOS-XE-vlan-oper:vlan-summary',
                'interfaces_vlan': '/Cisco-IOS-XE-vlan-oper:vlan-interfaces'
            }
            
            vlan_data = {}
            vlans_info = []
            
            for name, endpoint in endpoints.items():
                try:
                    url = f"https://{self.ROUTER_IP}/restconf/data{endpoint}"
                    
                    response = requests.get(
                        url,
                        auth=(self.ROUTER_USERNAME, self.ROUTER_PASSWORD),
                        headers=headers,
                        verify=False,
                        timeout=10
                    )
                    
                    if response.status_code == 200:
                        vlan_data[name] = response.json()
                        
                        # Procesar VLANs operativas
                        if name == 'vlans_basic':
                            vlans_oper = vlan_data[name].get('Cisco-IOS-XE-vlan-oper:vlans', {}).get('vlan', [])
                            for vlan in vlans_oper:
                                vlans_info.append({
                                    'id': vlan.get('id', ''),
                                    'name': vlan.get('name', ''),
                                    'status': vlan.get('status', ''),
                                    'ports': vlan.get('ports', ''),
                                    'type': 'Operational',
                                    'source': 'vlans_basic'
                                })
                        
                        # Procesar configuración de VLANs
                        elif name == 'vlans_config':
                            vlan_config = vlan_data[name].get('Cisco-IOS-XE-native:vlan', {})
                            
                            # VLANs configuradas
                            if 'vlan-list' in vlan_config:
                                for vlan in vlan_config['vlan-list']:
                                    vlans_info.append({
                                        'id': vlan.get('id', ''),
                                        'name': vlan.get('name', ''),
                                        'status': 'configured',
                                        'type': 'Configured',
                                        'source': 'vlans_config'
                                    })
                            
                            # VLANs activas
                            if 'active' in vlan_config:
                                for vlan in vlan_config['active']:
                                    vlans_info.append({
                                        'id': vlan.get('id', ''),
                                        'name': vlan.get('name', ''),
                                        'status': 'active',
                                        'type': 'Active',
                                        'source': 'vlans_config'
                                    })
                        
                        # Procesar resumen de VLANs
                        elif name == 'vlans_summary':
                            summary = vlan_data[name].get('Cisco-IOS-XE-vlan-oper:vlan-summary', {})
                            if 'vlan' in summary:
                                for vlan in summary['vlan']:
                                    vlans_info.append({
                                        'id': vlan.get('id', ''),
                                        'name': vlan.get('name', ''),
                                        'status': vlan.get('status', ''),
                                        'type': 'Summary',
                                        'source': 'vlans_summary'
                                    })
                    
                except Exception as e:
                    continue
            
            # Eliminar duplicados basados en ID de VLAN
            unique_vlans = {}
            for vlan in vlans_info:
                vlan_id = vlan['id']
                if vlan_id not in unique_vlans:
                    unique_vlans[vlan_id] = vlan
                else:
                    # Combinar información de diferentes fuentes
                    existing = unique_vlans[vlan_id]
                    for key, value in vlan.items():
                        if value and not existing.get(key):
                            existing[key] = value
                    existing['source'] = f"{existing['source']}, {vlan['source']}"
            
            # Obtener interfaces VLAN
            vlan_interfaces = []
            try:
                interfaces_url = f"https://{self.ROUTER_IP}/restconf/data/ietf-interfaces:interfaces"
                interfaces_response = requests.get(
                    interfaces_url,
                    auth=(self.ROUTER_USERNAME, self.ROUTER_PASSWORD),
                    headers=headers,
                    verify=False,
                    timeout=10
                )
                
                if interfaces_response.status_code == 200:
                    interfaces_data = interfaces_response.json()
                    
                    for interface in interfaces_data.get('ietf-interfaces:interfaces', {}).get('interface', []):
                        if 'Vlan' in interface.get('name', ''):
                            vlan_info = {
                                'name': interface.get('name', ''),
                                'description': interface.get('description', ''),
                                'enabled': interface.get('enabled', False),
                                'type': interface.get('type', '')
                            }
                            
                            # Obtener información de IP
                            ipv4_info = interface.get('ietf-ip:ipv4', {})
                            if ipv4_info and 'address' in ipv4_info:
                                addresses = ipv4_info['address']
                                if addresses:
                                    vlan_info['ipv4_address'] = addresses[0].get('ip', '')
                                    vlan_info['ipv4_netmask'] = addresses[0].get('netmask', '')
                            
                            vlan_interfaces.append(vlan_info)
            except:
                pass
            
            return {
                "success": True,
                "vlans": list(unique_vlans.values()),
                "vlan_interfaces": vlan_interfaces,
                "count": len(unique_vlans),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "count": 0
            }

def start_server():
    """Iniciar el servidor"""
    PORT = 8001
    print(f"🚀 Iniciando Dream Monitor Backend")
    print(f"📍 Servidor API: http://localhost:{PORT}")
    print(f"🌐 Router RESTCONF: https://192.168.1.87/restconf")
    print(f"👤 Usuario API: dreamapi")
    print("=" * 60)
    print("Endpoints disponibles:")
    print(f"  GET  /health         - Estado del servidor")
    print(f"  GET  /test-router    - Probar conectividad RESTCONF")
    print(f"  GET  /test-ssh       - Probar conectividad SSH")
    print(f"  GET  /interfaces     - Obtener interfaces del router")
    print(f"  GET  /system-info    - Información del sistema")
    print(f"  GET  /vlans          - Obtener VLANs del router")
    print("=" * 60)
    
    with socketserver.TCPServer(("", PORT), DreamMonitorBackendHandler) as httpd:
        print(f"✅ Servidor iniciado en http://localhost:{PORT}")
        print("Presiona Ctrl+C para detener el servidor")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Servidor detenido")

if __name__ == "__main__":
    start_server()






