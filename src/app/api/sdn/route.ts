import { NextRequest, NextResponse } from 'next/server';
import { sdnService } from '@/lib/sdn-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const routerId = searchParams.get('routerId');

    switch (action) {
      case 'routers':
        const routers = sdnService.getConnectedRouters();
        return NextResponse.json({ routers });

      case 'interfaces':
        if (!routerId) {
          return NextResponse.json({ error: 'Router ID required' }, { status: 400 });
        }
        const interfaces = await sdnService.getInterfaces(routerId);
        return NextResponse.json({ interfaces });

      case 'vlans':
        if (!routerId) {
          return NextResponse.json({ error: 'Router ID required' }, { status: 400 });
        }
        const vlans = await sdnService.getVlans(routerId);
        return NextResponse.json({ vlans });

      case 'showrun':
        if (!routerId) {
          return NextResponse.json({ error: 'Router ID required' }, { status: 400 });
        }
        const showRun = await sdnService.getShowRun(routerId);
        return NextResponse.json({ showRun });

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('SDN API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, routerId, ...params } = body;

    switch (action) {
      case 'connect':
        const { router } = params;
        const connected = await sdnService.connectToRouter(router);
        return NextResponse.json({ success: connected });

      case 'disconnect':
        if (!routerId) {
          return NextResponse.json({ error: 'Router ID required' }, { status: 400 });
        }
        await sdnService.disconnectFromRouter(routerId);
        return NextResponse.json({ success: true });

      case 'execute':
        if (!routerId || !params.command) {
          return NextResponse.json({ error: 'Router ID and command required' }, { status: 400 });
        }
        const result = await sdnService.executeCommand(routerId, params.command);
        return NextResponse.json({ result });

      case 'createVlan':
        if (!routerId || !params.vlanId || !params.name) {
          return NextResponse.json({ error: 'Router ID, VLAN ID, and name required' }, { status: 400 });
        }
        const vlanCreated = await sdnService.createVlan(
          routerId, 
          params.vlanId, 
          params.name, 
          params.description || ''
        );
        return NextResponse.json({ success: vlanCreated });

      case 'assignInterface':
        if (!routerId || !params.interfaceName || !params.vlanId) {
          return NextResponse.json({ error: 'Router ID, interface name, and VLAN ID required' }, { status: 400 });
        }
        const assigned = await sdnService.assignInterfaceToVlan(
          routerId,
          params.interfaceName,
          params.vlanId,
          params.mode || 'access'
        );
        return NextResponse.json({ success: assigned });

      case 'backup':
        if (!routerId) {
          return NextResponse.json({ error: 'Router ID required' }, { status: 400 });
        }
        const backup = await sdnService.backupConfiguration(routerId, params.configType || 'running');
        return NextResponse.json({ backup });

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('SDN API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
