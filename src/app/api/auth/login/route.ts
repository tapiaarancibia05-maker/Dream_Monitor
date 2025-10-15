import { NextRequest, NextResponse } from 'next/server';
import { userDB } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

          // Primero verificar si el usuario existe
          const userExists = userDB.getUserByUsername(username);
          
          if (!userExists) {
            return NextResponse.json(
              { error: 'Invalid credentials' },
              { status: 401 }
            );
          }
          
          // Verificar si el usuario está activo
          if (!userExists.isActive) {
            return NextResponse.json(
              { error: 'Usuario Inactivo' },
              { status: 401 }
            );
          }
          
          // Verificar credenciales
          const user = userDB.verifyCredentials(username, password);
          
          if (!user) {
            return NextResponse.json(
              { error: 'Invalid credentials' },
              { status: 401 }
            );
          }

           // Obtener permisos del rol
           const rolePermissions = userDB.getRolePermissions(user.role);

           // No devolver la contraseña en la respuesta
           const safeUser = {
             id: user.id,
             username: user.username,
             email: user.email,
             role: user.role,
             permissions: rolePermissions,
             isActive: user.isActive
           };

    return NextResponse.json({ 
      user: safeUser,
      message: 'Login successful' 
    });
  } catch (error) {
    console.error('Error during login:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
