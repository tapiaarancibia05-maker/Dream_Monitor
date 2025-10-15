import { NextRequest, NextResponse } from 'next/server';
import { sdnService } from '@/lib/sdn-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ip, username, password, port = 23 } = body;

    if (!ip) {
      return NextResponse.json({ error: 'IP address required' }, { status: 400 });
    }

    const results = {
      ping: false,
      telnet: false,
      connection: false,
      timestamp: new Date()
    };

    // Test ping
    try {
      results.ping = await sdnService.pingHost(ip);
    } catch (error) {
      console.error('Ping test failed:', error);
    }

    // Test telnet
    try {
      results.telnet = await sdnService.telnetTest(ip, port);
    } catch (error) {
      console.error('Telnet test failed:', error);
    }

    // Test connection with credentials
    if (username && password) {
      try {
        results.connection = await sdnService.testConnection(ip, username, password);
      } catch (error) {
        console.error('Connection test failed:', error);
      }
    }

    return NextResponse.json({ results });
  } catch (error: any) {
    console.error('SDN Test API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
