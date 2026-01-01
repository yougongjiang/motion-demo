import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';

/**
 * Download rendered video
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const renderId = searchParams.get('renderId');

  if (!renderId) {
    return NextResponse.json(
      { error: 'renderId is required' },
      { status: 400 }
    );
  }

  // Validate renderId format to prevent path traversal
  if (!/^render-\d+-[a-z0-9]+$/.test(renderId)) {
    return NextResponse.json(
      { error: 'Invalid renderId format' },
      { status: 400 }
    );
  }

  const outputDir = path.join(os.tmpdir(), 'motion-exports');
  const filePath = path.join(outputDir, `${renderId}.mp4`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { error: 'Video file not found' },
      { status: 404 }
    );
  }

  const file = fs.readFileSync(filePath);
  const stats = fs.statSync(filePath);

  return new NextResponse(file, {
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Disposition': `attachment; filename="motion-${renderId}.mp4"`,
      'Content-Length': stats.size.toString(),
    },
  });
}

