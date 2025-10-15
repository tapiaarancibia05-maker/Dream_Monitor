#!/usr/bin/env python3
"""
Script de prueba para conectividad con router Dream Team
"""

import asyncio
import json
from ssh_router_service import test_router_connectivity, get_router_info

async def test_dream_router():
    """Prueba la conectividad con el router Dream Team"""
    
    print("🔧 Probando conectividad con Router Dream Team...")
    print("📍 IP: 192.168.1.87")
    print("👤 Usuario: dreamteam")
    print("🔑 Contraseña: dreamadmin")
    print("🔌 Puerto: 22")
    print("-" * 50)
    
    # Probar conectividad básica
    print("1️⃣ Probando conectividad SSH...")
    connectivity_result = await test_router_connectivity(
        ip="192.168.1.87",
        username="dreamteam",
        password="dreamadmin",
        port=22
    )
    
    print(f"✅ Conectividad: {'ÉXITO' if connectivity_result['success'] else 'FALLO'}")
    print(f"⏱️  Tiempo de respuesta: {connectivity_result['response_time']:.2f}s")
    print(f"💬 Mensaje: {connectivity_result['message']}")
    
    if connectivity_result['success']:
        print("\n2️⃣ Obteniendo información del router...")
        router_info = await get_router_info(
            ip="192.168.1.87",
            username="dreamteam",
            password="dreamadmin",
            port=22
        )
        
        print(f"✅ Información: {'ÉXITO' if router_info['success'] else 'FALLO'}")
        if router_info['success']:
            print(f"📊 Interfaces encontradas: {len(router_info.get('interfaces', []))}")
            print(f"🔧 Información del router: {json.dumps(router_info.get('router_info', {}), indent=2)}")
            
            # Mostrar interfaces
            interfaces = router_info.get('interfaces', [])
            if interfaces:
                print("\n📡 Interfaces del router:")
                for interface in interfaces:
                    print(f"   - {interface['name']}: {interface['ip'] or 'Sin IP'} ({interface['status']})")
    else:
        print(f"❌ Error: {connectivity_result.get('error', 'Error desconocido')}")
    
    print("\n" + "="*50)
    print("📋 Resumen de la prueba:")
    print(f"   Conectividad SSH: {'✅ ÉXITO' if connectivity_result['success'] else '❌ FALLO'}")
    if connectivity_result['success']:
        print(f"   Información del router: {'✅ ÉXITO' if router_info['success'] else '❌ FALLO'}")
    print("="*50)

if __name__ == "__main__":
    asyncio.run(test_dream_router())
