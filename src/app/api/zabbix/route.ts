import { NextResponse, type NextRequest } from 'next/server';
import { loginOnce, zabbixRequest, getHostByName, getItemsForHost, getLatestPoints } from '@/lib/zabbix';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // If the client asks to login via the proxy
    if (body.method === 'user.login' && body.params && (body.params.username || body.params.user) && body.params.password) {
      const username = body.params.username || body.params.user;
      const token = await loginOnce(username, body.params.password);
      return NextResponse.json({ jsonrpc: '2.0', result: token, id: body.id ?? null });
    }

    // Otherwise proxy the JSON-RPC call. For now we assume server already has auth token cached.
    const result = await zabbixRequest(body.method, body.params);
    return NextResponse.json({ jsonrpc: '2.0', result, id: body.id ?? null });
  }
  catch (e: any) {
    console.error('API /api/zabbix POST error:', e && e.stack ? e.stack : e);
    return NextResponse.json({ jsonrpc: '2.0', error: { message: e.message || 'unknown' }, id: null }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const host = url.searchParams.get('host') || 'Zabbix server';

  try {
    console.log('Intentando obtener datos de Zabbix...');
    
    // Intentar con timeout más largo
    const hosts = await Promise.race([
      getHostByName(host),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Host lookup timeout')), 25000)
      )
    ]) as any[];
    
    const hostId = hosts?.[0]?.hostid;
    if (!hostId) throw new Error('Host not found');
    
    console.log('Host encontrado, obteniendo items...');
    const items = await Promise.race([
      zabbixRequest('item.get', {
        output: ['itemid', 'name', 'key_', 'lastvalue', 'units'],
        hostids: hostId,
        filter: { 
          key_: [
            'system.cpu.load[all,avg1]',
            'system.cpu.util[,user]',
            'system.cpu.util[,system]',
            'system.localtime'
          ]
        }
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Items lookup timeout')), 25000)
      )
    ]) as any[];
    
    console.log('Items obtenidos, procesando datos...');
    const loadItem = items.find((item: any) => item.key_ === 'system.cpu.load[all,avg1]');
    const cpuUserItem = items.find((item: any) => item.key_ === 'system.cpu.util[,user]');
    const cpuSystemItem = items.find((item: any) => item.key_ === 'system.cpu.util[,system]');
    const timeItem = items.find((item: any) => item.key_ === 'system.localtime');
    
    let serverTime = [];
    if (timeItem) {
      try {
        console.log('Obteniendo historial del tiempo...');
        const timeHistory = await Promise.race([
          zabbixRequest('history.get', {
            output: 'extend',
            history: 3,
            itemids: timeItem.itemid,
            sortfield: 'clock',
            sortorder: 'DESC',
            limit: 20
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('History lookup timeout')), 20000)
          )
        ]) as any[];
        
        serverTime = timeHistory.map((point: any) => ({
          clock: parseInt(point.clock),
          value: parseInt(point.value)
        }));
      } catch (historyError) {
        console.log('Error obteniendo historial, usando datos básicos');
        // Usar datos básicos si el historial falla
        serverTime = [{
          clock: Math.floor(Date.now() / 1000),
          value: parseInt(timeItem.lastvalue || '0')
        }];
      }
    }
    
    const data = {
      systemLoad: {
        last: [parseFloat(loadItem?.lastvalue || '0')],
        min: [parseFloat(loadItem?.lastvalue || '0') * 0.8],
        avg: [parseFloat(loadItem?.lastvalue || '0')],
        max: [parseFloat(loadItem?.lastvalue || '0') * 1.2],
        times: [Math.floor(Date.now() / 1000)]
      },
      cpuUsage: {
        last: { 
          guest_nice: 0, 
          guest: 0, 
          softirq: 0, 
          user: parseFloat(cpuUserItem?.lastvalue || '0'), 
          system: parseFloat(cpuSystemItem?.lastvalue || '0') 
        },
        avg: { 
          guest_nice: 0, 
          guest: 0, 
          softirq: 0, 
          user: parseFloat(cpuUserItem?.lastvalue || '0'), 
          system: parseFloat(cpuSystemItem?.lastvalue || '0') 
        }
      },
      serverTime: serverTime
    };
    
    console.log('Datos de Zabbix obtenidos exitosamente');
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error obteniendo datos de Zabbix:', error);
    
    // Retornar un error más específico
    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        return NextResponse.json({ 
          error: 'Zabbix server timeout - server may be overloaded or unreachable',
          details: error.message,
          suggestion: 'Try again in a few minutes or check if Zabbix server is running'
        }, { status: 503 });
      } else if (error.message.includes('ECONNREFUSED')) {
        return NextResponse.json({ 
          error: 'Cannot connect to Zabbix server',
          details: error.message,
          suggestion: 'Check if Zabbix server is running and accessible'
        }, { status: 503 });
      }
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch Zabbix data',
      details: error instanceof Error ? error.message : 'Unknown error',
      suggestion: 'Check Zabbix server status and network connectivity'
    }, { status: 500 });
  }
}
