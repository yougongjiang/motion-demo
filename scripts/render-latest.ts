/**
 * Render the latest exported animation
 * 
 * Usage: pnpm remotion:render
 * 
 * This script:
 * 1. Finds the most recent .js file in exports/
 * 2. Reads the corresponding -props.json file for settings
 * 3. Renders the video using Remotion
 */

import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import * as path from 'path';
import * as fs from 'fs';

async function main() {
  console.log('🎬 Motion Graph Renderer\n');

  // Find exports directory
  const exportsDir = path.join(process.cwd(), 'exports');
  
  if (!fs.existsSync(exportsDir)) {
    console.error('❌ No exports directory found. Generate an animation first!');
    console.log('   1. Open http://localhost:3001');
    console.log('   2. Use AI chat to create an animation');
    console.log('   3. Click "准备导出" button');
    process.exit(1);
  }

  // Find all .js files (not -props.json)
  const jsFiles = fs.readdirSync(exportsDir)
    .filter(f => f.endsWith('.js') && !f.includes('-props'));

  if (jsFiles.length === 0) {
    console.error('❌ No animation files found in exports/');
    console.log('   Generate an animation first using the Motion AI app.');
    process.exit(1);
  }

  // Sort by modification time (newest first)
  const sortedFiles = jsFiles
    .map(f => ({
      name: f,
      path: path.join(exportsDir, f),
      time: fs.statSync(path.join(exportsDir, f)).mtime.getTime(),
    }))
    .sort((a, b) => b.time - a.time);

  const latestFile = sortedFiles[0];
  const propsFile = latestFile.path.replace('.js', '-props.json');

  console.log(`📁 Found animation: ${latestFile.name}`);

  // Read the code
  const code = fs.readFileSync(latestFile.path, 'utf-8');
  console.log(`📝 Code loaded (${code.length} characters)`);

  // Read props if available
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
    console.log(`⚙️  Settings: ${props.width}x${props.height} @ ${props.fps}fps, ${props.duration}s`);
  }

  // Output path
  const outputDir = path.join(process.cwd(), 'out');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const outputName = latestFile.name.replace('.js', '.mp4');
  const outputPath = path.join(outputDir, outputName);

  console.log(`\n📦 Bundling Remotion project...`);

  const bundleLocation = await bundle({
    entryPoint: path.join(process.cwd(), 'src/remotion/index.tsx'),
    onProgress: (progress) => {
      process.stdout.write(`\r   Progress: ${Math.round(progress * 100)}%`);
    },
  });

  console.log('\n✅ Bundle complete\n');

  console.log('🎥 Selecting composition...');
  
  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: 'MotionGraph',
    inputProps: props,
  });

  console.log('🎥 Rendering video...\n');
  console.log(`   Output: ${outputPath}`);
  console.log(`   Size: ${props.width}x${props.height}`);
  console.log(`   FPS: ${props.fps}`);
  console.log(`   Duration: ${props.duration}s (${Math.round(props.duration * props.fps)} frames)\n`);

  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: 'h264',
    outputLocation: outputPath,
    inputProps: props,
    onProgress: ({ progress }) => {
      const percent = Math.round(progress * 100);
      const bar = '█'.repeat(Math.floor(percent / 5)) + '░'.repeat(20 - Math.floor(percent / 5));
      process.stdout.write(`\r   [${bar}] ${percent}%`);
    },
  });

  console.log('\n\n✅ Render complete!');
  console.log(`📁 Output: ${outputPath}`);
  console.log('\n🎉 Open the file to view your animation!');
}

main().catch((error) => {
  console.error('\n❌ Render failed:', error.message);
  process.exit(1);
});

