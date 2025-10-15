import { NextResponse, type NextRequest } from 'next/server';
import { zabbixService } from '@/lib/zabbix-service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // If the client asks to login via the proxy
    if (body.method === 'user.login' && body.params && (body.params.username || body.params.user) && body.params.password) {
      const username = body.params.username || body.params.user;
      const token = await zabbixService.authenticate();
      return NextResponse.json({ jsonrpc: '2.0', result: token, id: body.id ?? null });
    }

    // For other methods, authenticate first
    await zabbixService.authenticate();
    
    // Handle specific methods
    if (body.method === 'host.get') {
      const result = await zabbixService.getHosts();
      return NextResponse.json({ jsonrpc: '2.0', result, id: body.id ?? null });
    }
    
    if (body.method === 'item.get') {
      const { hostids, filter } = body.params || {};
      const result = await zabbixService.getItems(hostids, filter?.key_);
      return NextResponse.json({ jsonrpc: '2.0', result, id: body.id ?? null });
    }

    // For other methods, return error
    return NextResponse.json({ 
      jsonrpc: '2.0', 
      error: { message: `Method ${body.method} not supported` }, 
      id: body.id ?? null 
    }, { status: 400 });
  }
  catch (e: any) {
    console.error('API /api/zabbix POST error:', e && e.stack ? e.stack : e);
    return NextResponse.json({ 
      jsonrpc: '2.0', 
      error: { 
        message: e.message || 'unknown',
        code: e.code || 'UNKNOWN_ERROR',
        suggestion: e.suggestion || 'Check server configuration'
      }, 
      id: null 
    }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const host = url.searchParams.get('host') || 'DREAM_MONITOR';

  try {
    const data = await zabbixService.getSystemMetrics(host);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Zabbix API GET error:', error);
    
    // Handle specific error types
    if (error.code === 'ECONNREFUSED') {
      return NextResponse.json({ 
        error: 'Cannot connect to Zabbix server',
        details: error.message,
        suggestion: 'Check if Zabbix server is running and accessible',
        code: 'CONNECTION_REFUSED'
      }, { status: 503 });
    }
    
    if (error.code === 'ETIMEDOUT') {
      return NextResponse.json({ 
        error: 'Zabbix server timeout',
        details: error.message,
        suggestion: 'Server may be overloaded, try again later',
        code: 'TIMEOUT'
      }, { status: 503 });
    }
    
    if (error.message?.includes('Authentication failed')) {
      return NextResponse.json({ 
        error: 'Zabbix authentication failed',
        details: error.message,
        suggestion: 'Check username and password configuration',
        code: 'AUTH_ERROR'
      }, { status: 401 });
    }
    
    if (error.message?.includes('not found')) {
      return NextResponse.json({ 
        error: 'Host not found',
        details: error.message,
        suggestion: `Host '${host}' does not exist in Zabbix`,
        code: 'HOST_NOT_FOUND'
      }, { status: 404 });
    }
    
    // Generic error
    return NextResponse.json({ 
      error: 'Failed to fetch Zabbix data',
      details: error.message || 'Unknown error',
      suggestion: error.suggestion || 'Check Zabbix server status and network connectivity',
      code: error.code || 'UNKNOWN_ERROR'
    }, { status: 500 });
  }
}
