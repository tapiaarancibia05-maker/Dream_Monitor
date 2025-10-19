#!/usr/bin/env python3
"""
Script para iniciar el Dream Monitor Backend
"""

import subprocess
import sys
import os

def install_dependencies():
    """Instalar dependencias"""
    print("📦 Instalando dependencias...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencias instaladas correctamente")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error al instalar dependencias: {e}")
        return False

def start_backend():
    """Iniciar el backend"""
    print("🚀 Iniciando Dream Monitor Backend...")
    try:
        subprocess.run([sys.executable, "dream_monitor_backend.py"], check=True)
    except KeyboardInterrupt:
        print("\n🛑 Backend detenido")
    except Exception as e:
        print(f"❌ Error al iniciar backend: {e}")

def main():
    print("=" * 60)
    print("🌐 DREAM MONITOR BACKEND".center(60))
    print("🔧 Sistema de Conectividad con Router DreamHost".center(60))
    print("=" * 60)
    
    if not install_dependencies():
        sys.exit(1)
    
    start_backend()

if __name__ == "__main__":
    main()






