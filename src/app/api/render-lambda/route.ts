import { NextRequest, NextResponse } from 'next/server';
import {
  renderMediaOnLambda,
  getRenderProgress,
  AwsRegion,
} from '@remotion/lambda/client';

interface RenderRequestBody {
  code: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
}

// Store render IDs for progress polling
const renderJobs = new Map<string, { renderId: string; bucketName: string }>();

/**
 * Start a Lambda render
 */
export async function POST(request: NextRequest) {
  try {
    const body: RenderRequestBody = await request.json();
    const { code, width, height, fps, duration } = body;

    // Check for Lambda configuration
    const functionName = process.env.REMOTION_FUNCTION_NAME;
    const serveUrl = process.env.REMOTION_SERVE_URL;
    const region = (process.env.REMOTION_AWS_REGION || 'us-east-1') as AwsRegion;

    if (!functionName || !serveUrl) {
      return NextResponse.json({
        success: false,
        error: 'Lambda not configured',
        message: `Lambda 渲染未配置。请运行 "pnpm lambda:setup" 来设置。\n\n需要配置:\n- REMOTION_FUNCTION_NAME\n- REMOTION_SERVE_URL\n- REMOTION_AWS_REGION`,
      }, { status: 400 });
    }

    if (!code) {
      return NextResponse.json({
        success: false,
        error: 'Code is required',
      }, { status: 400 });
    }

    console.log('[Lambda Render] Starting render...');

    // Start the render on Lambda
    const { renderId, bucketName } = await renderMediaOnLambda({
      region,
      functionName,
      serveUrl,
      composition: 'MotionGraph',
      inputProps: {
        code,
        width: width || 400,
        height: height || 300,
        fps: fps || 30,
        duration: duration || 5,
      },
      codec: 'h264',
      imageFormat: 'jpeg',
      maxRetries: 3,
      privacy: 'public',
      downloadBehavior: {
        type: 'download',
        fileName: `motion-${Date.now()}.mp4`,
      },
    });

    console.log('[Lambda Render] Render started:', renderId);

    // Store for progress polling
    const jobId = `job-${Date.now()}`;
    renderJobs.set(jobId, { renderId, bucketName });

    return NextResponse.json({
      success: true,
      jobId,
      renderId,
      message: '渲染已开始！使用 jobId 查询进度。',
    });
  } catch (error) {
    console.error('[Lambda Render] Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

/**
 * Get render progress
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json({
      error: 'jobId is required',
    }, { status: 400 });
  }

  const job = renderJobs.get(jobId);
  if (!job) {
    return NextResponse.json({
      error: 'Job not found',
    }, { status: 404 });
  }

  const region = (process.env.REMOTION_AWS_REGION || 'us-east-1') as AwsRegion;
  const functionName = process.env.REMOTION_FUNCTION_NAME!;

  try {
    const progress = await getRenderProgress({
      renderId: job.renderId,
      bucketName: job.bucketName,
      region,
      functionName,
    });

    if (progress.done) {
      // Clean up
      renderJobs.delete(jobId);

      return NextResponse.json({
        done: true,
        progress: 100,
        outputUrl: progress.outputFile,
        outputSize: progress.outputSizeInBytes,
      });
    }

    if (progress.fatalErrorEncountered) {
      renderJobs.delete(jobId);
      return NextResponse.json({
        done: false,
        error: progress.errors?.[0]?.message || 'Render failed',
      }, { status: 500 });
    }

    return NextResponse.json({
      done: false,
      progress: Math.round((progress.overallProgress || 0) * 100),
      framesRendered: progress.framesRendered,
      framesEncoded: progress.encodingStatus?.framesEncoded || 0,
    });
  } catch (error) {
    console.error('[Lambda Progress] Error:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

