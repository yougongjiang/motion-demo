/**
 * Video Rendering Script
 *
 * Usage:
 *   npx tsx scripts/render.ts --code="..." --output="output.mp4" --width=640 --height=360 --fps=30 --duration=5
 *
 * This script runs outside of Next.js to avoid bundler conflicts.
 */

import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';

interface RenderOptions {
  code: string;
  output: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
}

async function parseArgs(): Promise<RenderOptions> {
  const args = process.argv.slice(2);
  const options: Partial<RenderOptions> = {};

  for (const arg of args) {
    const [key, value] = arg.replace('--', '').split('=');
    if (key === 'code') options.code = value;
    if (key === 'output') options.output = value;
    if (key === 'width') options.width = parseInt(value, 10);
    if (key === 'height') options.height = parseInt(value, 10);
    if (key === 'fps') options.fps = parseInt(value, 10);
    if (key === 'duration') options.duration = parseFloat(value);
  }

  // Check for code file
  const codeFile = args.find((a) => a.startsWith('--code-file='));
  if (codeFile) {
    const filePath = codeFile.replace('--code-file=', '');
    options.code = fs.readFileSync(filePath, 'utf-8');
  }

  return {
    code: options.code || '',
    output: options.output || 'output.mp4',
    width: options.width || 640,
    height: options.height || 360,
    fps: options.fps || 30,
    duration: options.duration || 5,
  };
}

async function main() {
  console.log('🎬 Starting render...');

  const options = await parseArgs();

  if (!options.code) {
    console.error('❌ Error: --code or --code-file is required');
    process.exit(1);
  }

  console.log('📦 Bundling Remotion project...');

  const bundleLocation = await bundle({
    entryPoint: path.join(process.cwd(), 'src/remotion/index.tsx'),
    onProgress: (progress) => {
      process.stdout.write(`\r📦 Bundling: ${Math.round(progress * 100)}%`);
    },
  });

  console.log('\n✅ Bundle complete');
  console.log('🎥 Selecting composition...');

  const inputProps = {
    code: options.code,
    width: options.width,
    height: options.height,
    fps: options.fps,
    duration: options.duration,
  };

  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: 'MotionGraph',
    inputProps,
  });

  console.log('🎥 Rendering video...');
  console.log(`   Size: ${options.width}x${options.height}`);
  console.log(`   FPS: ${options.fps}`);
  console.log(`   Duration: ${options.duration}s`);

  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: 'h264',
    outputLocation: options.output,
    inputProps,
    onProgress: ({ progress }) => {
      process.stdout.write(`\r🎥 Rendering: ${Math.round(progress * 100)}%`);
    },
  });

  console.log('\n✅ Render complete!');
  console.log(`📁 Output: ${options.output}`);
}

main().catch((error) => {
  console.error('❌ Render failed:', error);
  process.exit(1);
});

