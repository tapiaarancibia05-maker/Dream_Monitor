import { NextRequest, NextResponse } from 'next/server';
import { userDB } from '@/lib/database';

// GET - Obtener todos los roles
export async function GET() {
  try {
    const roles = userDB.getAllRoles();
    return NextResponse.json({ roles });
  } catch (error) {
    console.error('Error fetching roles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch roles' },
      { status: 500 }
    );
  }
}

// POST - Crear nuevo rol
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, permissions, isSystem = false } = body;

    // Validaciones básicas
    if (!name || !description) {
      return NextResponse.json(
        { error: 'Name and description are required' },
        { status: 400 }
      );
    }

    const roleData = {
      name,
      description,
      permissions: permissions || [],
      isSystem,
      createdBy: 'system' // En una implementación real, esto vendría del usuario autenticado
    };

    const newRole = userDB.createRole(roleData);
    return NextResponse.json({ role: newRole }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating role:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create role' },
      { status: 400 }
    );
  }
}









