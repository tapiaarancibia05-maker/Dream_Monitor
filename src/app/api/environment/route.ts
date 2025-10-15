import { NextRequest, NextResponse } from 'next/server';
import { environmentService } from '@/lib/environment-service';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const host = url.searchParams.get('host') || 'DREAM_MONITOR';
  const includeHistory = url.searchParams.get('history') === 'true';

  try {
    const currentData = await environmentService.getCurrentEnvironmentData(host);
    
    let historyData = null;
    if (includeHistory) {
      historyData = await environmentService.getEnvironmentData(host);
    }

    return NextResponse.json({
      success: true,
      current: currentData,
      history: historyData,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Environment API Error:', error);
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to get environment data',
      suggestion: 'Check if DREAM_MONITOR host is available and sensors are working',
      code: 'ENVIRONMENT_ERROR'
    }, { status: 500 });
  }
}
