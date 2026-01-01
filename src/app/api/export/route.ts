import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';

interface ExportRequestBody {
  variantName: string;
  code: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
}

/**
 * Video Export API
 *
 * For MVP, this API prepares the export configuration and saves it to a file.
 * The actual rendering is done via:
 * 1. Remotion Studio (pnpm remotion:studio)
 * 2. CLI command (pnpm remotion:render)
 *
 * In production, use Remotion Lambda for scalable rendering.
 */
export async function POST(request: NextRequest) {
  try {
    const body: ExportRequestBody = await request.json();
    const { variantName, code, width, height, fps, duration } = body;

    if (!code) {
      return NextResponse.json(
        { error: 'code is required for export' },
        { status: 400 }
      );
    }

    // Validate parameters
    const validWidth = Math.min(Math.max(width || 400, 100), 1920);
    const validHeight = Math.min(Math.max(height || 300, 100), 1080);
    const validFps = Math.min(Math.max(fps || 30, 24), 60);
    const validDuration = Math.min(Math.max(duration || 5, 1), 30);

    // Create export directory
    const exportDir = path.join(process.cwd(), 'exports');
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }

    // Save code to file for Remotion to use
    const codeFileName = `${variantName || 'animation'}.js`;
    const codePath = path.join(exportDir, codeFileName);
    fs.writeFileSync(codePath, code);

    // Save props for Remotion CLI
    const propsFileName = `${variantName || 'animation'}-props.json`;
    const propsPath = path.join(exportDir, propsFileName);
    const props = {
      code,
      width: validWidth,
      height: validHeight,
      fps: validFps,
      duration: validDuration,
    };
    fs.writeFileSync(propsPath, JSON.stringify(props, null, 2));

    // Generate CLI command
    const cliCommand = `pnpm remotion render src/remotion/index.tsx MotionGraph --props="$(cat exports/${propsFileName})" --width=${validWidth} --height=${validHeight} --fps=${validFps} --frames=${Math.round(validDuration * validFps)} --output=exports/${variantName || 'output'}.mp4`;

    console.log('[Export API] Export config saved:', {
      codePath,
      propsPath,
      width: validWidth,
      height: validHeight,
      fps: validFps,
      duration: validDuration,
    });

    return NextResponse.json({
      success: true,
      message: '导出配置已保存！请使用以下方式之一导出视频：',
      methods: [
        {
          name: 'Remotion Studio（推荐）',
          description: '可视化预览和导出',
          command: 'pnpm remotion:studio',
        },
        {
          name: 'CLI 命令',
          description: '直接渲染 MP4',
          command: cliCommand,
        },
      ],
      files: {
        code: codePath,
        props: propsPath,
      },
      config: {
        width: validWidth,
        height: validHeight,
        fps: validFps,
        duration: validDuration,
        totalFrames: Math.round(validDuration * validFps),
      },
    });
  } catch (error) {
    console.error('[Export API] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint - List exported files
 */
export async function GET() {
  try {
    const exportDir = path.join(process.cwd(), 'exports');

    if (!fs.existsSync(exportDir)) {
      return NextResponse.json({
        files: [],
        message: '还没有导出的文件',
      });
    }

    const files = fs.readdirSync(exportDir).map((name) => {
      const filePath = path.join(exportDir, name);
      const stats = fs.statSync(filePath);
      return {
        name,
        size: stats.size,
        createdAt: stats.birthtime,
        isVideo: name.endsWith('.mp4'),
      };
    });

    return NextResponse.json({
      files,
      directory: exportDir,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to list exports' },
      { status: 500 }
    );
  }
}
