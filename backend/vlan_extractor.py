#!/usr/bin/env python3
"""
Extractor de información de VLANs del router DreamHost via RESTCONF
"""

import requests
import json
import urllib3
from requests.auth import HTTPBasicAuth
import csv
import time

# Deshabilitar warnings SSL
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

class RouterVLANExtractor:
    def __init__(self, ip, username, password):
        self.ip = ip
        self.username = username
        self.password = password
        self.base_url = f"https://{ip}/restconf/data"
        
    def get_vlans_restconf(self):
        """Obtener información de VLANs via RESTCONF"""
        print("🔍 Obteniendo información de VLANs via RESTCONF...")
        
        vlan_data = {}
        
        # Intentar diferentes endpoints YANG para VLANs
        endpoints = {
            'vlans_basic': '/Cisco-IOS-XE-vlan-oper:vlans',
            'vlans_details': '/Cisco-IOS-XE-vlan-oper:vlan-oper-data',
            'vlans_config': '/Cisco-IOS-XE-native:native/vlan',
            'vlans_summary': '/Cisco-IOS-XE-vlan-oper:vlan-summary',
            'interfaces_vlan': '/Cisco-IOS-XE-vlan-oper:vlan-interfaces'
        }
        
        for name, endpoint in endpoints.items():
            try:
                url = self.base_url + endpoint
                print(f"   Probando: {endpoint}")
                
                response = requests.get(
                    url,
                    auth=HTTPBasicAuth(self.username, self.password),
                    headers={'Accept': 'application/yang-data+json'},
                    verify=False,
                    timeout=10
                )
                
                if response.status_code == 200:
                    vlan_data[name] = response.json()
                    print(f"   ✅ {name}: Datos obtenidos")
                else:
                    print(f"   ❌ {name}: Error {response.status_code}")
                    vlan_data[name] = None
                    
            except Exception as e:
                print(f"   ❌ {name}: Error - {e}")
                vlan_data[name] = None
        
        return vlan_data
    
    def parse_vlans_data(self, data):
        """Parsear y extraer información útil de las VLANs"""
        vlans_info = []
        
        # Procesar VLANs operativas
        if data.get('vlans_basic'):
            vlans_oper = data['vlans_basic'].get('Cisco-IOS-XE-vlan-oper:vlans', {}).get('vlan', [])
            for vlan in vlans_oper:
                vlan_info = {
                    'id': vlan.get('id', ''),
                    'name': vlan.get('name', ''),
                    'status': vlan.get('status', ''),
                    'ports': vlan.get('ports', ''),
                    'type': 'Operational',
                    'source': 'vlans_basic'
                }
                vlans_info.append(vlan_info)
        
        # Procesar configuración de VLANs
        if data.get('vlans_config'):
            vlan_config = data['vlans_config'].get('Cisco-IOS-XE-native:vlan', {})
            
            # VLANs configuradas
            if 'vlan-list' in vlan_config:
                for vlan in vlan_config['vlan-list']:
                    vlan_info = {
                        'id': vlan.get('id', ''),
                        'name': vlan.get('name', ''),
                        'status': 'configured',
                        'type': 'Configured',
                        'source': 'vlans_config'
                    }
                    vlans_info.append(vlan_info)
            
            # VLANs activas
            if 'active' in vlan_config:
                for vlan in vlan_config['active']:
                    vlan_info = {
                        'id': vlan.get('id', ''),
                        'name': vlan.get('name', ''),
                        'status': 'active',
                        'type': 'Active',
                        'source': 'vlans_config'
                    }
                    vlans_info.append(vlan_info)
        
        # Procesar resumen de VLANs
        if data.get('vlans_summary'):
            summary = data['vlans_summary'].get('Cisco-IOS-XE-vlan-oper:vlan-summary', {})
            if 'vlan' in summary:
                for vlan in summary['vlan']:
                    vlan_info = {
                        'id': vlan.get('id', ''),
                        'name': vlan.get('name', ''),
                        'status': vlan.get('status', ''),
                        'type': 'Summary',
                        'source': 'vlans_summary'
                    }
                    vlans_info.append(vlan_info)
        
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
        
        return list(unique_vlans.values())
    
    def get_vlan_interfaces(self):
        """Obtener interfaces asociadas a VLANs"""
        try:
            url = f"{self.base_url}/ietf-interfaces:interfaces"
            
            response = requests.get(
                url,
                auth=HTTPBasicAuth(self.username, self.password),
                headers={'Accept': 'application/yang-data+json'},
                verify=False,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                vlan_interfaces = []
                
                for interface in data.get('ietf-interfaces:interfaces', {}).get('interface', []):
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
                
                return vlan_interfaces
            else:
                return []
                
        except Exception as e:
            print(f"❌ Error obteniendo interfaces VLAN: {e}")
            return []
    
    def display_vlans(self, vlans, vlan_interfaces=None):
        """Mostrar VLANs en formato legible"""
        print("\n" + "="*80)
        print("📊 INFORMACIÓN DE VLANS DEL ROUTER")
        print("="*80)
        
        if not vlans:
            print("❌ No se encontraron VLANs")
            return
        
        # Mostrar VLANs
        print(f"\n🏷️  VLANs Encontradas: {len(vlans)}")
        print("-" * 80)
        
        for i, vlan in enumerate(sorted(vlans, key=lambda x: int(x['id']) if x['id'].isdigit() else 999), 1):
            print(f"\n{i}. VLAN {vlan['id']}")
            print(f"   📛 Nombre: {vlan.get('name', 'N/A')}")
            print(f"   🔧 Estado: {vlan.get('status', 'N/A')}")
            print(f"   📍 Tipo: {vlan.get('type', 'N/A')}")
            print(f"   🔗 Puertos: {vlan.get('ports', 'N/A')}")
            print(f"   📚 Fuente: {vlan.get('source', 'N/A')}")
        
        # Mostrar interfaces VLAN si están disponibles
        if vlan_interfaces:
            print(f"\n🌐 Interfaces VLAN: {len(vlan_interfaces)}")
            print("-" * 80)
            
            for i, interface in enumerate(vlan_interfaces, 1):
                print(f"\n{i}. {interface['name']}")
                print(f"   📝 Descripción: {interface.get('description', 'N/A')}")
                print(f"   ⚡ Estado: {'✅ ACTIVA' if interface.get('enabled') else '❌ INACTIVA'}")
                if interface.get('ipv4_address'):
                    print(f"   🌐 IP: {interface['ipv4_address']}/{interface.get('ipv4_netmask', '')}")
    
    def save_vlans_to_json(self, vlans, filename=None):
        """Guardar VLANs en JSON"""
        if not filename:
            filename = f"vlans_{self.ip}_{time.strftime('%Y%m%d_%H%M%S')}.json"
        
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(vlans, f, indent=2, ensure_ascii=False)
        
        print(f"💾 VLANs guardadas en: {filename}")
        return filename
    
    def save_vlans_to_csv(self, vlans, filename=None):
        """Guardar VLANs en CSV"""
        if not filename:
            filename = f"vlans_{self.ip}_{time.strftime('%Y%m%d_%H%M%S')}.csv"
        
        with open(filename, 'w', newline='', encoding='utf-8') as f:
            if vlans:
                fieldnames = vlans[0].keys()
                writer = csv.DictWriter(f, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(vlans)
        
        print(f"💾 VLANs guardadas en: {filename}")
        return filename

# Función principal
def main():
    # Configuración
    ROUTER_IP = "192.168.1.87"
    USERNAME = "dreamapi"
    PASSWORD = "dreamapi123"
    
    # Crear extractor
    extractor = RouterVLANExtractor(ROUTER_IP, USERNAME, PASSWORD)
    
    try:
        # Obtener datos de VLANs via RESTCONF
        raw_data = extractor.get_vlans_restconf()
        
        if any(raw_data.values()):
            # Parsear datos
            vlans = extractor.parse_vlans_data(raw_data)
            
            # Obtener interfaces VLAN
            vlan_interfaces = extractor.get_vlan_interfaces()
            
            # Mostrar resultados
            extractor.display_vlans(vlans, vlan_interfaces)
            
            # Guardar en archivos
            json_file = extractor.save_vlans_to_json(vlans)
            csv_file = extractor.save_vlans_to_csv(vlans)
            
            print(f"\n✅ Extracción completada:")
            print(f"   - VLANs encontradas: {len(vlans)}")
            print(f"   - Interfaces VLAN: {len(vlan_interfaces)}")
            print(f"   - Archivo JSON: {json_file}")
            print(f"   - Archivo CSV: {csv_file}")
            
        else:
            print("❌ No se pudieron obtener datos de VLANs via RESTCONF")
            print("💡 Intentando método alternativo...")
            alternative_method(ROUTER_IP, USERNAME, PASSWORD)
            
    except Exception as e:
        print(f"❌ Error durante la extracción: {e}")

# Método alternativo si los endpoints principales fallan
def alternative_method(ip, username, password):
    """Método alternativo para obtener información de VLANs"""
    print("\n🔄 Intentando método alternativo...")
    
    try:
        # Probar endpoint genérico de interfaces
        url = f"https://{ip}/restconf/data/ietf-interfaces:interfaces"
        
        response = requests.get(
            url,
            auth=(username, password),
            headers={'Accept': 'application/yang-data+json'},
            verify=False,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            vlan_interfaces = []
            
            for interface in data.get('ietf-interfaces:interfaces', {}).get('interface', []):
                if 'Vlan' in interface.get('name', ''):
                    vlan_id = interface['name'].replace('Vlan', '')
                    vlan_info = {
                        'id': vlan_id,
                        'name': f"VLAN {vlan_id}",
                        'interface_name': interface['name'],
                        'description': interface.get('description', ''),
                        'enabled': interface.get('enabled', False)
                    }
                    
                    # Obtener información de IP
                    ipv4_info = interface.get('ietf-ip:ipv4', {})
                    if ipv4_info and 'address' in ipv4_info:
                        addresses = ipv4_info['address']
                        if addresses:
                            vlan_info['ipv4_address'] = addresses[0].get('ip', '')
                            vlan_info['ipv4_netmask'] = addresses[0].get('netmask', '')
                    
                    vlan_interfaces.append(vlan_info)
            
            if vlan_interfaces:
                print(f"✅ Se encontraron {len(vlan_interfaces)} interfaces VLAN")
                
                # Guardar resultados
                timestamp = time.strftime('%Y%m%d_%H%M%S')
                filename = f"vlans_alternative_{ip}_{timestamp}.json"
                
                with open(filename, 'w', encoding='utf-8') as f:
                    json.dump(vlan_interfaces, f, indent=2, ensure_ascii=False)
                
                print(f"💾 Datos guardados en: {filename}")
                
                # Mostrar resultados
                for vlan in vlan_interfaces:
                    print(f"\nVLAN {vlan['id']} - {vlan['interface_name']}")
                    print(f"  Descripción: {vlan['description']}")
                    print(f"  Estado: {'✅ ACTIVA' if vlan['enabled'] else '❌ INACTIVA'}")
                    if vlan.get('ipv4_address'):
                        print(f"  IP: {vlan['ipv4_address']}/{vlan.get('ipv4_netmask', '')}")
            else:
                print("❌ No se encontraron interfaces VLAN")
                
    except Exception as e:
        print(f"❌ Error en método alternativo: {e}")

if __name__ == "__main__":
    main()






