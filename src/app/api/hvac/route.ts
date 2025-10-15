import { NextRequest, NextResponse } from 'next/server';
import { hvacService } from '@/lib/hvac-service';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const host = url.searchParams.get('host') || 'DREAM_MONITOR';
  const includeHistory = url.searchParams.get('history') === 'true';

  try {
    const hvacData = await hvacService.getHVACData(host);
    
    let historyData = null;
    if (includeHistory) {
      historyData = await hvacService.getHVACHistory(host, 24);
    }

    return NextResponse.json({
      success: true,
      data: hvacData,
      history: historyData,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('HVAC API Error:', error);
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to get HVAC data',
      suggestion: 'Check if DREAM_MONITOR host is available and sensors are working',
      code: 'HVAC_ERROR'
    }, { status: 500 });
  }
}
