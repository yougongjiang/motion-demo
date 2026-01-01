/**
 * Render the latest animation using Remotion Lambda
 * 
 * Usage: pnpm lambda:render
 */

import {
  renderMediaOnLambda,
  getRenderProgress,
  AwsRegion,
} from '@remotion/lambda/client';
import * as path from 'path';
import * as fs from 'fs';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const POLL_INTERVAL = 2000; // 2 seconds

async function main() {
  console.log('🚀 Remotion Lambda Render\n');

  // Check configuration
  const functionName = process.env.REMOTION_FUNCTION_NAME;
  const serveUrl = process.env.REMOTION_SERVE_URL;
  const region = (process.env.REMOTION_AWS_REGION || 'us-east-1') as AwsRegion;

  if (!functionName || !serveUrl) {
    console.error('❌ Lambda not configured!\n');
    console.log('Run "pnpm lambda:setup" first to deploy Lambda.\n');
    console.log('Required environment variables:');
    console.log('  REMOTION_FUNCTION_NAME');
    console.log('  REMOTION_SERVE_URL');
    console.log('  REMOTION_AWS_REGION (optional, default: us-east-1)');
    process.exit(1);
  }

  // Find the latest exported animation
  const exportsDir = path.join(process.cwd(), 'exports');
  
  if (!fs.existsSync(exportsDir)) {
    console.error('❌ No exports directory found.');
    console.log('   Generate an animation first using the Motion AI app.');
    process.exit(1);
  }

  const jsFiles = fs.readdirSync(exportsDir)
    .filter(f => f.endsWith('.js') && !f.includes('-props'));

  if (jsFiles.length === 0) {
    console.error('❌ No animation files found in exports/');
    process.exit(1);
  }

  const sortedFiles = jsFiles
    .map(f => ({
      name: f,
      path: path.join(exportsDir, f),
      time: fs.statSync(path.join(exportsDir, f)).mtime.getTime(),
    }))
    .sort((a, b) => b.time - a.time);

  const latestFile = sortedFiles[0];
  const propsFile = latestFile.path.replace('.js', '-props.json');

  console.log(`📁 Animation: ${latestFile.name}`);

  // Read code and props
  const code = fs.readFileSync(latestFile.path, 'utf-8');
  
  let props = {
    code,
    width: 400,
    height: 300,
    fps: 30,
    duration: 5,
  };

  if (fs.existsSync(propsFile)) {
    const savedProps = JSON.parse(fs.readFileSync(propsFile, 'utf-8'));
    props = { ...props, ...savedProps, code };
  }

  console.log(`⚙️  Settings: ${props.width}x${props.height} @ ${props.fps}fps, ${props.duration}s`);
  console.log(`📍 Region: ${region}`);
  console.log(`⚡ Function: ${functionName}\n`);

  console.log('🎥 Starting Lambda render...');

  const { renderId, bucketName } = await renderMediaOnLambda({
    region,
    functionName,
    serveUrl,
    composition: 'MotionGraph',
    inputProps: props,
    codec: 'h264',
    imageFormat: 'jpeg',
    maxRetries: 3,
    privacy: 'public',
    downloadBehavior: {
      type: 'download',
      fileName: latestFile.name.replace('.js', '.mp4'),
    },
  });

  console.log(`   Render ID: ${renderId}\n`);

  // Poll for progress
  console.log('⏳ Rendering...\n');

  let lastProgress = 0;
  while (true) {
    const progress = await getRenderProgress({
      renderId,
      bucketName,
      region,
      functionName,
    });

    if (progress.done) {
      console.log('\n\n✅ Render complete!');
      console.log(`📁 Output: ${progress.outputFile}`);
      console.log(`📊 Size: ${Math.round((progress.outputSizeInBytes || 0) / 1024)} KB`);
      console.log(`⏱️  Time: ${Math.round((progress.timeToFinish || 0) / 1000)}s\n`);
      console.log('🎉 Video is ready! Copy the URL above to download.');
      break;
    }

    if (progress.fatalErrorEncountered) {
      console.error('\n\n❌ Render failed!');
      console.error(`   Error: ${progress.errors?.[0]?.message || 'Unknown error'}`);
      process.exit(1);
    }

    const currentProgress = Math.round((progress.overallProgress || 0) * 100);
    if (currentProgress !== lastProgress) {
      const bar = '█'.repeat(Math.floor(currentProgress / 5)) + '░'.repeat(20 - Math.floor(currentProgress / 5));
      process.stdout.write(`\r   [${bar}] ${currentProgress}% (${progress.framesRendered || 0} frames)`);
      lastProgress = currentProgress;
    }

    await new Promise(r => setTimeout(r, POLL_INTERVAL));
  }
}

main().catch((error) => {
  console.error('\n❌ Lambda render failed:', error.message);
  process.exit(1);
});

