/**
 * Remotion Lambda Setup Script
 * 
 * Usage:
 *   1. Configure AWS credentials (see below)
 *   2. Run: pnpm lambda:setup
 * 
 * This script will:
 *   - Deploy the Remotion Lambda function
 *   - Create the necessary S3 bucket
 *   - Output the function name and serve URL
 */

import {
  deployFunction,
  deploySite,
  getOrCreateBucket,
  getRegions,
} from '@remotion/lambda';
import * as path from 'path';

const REMOTION_APP_REGION = process.env.REMOTION_AWS_REGION || 'us-east-1';

async function main() {
  console.log('🚀 Remotion Lambda Setup\n');

  // Check for AWS credentials
  if (!process.env.REMOTION_AWS_ACCESS_KEY_ID || !process.env.REMOTION_AWS_SECRET_ACCESS_KEY) {
    console.error('❌ AWS credentials not found!\n');
    console.log('Please set the following environment variables in .env.local:\n');
    console.log('  REMOTION_AWS_ACCESS_KEY_ID=your-access-key');
    console.log('  REMOTION_AWS_SECRET_ACCESS_KEY=your-secret-key');
    console.log('  REMOTION_AWS_REGION=us-east-1 (optional)\n');
    console.log('Get these from AWS IAM Console:');
    console.log('  https://console.aws.amazon.com/iam/home#/users\n');
    process.exit(1);
  }

  const region = REMOTION_APP_REGION as (typeof getRegions)[number];
  console.log(`📍 Region: ${region}\n`);

  // Step 1: Get or create S3 bucket
  console.log('📦 Getting/creating S3 bucket...');
  const { bucketName } = await getOrCreateBucket({
    region,
  });
  console.log(`   Bucket: ${bucketName}\n`);

  // Step 2: Deploy the Lambda function
  console.log('⚡ Deploying Lambda function...');
  const { functionName, alreadyExisted } = await deployFunction({
    region,
    timeoutInSeconds: 120,
    memorySizeInMb: 2048,
    createCloudWatchLogGroup: true,
    diskSizeInMb: 2048,
  });

  if (alreadyExisted) {
    console.log(`   Function already exists: ${functionName}`);
  } else {
    console.log(`   Function deployed: ${functionName}`);
  }
  console.log('');

  // Step 3: Deploy the Remotion site (bundle)
  console.log('🌐 Deploying Remotion site...');
  const { serveUrl } = await deploySite({
    entryPoint: path.join(process.cwd(), 'src/remotion/index.tsx'),
    bucketName,
    region,
    siteName: 'motion-graph',
  });
  console.log(`   Serve URL: ${serveUrl}\n`);

  // Output configuration
  console.log('✅ Setup complete!\n');
  console.log('Add these to your .env.local:\n');
  console.log(`  REMOTION_FUNCTION_NAME=${functionName}`);
  console.log(`  REMOTION_SERVE_URL=${serveUrl}`);
  console.log(`  REMOTION_AWS_REGION=${region}`);
  console.log('');
  console.log('You can now use Lambda rendering in the app! 🎉');
}

main().catch((error) => {
  console.error('\n❌ Setup failed:', error.message);
  process.exit(1);
});

